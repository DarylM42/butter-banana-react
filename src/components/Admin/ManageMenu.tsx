import { Link, useLocation } from "react-router-dom";
import { CATEGORIES } from "../../data/treats";
import { useTreats } from "../../hooks/useTreats";
import TreatsError from "../Menu/TreatsError";
import AdminTreatRow from "./AdminTreatRow";

// Admin only. /admin
export default function ManageMenu() {
    const { treats, isLoading, error, reload } = useTreats();
    const location = useLocation();
    const message = (location.state as { message?: string } | null)?.message; // "Lemon Bars was saved."

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="flex flex-wrap items-end justify-between gap-space-md">
                <div className="space-y-2">
                    <span className="font-label-sm text-label-sm text-secondary uppercase">Admin</span>
                    <h1 className="font-headline-lg text-headline-lg text-primary">Manage Menu</h1>
                </div>
                <div className="flex flex-wrap gap-space-sm">
                    <button
                        type="button"
                        onClick={reload}
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Refresh stock
                    </button>
                    <Link
                        to="/admin/orders"
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Orders
                    </Link>
                    <Link
                        to="/admin/messages"
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Messages
                    </Link>
                    <Link
                        to="/admin/about"
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Edit About page
                    </Link>
                    <Link
                        to="/admin/contact"
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Edit contact info
                    </Link>
                    <Link
                        to="/admin/treats/new"
                        className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                    >
                        Add a treat
                    </Link>
                </div>
            </header>

            {message && (
                <p role="status" className="font-body-md text-body-md text-on-secondary-fixed bg-secondary-fixed rounded-xl px-4 py-3">
                    {message}
                </p>
            )}

            {isLoading ? (
                <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading the menu...</p>
            ) : error ? (
                <TreatsError />
            ) : (
                CATEGORIES.map((category) => {
                    const inCategory = treats.filter((treat) => treat.category === category);
                    if (inCategory.length === 0) return null;
                    return (
                        <section key={category} className="flex flex-col gap-space-sm">
                            <h2 className="font-headline-sm text-headline-sm text-primary">{category}</h2>
                            <ul className="flex flex-col gap-space-sm">
                                {inCategory.map((treat) => (
                                    <AdminTreatRow key={treat.id} treat={treat} />
                                ))}
                            </ul>
                        </section>
                    );
                })
            )}
        </div>
    );
}