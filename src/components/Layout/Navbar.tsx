import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

// NavLink passes { isActive } so we can highlight the current page (Stitch "pill" style)
function navClass({ isActive }: { isActive: boolean }) {
  return `px-4 py-2 rounded-full font-label-md text-label-md transition-all ${
    isActive
      ? 'bg-surface-container text-primary font-semibold'
      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
  }`;
}

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { itemCount, clearCart } = useCart();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    clearCart(); // so the next person on this browser starts with an empty cart
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-50 bg-surface/90 backdrop-blur-xl shadow-[0_10px_30px_-4px_rgba(122,62,29,0.06)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-3 flex flex-wrap items-center justify-between gap-space-md">
        <Link to={user ? '/home' : '/'} className="flex flex-col group">
          <span className="font-headline-md text-headline-md text-primary leading-none group-hover:text-primary-container transition-colors">
            Butter &amp; Banana
          </span>
          <span className="font-label-sm text-label-sm text-secondary uppercase mt-0.5">
            Baked Delights • Est. 2026
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-space-xs p-1 rounded-full bg-surface-container-low/60">
          {user && <NavLink to="/home" className={navClass}>Home</NavLink>}
          <NavLink to="/menu" className={navClass}>Menu</NavLink>
          <NavLink to="/about" className={navClass}>About</NavLink>
          <NavLink to="/contact" className={navClass}>Contact</NavLink>
          {user && <NavLink to="/favorites" className={navClass}>Favorites</NavLink>}
          {user && <NavLink to="/orders" className={navClass}>Orders</NavLink>}
          <NavLink to="/cart" className={navClass}>
            Cart{itemCount > 0 && ` (${itemCount})`}
          </NavLink>
        </nav>

        <div className="flex items-center gap-space-sm">
          {user ? (
            <>
              <span className="font-label-md text-label-md text-on-surface-variant">Hi, {user.name}</span>
              <button type="button" onClick={handleSignOut}
                className="px-4 py-2 rounded-full font-label-md text-label-md text-primary bg-surface-container hover:bg-surface-container-high transition-colors">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/signin" className={navClass}>Sign In</NavLink>
              <Link to="/signup"
                className="px-4 py-2 rounded-full font-label-md text-label-md bg-primary-container text-on-primary hover:bg-primary transition-colors">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}