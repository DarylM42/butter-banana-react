import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { addFavorite, fetchFavoriteIds, removeFavorite } from "../services/favorites";
import { FavoritesContext } from "./favoritesContext";

// Each piece of state remembers which user it belongs to. If someone else signs in,
// the old list simply doesn't match anymore, so nobody ever sees another person's hearts.
type Loaded = { userId: string; ids: number[] };
type LoadError = { userId: string; message: string };

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const userId = user?.id ?? null;

    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const [loadError, setLoadError] = useState<LoadError | null>(null);
    const [requestId, setRequestId] = useState(0); // a new number loads the list again
    const saving = useRef(new Set<number>()); // treats with a save still in progress

    // Derived for the current user (nothing gets stored twice)
    const favoriteIds = loaded && loaded.userId === userId ? loaded.ids: [];
    const error = loadError && loadError.userId === userId ? loadError.message : null;
    const isLoading = userId !== null && loaded?.userId !== userId && error === null;

    // Loads the list whenever the signed-in user changes (same pattern as TreatsProvider)
    useEffect(() => {
        if (!userId) return; // signed out: favoriteIds is already []
        const controller = new AbortController();

        fetchFavoriteIds(userId, controller.signal)
            .then((ids) => {
                if (!controller.signal.aborted) setLoaded({ userId, ids });
            })
            .catch((err) => {
                if (controller.signal.aborted) return;
                console.error(err);
                setLoadError({ userId, message: "Sorry, we couldn't load your favorites." });
            });

        return () => controller.abort();
    }, [userId, requestId]);

    function reload() {
        setLoadError(null);
        setLoaded(null);
        setRequestId((id) => id + 1);
    }

    function isFavorite(treatId: number) {
        return favoriteIds.includes(treatId);
    }

    // Adds or removes one treat in this user's list (a functional update, so quick taps
    // on different hearts each start from the newest list, not a stale copy)
    function setOne(forUserId: string, treatId: number, shouldBeFavorite: boolean) {
        setLoaded((prev) => {
            if (!prev || prev.userId !== forUserId) return prev;
            const others = prev.ids.filter((id) => id !== treatId);
            return { userId: forUserId, ids: shouldBeFavorite ? [...others, treatId] : others };
        });
    }

    // Optimistic: the heart changes first, then saves, and changes back if saving fails
    async function toggleFavorite(treatId: number) {
        if (!userId) return; // the heart button sends signed-out visitors to Sign In
        if (saving.current.has(treatId)) return; // double-taps are ignored until this one is saved

        const wasFavorite = favoriteIds.includes(treatId);
        saving.current.add(treatId);
        setOne(userId, treatId, !wasFavorite); // 1. the screen changes right away

        try {
            if (wasFavorite) await removeFavorite(userId, treatId); // 2. save
            else await addFavorite(userId, treatId);
        } catch (err) {
            setOne(userId, treatId, wasFavorite); // 3. failed, so back to how it was
            // A friendly message for the customer; "cause" keeps the real error for debugging
            throw new Error("Couldn't save your favorite. Please try again.", { cause: err });
        } finally {
            saving.current.delete(treatId);
        }
    }

    return (
        <FavoritesContext.Provider value={{ favoriteIds, isLoading, error, reload, isFavorite, toggleFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
}