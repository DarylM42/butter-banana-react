import { useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useContactInfo } from "../../hooks/useContactInfo";
import type { ContactInfo } from "../../types";
import { sendContactMessage } from "../../services/contact";
import { EMAIL_PATTERN, isValidPhone } from "../../utils/validation";
import FormField from "../Auth/FormField";
import LoadError from "../Layout/LoadError";

type Fields = { name: string; email: string; phone: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const MIN_MESSAGE_LENGTH = 10;

function validate(fields: Fields): Errors {
    const errors: Errors = {};
    if (!fields.name.trim()) errors.name = "Please enter your name.";
    if (!EMAIL_PATTERN.test(fields.email.trim())) errors.email = "Please enter a valid email address.";
    // Phone is optional, but if they typed one it has to be valid
    if (fields.phone.trim() && !isValidPhone(fields.phone)) errors.phone = "Please enter a 10-digit phone number.";
    if (fields.message.trim().length < MIN_MESSAGE_LENGTH)
        errors.message = `Please write a message (at least ${MIN_MESSAGE_LENGTH} characters).`;
    return errors;
}

// Public page. Waits until we know who's signed in, because the form only
// fills in the name and email once, when it first appears.
export default function Contact() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
    }
    return <ContactPage key={user?.id ?? "guest"} />; // a different person gets a fresh form
}

// Signed-in customers get their name and email filled in.
function ContactPage() {
    const { user } = useAuth();
    const { info, error: infoError, reload } = useContactInfo();

    function emptyForm(): Fields {
        return { name: user?.name ?? "", email: user?.email ?? "", phone: "", message: "" };
    }

    const [fields, setFields] = useState<Fields>(emptyForm);
    const [errors, setErrors] = useState<Errors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sentTo, setSentTo] = useState<string | null>(null); // first name, once the message is sent

    function updateField(name: keyof Fields) {
        return (value: string) => setFields((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitError(null);

        const found = validate(fields);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setIsSubmitting(true);
        try {
            await sendContactMessage(
                {
                    name: fields.name.trim(),
                    email: fields.email.trim(),
                    phone: fields.phone.trim() || undefined,
                    message: fields.message.trim(),
                },
                user?.id ?? null // lets Adriana see which customer wrote it
            );
            setSentTo(fields.name.trim().split(" ")[0]);
            setFields(emptyForm());
        } catch {
            setSubmitError("Sorry, your message couldn't be sent. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="space-y-2 max-w-2xl">
                <span className="font-label-sm text-label-sm text-secondary uppercase">We'd love to hear from you</span>
                <h1 className="font-headline-lg text-headline-lg text-primary">Get in Touch</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant">
                    Questions about an order, a special event, or allergies? Send us a note and a baker will get back to
                    you.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
                    {sentTo ? (
                        <div role="status" className="flex flex-col items-center text-center gap-space-sm py-space-lg">
                            <span
                                className="material-symbols-outlined text-[56px] text-secondary"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                            >
                                mark_email_read
                            </span>
                            <h2 className="font-headline-md text-headline-md text-primary">Thanks, {sentTo}!</h2>
                            <p className="font-body-lg text-body-lg text-on-surface-variant">
                                Your message is on its way. We'll get back to you {info ? `within ${info.replyTime}` : "soon"}.
                            </p>
                            <button
                                type="button"
                                onClick={() => setSentTo(null)}
                                className="mt-space-sm px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                            >
                                Send another message
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md">
                            <h2 className="font-headline-sm text-headline-sm text-primary">Send us a note</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                                <FormField id="name" label="Name" autoComplete="name"
                                    value={fields.name} onChange={updateField("name")} error={errors.name} />
                                <FormField id="phone" label="Phone (optional)" type="tel" autoComplete="tel"
                                    placeholder="(555) 123-4567"
                                    value={fields.phone} onChange={updateField("phone")} error={errors.phone} />
                            </div>
                            <FormField id="email" label="Email" type="email" autoComplete="email"
                                value={fields.email} onChange={updateField("email")} error={errors.email} />
                            <FormField id="message" label="Message" multiline rows={5}
                                placeholder="How can we help?"
                                value={fields.message} onChange={updateField("message")} error={errors.message} />

                            {submitError && (
                                <p role="alert" className="font-body-sm text-body-sm text-on-error-container bg-error-container rounded-xl px-4 py-3">
                                    {submitError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? "Sending..." : "Send message"}
                            </button>
                        </form>
                    )}
                </div>

                {/* Bakery details */}
                <aside className="lg:col-span-5 bg-surface-container-low rounded-2xl p-space-lg flex flex-col gap-space-lg">
                    {infoError ? (
                        <LoadError message={infoError} onRetry={reload} />
                    ) : !info ? (
                        <p role="status" className="font-body-md text-body-md text-on-surface-variant">Loading...</p>
                    ) : (
                        <BakeryDetails info={info} />
                    )}
                </aside>
            </div>
        </div>
    );
}

function BakeryDetails({ info }: { info: ContactInfo }) {
    return (
        <>
            <section className="flex flex-col gap-space-sm">
                <h2 className="font-label-md text-label-md text-secondary uppercase">Reach us directly</h2>
                <a href={`tel:${info.phone.replace(/\D/g, "")}`}
                    className="flex items-center gap-space-sm font-body-md text-body-md text-on-surface hover:text-primary">
                    <span className="material-symbols-outlined text-secondary" aria-hidden="true">call</span>
                    {info.phone}
                </a>
                <a href={`mailto:${info.email}`}
                    className="flex items-center gap-space-sm font-body-md text-body-md text-on-surface hover:text-primary break-all">
                    <span className="material-symbols-outlined text-secondary" aria-hidden="true">mail</span>
                    {info.email}
                </a>
                {info.socials.map((social, index) => (
                    <a key={index} href={social.url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-space-sm font-body-md text-body-md text-on-surface hover:text-primary">
                        <span className="material-symbols-outlined text-secondary" aria-hidden="true">link</span>
                        {social.name}
                    </a>
                ))}
            </section>

            <section className="flex flex-col gap-space-sm">
                <h2 className="font-label-md text-label-md text-secondary uppercase">Delivery hours</h2>
                <dl className="flex flex-col gap-space-xs">
                    {info.hours.map((row, index) => (
                        <div key={index} className="flex justify-between gap-space-sm font-body-md text-body-md">
                            <dt className="text-on-surface-variant">{row.days}</dt>
                            <dd className="text-on-surface">{row.time}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            {/* Optional, so it only shows once Adriana has filled it in */}
            {info.deliveryArea && (
                <section className="flex gap-space-sm items-start">
                    <span className="material-symbols-outlined text-secondary" aria-hidden="true">local_shipping</span>
                    <p className="font-body-md text-body-md text-on-surface-variant">{info.deliveryArea}</p>
                </section>
            )}
        </>
    );
}