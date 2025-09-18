
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { AI_TOOLS, CATEGORIES, SKILL_LEVELS, AITool } from '@/data/aiTools';
import { DirectorySearch, DirectoryFilters, DirectoryGrid, EmptyState } from '@/components/directory';
import PageMeta from '@/ui/PageMeta';

const AIDirectory = () => {
  const navigate = useNavigate();
  const { hasAccess } = useSubscriptionContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('All');

  const handleToolAction = (tool: AITool) => {
    if (tool.link.startsWith('/')) {
      if (hasAccess('orchestrator')) {
        navigate(tool.link);
      } else {
        navigate('/subscriptions');
      }
    } else {
      window.open(tool.link, '_blank');
    }
  };

  const filteredTools = AI_TOOLS.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tool.useCases.some(useCase => useCase.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
    const matchesSkillLevel = selectedSkillLevel === 'All' || tool.skillLevel === selectedSkillLevel;
    
    return matchesSearch && matchesCategory && matchesSkillLevel;
  });

  return (
    <>
      <PageMeta 
        title="AI Tools Directory - Pidrai"
        description="Discover powerful AI tools integrated into Pidrai. Browse by category, skill level, or search for specific use cases."
      />
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-8">
            <div className="text-center space-y-4 animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                AI Tools Directory
              </h1>
              <p className="text-lg text-gray-300 max-w-2xl mx-auto">
                Discover the perfect AI tools for your needs. Browse by category, skill level, or search for specific use cases.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="space-y-6 animate-fade-in">
              <DirectorySearch 
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
              
              <DirectoryFilters 
                categories={CATEGORIES}
                skillLevels={SKILL_LEVELS}
                selectedCategory={selectedCategory}
                selectedSkillLevel={selectedSkillLevel}
                onCategoryChange={setSelectedCategory}
                onSkillLevelChange={setSelectedSkillLevel}
              />
            </div>

            {/* Results Count */}
            <div className="text-center text-gray-400 animate-fade-in">
              Found {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'}
            </div>

            {/* Tools Grid or Empty State */}
            {filteredTools.length > 0 ? (
              <DirectoryGrid 
                tools={filteredTools}
                onToolAction={handleToolAction}
              />
            ) : (
              <EmptyState searchTerm={searchTerm} />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AIDirectory;
