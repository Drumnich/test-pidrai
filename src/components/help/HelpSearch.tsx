import React from 'react';
import { Search } from 'lucide-react';

const HelpSearch = () => {
  return (
    <div className="max-w-2xl mx-auto mb-12">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Search for help articles..."
          className="w-full pl-12 pr-4 py-4 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
        />
      </div>
    </div>
  );
};

export default HelpSearch;