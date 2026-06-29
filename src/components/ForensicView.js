import React from 'react';

/**
 * ForensicView – shows the full forensic log for a run.
 *
 * Key behaviours:
 *  - Scrollable: the log container uses overflow-y:auto with a fixed max-height
 *    so arbitrarily long content never overflows the viewport.
 *  - Stable: wrapped with React.memo so opening/interacting with this panel
 *    does not cause RunDetail (or sibling components) to re-render.
 */
const ForensicView = React.memo(function ForensicView({ run, onClose }) {
  if (!run) return null;

  return (
    <div className="forensic-view" data-testid="forensic-view">
      <div className="forensic-view__header">
        <h3>Forensic View – Run #{run.id}</h3>
        <button
          className="forensic-view__close-btn"
          onClick={onClose}
          data-testid="close-forensic-btn"
          aria-label="Close forensic view"
        >
          ✕
        </button>
      </div>

      {/* Scrollable log container */}
      <div
        className="forensic-view__scroll"
        data-testid="forensic-scroll"
        style={{
          overflowY: 'auto',
          maxHeight: '60vh',
          border: '1px solid #ccc',
          padding: '8px',
          fontFamily: 'monospace',
          fontSize: '13px',
          lineHeight: '1.5',
          background: '#1e1e1e',
          color: '#d4d4d4',
          borderRadius: '4px',
        }}
      >
        {run.logs.map((line, idx) => (
          <div key={idx} className="forensic-view__log-line" data-testid={`log-line-${idx}`}>
            <span style={{ color: '#888', marginRight: '8px', userSelect: 'none' }}>
              {String(idx + 1).padStart(4, ' ')}
            </span>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
});

export default ForensicView;
