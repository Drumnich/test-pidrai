import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { JsonResponse } from './types';

interface JsonResponseRendererProps {
  jsonData: JsonResponse;
  className?: string;
  onOptionSelect?: (option: string) => void;
}

export function tryParseJson(text: string): JsonResponse | null {
  try {
    // Clean the content first - remove any markdown code block markers
    const cleanText = text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
    const parsed = JSON.parse(cleanText);
    
    // Validate it has expected JSON response structure
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as JsonResponse;
    }
  } catch (e) {
    // Not valid JSON, continue with regular rendering
  }
  return null;
}

const JsonResponseRenderer: React.FC<JsonResponseRendererProps> = ({ 
  jsonData, 
  className = "", 
  onOptionSelect 
}) => {
  // Handle multiple_choice type
  if (jsonData.type === 'multiple_choice') {
    return (
      <div className={`space-y-4 ${className}`}>
        {/* Prompt as assistant message */}
        {jsonData.prompt && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-blue-900 font-medium">{jsonData.prompt}</p>
          </div>
        )}

        {/* Options as clickable bubbles */}
        {jsonData.options && jsonData.options.length > 0 && (
          <div className="grid gap-2">
            {jsonData.options.map((option, index) => {
              const optionText = typeof option === 'string' ? option : option.label;
              return (
                <button
                  key={index}
                  className="text-left p-3 bg-white border border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                  onClick={() => {
                    if (onOptionSelect) {
                      onOptionSelect(optionText);
                    }
                  }}
                >
                  <div className="font-medium text-gray-900 hover:text-blue-900">
                    {optionText}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Handle text type with markdown content
  if (jsonData.type === 'text' && jsonData.content) {
    return (
      <div className={`max-w-none ${className}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeSanitize]}
          components={{
            p: ({ children }) => <p className="text-gray-800 leading-relaxed mb-4">{children}</p>,
            h1: ({ children }) => <h1 className="text-xl font-bold text-gray-900 mb-4 mt-6">{children}</h1>,
            h2: ({ children }) => <h2 className="text-lg font-semibold text-gray-900 mb-3 mt-5">{children}</h2>,
            h3: ({ children }) => <h3 className="text-base font-semibold text-gray-900 mb-2 mt-4">{children}</h3>,
            ul: ({ children }) => <ul className="text-gray-800 mb-4 ml-6 list-disc">{children}</ul>,
            ol: ({ children }) => <ol className="text-gray-800 mb-4 ml-6 list-decimal">{children}</ol>,
            li: ({ children }) => <li className="text-gray-800 mb-1">{children}</li>,
            strong: ({ children }) => (
              <span className="font-black text-gray-900" style={{ fontWeight: '900 !important', fontFamily: 'inherit' }}>
                {children}
              </span>
            ),
            em: ({ children }) => <em className="italic text-gray-800">{children}</em>,
            code: ({ children }) => <code className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-mono">{children}</code>,
            pre: ({ children }) => <pre className="bg-gray-900 text-green-400 rounded p-4 overflow-x-auto mb-4">{children}</pre>,
          }}
        >
          {jsonData.content}
        </ReactMarkdown>
      </div>
    );
  }

  // Fallback for legacy format
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Title */}
      {jsonData.title && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">{jsonData.title}</h3>
          {jsonData.message && (
            <p className="text-blue-800">{jsonData.message}</p>
          )}
        </div>
      )}

      {/* Options as Interactive Bubbles */}
      {jsonData.options && jsonData.options.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Choose an option:</h4>
          <div className="grid gap-3">
            {jsonData.options.map((option, index) => {
              const optionData = typeof option === 'string' ? { label: option } : option;
              return (
                <button
                  key={index}
                  className="group text-left p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  onClick={() => {
                    if (onOptionSelect) {
                      onOptionSelect(optionData.label);
                    }
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 group-hover:text-blue-900">
                        {optionData.label}
                      </div>
                      {'description' in optionData && optionData.description && (
                        <div className="text-sm text-gray-600 mt-1 group-hover:text-blue-700">
                          {optionData.description}
                        </div>
                      )}
                    </div>
                    <div className="ml-3 text-gray-400 group-hover:text-blue-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sections */}
      {jsonData.sections && jsonData.sections.length > 0 && (
        <div className="space-y-4">
          {jsonData.sections.map((section, index) => {
            const sectionStyles = {
              info: 'bg-blue-50 border-blue-200 text-blue-900',
              warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
              success: 'bg-green-50 border-green-200 text-green-900',
              error: 'bg-red-50 border-red-200 text-red-900'
            };
            
            const style = sectionStyles[section.type || 'info'];
            
            return (
              <div key={index} className={`border rounded-lg p-4 ${style}`}>
                <h4 className="font-semibold mb-2">{section.title}</h4>
                <div className="text-sm leading-relaxed">{section.content}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fallback for any additional content */}
      {!jsonData.title && !jsonData.prompt && !jsonData.content && !jsonData.options && !jsonData.sections && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
            {JSON.stringify(jsonData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default JsonResponseRenderer;
