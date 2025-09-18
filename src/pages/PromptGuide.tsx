
import React from 'react';
import PromptSchool from '@/components/PromptSchool';
import { PageLayout } from '@/components/layout';
import Footer from '@/components/Footer';

const PromptGuide = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex flex-col">
      <div className="w-full px-6 py-8 flex-1">
        <PromptSchool />
      </div>
      <Footer />
    </div>
  );
};

export default PromptGuide;
