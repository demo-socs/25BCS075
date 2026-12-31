import React from 'react';

/**
 * Safety net preventing blank screens if corrupted data or an unexpected
 * runtime error occurs on any device.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleRecover = () => {
    this.setState({ hasError: false });
  };

  handleSafeReset = () => {
    try {
      localStorage.removeItem('clockwise_kids_state_v1');
    } catch {
      // Ignore storage errors
    }
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: '#FBF8FF',
            fontFamily: 'Fredoka, ui-rounded, system-ui, sans-serif',
            textAlign: 'center',
            color: '#3B3355',
          }}
        >
          <div
            style={{
              maxWidth: 340,
              background: '#FFFFFF',
              padding: 26,
              borderRadius: 28,
              border: '3px solid #DDD6FE',
              boxShadow: '0 8px 24px rgba(124, 58, 237, 0.14)',
            }}
          >
            <div style={{ fontSize: 52, marginBottom: 8 }}>🕰️💛</div>
            <h1 style={{ margin: '0 0 8px', fontSize: 22 }}>Oops! Ticky paused</h1>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: '#635B80', fontWeight: 600 }}>
              Something unexpected happened, but your app is safe. Tap below to continue!
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                onClick={this.handleRecover}
                style={{
                  padding: '12px 18px',
                  borderRadius: 18,
                  border: 'none',
                  background: '#7C3AED',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={this.handleSafeReset}
                style={{
                  padding: '10px 18px',
                  borderRadius: 18,
                  border: '2px solid #FBCFE8',
                  background: '#FCE7F3',
                  color: '#831843',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Repair Saved Data
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
