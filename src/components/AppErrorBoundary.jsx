import React from 'react';
import { Link } from 'react-router-dom';
import Stamp from '@/components/toybox/Stamp';

// A broken screen shows a comic retry card instead of a frozen app.
export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('[PAGE_CRASH]', error);
  }

  reset = () => this.setState({ failed: false });

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="min-h-[70vh] px-5 py-10 flex items-center justify-center">
        <div className="toy-card p-5 w-full max-w-sm text-center">
          <div className="flex justify-center mb-3">
            <Stamp state="buffering" />
          </div>
          <h2 className="toy-font text-lg font-extrabold" style={{ color: 'var(--toy-cream)' }}>
            This screen stalled.
          </h2>
          <p className="text-[12px] mt-1.5" style={{ color: 'var(--toy-ink-soft)' }}>
            Not your fault, and nothing was lost. Give it another nudge.
          </p>
          <div className="flex flex-col gap-2 mt-4">
            <button
              type="button"
              onClick={this.reset}
              className="toy-press min-h-[44px] toy-font font-extrabold text-[13px] no-tap-highlight"
              style={{ background: 'var(--toy-spring)', color: '#12200F', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
            >
              Try this screen again
            </button>
            <Link
              to="/for-you"
              onClick={this.reset}
              className="toy-press min-h-[44px] flex items-center justify-center toy-font font-extrabold text-[13px] no-tap-highlight"
              style={{ background: 'var(--toy-cream)', color: '#1E1626', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
            >
              Back to For You
            </Link>
          </div>
        </div>
      </div>
    );
  }
}