import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

// Layout is now a "layout route": React Router renders the current page where <Outlet /> is.
export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 lg:px-12 py-space-xl">
        <Outlet />
      </main>

      <footer className="bg-primary text-on-primary py-8 mt-12 w-full">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2 font-body-sm text-body-sm">
          <p>Contact: <a href="mailto:example@example.com" className="hover:underline">example@example.com</a></p>
          <p>Call: <a href="tel:+1234567890" className="hover:underline">+1 234 567 890</a></p>
          <p className="pt-4 opacity-80">&copy; 2026 Butter & Banana. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}