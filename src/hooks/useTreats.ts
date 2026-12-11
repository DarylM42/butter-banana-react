import { useContext } from "react";
import { TreatsContext } from "../context/treatsContext";

export function useTreats() {
    const context = useContext(TreatsContext);
    if (!context) {
        throw new Error("useTreats must be used inside <TreatsProvider>");
    }
    return context;
}