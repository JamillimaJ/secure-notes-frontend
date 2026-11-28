import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="container">
          <div role="alert" className="banner banner-error">
            <strong>Something went wrong:</strong> {this.state.message}
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            Reset view
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
