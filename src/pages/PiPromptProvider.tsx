import React, { useEffect } from 'react';
import PiPromptProvider from '@/components/PiPromptProvider';

const PiPromptProviderPage = () => {
  useEffect(() => {
    document.title = 'Pi Prompt Provider | Optimized AI Prompts & Tools';
    const desc = 'Generate optimized AI prompts with step-by-step guidance and direct tool links.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', desc);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://rork.com/pi-prompt-provider');
  }, []);

  return <PiPromptProvider />;
};

export default PiPromptProviderPage;