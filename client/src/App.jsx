import { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  executeQuery,
  fetchAssignmentDetails,
  fetchAssignments,
  getHint
} from './api';
import AuthPage from './components/AuthPage.jsx';
import Header from './components/Header.jsx';

const DEFAULT_QUERY = '-- Write your SQL query here';

// map difficulty strings to BEM modifier classes
function difficultyClass(level) {
  const l = (level || '').toLowerCase();
  if (l === 'medium') return 'assignment-card__difficulty--medium';
  if (l === 'hard') return 'assignment-card__difficulty--hard';
  return 'assignment-card__difficulty--easy';
}

/* ─── sub-components ─── */

function AssignmentCard({ assignment, onSelect, isActive }) {
  return (
    <button
      type="button"
      className={`assignment-card ${isActive ? 'assignment-card--active' : ''}`}
      onClick={() => onSelect(assignment.id)}
    >
      <span className={`assignment-card__difficulty ${difficultyClass(assignment.difficulty)}`}>
        {assignment.difficulty}
      </span>
      <h3 className="assignment-card__title">{assignment.title}</h3>
      <p className="assignment-card__description">{assignment.description}</p>
    </button>
  );
}

function Requirements({ items }) {
  if (!items?.length) return <p className="panel__empty">No additional requirements listed.</p>;
  return (
    <ul className="panel__list">
      {items.map((r) => <li key={r}>{r}</li>)}
    </ul>
  );
}

