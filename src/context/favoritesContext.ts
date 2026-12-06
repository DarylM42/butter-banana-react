import { createContext } from "react";

export interface FavoritesContextValue {
    favoriteIds: number[]; // the signed-in user's favorite treat IDs ([] when signed out)
    isFavorite: (treatId: number) => boolean;
    toggleFavorite: (treatId: number) => void;
}

export const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);
