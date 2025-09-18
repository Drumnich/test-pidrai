import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface DirectorySearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const DirectorySearch: React.FC<DirectorySearchProps> = ({ searchTerm, onSearchChange }) => {
  return (
    <div className="relative max-w-md mx-auto">
      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
      <Input
        placeholder="Search AI tools (try 'cla' for Claude)..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-10 h-12 bg-gray-900/50 border-purple-500/30 text-white placeholder-gray-400 focus:border-purple-400"
      />
      {searchTerm && (
        <div className="text-xs text-gray-400 mt-2 text-center">
          💡 Try searching for partial names like "cla", "mid", or "dall"
        </div>
      )}
    </div>
  );
};

export default DirectorySearch;