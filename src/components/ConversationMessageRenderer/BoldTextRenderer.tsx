import React from 'react';
import { preprocessFormatting } from './utils';

interface BoldTextRendererProps {
  content: string;
  className?: string;
}

const BoldTextRenderer: React.FC<BoldTextRendererProps> = ({
  content,
  className = ""
}) => {
  // 1. Remove any inline Markdown images (![alt](url))
  let safeContent = content.replace(/\!\[.*?\]\(https?:\/\/[^\s)]+\)/gi, "");

  // 2. Remove any standalone URLs that are not part of markdown links
  safeContent = safeContent.replace(/(?<!\]\()https?:\/\/[^\s)]+(?!\))/gi, "");

  // 3. Convert headers, bold, underline, italic, and markdown links into HTML
  const html = preprocessFormatting(safeContent);

  return (
    <div
      className={`${className} whitespace-pre-wrap`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default BoldTextRenderer;
