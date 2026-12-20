import { Link } from "react-router-dom";
import { useTreats } from "../../hooks/useTreats";
import { useFavorites } from "../../hooks/useFavorites";
import TreatCard from "../Menu/TreatCard";
import TreatGridSkeleton from "../Menu/TreatGridSkeleton";
import TreatsError from "../Menu/TreatsError";

// Signed-in only
export default function Favorites() {
    const { treats, isLoading, error } = useTreats();
    const { favoriteIds, isLoading: favoritesLoading, error: favoritesError, reload } = useFavorites();

    // Favorites only store IDs, so the full treats are looked up here
    const favoriteTreats = treats.filter((treat) => favoriteIds.includes(treat.id));

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="space-y-2">
                <span className="font-label-sm text-label-sm text-secondary uppercase">Saved for later</span>
                <h1 className="font-headline-lg text-headline-lg text-primary">Your Favorites</h1>
            </header>

            {isLoading || favoritesLoading ? (
                <TreatGridSkeleton count={3} />
            ) : error ? (
                <TreatsError />
            ) : favoritesError ? (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-space-sm bg-error-container text-on-error-container rounded-xl px-4 py-3">
                    <p className="font-body-md text-body-md">{favoritesError}</p>
                    <button
                        type="button"
                        onClick={reload}
                        className="px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors"
                    >
                        Try again
                    </button>
                </div>
            ) : favoriteTreats.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm flex flex-col items-start gap-space-sm">
                    <p className="font-body-lg text-body-lg text-on-surface-variant">
                        No favorites yet. Tap the heart on any treat to save it here.
                    </p>
                    <Link
                        to="/menu"
                        className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                    >
                        Browse the menu
                    </Link>
                </div>    
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
                    {favoriteTreats.map((treat) => (
                        <TreatCard key={treat.id} treat={treat} />
                    ))}
                </div>
            )}
        </div>
    );
}