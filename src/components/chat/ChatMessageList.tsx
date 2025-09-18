import React, { useRef, useEffect } from 'react';
import ChatMessage from '@/components/ChatMessage';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  url?: string;
  filename?: string;
  contentType?: string;
}

interface ChatMessageListProps {
  messages: Message[];
  onCopyMessage: (content: string, id: number) => void;
  copiedMessageId: number | null;
  onReply?: (parentMessageId: string) => void;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  onCopyMessage,
  copiedMessageId,
  onReply
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div 
      ref={chatContainerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          onReply={onReply}
          workspaceColor="purple"
          avatarLetter="D"
          avatarGradient="from-purple-500 to-pink-500"
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessageList;