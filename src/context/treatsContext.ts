import { createContext } from "react";
import type { Treat } from "../types";

export interface TreatsContextValue {
    treats: Treat[]; // [] while loading or after an error, so check those first
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>; // same as reload, but you can wait for it (admin page, after saving)
    reload: () => void; // fetch again ("Try again" button)
}

export const TreatsContext = createContext<TreatsContextValue | undefined>(undefined);
