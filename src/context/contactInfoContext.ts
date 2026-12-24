import { createContext } from "react";
import type { ContactInfo } from "../types";

export interface ContactInfoContextValue {
    info: ContactInfo | null; // null while loading or after an error
    error: string | null;
    refresh: () => Promise<void>; // like reload, but can be awaited (after saving)
    reload: () => void; // fetches again ("Try again" button)
}

export const ContactInfoContext = createContext<ContactInfoContextValue | undefined>(undefined);
