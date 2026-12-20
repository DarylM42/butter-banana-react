import { createContext } from "react";
import type { Treat } from "../types";

export interface TreatsContextValue {
    treats: Treat[]; // also [] while loading or after an error
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>; // like reload, but can be awaited (admin page, after saving)
    reload: () => void; // fetches again ("Try again" button)
}

export const TreatsContext = createContext<TreatsContextValue | undefined>(undefined);
