import React from 'react';
import { Button } from '@/components/ui/button';

interface DirectoryFiltersProps {
  categories: string[];
  skillLevels: string[];
  selectedCategory: string;
  selectedSkillLevel: string;
  onCategoryChange: (category: string) => void;
  onSkillLevelChange: (skillLevel: string) => void;
}

const DirectoryFilters: React.FC<DirectoryFiltersProps> = ({
  categories,
  skillLevels,
  selectedCategory,
  selectedSkillLevel,
  onCategoryChange,
  onSkillLevelChange
}) => {
  return (
    <div className="flex flex-col lg:flex-row gap-6 justify-center">
      <div className="space-y-3">
        <label className="text-sm font-semibold text-white">Category</label>
        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => onCategoryChange(category)}
              className={`text-xs hover-scale ${
                selectedCategory === category 
                  ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white' 
                  : 'border-purple-500/30 bg-transparent text-gray-300 hover:bg-purple-500/20 hover:text-white'
              }`}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="space-y-3">
        <label className="text-sm font-semibold text-white">Skill Level</label>
        <div className="flex flex-wrap gap-2 justify-center">
          {skillLevels.map(level => (
            <Button
              key={level}
              variant={selectedSkillLevel === level ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSkillLevelChange(level)}
              className={`text-xs hover-scale ${
                selectedSkillLevel === level 
                  ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white' 
                  : 'border-purple-500/30 bg-transparent text-gray-300 hover:bg-purple-500/20 hover:text-white'
              }`}
            >
              {level === 'All' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DirectoryFilters;