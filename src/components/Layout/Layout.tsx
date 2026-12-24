import { Outlet, useLocation } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import Navbar from './Navbar';
import CartNotice from '../Cart/CartNotice';
import { useContactInfo } from '../../hooks/useContactInfo';

// Shared by every page: React Router draws the current page where <Outlet /> is.
export default function Layout() {
  const { pathname } = useLocation();
  const { info } = useContactInfo();

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 lg:px-12 py-space-xl">
        {/* The key gives every page a fresh start, so a crash on one page clears when you go to another */}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>

      <footer className="bg-primary text-on-primary py-8 mt-12 w-full">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-2 font-body-sm text-body-sm">
          <p className="font-headline-sm text-headline-sm">Butter &amp; Banana</p>
                    {/* Left out until the details load, rather than "Loading..." on every page */}
          {info && (
            <p>
              <a href={`tel:${info.phone.replace(/\D/g, '')}`} className="hover:underline">{info.phone}</a>
              {' · '}
              <a href={`mailto:${info.email}`} className="hover:underline break-all">{info.email}</a>
              {info.socials.map((social, index) => (
                <span key={index}>
                  {' · '}
                  <a href={social.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{social.name}</a>
                </span>
              ))}
            </p>
          )}
          <p className="pt-4 opacity-80">&copy; {new Date().getFullYear()} Butter &amp; Banana. All rights reserved.</p>
        </div>
      </footer>
      <CartNotice />
    </div>
  );
}