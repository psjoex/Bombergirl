import './vkInit';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    errorStack: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || String(error) || 'Неизвестная ошибка приложения',
      errorStack: error?.stack || '',
    };
  }

  public componentDidCatch(error: Error): void {
    // eslint-disable-next-line no-console
    console.error('Critical UI Error:', error);
  }

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            width: '100%',
            backgroundColor: '#070A12',
            color: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '560px',
              width: '100%',
              backgroundColor: '#0F172A',
              border: '1px solid rgba(244, 63, 94, 0.5)',
              borderRadius: '16px',
              padding: '24px',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#FB7185', marginBottom: '8px' }}>
              Произошла критическая ошибка
            </div>
            <div style={{ fontSize: '14px', color: '#E2E8F0', marginBottom: '12px', wordBreak: 'break-word' }}>
              {this.state.errorMessage}
            </div>
            {this.state.errorStack && (
              <pre
                style={{
                  fontSize: '11px',
                  color: '#94A3B8',
                  backgroundColor: '#020617',
                  padding: '12px',
                  borderRadius: '8px',
                  overflowX: 'auto',
                  maxHeight: '220px',
                  margin: '0 0 16px',
                }}
              >
                {this.state.errorStack}
              </pre>
            )}
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '', errorStack: '' })}
              style={{
                backgroundColor: '#22D3EE',
                color: '#020617',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 18px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Попробовать снова
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
