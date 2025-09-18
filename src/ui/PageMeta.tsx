import React from 'react';

interface OpenGraphMeta {
  title?: string;
  description?: string;
  url?: string;
  type?: string;
  image?: string;
}

interface PageMetaProps {
  title: string;
  description: string;
  canonicalUrl?: string;
  openGraph?: OpenGraphMeta;
}

// Lightweight meta manager without external deps
const PageMeta: React.FC<PageMetaProps> = ({ title, description, canonicalUrl, openGraph }) => {
  React.useEffect(() => {
    // Title
    document.title = title;

    // Description
    const ensureMeta = (name: string, attr: 'name' | 'property' = 'name') => {
      let el = document.head.querySelector(`meta[${attr}='${name}']`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      return el;
    };

    const descEl = ensureMeta('description');
    descEl.setAttribute('content', description);

    // Canonical
    if (canonicalUrl) {
      let link = document.head.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonicalUrl;
    }

    // OpenGraph
    if (openGraph) {
      const ogTitle = ensureMeta('og:title', 'property');
      ogTitle.setAttribute('content', openGraph.title || title);
      const ogDesc = ensureMeta('og:description', 'property');
      ogDesc.setAttribute('content', openGraph.description || description);
      if (openGraph.url) {
        const ogUrl = ensureMeta('og:url', 'property');
        ogUrl.setAttribute('content', openGraph.url);
      }
      if (openGraph.type) {
        const ogType = ensureMeta('og:type', 'property');
        ogType.setAttribute('content', openGraph.type);
      }
      if (openGraph.image) {
        const ogImage = ensureMeta('og:image', 'property');
        ogImage.setAttribute('content', openGraph.image);
      }
    }
  }, [title, description, canonicalUrl, openGraph]);

  return null;
};

export default PageMeta;
