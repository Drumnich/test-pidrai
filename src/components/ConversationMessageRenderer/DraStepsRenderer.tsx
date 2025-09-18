import React, { useState } from 'react';
import { DraStep } from './types';

interface DraStepsRendererProps {
  steps: DraStep[];
  className?: string;
}

export function parseDraSteps(content: string): DraStep[] | null {
  // Primary regex: Match numbered steps with full format
  const stepRegex = /\d+\. \*\*Step Name:\*\* ([^\n]+)\n\s*- \*\*Best AI Tool:\*\* ([^\n]+)\n\s*- \*\*Why this tool:\*\* ([^\n]+)\n\s*- \*\*Prompt to use:\*\*\n```([\s\S]*?)```(?:\n\s*- \*\*Tool Link:\*\* ([^\n]+))?/g;
  const steps = [];
  let match;
  
  while ((match = stepRegex.exec(content)) !== null) {
    steps.push({
      name: match[1].trim(),
      tool: match[2].trim(),
      reason: match[3].trim(),
      prompt: match[4].trim(),
      link: match[5] ? match[5].trim() : null,
    });
  }
  
  // If no steps found with primary regex, try simpler patterns
  if (steps.length === 0) {
    // Try to match any numbered list format
    const simpleStepRegex = /\d+\.\s*\*\*([^*]+)\*\*[:\s]*([^\n]*)/g;
    while ((match = simpleStepRegex.exec(content)) !== null) {
      steps.push({
        name: match[1].trim(),
        tool: "General AI Tool",
        reason: match[2].trim() || "AI assistance recommended",
        prompt: "Use this information to guide your request",
        link: null,
      });
    }
  }
  
  return steps.length > 0 ? steps : null;
}

const DraStepsRenderer: React.FC<DraStepsRendererProps> = ({ steps, className = "" }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  return (
    <div className={`prose max-w-none ${className}`}>
      {steps.map((step, idx) => (
        <div key={idx} className="mb-6">
          <h3 className="font-bold text-lg mb-2 text-gray-900">Step {idx + 1}: {step.name}</h3>
          <ul className="list-disc ml-6 mb-2">
            <li className="text-gray-800"><strong>Best AI Tool:</strong> {step.tool}</li>
            <li className="text-gray-800"><strong>Why this tool:</strong> {step.reason}</li>
            {step.link && <li className="text-gray-800"><strong>Tool Link:</strong> <a href={step.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{step.link}</a></li>}
          </ul>
          <div>
            <strong className="text-gray-900">Prompt to use:</strong>
            <div className="bg-gray-900 text-green-400 rounded p-4 mt-2 mb-4 overflow-x-auto font-mono text-sm">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(step.prompt);
                  setCopiedIndex(idx);
                  setTimeout(() => setCopiedIndex(null), 2000);
                }}
                className="text-green-300 hover:text-green-100 mb-2 text-xs"
              >
                {copiedIndex === idx ? '✓ Copied!' : '📋 Copy'}
              </button>
              <pre className="whitespace-pre-wrap">{step.prompt}</pre>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DraStepsRenderer;