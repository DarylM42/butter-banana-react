import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ContactInfo, HoursRow, SocialLink } from "../../types";
import { useContactInfo } from "../../hooks/useContactInfo";
import { updateContactInfo } from "../../services/contactInfo";
import { EMAIL_PATTERN, isValidPhone } from "../../utils/validation";
import FormField from "../Auth/FormField";
import LoadError from "../Layout/LoadError";

type Errors = { phone?: string; email?: string; replyTime?: string; hours?: string; socials?: string };

// Rows on screen get a key, so removing one doesn't mix up the boxes below it
type Keyed<T> = T & { key: string };
function withKey<T>(row: T): Keyed<T> {
    return { ...row, key: crypto.randomUUID() };
}

// "instagram.com/name" counts too; https:// is added for you
function toWebLink(text: string): string | null {
    const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`;
    try {
        const url = new URL(withProtocol);
        return url.hostname.includes(".") ? url.href : null;
    } catch {
        return null;
    }
}

// Admins only. /admin/contact
// Waits for the saved details, then shows the form (it fills itself in once, when it first appears).
export default function ContactInfoForm() {
    const { info, error, reload } = useContactInfo();

    if (error) return <LoadError message={error} onRetry={reload} />;
    if (!info) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
    }
    return <Form info={info} />;
}

function Form({ info }: { info: ContactInfo }) {
    const navigate = useNavigate();
    const { refresh } = useContactInfo();

    const [phone, setPhone] = useState(info.phone);
    const [email, setEmail] = useState(info.email);
    const [replyTime, setReplyTime] = useState(info.replyTime);
    const [deliveryArea, setDeliveryArea] = useState(info.deliveryArea);
    const [hours, setHours] = useState(() => info.hours.map(withKey));
    const [socials, setSocials] = useState(() => info.socials.map(withKey));

    const [errors, setErrors] = useState<Errors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitError(null);

        const cleanHours: HoursRow[] = hours.map((row) => ({ days: row.days.trim(), time: row.time.trim() }));
        const cleanSocials: SocialLink[] = socials.map((row) => ({
            name: row.name.trim(),
            url: toWebLink(row.url.trim()) ?? "",
        }));

        const found: Errors = {};
        if (!isValidPhone(phone)) found.phone = "Please enter a 10-digit phone number.";
        if (!EMAIL_PATTERN.test(email.trim())) found.email = "Please enter a valid email address.";
        if (!replyTime.trim()) found.replyTime = "Please enter how long replies usually take.";
        if (cleanHours.length === 0 || cleanHours.some((row) => !row.days || !row.time))
            found.hours = "Fill in both boxes on every row (or remove the row).";
        if (cleanSocials.some((row) => !row.name || !row.url))
            found.socials = "Each link needs a name and a working web address (or remove the row).";
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setIsSaving(true);
        try {
            await updateContactInfo({
                phone: phone.trim(),
                email: email.trim(),
                replyTime: replyTime.trim(),
                deliveryArea: deliveryArea.trim(),
                hours: cleanHours,
                socials: cleanSocials,
            });
        } catch (err) {
            console.error(err);
            setSubmitError("Couldn't save the contact info. Please try again.");
            setIsSaving(false);
            return;
        }

        await refresh(); // so the footer shows the new details too
        navigate("/contact");
    }

    return (
        <div className="max-w-2xl mx-auto w-full flex flex-col gap-space-lg">
            <header className="space-y-2">
                <Link to="/admin" className="font-label-md text-label-md text-secondary hover:underline">
                    ← Manage Menu
                </Link>
                <h1 className="font-headline-lg text-headline-lg text-primary">Edit Contact Info</h1>
            </header>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
            >
                <FormField id="phone" label="Phone" type="tel" value={phone} onChange={setPhone} error={errors.phone} />
                <FormField id="email" label="Email" type="email" value={email} onChange={setEmail} error={errors.email} />
                <FormField id="replyTime" label="Reply time (We'll get back to you within...)" placeholder="1-2 business days"
                    value={replyTime} onChange={setReplyTime} error={errors.replyTime} />
                <FormField id="deliveryArea" label="Delivery area (optional, hidden if blank)" multiline rows={2}
                    value={deliveryArea} onChange={setDeliveryArea} />

                <RowList
                    legend="Delivery hours"
                    rows={hours}
                    onChange={setHours}
                    fields={[
                        { name: "days", label: "Days", placeholder: "Tuesday - Friday" },
                        { name: "time", label: "Time", placeholder: "8:00 AM - 6:00 PM" },
                    ]}
                    newRow={{ days: "", time: "" }}
                    minRows={1}
                    error={errors.hours}
                />

                <RowList 
                    legend="Social links (optional)"
                    rows={socials}
                    onChange={setSocials}
                    fields={[
                        { name: "name", label: "Name", placeholder: "Instagram" },
                        { name: "url", label: "Link", placeholder: "https://www.instagram.com/..." },
                    ]}
                    newRow={{ name: "", url: "" }}
                    minRows={0}
                    error={errors.socials}
                />

                {submitError && (
                    <p role="alert" className="font-body-sm text-body-sm text-on-error-container bg-error-container rounded-xl px-4 py-3">
                        {submitError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSaving ? "Saving..." : "Save changes"}
                </button>
            </form>
        </div>
    );
}

interface RowListProps<T extends { [K in keyof T]: string}> {
    legend: string;
    rows: Keyed<T>[];
    onChange: (rows: Keyed<T>[]) => void;
    fields: { name: keyof T & string; label: string; placeholder: string }[];
    newRow: T;
    minRows: number; // hours need at least one row
    error?: string;
}

// A list of two-box rows with Add and Remove, shared by hours and social links
function RowList<T extends { [K in keyof T]: string }>({ legend, rows, onChange, fields, newRow, minRows, error }: RowListProps<T>) {
    function updateRow(key: string, name: keyof T, value: string) {
        onChange(rows.map((row) => (row.key === key ? { ...row, [name]: value } : row)));
    }

    return (
        <fieldset className="flex flex-col gap-space-sm">
            <legend className="font-label-md text-label-md text-on-surface-variant uppercase mb-space-xs">{legend}</legend>

            {rows.map((row, index) => (
                <div key={row.key} className="flex flex-wrap sm:flex-nowrap items-center gap-space-sm">
                    {fields.map((field) => (
                        <input 
                            key={field.name}
                            aria-label={`${field.label}, row ${index + 1}`}
                            placeholder={field.placeholder}
                            value={row[field.name]}
                            onChange={(e) => updateRow(row.key, field.name, e.target.value)}
                            className={`flex-1 min-w-0 px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-2 outline-none transition-colors focus:border-primary-container ${
                                error ? "border-error" : "border-transparent"
                            }`}
                        />
                    ))}
                    <button
                        type="button"
                        onClick={() => onChange(rows.filter((other) => other.key !== row.key))}
                        disabled={rows.length <= minRows}
                        aria-label={`Remove row ${index + 1}`}
                        className="px-4 py-2 rounded-full text-error font-label-md text-label-md hover:bg-error-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        Remove
                    </button>
                </div>
            ))}

            {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}

            <button
                type="button"
                onClick={() => onChange([...rows, withKey(newRow)])}
                className="self-start px-4 py-2 rounded-full bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors"
            >
                + Add row
            </button>
        </fieldset>
    );
}
