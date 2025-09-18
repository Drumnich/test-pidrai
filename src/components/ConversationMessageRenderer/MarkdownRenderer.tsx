import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = ""
}) => {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Custom code block renderer with syntax highlighting
          code({ node, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match;
            
            return isInline ? (
              <code 
                className="bg-muted/50 text-muted-foreground px-1.5 py-0.5 rounded text-sm font-mono" 
                {...props}
              >
                {children}
              </code>
            ) : (
              <SyntaxHighlighter
                style={oneDark as any}
                language={match[1]}
                PreTag="div"
                className="rounded-md overflow-hidden"
                {...props}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            );
          },
          // Custom heading renderers
          h1({ children, ...props }) {
            return (
              <h1 className="text-2xl font-bold text-foreground mt-6 mb-4 first:mt-0" {...props}>
                {children}
              </h1>
            );
          },
          h2({ children, ...props }) {
            return (
              <h2 className="text-xl font-semibold text-foreground mt-5 mb-3 first:mt-0" {...props}>
                {children}
              </h2>
            );
          },
          h3({ children, ...props }) {
            return (
              <h3 className="text-lg font-semibold text-foreground mt-4 mb-2 first:mt-0" {...props}>
                {children}
              </h3>
            );
          },
          h4({ children, ...props }) {
            return (
              <h4 className="text-base font-medium text-foreground mt-4 mb-2 first:mt-0" {...props}>
                {children}
              </h4>
            );
          },
          // Custom paragraph renderer
          p({ children, ...props }) {
            return (
              <p className="text-foreground leading-relaxed mb-3 last:mb-0" {...props}>
                {children}
              </p>
            );
          },
          // Custom list renderers
          ul({ children, ...props }) {
            return (
              <ul className="list-disc list-inside space-y-1 mb-3 text-foreground" {...props}>
                {children}
              </ul>
            );
          },
          ol({ children, ...props }) {
            return (
              <ol className="list-decimal list-inside space-y-1 mb-3 text-foreground" {...props}>
                {children}
              </ol>
            );
          },
          li({ children, ...props }) {
            return (
              <li className="text-foreground" {...props}>
                {children}
              </li>
            );
          },
          // Custom blockquote renderer
          blockquote({ children, ...props }) {
            return (
              <blockquote 
                className="border-l-4 border-primary/40 pl-4 py-2 mb-3 bg-muted/20 rounded-r text-muted-foreground italic" 
                {...props}
              >
                {children}
              </blockquote>
            );
          },
          // Custom table renderers
          table({ children, ...props }) {
            return (
              <div className="overflow-x-auto mb-3">
                <table className="min-w-full border-collapse border border-border rounded-md" {...props}>
                  {children}
                </table>
              </div>
            );
          },
          th({ children, ...props }) {
            return (
              <th 
                className="border border-border bg-muted/50 px-3 py-2 text-left font-medium text-foreground" 
                {...props}
              >
                {children}
              </th>
            );
          },
          td({ children, ...props }) {
            return (
              <td className="border border-border px-3 py-2 text-foreground" {...props}>
                {children}
              </td>
            );
          },
          // Custom link renderer
          a({ children, href, ...props }) {
            return (
              <a 
                href={href}
                className="text-primary hover:text-primary/80 underline underline-offset-2"
                target="_blank"
                rel="noopener noreferrer"
                {...props}
              >
                {children}
              </a>
            );
          },
          // Custom horizontal rule
          hr({ ...props }) {
            return <hr className="border-border my-6" {...props} />;
          },
          // Custom strong/bold renderer
          strong({ children, ...props }) {
            return (
              <strong className="font-semibold text-foreground" {...props}>
                {children}
              </strong>
            );
          },
          // Custom emphasis/italic renderer
          em({ children, ...props }) {
            return (
              <em className="italic text-foreground" {...props}>
                {children}
              </em>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;