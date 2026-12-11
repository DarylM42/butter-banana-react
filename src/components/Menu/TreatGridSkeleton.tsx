// Placeholder cards, about the same shape as TreatCard, shown while the menu loads
export default function TreatGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div role="status" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            <span className="sr-only">Loading treats...</span>
            {Array.from({ length: count }, (_, index) => (
                <div
                    key={index}
                    aria-hidden="true"
                    className="animate-pulse flex flex-col gap-space-sm bg-surface-container-lowest rounded-2xl p-space-md shadow-sm"
                >
                    <div className="aspect-[4/3] rounded-xl bg-surface-container-high" />
                    <div className="h-3 w-1/3 rounded-full bg-surface-container-high" />
                    <div className="h-6 w-3/4 rounded-full bg-surface-container-high" />
                    <div className="h-6 w-1/4 rounded-full bg-surface-container-high mt-space-md" />
                    <div className="h-11 rounded-xl bg-surface-container-high" />
                </div>
            ))}
        </div>
    );
}