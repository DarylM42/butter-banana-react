import { useAbout } from "../../hooks/useAbout";
import LoadError from "../Layout/LoadError";

export default function About() {
    const { about, error, reload } = useAbout();

    if (error) return <LoadError message={error} onRetry={reload} />;
    if (!about) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
    }

    // A blank line starts a new paragraph
    const paragraphs = about.story.split(/\n\s*\n/).filter((paragraph) => paragraph.trim());

    return (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-space-xl items-center">
            <div className="md:col-span-4 flex justify-center">
                <img 
                    src={about.photo}
                    alt={`${about.name}, ${about.title} of Butter & Banana`}
                    className="w-64 h-64 md:w-72 object-cover object-top rounded-2xl shadow-xl bg-surface-container-low"
                />
            </div>

            <div className="md:col-span-8 min-w-0 wrap-break-word flex flex-col gap-space-md">
                <span className="font-label-sm text-label-sm text-secondary uppercase">Meet the Baker</span>

                <h1 className="font-headline-xl-mobile text-headline-xl-mobile md:font-headline-xl md:text-headline-xl text-primary">
                    {about.name}
                </h1>
                <p className="font-label-lg text-label-lg text-on-surface-variant uppercase -mt-space-sm">
                    {about.title}
                </p>

                <blockquote className="border-l-4 border-secondary-container pl-space-md">
                    <p className="font-headline-md text-headline-md italic text-primary-container">
                        "{about.quote}"
                    </p>
                </blockquote>

                <div className="flex flex-col gap-space-sm max-w-2xl">
                    {paragraphs.map((paragraph, index) => (
                        <p key={index} className="font-body-lg text-body-lg text-on-surface-variant whitespace-pre-line">
                            {paragraph}
                        </p>
                    ))}
                </div>

                <span className="font-label-md text-label-md text-primary">
                    — {about.name}, {about.title}
                </span>
            </div>
        </section>
    );
}