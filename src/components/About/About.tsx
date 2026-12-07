const OWNER = {
    name: "Adriana Flores",
    title: "Founder & Baker",
    quote: "From my heart to your tummy with love",
    photo: "/images/owner-pic.jpg", // lives in public/images/
    story: [
        "Hello friends, I'm Adri your local spicy latina baker.",
        "I have always loved baking but also treating my friends and loved ones to a warm baked delight so I decided why not start my own company.",
    ],
};

export default function About() {
    return (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-space-xl items-center">
            <div className="md:col-span-4 flex justify-center">
                <img 
                    src={OWNER.photo}
                    alt={`${OWNER.name}, ${OWNER.title} of Butter & Banana`}
                    className="w-64 h-64 md:w-72 object-cover object-top rounded-2xl shadow-xl bg-surface-container-low"
                />
            </div>

            <div className="md:col-span-8 flex flex-col gap-space-md">
                <span className="font-label-sm text-label-sm text-secondary uppercase">Meet the Baker</span>

                <h1 className="font-headline-xl-mobile text-headline-xl-mobile md:font-headline-xl md:text-headline-xl text-primary">
                    {OWNER.name}
                </h1>
                <p className="font-label-lg text-label-lg text-on-surface-variant uppercase -mt-space-sm">
                    {OWNER.title}
                </p>

                <blockquote className="border-l-4 border-secondary-container pl-space-md">
                    <p className="font-headline-md text-headline-md italic text-primary-container">
                        "{OWNER.quote}"
                    </p>
                </blockquote>

                <div className="flex flex-col gap-space-sm max-w-2xl">
                    {OWNER.story.map((paragraph, index) => (
                        <p key={index} className="font-body-lg text-body-lg text-on-surface-variant">
                            {paragraph}
                        </p>
                    ))}
                </div>

                <span className="font-label-md text-label-md text-primary">
                    — {OWNER.name}, {OWNER.title}
                </span>
            </div>
        </section>
    );
}