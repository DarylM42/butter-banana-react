import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { AboutInfo } from "../../types";
import { useAbout } from "../../hooks/useAbout";
import { updateAbout } from "../../services/about";
import { deleteTreatPhoto, uploadTreatPhoto } from "../../services/adminTreats";
import FormField from "../Auth/FormField";
import LoadError from "../Layout/LoadError";

type Errors = { name?: string; title?: string; quote?: string; story?: string };

// Admin only. /admin/about
// Waits for the saved text, then shows the form (it fills itself in once, when it first appears).
export default function AboutForm() {
    const { about, error, reload } = useAbout();

    if (error) return <LoadError message={error} onRetry={reload} />;
    if (!about) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
    }
    return <Form about={about} />;
}

function Form({ about }: { about: AboutInfo }) {
    const navigate = useNavigate();

    const [name, setName] = useState(about.name);
    const [title, setTitle] = useState(about.title);
    const [quote, setQuote] = useState(about.quote);
    const [story, setStory] = useState(about.story);

    const [photo, setPhoto] = useState<File | null>(null); // newly chosen, not uploaded yet
    const [preview, setPreview] = useState(about.photo);

    const [errors, setErrors] = useState<Errors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return; // they closed the picker
        setPhoto(file);
        setPreview(URL.createObjectURL(file)); // a temporary link, only on this device
        e.target.value = ""; // so choosing the same file again still counts as a change
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitError(null);

        const found: Errors = {};
        if (!name.trim()) found.name = "Please enter a name.";
        if (!title.trim()) found.title = "Please enter a title.";
        if (!quote.trim()) found.quote = "Please enter a quote.";
        if (!story.trim()) found.story = "Please enter a story.";
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setIsSaving(true);
        let uploadedPath: string | undefined;
        try {
            // Photo first, so the page never points to a file that isn't there
            if (photo) uploadedPath = await uploadTreatPhoto(photo);
            await updateAbout({
                name: name.trim(),
                title: title.trim(),
                quote: quote.trim(),
                story: story.trim(),
                photoPath: uploadedPath,
            });
        } catch (err) {
            console.error(err);
            if (uploadedPath) void deleteTreatPhoto(uploadedPath); // nothing uses it
            setSubmitError(
                photo && !uploadedPath
                    ? "Couldn't upload that photo. Please try again or choose a JPEG or PNG."
                    : "Couldn't save the About page. Please try again."
            );
            setIsSaving(false);
            return;
        }

        // Saved. Delete the old photo if it was replaced, then show the finished page.
        if (uploadedPath && about.photoPath) void deleteTreatPhoto(about.photoPath);
        navigate("/about");
    }

    return (
        <div className="max-w-2xl mx-auto w-full flex flex-col gap-space-lg">
            <header className="space-y-2">
                <Link to="/admin" className="font-label-md text-label-md text-secondary hover:underline">
                    ← Manage Menu
                </Link>
                <h1 className="font-headline-lg text-headline-lg text-primary">Edit About Page</h1>
            </header>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
            >
                <div className="flex flex-wrap items-center gap-space-md">
                    <img src={preview} alt="Photo preview" className="w-32 h-32 object-cover object-top rounded-xl bg-surface-container" />
                    {/* The real file input is hidden; clicking its label opens the picker */}
                    <label className="px-4 py-2 rounded-full bg-surface-container text-primary font-label-md text-label-md cursor-pointer hover:bg-surface-container-high transition-colors focus-within:ring-2 focus-within:ring-primary">
                        Change photo
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" />
                    </label>
                </div>

                <FormField id="name" label="Name" value={name} onChange={setName} error={errors.name} />
                <FormField id="title" label="Title" value={title} onChange={setTitle} error={errors.title} />
                <FormField id="quote" label="Quote (quotation marks are added for you)" value={quote} onChange={setQuote} error={errors.quote} />
                <FormField id="story" label="Story (leave a blank line to start a new paragraph)" multiline rows={10}
                    value={story} onChange={setStory} error={errors.story} />
                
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