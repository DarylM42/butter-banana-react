import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

// Desktop links: Stitch "pill" style. NavLink passes { isActive } to highlight the current page.
function navClass({ isActive }: { isActive: boolean }) {
  return `px-4 py-2 rounded-full font-label-md text-label-md transition-all ${
    isActive
      ? 'bg-surface-container text-primary font-semibold'
      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
  }`;
}

// Mobile links: full-width rows, easier to tap
function mobileNavClass({ isActive }: { isActive: boolean }) {
  return `block px-4 py-3 rounded-xl font-label-lg text-label-lg transition-colors ${
    isActive ? 'bg-surface-container text-primary font-semibold' : 'text-on-surface hover:bg-surface-container-high'
  }`;
}

export default function Navbar() {
  const { user, isLoading, isAdmin, signOut } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  async function handleSignOut() {
    // Leave first: if we're on a signed-in-only page, signing out while still on it
    // would make ProtectedRoute send us to sign in instead
    navigate('/');
    await signOut();
  }

  // One list of links, used by both the desktop bar and the mobile panel
  const links = [
    { to: '/home', label: 'Home', signedInOnly: true },
    { to: '/menu', label: 'Menu' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/favorites', label: 'Favorites', signedInOnly: true },
    { to: '/orders', label: 'Orders', signedInOnly: true },
    { to: '/cart', label: itemCount > 0 ? `Cart (${itemCount})` : 'Cart' },
    { to: '/admin', label: 'Admin', adminOnly: true },
  ].filter((link) => (!link.signedInOnly || user) && (!link.adminOnly || isAdmin));

  return (
    <header className="sticky top-0 z-50 bg-surface/90 backdrop-blur-xl shadow-[0_10px_30px_-4px_rgba(122,62,29,0.06)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-3 flex items-center justify-between gap-space-md">
        <Link to={user ? '/home' : '/'} onClick={() => setIsMenuOpen(false)} className="flex flex-col group">
          <span className="font-headline-md text-headline-md text-primary leading-none group-hover:text-primary-container transition-colors">
            Butter &amp; Banana
          </span>
          <span className="font-label-sm text-label-sm text-secondary uppercase mt-0.5">
            Baked Delights • Est. 2026
          </span>
        </Link>

        {/* DESKTOP (xl and up): links + account buttons in one row */}
        <nav className="hidden xl:flex items-center gap-space-xs p-1 rounded-full bg-surface-container-low/60">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-space-sm">
          {isLoading ? null : user ? (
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

        {/* MOBILE / TABLET: cart shortcut + menu button */}
        <div className="flex xl:hidden items-center gap-space-xs">
          <Link to="/cart" onClick={() => setIsMenuOpen(false)}
            aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart'}
            className="relative w-11 h-11 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors">
            <span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span>
            {itemCount > 0 && (
              <span className="absolute top-1 right-1 min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary font-label-sm text-[11px] flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="w-11 h-11 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined" aria-hidden="true">{isMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* MOBILE PANEL. Any click inside (a link or Sign Out) bubbles up to this div and closes the menu. */}
      {isMenuOpen && (
        <div id="mobile-menu" onClick={() => setIsMenuOpen(false)}
          className="xl:hidden border-t border-outline-variant bg-surface px-6 py-space-md flex flex-col gap-space-xs">
          <nav className="flex flex-col gap-space-xs">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={mobileNavClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-outline-variant mt-space-sm pt-space-md flex flex-col gap-space-sm">
            {isLoading ? null : user ? (
              <>
                <span className="px-4 font-label-md text-label-md text-on-surface-variant">Signed in as {user.name}</span>
                <button type="button" onClick={handleSignOut}
                  className="px-4 py-3 rounded-xl text-left font-label-lg text-label-lg text-primary bg-surface-container hover:bg-surface-container-high transition-colors">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/signin" className={mobileNavClass}>Sign In</NavLink>
                <Link to="/signup"
                  className="px-4 py-3 rounded-xl text-center font-label-lg text-label-lg bg-primary-container text-on-primary hover:bg-primary transition-colors">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}