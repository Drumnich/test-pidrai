
import React from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatDownloadButtonProps {
  messages: Message[];
  workspaceTitle: string;
}

const ChatDownloadButton: React.FC<ChatDownloadButtonProps> = ({ messages, workspaceTitle }) => {
  const { toast } = useToast();

  const downloadAsPDF = () => {
    // Filter out the initial welcome message and create content
    const chatMessages = messages.filter(msg => 
      !(msg.id === 1 && msg.type === 'assistant' && msg.content.includes("Hello! I'm Pidra AI"))
    );

    if (chatMessages.length === 0) {
      toast({
        title: "No content to download",
        description: "Start a conversation with Dra to generate downloadable content.",
        variant: "destructive"
      });
      return;
    }

    // Create formatted content for PDF
    const content = `# ${workspaceTitle} - Chat Session
Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}

---

${chatMessages.map((msg, index) => `
## ${msg.type === 'user' ? 'You' : 'Dra'} - ${msg.timestamp.toLocaleTimeString()}

${msg.content}

---
`).join('\n')}

*This document was generated from your chat session with Dra AI Assistant.*
`;

    // Create and download file
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workspaceTitle}-chat-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download started",
      description: "Your chat session has been downloaded as a Markdown file. You can convert it to PDF using any Markdown to PDF converter.",
    });
  };

  return (
    <Button
      onClick={downloadAsPDF}
      variant="outline"
      size="sm"
      className="text-gray-400 hover:text-gray-300 border-gray-600 hover:border-gray-500"
    >
      <Download className="h-4 w-4 mr-2" />
      Download Chat
    </Button>
  );
};

export default ChatDownloadButton;
