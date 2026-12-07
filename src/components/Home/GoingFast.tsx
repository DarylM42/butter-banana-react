import { Link } from "react-router-dom";
import { BAKERS_PICK, LOW_STOCK_LIMIT } from "../../data/treats";
import { useTreats } from "../../hooks/useTreats";
import TreatCard from "../Menu/TreatCard";

const MAX_SHOWN = 3; // one row on desktop

export default function GoingFast() {
  const { treats } = useTreats();

  // Derived: in stock but low, fewest left first. Skip the Baker's Pick (it's already shown above).
  // .filter() makes a new array, so .sort() won't reorder the original treats list.
  const goingFast = treats
    .filter((t) => t.stock > 0 && t.stock <= LOW_STOCK_LIMIT && t.id !== BAKERS_PICK.treatId)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, MAX_SHOWN);

  // Nothing running low? Hide the whole section
  if (goingFast.length === 0) return null;

  return (
    <section className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-end justify-between gap-space-sm">
        <div className="space-y-1">
          <span className="font-label-sm text-label-sm text-secondary uppercase">Get them while they last</span>
          <h2 className="font-headline-md text-headline-md text-primary">Going Fast</h2>
        </div>
        <Link to="/menu" className="font-label-md text-label-md text-secondary hover:underline">
          See the full menu
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {goingFast.map((treat) => (
          <TreatCard key={treat.id} treat={treat} />
        ))}
      </div>
    </section>
  );
}
