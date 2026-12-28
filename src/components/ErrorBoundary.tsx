import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'অপ্রত্যাশিত ত্রুটি ঘটেছে।',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Gangchil ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.32),#04051A_70%)] text-slate-100 flex items-center justify-center p-6">
          <div className="glass-panel max-w-md w-full rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-2">
              সাময়িক সমস্যা হয়েছে
            </h1>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              পেজটি লোড করতে গিয়ে একটি ত্রুটি পাওয়া গেছে। অনুগ্রহ করে রিলোড দিয়ে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              পেজ রিলোড করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
