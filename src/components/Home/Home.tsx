import BakersPick from "./BakersPick";
import GoingFast from "./GoingFast";
import QuoteCard from "./QuoteCard";

// Signed-in only. Each section is its own component; Home just arranges them.
export default function Home() {
  return (
    <div className="flex flex-col gap-space-xl">
      <section className="space-y-3">
        <h1 className="font-headline-xl-mobile text-headline-xl-mobile md:font-headline-xl md:text-headline-xl text-primary">
          Welcome to Butter &amp; Banana
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">A little cozy moment just for you.</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch">
        <div className="lg:col-span-8">
          <BakersPick />
        </div>
        <div className="lg:col-span-4">
          <QuoteCard />
        </div>
      </div>

      <GoingFast />
    </div>
  );
}
