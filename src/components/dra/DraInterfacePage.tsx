import React from 'react';
import { PageLayout } from '@/components/layout';
import DraInterface from '@/components/DraInterface';

const DraInterfacePage = () => {
  return (
    <PageLayout 
      title="DRA Interface – Data & Research Assistant"
      description="Access powerful data analysis and research capabilities with DRA."
    >
      <DraInterface />
    </PageLayout>
  );
};

export default DraInterfacePage;