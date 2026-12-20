import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { SavedMessage } from "../../types";
import { fetchMessages } from "../../services/adminMessages";
import LoadError from "../Layout/LoadError";
import AdminMessageCard from "./AdminMessageCard";

// Admin only. /admin/messages
export default function ManageMessages() {
    const [messages, setMessages] = useState<SavedMessage[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);
    const [newestFirst, setNewestFirst] = useState(false); // false = whoever has waited longest is on top

    useEffect(() => {
        const controller = new AbortController();

        async function loadMessages() {
            try {
                const data = await fetchMessages(controller.signal);
                if (!controller.signal.aborted) setMessages(data);
            } catch (err) {
                if (controller.signal.aborted) return; // we cancelled it on purpose
                console.error(err);
                setError("Sorry, we couldn't load the messages.");
            }
        }

        loadMessages();
        return () => controller.abort();
    }, [requestId]);

    function reload() {
        setError(null);
        setRequestId((id) => id + 1);
    }

    // Keeps the list on screen in step with the saved change
    function handleChanged(changed: SavedMessage) {
        setMessages((list) => list && list.map((message) => (message.id === changed.id ? changed : message)));
    }

    function renderList(list: SavedMessage[]) {
        return (
            <ul className="flex flex-col gap-space-md">
                {list.map((message) => (
                    <AdminMessageCard key={message.id} message={message} onChanged={handleChanged} />
                ))}
            </ul>
        );
    }

    // Messages arrive newest first. Sorting a copy keeps the original state unchanged,
    // because reverse() flips the array it's called on.
    const sorted = [...(messages ?? [])];
    if (!newestFirst) sorted.reverse();
    const unanswered = sorted.filter((message) => !message.isAnswered);
    const answered = sorted.filter((message) => message.isAnswered);

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="flex flex-wrap items-end justify-between gap-space-md">
                <div className="space-y-2">
                    <Link to="/admin" className="font-label-md text-label-md text-secondary hover:underline">
                        ← Manage Menu
                    </Link>
                    <h1 className="font-headline-lg text-headline-lg text-primary">Messages</h1>
                </div>
                <div className="flex flex-wrap gap-space-sm">
                    <button
                        type="button"
                        onClick={() => setNewestFirst(!newestFirst)}
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Sort: {newestFirst ? "Newest first" : "Oldest first"}
                    </button>
                    <button
                        type="button"
                        onClick={reload}
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Refresh
                    </button>
                </div>
            </header>

            {error ? (
                <LoadError message={error} onRetry={reload} />
            ) : !messages ? (
                <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading the messages...</p>
            ) : (
                <>
                    <section className="flex flex-col gap-space-sm">
                        <h2 className="font-headline-sm text-headline-sm text-primary">New ({unanswered.length})</h2>
                        {unanswered.length > 0 ? renderList(unanswered) : (
                            <p className="font-body-md text-body-md text-on-surface-variant">No new messages. All caught up!</p>
                        )}
                    </section>
                    {answered.length > 0 && (
                        <section className="flex flex-col gap-space-sm">
                            <h2 className="font-headline-sm text-headline-sm text-primary">Answered ({answered.length})</h2>
                            {renderList(answered)}
                        </section>
                    )}
                </>
            )}
        </div>
    );
}