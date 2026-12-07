// Shared form checks (signup, checkout and contact next)
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// US phone to accept any format as long as it has 10 digits
export function isValidPhone(phone: string): boolean {
    const digits = phone.replace(/\D/g, ""); // keep only the numbers
    return digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
}

export const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
