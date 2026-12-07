import { BAKERS_PICK } from "../../data/treats";
import { useTreats } from "../../hooks/useTreats";
import TreatCard from "../Menu/TreatCard";

export default function BakersPick() {
  const { treats } = useTreats();

  // We only store the ID, so look up the full treat (like Favorites does)
  const treat = treats.find((t) => t.id === BAKERS_PICK.treatId);

  // ID not on the menu anymore? Show nothing rather than a broken card
  if (!treat) return null;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-space-lg items-center bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
      <div className="flex flex-col gap-space-sm">
        <span className="font-label-sm text-label-sm text-secondary uppercase">Baker's Pick</span>
        <h2 className="font-headline-lg text-headline-lg text-primary">{treat.name}</h2>
        <blockquote className="border-l-4 border-secondary-container pl-space-md">
          <p className="font-body-lg text-body-lg italic text-on-surface-variant">"{BAKERS_PICK.note}"</p>
        </blockquote>
        <span className="font-label-md text-label-md text-primary">— Adri</span>
      </div>

      {/* Reuse the menu card: picture, price, stock badge, heart and cart buttons for free */}
      <TreatCard treat={treat} />
    </section>
  );
}
