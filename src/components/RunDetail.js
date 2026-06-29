import React from 'react';

/**
 * RunDetail – displays summary info for a single run.
 *
 * Wrapped with React.memo so it only re-renders when its own props change,
 * not when the parent toggles ForensicView open/closed.
 */
const RunDetail = React.memo(function RunDetail({ run, onOpenForensic }) {
  if (!run) return null;

  return (
    <div className="run-detail" data-testid="run-detail">
      <h2 className="run-detail__title">Run #{run.id}</h2>
      <dl className="run-detail__meta">
        <dt>Status</dt>
        <dd data-testid="run-status">{run.status}</dd>
        <dt>Started</dt>
        <dd>{run.startedAt}</dd>
        <dt>Duration</dt>
        <dd>{run.duration}ms</dd>
      </dl>
      <button
        className="run-detail__forensic-btn"
        onClick={onOpenForensic}
        data-testid="open-forensic-btn"
      >
        Open Forensic View
      </button>
    </div>
  );
});

export default RunDetail;
