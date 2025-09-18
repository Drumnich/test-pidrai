
import React, { useState } from 'react';
import StreamingChatInterface from './StreamingChatInterface';

/**
 * Provider component that manages the state for the streaming chat interface
 * Handles the visibility toggle and provides a simple wrapper around the main chat component
 * 
 * @returns {JSX.Element} ChatInterfaceProvider component with toggle functionality
 * 
 * @example
 * ```tsx
 * <ChatInterfaceProvider />
 * ```
 */

const ChatInterfaceProvider: React.FC = () => {
  const [isChatInterfaceOpen, setIsChatInterfaceOpen] = useState(false);

  /**
   * Toggles the visibility state of the chat interface
   */
  const handleChatInterfaceToggle = () => {
    setIsChatInterfaceOpen(!isChatInterfaceOpen);
  };

  return <StreamingChatInterface isOpen={isChatInterfaceOpen} onToggle={handleChatInterfaceToggle} />;
};

export default ChatInterfaceProvider;
