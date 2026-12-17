interface LoadErrorProps {
    message: string;
    onRetry: () => void;
}

// "Couldn't load" message with a Try again button
export default function LoadError({ message, onRetry }: LoadErrorProps) {
    return (
        <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-space-sm bg-error-container text-on-error-container rounded-xl px-4 py-3"
        >
            <p className="font-body-md text-body-md">{message}</p>
            <button
                type="button"
                onClick={onRetry}
                className="px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors"
            >
                Try again
            </button>
        </div>
    );
}