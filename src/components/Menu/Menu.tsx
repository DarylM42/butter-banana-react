import React from 'react';

export default function Menu() {
  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-amber-900">Baked Delights</h1>
      <p className="text-lg text-amber-800">Look through our delicious menu options</p>

      {/* Menu content will be implemented in Phase 3 */}
      <div className="bg-white rounded-lg p-8 shadow-sm">
        <p className="text-gray-600">Menu filters and treats will load here...</p>
      </div>
    </div>
  );
}