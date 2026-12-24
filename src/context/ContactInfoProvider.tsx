import { useEffect, useState, type ReactNode } from "react";
import type { ContactInfo } from "../types";
import { fetchContactInfo } from "../services/contactInfo";
import { ContactInfoContext } from "./contactInfoContext";

// The footer is on every page, so the details load once here and are shared
export function ContactInfoProvider({ children }: { children: ReactNode }) {
    const [info, setInfo] = useState<ContactInfo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadContactInfo() {
            try {
                const data = await fetchContactInfo(controller.signal);
                if (!controller.signal.aborted) setInfo(data);
            } catch (err) {
                if (controller.signal.aborted) return; // we cancelled it on purpose
                console.error(err);
                setError("Sorry, we couldn't load our contact details right now.");
            }
        }

        loadContactInfo();
        return () => controller.abort();
    }, [requestId]);

    function reload () {
        setError(null);
        setRequestId((id) => id + 1);
    }

    // Like reload, but the caller can wait until the new details are here
    async function refresh() {
        try {
            setInfo(await fetchContactInfo());
        } catch (err) {
            console.error(err);
            reload(); // one more try; this one shows the error if it fails too
        }
    }

    return (
        <ContactInfoContext.Provider value={{ info, error, refresh, reload }}>{children}</ContactInfoContext.Provider>
    );
}