import type { CategoryFilterValue, TreatCategory } from "../../types";

interface CategoryFilterProps {
    categories: { name: TreatCategory; count: number }[];
    totalCount: number;
    selected: CategoryFilterValue;
    onSelect: (value: CategoryFilterValue) => void; // parent owns the state; this just reports clicks
}

export default function CategoryFilter({ categories, totalCount, selected, onSelect }: CategoryFilterProps) {
    const options: { value: CategoryFilterValue; label: string }[] = [
        { value: "All", label: `All Bakes (${totalCount})` },
        ...categories.map((c) => ({ value: c.name, label: `${c.name} (${c.count})` })),
    ];

    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {options.map((option) => {
                const isActive = option.value === selected;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onSelect(option.value)}
                        aria-pressed={isActive}
                        className={`px-3.5 py-1.5 rounded-full font-label-md text-label-md whitespace-nowrap transition-colors ${
                            isActive
                                ? "bg-primary text-on-primary shadow-sm"
                                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                        }`}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}