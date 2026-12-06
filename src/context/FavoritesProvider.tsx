import { useState, type ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { readJson, writeJson } from "../utils/storage";
import { FavoritesContext } from "./favoritesContext";

const FAVORITES_KEY = "bb-favorites";

// Saved as { [userId]: [treatIds] } so each user on this browser has their own list
type FavoritesByUser = Record<string, number[]>;

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [byUser, setByUser] = useState<FavoritesByUser>(() => readJson<FavoritesByUser>(FAVORITES_KEY, {}));

    // The current user's list (nobody signed in = no favorites)
    const favoriteIds = user ? byUser[user.id] ?? [] : [];

    function isFavorite(treatId: number) {
        return favoriteIds.includes(treatId);
    }

    function toggleFavorite(treatId: number) {
        if (!user) return; // the heart button sends signed-out users to sign in first

        const updateIds = isFavorite(treatId)
            ? favoriteIds.filter((id) => id !== treatId) // remove
            : [...favoriteIds, treatId]; // add

        const updated = { ...byUser, [user.id]: updateIds }; // new object never mutate state
        setByUser(updated);
        writeJson(FAVORITES_KEY, updated);
    }

    return (
        <FavoritesContext.Provider value={{ favoriteIds, isFavorite, toggleFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
}
