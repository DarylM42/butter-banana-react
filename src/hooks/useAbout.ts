import { useEffect, useState } from "react";
import type { AboutInfo } from "../types";
import { fetchAbout } from "../services/about";

// Loads the About page's text and photo. Only two pages need it
// (About and its edit form), so it's a plain hook, not a Provider.
export function useAbout() {
    const [about, setAbout] = useState<AboutInfo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadAbout() {
            try {
                const data = await fetchAbout(controller.signal);
                if (!controller.signal.aborted) setAbout(data);
            } catch (err) {
                if (controller.signal.aborted) return; // we cancelled it on purpose
                console.error(err);
                setError("Sorry, we couldn't load this page right now.");
            }
        }

        loadAbout();
        return () => controller.abort();
    }, [requestId]);

    function reload() {
        setError(null);
        setRequestId((id) => id + 1);
    }

    return { about, error, reload }; // neither one yet = still loading
}