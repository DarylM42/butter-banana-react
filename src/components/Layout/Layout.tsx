import React from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-amber-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      <footer className="bg-amber-900 text-amber-50 py-8 mt-12 w-full">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p>Contact: <a href="mailto:example@example.com" className="hover:underline">example@example.com</a></p>
          <p>Call: <a href="tel:+1234567890" className="hover:underline">+1 234 567 890</a></p>
          <p className="text-sm pt-4">&copy; 2026 Butter & Banana. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}