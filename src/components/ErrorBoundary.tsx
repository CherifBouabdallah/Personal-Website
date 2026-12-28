import { Component, type ReactNode } from "react";

/** Last resort: a page that crashes shows a way out instead of a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center gap-8 bg-theme-bg px-6 text-center text-theme-text">
        <h1 className="font-maghfirea text-5xl">Something broke</h1>
        <a href="/" className="border-b border-theme-text/40 pb-1 font-mono text-xs uppercase tracking-widest hover:border-theme-text">
          Reload the site
        </a>
      </main>
    );
  }
}
