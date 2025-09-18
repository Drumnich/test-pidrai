import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ModelSelector from '@/components/ModelSelector';

interface ChatHeaderProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  onDownloadPDF: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  selectedModel, 
  onModelChange, 
  onDownloadPDF 
}) => {
  return (
    <div className="flex items-center justify-between p-4 bg-card border-b">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold">Pidra AI Assistant</h1>
        <ModelSelector 
          selectedModel={selectedModel}
          onModelChange={onModelChange}
        />
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onDownloadPDF}
        className="flex items-center gap-2"
      >
        <Download className="h-4 w-4" />
        Export PDF
      </Button>
    </div>
  );
};

export default ChatHeader;