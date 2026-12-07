// Order ID's are long UUIDS; customers see the first 8 characters, e.g. "#3F9A1C2B"
export function formatOrderNumber(id: string): string {
    return `#${id.slice(0, 8).toUpperCase()}`;
}