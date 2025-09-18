import React from 'react';
import { Bot, Folder, BookOpen } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TabsSelectorProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  hasCompletedOnboarding: boolean;
  user: any;
}

const TabsSelector: React.FC<TabsSelectorProps> = ({ 
  activeTab, 
  onTabChange, 
  hasCompletedOnboarding, 
  user 
}) => {
  return (
    <div className="border-b border-purple-500/30 mb-8">
      <TabsList className="bg-transparent h-auto p-0 space-x-0">
        {user && hasCompletedOnboarding && (
          <TabsTrigger 
            value="dashboard"
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-purple-400 rounded-none px-6 py-3 font-medium text-gray-300 data-[state=active]:text-purple-400 hover:bg-purple-500/10"
          >
            <Bot className="h-4 w-4 mr-2" />
            My Journey
          </TabsTrigger>
        )}
        <TabsTrigger 
          value="directory"
          className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-purple-400 rounded-none px-6 py-3 font-medium text-gray-300 data-[state=active]:text-purple-400 hover:bg-purple-500/10"
        >
          <Folder className="h-4 w-4 mr-2" />
          AI Tools
        </TabsTrigger>
      </TabsList>
    </div>
  );
};

interface DirectoryTabsSelectorProps {
  activeSubTab: string;
  onSubTabChange: (tab: string) => void;
}

export const DirectoryTabsSelector: React.FC<DirectoryTabsSelectorProps> = ({ 
  activeSubTab, 
  onSubTabChange 
}) => {
  return (
    <div className="flex justify-center">
      <div className="glass-dark rounded-2xl p-2 shadow-lg border border-purple-500/30">
        <button
          onClick={() => onSubTabChange('tools')}
          className={`px-6 py-3 rounded-xl transition-all duration-300 font-medium ${
            activeSubTab === 'tools'
              ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg pulse'
              : 'text-gray-300 hover:bg-purple-500/10 hover:text-purple-400'
          }`}
        >
          <Folder className="h-4 w-4 mr-2" />
          Tools Directory
        </button>
        <button
          onClick={() => onSubTabChange('prompts')}
          className={`px-6 py-3 rounded-xl transition-all duration-300 font-medium mx-2 ${
            activeSubTab === 'prompts'
              ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg pulse'
              : 'text-gray-300 hover:bg-purple-500/10 hover:text-purple-400'
          }`}
        >
          <BookOpen className="h-4 w-4 mr-2" />
          Prompt Guide
        </button>
      </div>
    </div>
  );
};

export default TabsSelector;