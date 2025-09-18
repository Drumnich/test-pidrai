
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AI_TOOLS } from '@/data/aiTools';
import { DirectorySearch, EmptyState } from '@/components/directory';
import PageMeta from '@/ui/PageMeta';
import { fuzzySearch, searchScore } from '@/utils/fuzzySearch';

export default function AIToolsDirectory() {
  const [search, setSearch] = useState('');
  
  // Enhanced filtering with fuzzy search and scoring
  const filtered = AI_TOOLS
    .filter(tool =>
      fuzzySearch(search, tool.name) ||
      fuzzySearch(search, tool.description) ||
      fuzzySearch(search, tool.details) ||
      fuzzySearch(search, tool.category) ||
      tool.useCases.some(useCase => fuzzySearch(search, useCase))
    )
    .sort((a, b) => {
      if (!search.trim()) return 0;
      
      // Calculate relevance scores
      const scoreA = Math.max(
        searchScore(search, a.name),
        searchScore(search, a.description),
        searchScore(search, a.details),
        searchScore(search, a.category),
        ...a.useCases.map(useCase => searchScore(search, useCase))
      );
      
      const scoreB = Math.max(
        searchScore(search, b.name),
        searchScore(search, b.description),
        searchScore(search, b.details),
        searchScore(search, b.category),
        ...b.useCases.map(useCase => searchScore(search, useCase))
      );
      
      return scoreB - scoreA; // Higher scores first
    });

  return (
    <>
      <PageMeta 
        title="AI Tools Directory - Pidrai"
        description="Discover powerful AI tools integrated into Pidrai. Each tool is carefully selected and optimized for maximum productivity."
      />
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="space-y-8">
            {/* Header Section */}
            <div className="text-center space-y-4 animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                AI Tools Directory
              </h1>
              <p className="text-lg text-gray-300 max-w-2xl mx-auto">
                Discover powerful AI tools integrated into Pidrai. Each tool is carefully selected and optimized for maximum productivity.
              </p>
            </div>

            {/* Search Section */}
            <div className="flex justify-center mb-10 animate-fade-in">
              <DirectorySearch 
                searchTerm={search}
                onSearchChange={setSearch}
              />
            </div>

            {/* Results Count */}
            <div className="text-center text-gray-400 animate-fade-in">
              Found {filtered.length} {filtered.length === 1 ? 'tool' : 'tools'}
            </div>

            {/* Tools Grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((tool, index) => {
                  const IconComponent = tool.icon;
                  return (
                    <Card 
                      key={tool.id} 
                      className="bg-gray-900/50 border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 hover-scale backdrop-blur-sm animate-fade-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl flex items-center justify-center shadow-lg pulse">
                            <IconComponent className="h-6 w-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <CardTitle className="text-xl font-bold text-white">{tool.name}</CardTitle>
                            <CardDescription className="text-sm font-medium text-purple-400">{tool.category}</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <p className="text-gray-300 leading-relaxed">{tool.description}</p>
                        <p className="text-gray-400 text-sm">{tool.details}</p>
                        
                        <div className="bg-purple-900/20 rounded-lg p-3 border border-purple-500/30">
                          <span className="text-purple-400 font-semibold text-sm">How Pidrai uses it:</span>
                          <p className="text-gray-300 text-sm mt-1">{tool.pidraiIntegration}</p>
                        </div>
                        
                        <Button asChild className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white border-0 hover-scale">
                          <Link to={`/ai-tools/${tool.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`}>
                            Learn More
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <EmptyState searchTerm={search} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
