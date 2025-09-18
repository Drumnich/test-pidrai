import React from 'react';
import { PageLayout } from '@/components/layout';
import HelpHeader from './HelpHeader';
import HelpSearch from './HelpSearch';
import HelpCategories from './HelpCategories';
import HelpFAQ from './HelpFAQ';
import HelpSupport from './HelpSupport';

const HelpPage = () => {
  return (
    <PageLayout
      title="Help Center – Support & Documentation"
      description="Find answers to your questions and learn how to get the most out of Pidrai's AI tools."
      className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <HelpHeader />
        <HelpSearch />
        <HelpCategories />
        <HelpFAQ />
        <HelpSupport />
      </div>
    </PageLayout>
  );
};

export default HelpPage;