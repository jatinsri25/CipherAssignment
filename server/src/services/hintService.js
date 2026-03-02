import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

// only init if we actually have a key
const gemini = env.geminiApiKey
  ? new GoogleGenerativeAI(env.geminiApiKey)
  : null;

export async function generateHint({ assignment, userQuery }) {
  const schema = buildSchemaSummary(assignment.tableSchemas || []);

  if (!gemini) {
    // no api key configured, just use the static fallback hints
    return buildFallbackHint(assignment, userQuery);
  }

  try {
    const model = gemini.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // system prompt — the key part of our prompt engineering
    // we want hints only, never the actual SQL
    const systemPrompt = [
      'You are a SQL tutor helping a student who is learning.',
      'Give only hints and nudges, never the final SQL query.',
      'Do not use code blocks or write out full clauses.',
      'Keep your hints actionable, concise, and encouraging.'
    ].join(' ');

    const userPrompt = [
      `Assignment: ${assignment.question}`,
      '',
      `Tables available:\n${schema}`,
      '',
      `Student's current query:\n${userQuery || '(empty - they haven\'t started yet)'}`,
      '',
      'Give exactly 3 short bullet-point hints that guide them toward the solution without revealing it.'
    ].join('\n');

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: { temperature: 0.3, maxOutputTokens: 300 }
    });

    const raw = result.response?.text()?.trim() || '';
    const safe = enforceHintOnly(raw);

    // if the LLM accidentally returned a full solution, fall back
    return safe || buildFallbackHint(assignment, userQuery);
  } catch (err) {
    console.warn('Gemini hint failed, using fallback:', err.message);
    return buildFallbackHint(assignment, userQuery);
  }
}

// turn table schemas into a readable string for the prompt
function buildSchemaSummary(schemas) {
  if (!schemas.length) return 'No schema info available.';

  return schemas
    .map((t) => {
      const cols = t.columns.map((c) => `${c.columnName} (${c.dataType})`).join(', ');
      return `- ${t.tableName}: ${cols}`;
    })
    .join('\n');
}

// strip anything that looks like a complete SQL solution
function enforceHintOnly(text) {
  // remove code blocks entirely
  const noCode = text.replace(/```[\s\S]*?```/g, '').trim();

  if (looksLikeSolution(noCode)) return '';

  // normalize to clean bullet points
  const hints = noCode
    .split('\n')
    .map((line) => line.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '').trim())
    .filter(Boolean)
    .filter((line) => !looksLikeSolution(line))
    .slice(0, 3)
    .map((line) => `- ${line}`);

  return hints.length ? hints.join('\n') : '';
}

// generic fallback when the API isn't available or gives a bad response
function buildFallbackHint(assignment, userQuery) {
  const hasQuery = userQuery && userQuery.trim() && !userQuery.includes('Write your SQL');

  if (!hasQuery) {
    return [
      '- Start by listing the exact output columns the question asks for.',
      '- Write a basic SELECT + FROM first, then layer on filters and grouping.',
      '- Test with a small LIMIT to check intermediate results before finalizing.'
    ].join('\n');
  }

  const firstReq = assignment.requirements?.[0];
  const reqHint = firstReq
    ? `- Double-check this requirement: "${firstReq}"`
    : '- Re-read the assignment requirements and map each one to a SQL clause.';

  return [
    reqHint,
    '- Look at your joins and GROUP BY — make sure each row appears the right number of times.',
    '- If you\'re getting an error, try running just the inner part of your query first.'
  ].join('\n');
}

// quick check: does this text contain enough SQL keywords to be a full solution?
function looksLikeSolution(text) {
  const lower = text.toLowerCase();

  // if it has SELECT...FROM in sequence, that's a query
  if (/\bselect\b[\s\S]+\bfrom\b/i.test(text)) return true;

  // CTE pattern
  if (/\bwith\s+[a-z_]\w*\s+as\s*\(/i.test(text)) return true;

  // too many SQL keywords = probably a solution
  const matches = lower.match(/\b(select|with|from|join|where|group by|order by|having|limit)\b/g);
  if ((matches?.length || 0) >= 4) return true;

  // semicolons usually mean complete statements
  if (text.includes(';')) return true;

  return false;
}
