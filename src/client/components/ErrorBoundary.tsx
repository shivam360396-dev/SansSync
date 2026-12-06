import React from 'react';

type State = {
  hasError: boolean;
  message: string;
};

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public override state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  public override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('SansSync ErrorBoundary caught:', error, info);
  }

  public override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center w-screen h-screen bg-[#050a18] text-slate-100 p-6 text-center">
          <div className="max-w-md rounded-xl border border-rose-500/40 bg-slate-900/95 p-6 shadow-2xl">
            <h1 className="text-xl font-bold text-rose-400 mb-2">SANSSYNC — Runtime Error</h1>
            <p className="text-sm text-slate-300 mb-4">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
