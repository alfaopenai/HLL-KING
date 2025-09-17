import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] flex items-center justify-center p-4 bg-gray-900 safe-pb">
          <div className="text-center">
            <div className="bg-gray-800 p-8 rounded-lg max-w-md border border-gray-700">
              <h1 className="text-2xl font-bold text-red-400 mb-4">
                משהו השתבש
              </h1>
              <p className="text-gray-300 mb-4">
                אירעה שגיאה בלתי צפויה. אנא נסה לרענן את הדף.
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={this.handleRetry}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  נסה שוב
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  רענן דף
                </button>
              </div>
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-4 text-left text-sm text-gray-400">
                  <summary className="cursor-pointer">פרטי השגיאה (פיתוח)</summary>
                  <pre className="mt-2 p-2 bg-gray-800 rounded overflow-auto">
                    {this.state.error && this.state.error.toString()}
                    <br />
                    {this.state.errorInfo && this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
