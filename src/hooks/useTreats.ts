import { TREATS } from "../data/treats";
import type { Treat } from "../types";

interface UseTreatsResult {
    treats: Treat[];
    isLoading: boolean;
    error: string | null;
}

// The ONE place components get treats from.
// MOCK: returns local data instantly. With Supabase this becomes a useEffect fetch
// (like the Home quote), but the components that call useTreats() won't change.
export function useTreats(): UseTreatsResult {
    return { treats: TREATS, isLoading: false, error: null };
}
