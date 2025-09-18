import React, { useRef, useState } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FileUpload from './FileUpload';
import FilePreview from './FilePreview';

interface AttachedFileData {
  fileId: string;
  filename: string;
  contentType: string;
  fileSize: number;
  previewData: any;
}

interface ChatInputProps {
  inputMessage: string;
  onInputChange: (value: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  isLoading: boolean;
  attachedFile: AttachedFileData | null;
  onFileAttach: (fileData: AttachedFileData) => void;
  onRemoveFile: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  inputMessage,
  onInputChange,
  onSendMessage,
  onKeyPress,
  isLoading,
  attachedFile,
  onFileAttach,
  onRemoveFile
}) => {
  const [showFileUpload, setShowFileUpload] = useState(false);

  const handleFileUploaded = (fileData: AttachedFileData) => {
    onFileAttach(fileData);
    setShowFileUpload(false);
  };

  const handleRemoveFile = () => {
    onRemoveFile();
    setShowFileUpload(false);
  };

  return (
    <div className="border-t bg-card p-4 space-y-4">
      {showFileUpload && !attachedFile && (
        <FileUpload
          onFileUploaded={handleFileUploaded}
          attachedFile={null}
          onRemoveFile={() => setShowFileUpload(false)}
        />
      )}

      {attachedFile && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Attached File:</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRemoveFile}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
          <FilePreview
            previewData={attachedFile.previewData}
            filename={attachedFile.filename}
          />
        </div>
      )}

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowFileUpload(!showFileUpload)}
          disabled={isLoading || !!attachedFile}
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        <Input
          value={inputMessage}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyPress}
          placeholder={attachedFile ? "Ask me to analyze this file..." : "Type your message..."}
          disabled={isLoading}
          className="flex-1"
        />
        <Button
          onClick={onSendMessage}
          disabled={isLoading || (!inputMessage.trim() && !attachedFile)}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ChatInput;