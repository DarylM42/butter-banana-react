// "2026-12-07T15:42:10.000Z" → "Dec 7, 2026, 3:42 PM" (in the customer's own time zone)
const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
});

export function formatDate(isoString: string): string {
    return dateFormatter.format(new Date(isoString));
}
