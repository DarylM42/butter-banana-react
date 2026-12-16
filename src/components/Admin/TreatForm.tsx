import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Treat, TreatCategory } from "../../types";
import { CATEGORIES } from "../../data/treats";
import { useTreats } from "../../hooks/useTreats";
import { createTreat, deleteTreatPhoto, updateTreat, uploadTreatPhoto } from "../../services/adminTreats";
import { parsePrice, parseStock } from "../../utils/parseNumbers";
import FormField from "../Auth/FormField";
import TreatsError from "../Menu/TreatsError";

type Errors = { name?: string; price?: string; stock?: string };

// Admin only. /admin/treats/new and /admin/treats/:treatId
// Waits for the menu, then shows the form (it fills itself in once, when it first appears).
export default function TreatForm() {
    const { treatId } = useParams(); // undefined on /admin/treats/new
    const { treats, isLoading, error } = useTreats();

    if (isLoading) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
    }
    if (error) return <TreatsError />;
    if (!treatId) return <Form key="new" />;

    const treat = treats.find((t) => t.id === Number(treatId));
    if (!treat) {
        return (
            <div className="flex flex-col items-start gap-space-sm">
                <h1 className="font-headline-lg text-headline-lg text-primary">Treat not found</h1>
                <Link to="/admin" className="font-label-lg text-label-lg text-secondary hover:underline">
                    Back to Manage Menu
                </Link>
            </div>
        );
    }
    return <Form key={treat.id} treat={treat} />;
}

// With a treat: edit it. Without: add a new one.
function Form({ treat }: { treat?: Treat }) {
    const { refresh } = useTreats();
    const navigate = useNavigate();

    const [name, setName] = useState(treat?.name ?? "");
    const [category, setCategory] = useState<TreatCategory>(treat?.category ?? CATEGORIES[0]);
    const [price, setPrice] = useState(""); // price and stock: new treats only
    const [stock, setStock] = useState("");
    const [description, setDescription] = useState(treat?.description ?? "");
    const [isFeatured, setIsFeatured] = useState(treat?.isFeatured ?? false);
    const [featuredNote, setFeaturedNote] = useState(treat?.featuredNote ?? "");

    const [photo, setPhoto] = useState<File | null>(null); // newly chosen, not uploaded yet
    const [preview, setPreview] = useState<string | undefined>(treat?.image);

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

    function removePhoto() {
        setPhoto(null);
        setPreview(undefined);
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitError(null);

        const newPrice = parsePrice(price);
        const newStock = parseStock(stock);
        const found: Errors = {};
        if (!name.trim()) found.name = "Please enter a name.";
        if (!treat && newPrice === null) found.price = "Please enter a price like 12.50.";
        if (!treat && newStock === null) found.stock = "Please enter a whole number, 0 or more.";
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setIsSaving(true);
        let uploadedPath: string | undefined;
        try {
            // 1. Photo first, so the treat never points to a file that isn't there
            if (photo) uploadedPath = await uploadTreatPhoto(photo);

            // 2. Then the treat
            const details = {
                name: name.trim(),
                category,
                description: description.trim() || null,
                isFeatured,
                featuredNote: featuredNote.trim() || null,
                // New photo: its path. Photo removed: null. Otherwise undefined = leave it alone
                imagePath: uploadedPath ?? (preview ? undefined : null),
            };
            if (treat) {
                await updateTreat(treat.id, details);
            } else if (newPrice !== null && newStock !== null) {
                await createTreat({ ...details, price: newPrice, stock: newStock });
            }
        } catch (err) {
            console.error(err);
            if (uploadedPath) void deleteTreatPhoto(uploadedPath); // nothing uses it
            setSubmitError(
                photo && !uploadedPath
                    ? "Couldn't upload that photo. Please try again, or choose a JPEG or PNG."
                    : "Couldn't save the treat. Please try again."
            );
            setIsSaving(false);
            return;
        }

        // 3. Saved. Delete the old photo if it was replaced or removed, then go back to the list.
        if (treat?.imagePath && (uploadedPath || !preview)) void deleteTreatPhoto(treat.imagePath);
        await refresh();
        navigate("/admin", { state: { message: `${name.trim()} was saved.` } });
    }

    return (
        <div className="max-w-2xl mx-auto w-full flex flex-col gap-space-lg">
            <header className="space-y-2">
                <Link to="/admin" className="font-label-md text-label-md text-secondary hover:underline">
                    ← Manage Menu
                </Link>
                <h1 className="font-headline-lg text-headline-lg text-primary">{treat ? `Edit ${treat.name}` : "Add a Treat"}</h1>
            </header>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
            >
                <div className="flex flex-wrap items-center gap-space-md">
                    <div className="w-32 h-24 rounded-xl bg-surface-container flex items-center justify-center overflow-hidden">
                        {preview ? (
                            <img src={preview} alt="Photo preview" className="w-full h-full object-cover" />
                        ) : (
                            <span className="material-symbols-outlined text-[36px] text-secondary" aria-hidden="true">
                                add_a_photo
                            </span>
                        )}
                    </div>
                    {/* The real file input is hidden; clicking its label opens the picker */}
                    <label className="px-4 py-2 rounded-full bg-surface-container text-primary font-label-md text-label-md cursor-pointer hover:bg-surface-container-high transition-colors focus-within:ring-2 focus-within:ring-primary">
                        {preview ? "Change photo" : "Add a photo"}
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" />
                    </label>
                    {preview && (
                        <button type="button" onClick={removePhoto} className="font-label-md text-label-md text-error hover:underline">
                            Remove photo
                        </button>
                    )}
                </div>

                <FormField id="name" label="Name" value={name} onChange={setName} error={errors.name} />

                <div className="flex flex-col gap-space-xs">
                    <label htmlFor="category" className="font-label-md text-label-md text-on-surface-variant uppercase">
                        Category
                    </label>
                    <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as TreatCategory)}
                        className="px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-2 border-transparent outline-none focus:border-primary-container"
                    >
                        {CATEGORIES.map((option) => (
                            <option key={option}>{option}</option>
                        ))}
                    </select>
                </div>

                {treat ? (
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Price and stock are changed in the Manage Menu list.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <FormField id="price" label="Price ($)" placeholder="12.50" value={price} onChange={setPrice} error={errors.price} />
                        <FormField id="stock" label="Stock" placeholder="10" value={stock} onChange={setStock} error={errors.stock} />
                    </div>
                )}

                <FormField id="description" label="Description (optional)" multiline rows={3} value={description} onChange={setDescription} />

                <label className="flex items-center gap-space-sm font-body-md text-body-md text-on-surface">
                    <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="w-5 h-5 accent-primary"
                    />
                    Make this the Baker's Pick (replaces the current one)
                </label>
                {isFeatured && (
                    <FormField id="featuredNote" label="Baker's note (optional)" multiline rows={2}
                        placeholder="Why you love this one" value={featuredNote} onChange={setFeaturedNote} />
                )}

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
                    {isSaving ? "Saving..." : treat ? "Save changes" : "Add treat"}
                </button>
            </form>
        </div>
    );
}