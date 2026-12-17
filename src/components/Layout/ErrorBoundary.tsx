import { Component, type ReactNode } from "react";

// If anything inside crashes while drawing, show this instead of a blank white page.
// React only supports this in a class component; there's no hook for it.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (!this.state.hasError) return this.props.children;

        return (
            <div role="alert" className="flex flex-col items-center text-center gap-space-md py-space-xl px-6">
                <h1 className="font-headline-lg text-headline-lg text-primary">Something went wrong</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant">
                    Sorry about that! Reloading the page usually fixes it.
                </p>
                <div className="flex flex-wrap justify-center gap-space-sm">
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                    >
                        Reload the page
                    </button>
                    {/* A plain <a>, not <Link>: it still works if the router itself crashed */}
                    <a
                        href="/"
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Go to the front page
                    </a>
                </div>
            </div>
        );
    }
}