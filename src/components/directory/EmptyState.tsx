import React from 'react';
import { Search } from 'lucide-react';

interface EmptyStateProps {
  searchTerm: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ searchTerm }) => {
  return (
    <div className="text-center py-12 animate-fade-in">
      <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4 pulse">
        <Search className="h-8 w-8 text-purple-400" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">No tools found</h3>
      <p className="text-gray-400">
        {searchTerm 
          ? `No tools match "${searchTerm}". Try adjusting your search terms or filters.`
          : 'Try adjusting your filters or browse all available tools.'
        }
      </p>
    </div>
  );
};

export default EmptyState;