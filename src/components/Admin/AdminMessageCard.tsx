import { useState } from "react";
import type { SavedMessage } from "../../types";
import { setMessageAnswered } from "../../services/adminMessages";
import { formatDate } from "../../utils/formatDate";

interface AdminMessageCardProps {
    message: SavedMessage;
    onChanged: (message: SavedMessage) => void;
}

// One customer message on the admin Messages page
export default function AdminMessageCard({ message, onChanged }: AdminMessageCardProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Opens the admin's own email app, with the address and subject filled in
    const replyLink = `mailto:${message.email}?subject=${encodeURIComponent("Your message to Butter & Banana")}`;

    async function toggleAnswered() {
        setError(null);
        setIsSaving(true);
        try {
            await setMessageAnswered(message.id, !message.isAnswered);
        } catch (err) {
            console.error(err);
            setError("Couldn't save that. Please try again.");
            setIsSaving(false);
            return;
        }
        onChanged({ ...message, isAnswered: !message.isAnswered }); // moves to the other list
    }

    return (
        <li className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-sm min-w-0 wrap-break-word">
            <div className="flex flex-wrap items-center justify-between gap-space-sm">
                <h3 className="font-headline-sm text-headline-sm text-primary min-w-0">{message.name}</h3>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{formatDate(message.createdAt)}</span>
            </div>

            <p className="font-body-sm text-body-sm text-on-surface-variant">
                {message.email}
                {message.phone && (
                    <>
                        {" · "}
                        <a href={`tel:${message.phone}`} className="text-secondary hover:underline">{message.phone}</a>
                    </>
                )}
            </p>

            {/* whitespace-pre-line keeps the customer's line breaks */}
            <p className="font-body-md text-body-md text-on-surface whitespace-pre-line">{message.message}</p>

            <div className="flex flex-wrap gap-space-sm mt-space-xs">
                <a
                    href={replyLink}
                    aria-label={`Reply to ${message.name}`}
                    className="px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors"
                >
                    Reply
                </a>
                <button
                    type="button"
                    onClick={toggleAnswered}
                    disabled={isSaving}
                    className="px-4 py-2 rounded-full bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : message.isAnswered ? "Move back to new" : "Mark as answered"}
                </button>
            </div>

            {error && (
                <p role="alert" className="font-body-sm text-body-sm text-error">
                    {error}
                </p>
            )}
        </li>
    );
}
