import { useState } from "react";
import type { CategoryFilterValue } from "../../types";
import { CATEGORIES } from "../../data/treats";
import { useTreats } from "../../hooks/useTreats";
import CategoryFilter from "./CategoryFilter";
import TreatCard from "./TreatCard";

export default function Menu() {
  const { treats, isLoading, error } = useTreats();

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterValue>("All");

  const visibleTreats =
    selectedCategory === "All" ? treats : treats.filter((treat) => treat.category === selectedCategory);

  const categoryCounts = CATEGORIES.map((name) => ({
    name,
    count: treats.filter((treat) => treat.category === name).length,
  }));

  return (
  <div className="flex flex-col gap-space-lg">
    <header className="space-y-2">
      <span className="font-label-sm text-label-sm text-secondary uppercase">Our Oven Menu</span>
      <h1 className="font-headline-lg text-headline-lg text-primary">Baked Delights</h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant">
        Look through our delicious menu options. Baked fresh in small batches.
      </p>
    </header>

    {isLoading ? (
      <p className="font-body-md text-body-md text-on-surface-variant">Loading the menu...</p>
    ) : error ? (
      <p role="alert" className="font-body-md text-body-md text-error">{error}</p>
    ) : (
      <>
        <CategoryFilter
          categories={categoryCounts}
          totalCount={treats.length}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {visibleTreats.length === 0 ? (
          <p className="font-body-md text-body-md text-on-surface-variant">No treats in this category yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {visibleTreats.map((treat) => (
              <TreatCard key={treat.id} treat={treat} />
            ))}
          </div>
        )}
      </>
    )}
  </div>
  );
}

