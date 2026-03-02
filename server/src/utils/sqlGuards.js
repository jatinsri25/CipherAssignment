const MAX_QUERY_LENGTH = 5000;

const BLOCKED_KEYWORDS = [
  'insert',
  'update',
  'delete',
  'drop',
  'alter',
  'truncate',
  'create',
  'grant',
  'revoke',
  'copy',
  'vacuum',
  'analyze',
  'reindex',
  'refresh',
  'cluster',
  'comment',
  'call',
  'execute'
];

export function normalizeSql(query) {
  const normalized = (query || '').trim();

  if (!normalized) {
    throw createSqlError('Query is required.');
  }

  if (normalized.length > MAX_QUERY_LENGTH) {
    throw createSqlError(`Query too long. Max length is ${MAX_QUERY_LENGTH} characters.`);
  }

  const cleaned = normalized.endsWith(';') ? normalized.slice(0, -1).trim() : normalized;

  if (cleaned.includes(';')) {
    throw createSqlError('Only a single SQL statement is allowed.');
  }

  if (!/^\s*(select|with)\b/i.test(cleaned)) {
    throw createSqlError('Only SELECT queries are allowed for assignments.');
  }

  const lowered = cleaned.toLowerCase();
  if (BLOCKED_KEYWORDS.some((keyword) => new RegExp(`\\b${keyword}\\b`, 'i').test(lowered))) {
    throw createSqlError('Mutating SQL keywords are blocked in assignment mode.');
  }

  return cleaned;
}

export function extractReferencedTables(query) {
  const cleanedQuery = query.replace(/\n/g, ' ');
  const references = new Set();

  const tableRegex = /\b(?:from|join)\s+([\w."]+)/gi;
  let tableMatch;
  while ((tableMatch = tableRegex.exec(cleanedQuery)) !== null) {
    const token = tableMatch[1];

    if (!token || token.startsWith('(')) continue;

    const unquoted = token.replace(/"/g, '');
    const tableName = unquoted.split('.').pop()?.trim().toLowerCase();

    if (tableName) {
      references.add(tableName);
    }
  }

  return references;
}

function extractCteNames(query) {
  const names = new Set();
  const cteRegex = /(?:\bwith\b|,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s+as\s*\(/gi;

  let match;
  while ((match = cteRegex.exec(query)) !== null) {
    names.add(match[1].toLowerCase());
  }

  return names;
}

export function ensureAllowedTableAccess(query, allowedTables) {
  const allowed = new Set((allowedTables || []).map((table) => table.toLowerCase()));
  const referencedTables = extractReferencedTables(query);
  const cteNames = extractCteNames(query);

  for (const table of referencedTables) {
    if (!allowed.has(table) && !cteNames.has(table)) {
      throw createSqlError(`Table "${table}" is not allowed for this assignment.`);
    }
  }
}

export function sanitizeIdentifier(identifier) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(identifier)) {
    throw createSqlError(`Unsafe identifier detected: ${identifier}`);
  }

  return `"${identifier}"`;
}

function createSqlError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}
