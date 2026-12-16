import { useEffect, useState, type ReactNode } from "react";
import type { Treat } from "../types";
import { fetchTreats } from "../services/treats";
import { TreatsContext } from "./treatsContext";

// Loads the menu once and shares it, so every page uses the same data
// instead of each component sending its own request.
export function TreatsProvider({ children }: { children: ReactNode }) {
    const [treats, setTreats] = useState<Treat[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Same pattern as QuoteCard: fetch, and cancel on cleanup
    useEffect(() => {
        const controller = new AbortController();

        async function loadTreats() {
            try {
                const data = await fetchTreats(controller.signal);
                if (controller.signal.aborted) return;
                setTreats(data);
                setError(null);
            } catch (err) {
                if (controller.signal.aborted) return; // we cancelled it on purpose
                setError("Sorry, we couldn't load the menu right now.");
                console.error(err);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        }

        loadTreats();
        return () => controller.abort();
    }, [requestId]);    

    // First load or after an error: show "Loading...". If a menu is already on screen
    // (refreshing stock after an order), keep showing it until the new one arrives.
    function reload() {
        if (treats.length === 0) setIsLoading(true);
        setError(null);
        setRequestId((id) => id + 1);
    }

    // Like reload, but the caller can wait until the new menu is here
    async function refresh() {
        try {
            setTreats(await fetchTreats());
        } catch (err) {
            console.error(err);
            reload(); // try once more; this one shows the error if it fails too
        }
    }

    return (
        <TreatsContext.Provider value={{ treats, isLoading, error, reload, refresh }}>{children}</TreatsContext.Provider>
    );
}