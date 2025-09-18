import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MarkdownRenderer from '../MarkdownRenderer';

describe('MarkdownRenderer', () => {
  describe('Heading Rendering', () => {
    it('should render headings with proper styling', () => {
      const markdownContent = `
# Main Heading
## Sub Heading
### Small Heading
#### Tiny Heading
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Main Heading');
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Sub Heading');
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Small Heading');
      expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('Tiny Heading');

      // Check classes are applied
      expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-2xl', 'font-bold');
      expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-xl', 'font-semibold');
    });
  });

  describe('List Rendering', () => {
    it('should render unordered lists properly', () => {
      const markdownContent = `
- First item
- Second item
- Third item
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      const list = screen.getByRole('list');
      expect(list).toHaveClass('list-disc', 'list-inside');
      
      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(3);
      expect(items[0]).toHaveTextContent('First item');
      expect(items[1]).toHaveTextContent('Second item');
      expect(items[2]).toHaveTextContent('Third item');
    });

    it('should render ordered lists properly', () => {
      const markdownContent = `
1. First step
2. Second step
3. Third step
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      const list = screen.getByRole('list');
      expect(list).toHaveClass('list-decimal', 'list-inside');
      
      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(3);
    });

    it('should handle nested lists', () => {
      const markdownContent = `
- Main item 1
  - Sub item 1
  - Sub item 2
- Main item 2
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      const lists = screen.getAllByRole('list');
      expect(lists.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Code Block Rendering', () => {
    it('should render inline code with proper styling', () => {
      const markdownContent = 'Here is some `inline code` in the text.';

      render(<MarkdownRenderer content={markdownContent} />);

      const codeElement = screen.getByText('inline code');
      expect(codeElement).toHaveClass('bg-muted/50', 'text-muted-foreground', 'px-1.5', 'py-0.5', 'rounded');
    });

    it('should render code blocks with syntax highlighting', () => {
      const markdownContent = `
\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      // Check that syntax highlighter is used
      expect(screen.getByText('function')).toBeInTheDocument();
      expect(screen.getByText('hello')).toBeInTheDocument();
    });

    it('should handle code blocks without language specification', () => {
      const markdownContent = `
\`\`\`
const x = 5;
const y = 10;
\`\`\`
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      expect(screen.getByText('const x = 5;')).toBeInTheDocument();
      expect(screen.getByText('const y = 10;')).toBeInTheDocument();
    });
  });

  describe('Text Formatting', () => {
    it('should render bold text', () => {
      const markdownContent = 'This is **bold text** in markdown.';

      render(<MarkdownRenderer content={markdownContent} />);

      const boldElement = screen.getByText('bold text');
      expect(boldElement.tagName.toLowerCase()).toBe('strong');
      expect(boldElement).toHaveClass('font-semibold');
    });

    it('should render italic text', () => {
      const markdownContent = 'This is *italic text* in markdown.';

      render(<MarkdownRenderer content={markdownContent} />);

      const italicElement = screen.getByText('italic text');
      expect(italicElement.tagName.toLowerCase()).toBe('em');
      expect(italicElement).toHaveClass('italic');
    });

    it('should render strikethrough text (GFM)', () => {
      const markdownContent = 'This is ~~strikethrough text~~ in markdown.';

      render(<MarkdownRenderer content={markdownContent} />);

      expect(screen.getByText('strikethrough text')).toBeInTheDocument();
    });
  });

  describe('Links and Images', () => {
    it('should render links with proper attributes', () => {
      const markdownContent = 'Check out [this link](https://example.com) for more info.';

      render(<MarkdownRenderer content={markdownContent} />);

      const link = screen.getByRole('link', { name: 'this link' });
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link).toHaveClass('text-primary', 'hover:text-primary/80', 'underline');
    });
  });

  describe('Tables (GFM)', () => {
    it('should render tables with proper styling', () => {
      const markdownContent = `
| Feature | Status | Priority |
|---------|---------|----------|
| Streaming | ✅ | High |
| Markdown | ✅ | Medium |
| Tests | 🚧 | High |
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      const table = screen.getByRole('table');
      expect(table).toHaveClass('min-w-full', 'border-collapse');

      const headers = screen.getAllByRole('columnheader');
      expect(headers).toHaveLength(3);
      expect(headers[0]).toHaveTextContent('Feature');
      expect(headers[1]).toHaveTextContent('Status');
      expect(headers[2]).toHaveTextContent('Priority');

      // Check table styling
      headers.forEach(header => {
        expect(header).toHaveClass('border', 'border-border', 'bg-muted/50');
      });
    });
  });

  describe('Blockquotes', () => {
    it('should render blockquotes with proper styling', () => {
      const markdownContent = `
> This is a blockquote
> with multiple lines
> of text.
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      const blockquote = screen.getByText(/This is a blockquote/);
      expect(blockquote.closest('blockquote')).toHaveClass(
        'border-l-4', 'border-primary/40', 'pl-4', 'py-2', 'mb-3', 'bg-muted/20', 'rounded-r'
      );
    });
  });

  describe('Horizontal Rules', () => {
    it('should render horizontal rules', () => {
      const markdownContent = `
Before the rule

---

After the rule
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      expect(screen.getByText('Before the rule')).toBeInTheDocument();
      expect(screen.getByText('After the rule')).toBeInTheDocument();
      
      // Check that hr element exists
      const hr = document.querySelector('hr');
      expect(hr).toBeInTheDocument();
      expect(hr).toHaveClass('border-border', 'my-6');
    });
  });

  describe('Complex Content', () => {
    it('should handle mixed content properly', () => {
      const markdownContent = `
# AI Chat System

## Features

- **Streaming responses** with real-time updates
- *Markdown rendering* for better formatting
- \`Code highlighting\` for technical content

### Code Example

\`\`\`typescript
function updateMessage(content: string) {
  setMessage({ ...message, content, streaming: false });
}
\`\`\`

> **Note**: All messages are persisted to the database after streaming completes.

For more details, visit [our docs](https://example.com/docs).
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      // Check that all elements are rendered
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Chat System');
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Features');
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Code Example');
      
      expect(screen.getByText('Streaming responses')).toBeInTheDocument();
      expect(screen.getByText('Markdown rendering')).toBeInTheDocument();
      expect(screen.getByText('Code highlighting')).toBeInTheDocument();
      
      expect(screen.getByText('updateMessage')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'our docs' })).toBeInTheDocument();
    });

    it('should sanitize content and prevent XSS', () => {
      const markdownContent = `
<script>alert('xss')</script>

# Safe Heading

<img src="x" onerror="alert('xss')">

[Safe link](javascript:alert('xss'))
      `.trim();

      render(<MarkdownRenderer content={markdownContent} />);

      // Should not execute scripts or dangerous attributes
      expect(screen.queryByText('alert')).not.toBeInTheDocument();
      expect(document.querySelector('script')).not.toBeInTheDocument();
      
      // Should still render safe content
      expect(screen.getByText('Safe Heading')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should handle large content efficiently', () => {
      const largeContent = Array(100).fill(0).map((_, i) => `
## Section ${i}

This is paragraph ${i} with some **bold** and *italic* text.

- List item 1
- List item 2
- List item 3

\`\`\`javascript
function test${i}() {
  return "test ${i}";
}
\`\`\`
      `).join('\n\n');

      const startTime = performance.now();
      render(<MarkdownRenderer content={largeContent} />);
      const endTime = performance.now();

      // Should render within reasonable time (adjust threshold as needed)
      expect(endTime - startTime).toBeLessThan(1000); // 1 second

      // Should still render content correctly
      expect(screen.getByText('Section 0')).toBeInTheDocument();
      expect(screen.getByText('Section 99')).toBeInTheDocument();
    });
  });
});