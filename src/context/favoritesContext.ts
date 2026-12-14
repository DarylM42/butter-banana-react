import { createContext } from "react";

export interface FavoritesContextValue {
    favoriteIds: number[]; // the signed-in user's favorite treat IDs ([] when signed out)
    isLoading: boolean;
    error: string | null; // couldn't load the list
    reload: () => void;
    isFavorite: (treatId: number) => boolean;
    toggleFavorite: (treatId: number) => Promise<void>; // throws if saving failed (heart is already switched back)
}

export const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);
