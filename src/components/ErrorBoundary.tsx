import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#17191C] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2DFD7] p-8 space-y-4">
            <h1 className="font-display text-3xl font-semibold text-[#114232]">
              Something interrupted your request
            </h1>
            <p className="text-sm text-[#5A5F66] leading-relaxed">
              We could not complete this action right now. Please refresh the
              page or try again in a moment.
            </p>
            {this.state.message && (
              <p className="text-xs font-mono text-[#5A5F66] bg-[#F1EFEA] p-3 break-words">
                {this.state.message.slice(0, 240)}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#114232] text-[#FAF9F6] text-sm font-medium hover:bg-[#0B2E22] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
