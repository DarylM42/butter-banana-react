import { useTreats } from "../../hooks/useTreats";
import TreatCard from "../Menu/TreatCard";
import TreatsError from "../Menu/TreatsError";

export default function BakersPick() {
  const { treats, isLoading, error } = useTreats();

  if (isLoading) {
    return <div aria-hidden="true" className="animate-pulse h-full min-h-96 bg-surface-container-high rounded-2xl" />;
  }
  if (error) return <TreatsError />;

  // Set in the database: is_featured is true for at most one treat
  const treat = treats.find((t) => t.isFeatured);

  // No pick right now? Show nothing
  if (!treat) return null;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-space-lg items-center bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
      <div className="flex flex-col gap-space-sm">
        <span className="font-label-sm text-label-sm text-secondary uppercase">Baker's Pick</span>
        <h2 className="font-headline-lg text-headline-lg text-primary">{treat.name}</h2>
        {treat.featuredNote && (
          <>
            <blockquote className="border-l-4 border-secondary-container pl-space-md">
              <p className="font-body-lg text-body-lg italic text-on-surface-variant">"{treat.featuredNote}"</p>
            </blockquote>
            <span className="font-label-md text-label-md text-primary">— Adri</span>
          </>
        )}
      </div>

      {/* Reuse the menu card: picture, price, stock badge, heart and cart buttons for free */}
      <TreatCard treat={treat} />
    </section>
  );
}