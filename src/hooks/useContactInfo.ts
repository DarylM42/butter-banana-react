import { useContext } from "react";
import { ContactInfoContext } from "../context/contactInfoContext";

export function useContactInfo() {
    const context = useContext(ContactInfoContext);
    if (!context) {
        throw new Error("useContactInfo must be used inside <ContactInfoProvider>");
    }
    return context;
}