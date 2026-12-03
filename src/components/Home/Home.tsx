import React from 'react';

export default function Home() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-4xl font-bold text-amber-900 mb-4">Welcome to Butter & Banana</h1>
        <p className="text-lg text-amber-800">A little cozy moment just for you.</p>
      </section>

      {/* Quote section will be implemented in Phase 2 */}
      <section className="bg-white rounded-lg p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-amber-900 mb-4">Sweet Thought of the Day</h2>
        <p id="quote-text" className="text-lg italic text-amber-800 mb-4">Loading a sweet thought...</p>
        <p id="quote-author" className="text-sm text-amber-700 mb-4"></p>
        <button
          id="new-quote-button"
          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-6 rounded transition-colors"
        >
          New Quote
        </button>
      </section>
    </div>
  );
}