import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import PageMeta from '@/ui/PageMeta';

interface PageLayoutProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  showBackButton?: boolean;
  className?: string;
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  openGraph?: {
    title: string;
    description: string;
    url: string;
    type: string;
  };
}

const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  description,
  children,
  showBackButton = false,
  className = "",
  metaTitle,
  metaDescription,
  canonicalUrl,
  openGraph
}) => {
  const navigate = useNavigate();

  return (
    <>
      <PageMeta 
        title={metaTitle || title}
        description={metaDescription || description || `${title} page for PIDRAI AI platform`}
        canonicalUrl={canonicalUrl}
        openGraph={openGraph}
      />
      <div className={`min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 ${className}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {showBackButton && (
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="mb-4 text-gray-300 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          )}
          
          {children}
        </div>
      </div>
    </>
  );
};

export default PageLayout;