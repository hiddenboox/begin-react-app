import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
import RunDetail from './components/RunDetail';
import ForensicView from './components/ForensicView';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function makeFakeRun(overrides = {}) {
  return {
    id: 1,
    status: 'success',
    startedAt: '2026-06-29 11:41:34',
    duration: 4321,
    logs: Array.from({ length: 150 }, (_, i) => `Line ${i + 1}: log entry`),
    ...overrides,
  };
}

// Silence the fetch call in App
beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ json: () => Promise.resolve({ message: 'ok' }) })
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// App smoke test
// ---------------------------------------------------------------------------
it('renders without crashing', () => {
  const div = document.createElement('div');
  act(() => { require('react-dom').render(<App />, div); });
  require('react-dom').unmountComponentAtNode(div);
});

// ---------------------------------------------------------------------------
// RunDetail
// ---------------------------------------------------------------------------
describe('RunDetail', () => {
  it('renders run metadata', () => {
    const run = makeFakeRun();
    render(<RunDetail run={run} onOpenForensic={() => {}} />);
    expect(screen.getByTestId('run-detail')).toBeTruthy();
    expect(screen.getByTestId('run-status').textContent).toBe('success');
    expect(screen.getByTestId('open-forensic-btn')).toBeTruthy();
  });

  it('calls onOpenForensic when button clicked', () => {
    const fn = jest.fn();
    const run = makeFakeRun();
    render(<RunDetail run={run} onOpenForensic={fn} />);
    fireEvent.click(screen.getByTestId('open-forensic-btn'));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when run is null', () => {
    const { container } = render(<RunDetail run={null} onOpenForensic={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// ForensicView – scroll & stability
// ---------------------------------------------------------------------------
describe('ForensicView', () => {
  it('renders the forensic panel with all log lines', () => {
    const run = makeFakeRun();
    render(<ForensicView run={run} onClose={() => {}} />);
    expect(screen.getByTestId('forensic-view')).toBeTruthy();
    expect(screen.getByTestId('forensic-scroll')).toBeTruthy();
    // spot-check first and last lines
    expect(screen.getByTestId('log-line-0')).toBeTruthy();
    expect(screen.getByTestId(`log-line-${run.logs.length - 1}`)).toBeTruthy();
  });

  it('scroll container has overflow-y:auto style for long content', () => {
    const run = makeFakeRun();
    render(<ForensicView run={run} onClose={() => {}} />);
    const scrollEl = screen.getByTestId('forensic-scroll');
    expect(scrollEl.style.overflowY).toBe('auto');
    expect(scrollEl.style.maxHeight).toBeTruthy();
  });

  it('calls onClose when close button clicked', () => {
    const fn = jest.fn();
    const run = makeFakeRun();
    render(<ForensicView run={run} onClose={fn} />);
    fireEvent.click(screen.getByTestId('close-forensic-btn'));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when run is null', () => {
    const { container } = render(<ForensicView run={null} onClose={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Integration – RunDetail stays stable when ForensicView opens/closes
// ---------------------------------------------------------------------------
describe('Runs page integration', () => {
  it('shows RunDetail and no ForensicView initially', () => {
    render(<App />);
    expect(screen.getByTestId('run-detail')).toBeTruthy();
    expect(screen.queryByTestId('forensic-view')).toBeNull();
  });

  it('opens ForensicView without unmounting RunDetail', () => {
    render(<App />);
    const detailBefore = screen.getByTestId('run-detail');
    fireEvent.click(screen.getByTestId('open-forensic-btn'));
    const detailAfter = screen.getByTestId('run-detail');
    // Same DOM node – RunDetail was not remounted
    expect(detailBefore).toBe(detailAfter);
    expect(screen.getByTestId('forensic-view')).toBeTruthy();
  });

  it('closes ForensicView and RunDetail remains', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('open-forensic-btn'));
    fireEvent.click(screen.getByTestId('close-forensic-btn'));
    expect(screen.queryByTestId('forensic-view')).toBeNull();
    expect(screen.getByTestId('run-detail')).toBeTruthy();
  });
});
