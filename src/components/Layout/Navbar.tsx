import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="bg-amber-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-amber-900 hover:text-amber-800">
            🧈 Butter & Banana
          </Link>

          <ul className="flex gap-6 items-center">
            <li>
              <Link to="/" className="text-amber-900 hover:text-amber-700 font-semibold transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/menu" className="text-amber-900 hover:text-amber-700 font-semibold transition-colors">
                Menu
              </Link>
            </li>
            <li>
              <Link to="/cart" className="text-amber-900 hover:text-amber-700 font-semibold transition-colors">
                Cart
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-amber-900 hover:text-amber-700 font-semibold transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}