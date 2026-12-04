import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

// Public front door. Layout based on design/stitch/landing.html (hero section).
export default function Landing() {
  const { user } = useAuth();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
      <div className="lg:col-span-7 flex flex-col items-start gap-space-lg">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container text-secondary font-label-sm text-label-sm uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary-container" />
          Fresh out of the oven • Small batch bakehouse
        </span>

        <h1 className="font-headline-xl-mobile text-headline-xl-mobile md:font-headline-xl md:text-headline-xl text-primary">
          Slow-baked banana bread &amp; heirloom cookies, warm with browned butter.
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
          Baked fresh every morning. Browse the menu, then sign in to order, save your
          favourites and track your treats.
        </p>

        <div className="flex flex-wrap gap-space-md">
          {user ? (
            <Link to="/home" className="px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors">
              Welcome back, {user.name}: go to your home
            </Link>
          ) : (
            <>
              <Link to="/signup" className="px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors">
                Create an Account
              </Link>
              <Link to="/signin" className="px-6 py-3.5 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors">
                Sign In
              </Link>
            </>
          )}
          <Link to="/menu" className="px-6 py-3.5 font-label-lg text-label-lg text-secondary hover:underline">
            Browse the menu →
          </Link>
        </div>
      </div>

      <div className="lg:col-span-5">
        {/* TODO: swap for your own photo, e.g. put it in public/images/ and use src="/images/hero.jpg" */}
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5NJsjY-mDVJzMX5jlFffTny188HtLFjzrUOV86Bw0PM8yYlBk9yNwczHI-016eJFsvsNk4Kqkx86mM0Q3ns-QsPQE7Ss7oanJR2FdslschL7-XpzYM4NjhFaTPWKrXWENhinvwyyPVspf6xlOPyFEde1TFLdpI_udefsmTanTUh2k66MIaM31cto_gObyhhk5md4ifKib0TmluCMZa1XmIjJjF2-TcA7FPbSKoJs"
          alt="Banana bread wrapped in brown bakery paper on a wooden counter"
          className="w-full aspect-[4/5] object-cover rounded-2xl shadow-xl bg-surface-container-low"
        />
      </div>
    </section>
  );
}