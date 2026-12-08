import { Component, type ReactNode } from 'react';

interface State {
  failed: boolean;
}

/** If a micro frontend is down or fails to load, only that area breaks, not the whole shell. */
export default class RemoteBoundary extends Component<{ children: ReactNode }, State> {
  public state: State = { failed: false };

  public static getDerivedStateFromError(): State {
    return { failed: true };
  }

  public render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="error-box">
        <p>This section could not be loaded. Is the micro frontend running?</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}
