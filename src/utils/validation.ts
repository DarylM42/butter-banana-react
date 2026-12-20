// Form checks shared by sign-up, checkout and contact
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// US phone numbers in any format, as long as there are 10 digits
export function isValidPhone(phone: string): boolean {
    const digits = phone.replace(/\D/g, ""); // only the numbers
    return digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
}

export const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
