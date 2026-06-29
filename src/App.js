import React, { useState, useEffect, useCallback } from 'react';
import logo from './logo.svg';
import './App.css';
import RunDetail from './components/RunDetail';
import ForensicView from './components/ForensicView';

// ---------------------------------------------------------------------------
// Sample run data (in a real app this would come from an API)
// ---------------------------------------------------------------------------
function makeSampleRun(id) {
  const logs = Array.from({ length: 120 }, (_, i) =>
    `[${new Date(Date.now() - (120 - i) * 1000).toISOString()}] Step ${i + 1}: ${
      i % 7 === 0 ? 'ERROR: something went wrong at this step' :
      i % 3 === 0 ? 'WARN: retrying operation' :
      'INFO: completed successfully'
    }`
  );
  return {
    id,
    status: id % 2 === 0 ? 'success' : 'failed',
    startedAt: new Date(Date.now() - 60_000).toLocaleString(),
    duration: 4321 + id * 17,
    logs,
  };
}

const SAMPLE_RUNS = [makeSampleRun(1), makeSampleRun(2), makeSampleRun(3)];

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const App = () => {
  const [message, setMessage] = useState('...loading');

  // Fix: add [] so the fetch runs only once on mount, not on every render.
  useEffect(() => {
    async function fetchData() {
      try {
        const data = await (await fetch('/api')).json();
        setMessage(data.message);
      } catch (err) {
        setMessage(err.message);
      }
    }
    fetchData();
  }, []); // <-- empty array prevents infinite re-fetch loop

  // Runs page state
  const [selectedRun, setSelectedRun] = useState(SAMPLE_RUNS[0]);
  const [forensicOpen, setForensicOpen] = useState(false);

  // Stable callbacks so RunDetail / ForensicView never re-render due to new
  // function references being created on each App render.
  const handleOpenForensic = useCallback(() => setForensicOpen(true), []);
  const handleCloseForensic = useCallback(() => setForensicOpen(false), []);

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" style={{ height: '60px' }} />
        <p style={{ fontSize: '0.9rem', color: '#aaa' }}>{message}</p>
      </header>

      <main style={{ padding: '24px', textAlign: 'left' }}>
        <h1>Runs</h1>

        {/* Run list */}
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {SAMPLE_RUNS.map(run => (
            <li key={run.id}>
              <button
                data-testid={`run-list-item-${run.id}`}
                onClick={() => { setSelectedRun(run); setForensicOpen(false); }}
                style={{
                  padding: '6px 14px',
                  background: selectedRun.id === run.id ? '#0074d9' : '#eee',
                  color: selectedRun.id === run.id ? '#fff' : '#333',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Run #{run.id}
              </button>
            </li>
          ))}
        </ul>

        {/* Run detail + forensic panel */}
        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', alignItems: 'flex-start' }}>
          <div style={{ flex: '0 0 280px' }}>
            <RunDetail run={selectedRun} onOpenForensic={handleOpenForensic} />
          </div>

          {forensicOpen && (
            <div style={{ flex: '1 1 auto', minWidth: 0 }}>
              <ForensicView run={selectedRun} onClose={handleCloseForensic} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
