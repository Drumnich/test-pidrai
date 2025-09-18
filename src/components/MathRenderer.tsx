import React from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  content: string;
}

const MathRenderer: React.FC<MathRendererProps> = ({ content }) => {
  // Enhanced LaTeX pattern matching
  const processLatex = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let key = 0;

    // Match block math ($$...$$)
    const blockMathRegex = /\$\$([\s\S]*?)\$\$/g;
    let blockMatch;
    
    // First, handle block math
    const blockMatches: { start: number; end: number; latex: string }[] = [];
    while ((blockMatch = blockMathRegex.exec(text)) !== null) {
      blockMatches.push({
        start: blockMatch.index,
        end: blockMatch.index + blockMatch[0].length,
        latex: blockMatch[1].trim()
      });
    }

    // Match inline math ($...$) but exclude block math areas
    const inlineMathRegex = /(?<!\$)\$(?!\$)((?:[^$]|\\\$)+?)\$(?!\$)/g;
    let inlineMatch;
    const inlineMatches: { start: number; end: number; latex: string }[] = [];
    
    while ((inlineMatch = inlineMathRegex.exec(text)) !== null) {
      // Check if this inline match is inside a block math
      const isInsideBlock = blockMatches.some(block => 
        inlineMatch!.index >= block.start && inlineMatch!.index <= block.end
      );
      
      if (!isInsideBlock) {
        inlineMatches.push({
          start: inlineMatch.index,
          end: inlineMatch.index + inlineMatch[0].length,
          latex: inlineMatch[1].trim()
        });
      }
    }

    // Combine and sort all matches
    const allMatches = [...blockMatches.map(m => ({ ...m, type: 'block' })), ...inlineMatches.map(m => ({ ...m, type: 'inline' }))]
      .sort((a, b) => a.start - b.start);

    // Process text with matches
    allMatches.forEach((match) => {
      // Add text before the match
      if (lastIndex < match.start) {
        const textPart = text.slice(lastIndex, match.start);
        if (textPart) {
          parts.push(<span key={key++}>{textPart}</span>);
        }
      }

      // Add the math
      try {
        if (match.type === 'block') {
          parts.push(
            <div key={key++} className="my-4 text-center">
              <BlockMath math={match.latex} />
            </div>
          );
        } else {
          parts.push(
            <span key={key++} className="inline-block mx-1">
              <InlineMath math={match.latex} />
            </span>
          );
        }
      } catch (error) {
        console.error('KaTeX render error:', error, 'for:', match.latex);
        // Fallback to raw text with styling
        parts.push(
          <code key={key++} className="bg-red-50 text-red-800 px-1 rounded text-sm">
            {match.type === 'block' ? `$$${match.latex}$$` : `$${match.latex}$`}
          </code>
        );
      }

      lastIndex = match.end;
    });

    // Add remaining text
    if (lastIndex < text.length) {
      const remaining = text.slice(lastIndex);
      if (remaining) {
        parts.push(<span key={key++}>{remaining}</span>);
      }
    }

    return parts.length > 0 ? parts : [<span key={0}>{text}</span>];
  };

  // Split content by lines and process each
  const lines = content.split('\n');
  
  return (
    <div className="math-content">
      {lines.map((line, index) => {
        const processed = processLatex(line);
        return (
          <div key={index} className={index > 0 ? 'mt-2' : ''}>
            {processed}
          </div>
        );
      })}
    </div>
  );
};

export default MathRenderer;