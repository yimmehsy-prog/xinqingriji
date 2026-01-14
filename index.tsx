
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Explicitly define interfaces for Props and State to resolve TypeScript errors in the class component
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: any;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    // Initializing state with correct types
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Application Error:", error, errorInfo);
  }

  render() {
    // Correctly accessing state property after interface definition
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'sans-serif', marginTop: '50px' }}>
          <h1 style={{ color: '#ef4444', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
            哎呀，出错了
          </h1>
          <p style={{ color: '#4b5563', marginBottom: '20px' }}>
            应用遇到了一些问题，无法正常加载。
          </p>
          <div style={{ marginBottom: '20px', padding: '10px', background: '#f3f4f6', borderRadius: '8px', display: 'inline-block', textAlign: 'left', maxWidth: '100%', overflowX: 'auto' }}>
            <code style={{ color: '#dc2626', fontSize: '0.875rem' }}>
              {this.state.error?.message || '未知错误'}
            </code>
          </div>
          <br />
          <button 
            onClick={() => window.location.reload()}
            style={{ 
              padding: '10px 24px', 
              background: '#6366f1', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            刷新页面
          </button>
        </div>
      );
    }

    // Correctly accessing props property after interface definition
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
