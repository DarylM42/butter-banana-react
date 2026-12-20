// Turns what someone typed into a number, or null if it isn't valid.
// (Number("") is 0 and Number("5abc") is NaN, so the text is checked first.)

// "12", "12.5", "12.50", or "$12.50": more than 0, up to 9999.99
export function parsePrice(text: string): number | null {
    const cleaned = text.trim().replace(/^\$/, "");
    if (!/^\d{1,4}(\.\d{1,2})?$/.test(cleaned)) return null;
    const price = Number(cleaned);
    return price > 0 ? price : null;
}

// Whole number from 0 to 9999
export function parseStock(text: string): number | null {
    const cleaned = text.trim();
    return /^\d{1,4}$/.test(cleaned) ? Number(cleaned) : null;
}