function SampleDataViewer({ tableSchemas, sampleData }) {
  if (!tableSchemas?.length) {
    return <p className="panel__empty">No sample data available for this assignment.</p>;
  }

  return (
    <div className="data-viewer">
      {tableSchemas.map((table) => {
        const rows = sampleData[table.tableName] || [];
        return (
          <article key={table.tableName} className="data-viewer__table-card">
            <header className="data-viewer__table-head">
              <h4>{table.tableName}</h4>
            </header>

            <div className="data-viewer__schema">
              {table.columns.map((col) => (
                <div key={`${table.tableName}-${col.columnName}`} className="data-viewer__column">
                  <span className="data-viewer__column-name">{col.columnName}</span>
                  <span className="data-viewer__column-type">{col.dataType}</span>
                </div>
              ))}
            </div>

            <div className="data-viewer__preview">
              <h5>Sample Rows</h5>
              {!rows.length ? (
                <p className="panel__empty">No sample rows.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {Object.keys(rows[0]).map((col) => (
                          <th key={`${table.tableName}-h-${col}`}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, i) => (
                        <tr key={`${table.tableName}-r-${i}`}>
                          {Object.entries(row).map(([k, v]) => (
                            <td key={`${table.tableName}-${i}-${k}`}>{String(v)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ResultTable({ result }) {
  if (!result) return <p className="panel__empty">Run a query to see results.</p>;
  if (result.error) return <p className="panel__error">{result.error}</p>;
  if (!result.rows?.length) return <p className="panel__empty">Query ran successfully — no rows returned.</p>;

  const cols = result.columns || Object.keys(result.rows[0]);
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{cols.map((c) => <th key={`rh-${c}`}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {result.rows.map((row, i) => (
            <tr key={`rr-${i}`}>
              {cols.map((c) => <td key={`rc-${i}-${c}`}>{String(row[c] ?? '')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HintPanel({ hint, loading, onGetHint }) {
  return (
    <section className="panel">
      <div className="panel__header-row">
        <h2 className="panel__title">💡 AI Hint</h2>
        <button className="button button--secondary" onClick={onGetHint} disabled={loading}>
          {loading ? 'Thinking...' : 'Get Hint'}
        </button>
      </div>
      {hint
        ? <p className="panel__hint">{hint}</p>
        : <p className="panel__empty">Click "Get Hint" for guidance on this assignment.</p>
      }
    </section>
  );
}

/* ─── main app ─── */

export default function App() {
  // check localStorage for an existing session on mount
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [assignments, setAssignments] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [result, setResult] = useState(null);
  const [hint, setHint] = useState('');

  // loading flags
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);

  function handleLogin(userData) { setUser(userData); }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setAssignments([]);
    setDetail(null);
    setActiveId(null);
    setResult(null);
    setHint('');
  }

  // load assignment list when the user logs in
  useEffect(() => {
    if (!user) { setLoadingList(false); return; }

    let cancelled = false;
    (async () => {
      try {
        setLoadingList(true);
        const data = await fetchAssignments();
        if (cancelled) return;
        setAssignments(data.assignments || []);
        // auto-select the first one
        if (data.assignments?.length) setActiveId(data.assignments[0].id);
      } catch (err) {
        if (!cancelled) setResult({ error: err.message });
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  // load details whenever the user picks a different assignment
  useEffect(() => {
    if (!activeId) return;

    let cancelled = false;
    (async () => {
      setLoadingDetail(true);
      setResult(null);
      setHint('');
      try {
        const data = await fetchAssignmentDetails(activeId);
        if (cancelled) return;
        setDetail(data.assignment || null);
        setQuery(data.assignment?.starterQuery || DEFAULT_QUERY);
      } catch (err) {
        if (!cancelled) { setDetail(null); setResult({ error: err.message }); }
      } finally {
        if (!cancelled) setLoadingDetail(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeId]);

  // find the matching card data for the active assignment
  const activeMeta = useMemo(
    () => assignments.find((a) => a.id === activeId) || null,
    [assignments, activeId]
  );

  async function handleExecute() {
    if (!activeId) return;
    try {
      setExecuting(true);
      const data = await executeQuery(activeId, query);
      setResult({
        columns: data.columns,
        rows: data.rows,
        rowCount: data.rowCount,
        truncated: data.truncated,
        executionTimeMs: data.executionTimeMs
      });
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setExecuting(false);
    }
  }

  async function handleGetHint() {
    if (!activeId) return;
    try {
      setHintLoading(true);
      const data = await getHint(activeId, query);
      setHint(data.hint || 'No hint available right now.');
    } catch (err) {
      setHint(err.message);
    } finally {
      setHintLoading(false);
    }
  }

  // ── render ──

  if (!user) return <AuthPage onAuth={handleLogin} />;

  return (
    <main className="app-shell">
      <Header user={user} onLogout={handleLogout} />

      {/* assignment cards */}
      <section className="assignment-list panel">
        <h2 className="panel__title">📋 Assignments</h2>
        {loadingList ? (
          <p className="panel__empty">Loading assignments...</p>
        ) : (
          <div className="assignment-list__grid">
            {assignments.map((a) => (
              <AssignmentCard
                key={a.id}
                assignment={a}
                onSelect={setActiveId}
                isActive={a.id === activeId}
              />
            ))}
          </div>
        )}
      </section>

      {/* workspace: question + data + editor + results + hint */}
      <section className="workspace">
        <section className="panel">
          <h2 className="panel__title">📝 Question</h2>
          {loadingDetail ? (
            <p className="panel__empty">Loading...</p>
          ) : !detail ? (
            <p className="panel__empty">Pick an assignment to begin.</p>
          ) : (
            <>
              <h3 className="panel__subtitle">{activeMeta?.title}</h3>
              <p style={{ color: '#8b95ad', lineHeight: '1.55' }}>{detail.question}</p>
              <h4 className="panel__mini-title">Requirements</h4>
              <Requirements items={detail.requirements} />
            </>
          )}
        </section>

        <section className="panel">
          <h2 className="panel__title">🗄️ Sample Data</h2>
          {loadingDetail ? (
            <p className="panel__empty">Loading sample data...</p>
          ) : (
            <SampleDataViewer
              tableSchemas={detail?.tableSchemas}
              sampleData={detail?.sampleData || {}}
            />
          )}
        </section>

        <section className="panel panel--editor">
          <div className="panel__header-row">
            <h2 className="panel__title">⚡ SQL Editor</h2>
            <button
              className="button"
              onClick={handleExecute}
              disabled={executing || loadingDetail || !activeId}
            >
              {executing ? 'Running...' : 'Execute Query'}
            </button>
          </div>
          <div className="editor-frame">
            <Editor
              height="280px"
              defaultLanguage="sql"
              value={query}
              onChange={(v) => setQuery(v || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                automaticLayout: true,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                tabSize: 2
              }}
            />
          </div>
        </section>

        <section className="panel">
          <div className="panel__header-row">
            <h2 className="panel__title">📊 Results</h2>
            {result?.executionTimeMs != null && (
              <span className="panel__meta">{result.executionTimeMs}ms</span>
            )}
          </div>
          <ResultTable result={result} />
          {result?.truncated && (
            <p className="panel__empty" style={{ marginTop: '0.5rem' }}>
              Showing first 200 rows.
            </p>
          )}
        </section>

        <HintPanel hint={hint} loading={hintLoading} onGetHint={handleGetHint} />
      </section>
    </main>
  );
}
