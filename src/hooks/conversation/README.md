# Conversation System Documentation

This directory contains the core conversation management system that handles AI chat sessions, message rendering, and conversation persistence across the application.

## 🏗️ Architecture Overview

The conversation system is organized into logical, self-documenting modules:

```
src/hooks/conversation/
├── useConversationManager.tsx    # Main conversation hook
├── types.ts                      # Type definitions
├── autoSave.ts                   # Auto-save functionality
├── messageHandlers.ts            # Message persistence
├── sessionPersistence.ts         # Local storage management
├── sessionUtils.ts               # Session utilities
└── welcomeMessages.ts            # Welcome message generation

src/components/ConversationMessageRenderer/
├── index.tsx                     # Main message renderer
├── types.ts                      # Component type definitions
├── JsonResponseRenderer.tsx      # JSON response handling
├── DraStepsRenderer.tsx          # DRA step-by-step rendering
├── BoldTextRenderer.tsx          # Text formatting
└── utils.ts                      # Utility functions
```

## 🎯 Key Features

### Conversation Management
- **Session persistence**: Automatic saving to localStorage and database
- **Multi-persona support**: Different AI personalities (analyst, developer, etc.)
- **Real-time messaging**: Streaming responses with live updates
- **History management**: Session loading, starring, and deletion

### Message Rendering
- **Rich content support**: Markdown, JSON, images, downloads
- **DRA steps**: Structured step-by-step data analysis rendering
- **File attachments**: Support for images, documents, and metadata
- **Copy functionality**: Easy content copying with user feedback

### Performance Optimization
- **Auto-save throttling**: Efficient database updates
- **Session caching**: Fast session restoration
- **Cleanup routines**: Automatic old session cleanup
- **Streaming support**: Real-time message updates

## 🛠️ Usage Examples

### Basic Conversation Setup

```tsx
import { useConversationManager } from '@/hooks/conversation/useConversationManager';

function ChatComponent() {
  const {
    conversationMessages,
    addConversationMessage,
    createNewConversationSession,
    loadConversationSession,
    currentSessionId
  } = useConversationManager('developer');

  const handleSendMessage = async (text: string) => {
    const message = {
      id: Date.now(),
      type: 'user' as const,
      content: text,
      timestamp: new Date()
    };
    
    addConversationMessage(message);
    
    // Send to AI service and handle response...
  };

  return (
    <div>
      {conversationMessages.map(msg => (
        <ConversationMessageRenderer 
          key={msg.id}
          content={msg.content}
          message={msg}
        />
      ))}
    </div>
  );
}
```

### Message Rendering

```tsx
import ConversationMessageRenderer from '@/components/ConversationMessageRenderer';

function MessageDisplay({ message }) {
  return (
    <ConversationMessageRenderer 
      content={message.content}
      message={message}
      onCopy={(content) => navigator.clipboard.writeText(content)}
    />
  );
}
```

### Custom Message Types

```tsx
// For specialized rendering
const message = {
  id: 1,
  type: 'assistant',
  content: '**Analysis Complete**\n\nStep 1: Data processing...',
  timestamp: new Date(),
  metadata: {
    analysisType: 'financial',
    confidence: 0.95
  }
};
```

## 🔧 Configuration Options

### Conversation Manager Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `persona` | string | 'original' | AI personality type |
| `onSessionNotFound` | function | undefined | Callback when session not found |

### Message Renderer Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `content` | string | required | Message content to render |
| `message` | object | undefined | Full message object |
| `onCopy` | function | undefined | Copy callback function |

## 🎨 Supported Content Types

### Text Formatting
- **Bold**: `**text**` 
- **Italic**: `*text*`
- **Code**: `code` 
- **Headers**: `# Header`

### Rich Content
- **Images**: `![alt](url)` or `<img>` tags
- **Links**: `[text](url)`
- **JSON**: Automatic formatting and syntax highlighting
- **DRA Steps**: Structured analysis rendering

### File Attachments
- **Images**: Automatic image preview and download
- **Documents**: Download with proper filenames
- **Metadata**: File size, type, and creation info

## 🔄 Data Flow

```mermaid
graph TD
    A[User Input] --> B[useConversationManager]
    B --> C[addConversationMessage]
    C --> D[Auto-save to localStorage]
    C --> E[Save to Database]
    E --> F[Update Session Title]
    B --> G[ConversationMessageRenderer]
    G --> H[Parse Content Type]
    H --> I[Render Rich Content]
```

## 🧪 Testing

### Unit Tests
```bash
# Run conversation hook tests
npm test useConversationManager

# Run message renderer tests  
npm test ConversationMessageRenderer
```

### Integration Tests
```bash
# Test full conversation flow
npm test conversation-flow

# Test message persistence
npm test message-persistence
```

## 🚀 Performance Tips

1. **Use pagination** for large conversation histories
2. **Implement virtualization** for message lists with 100+ messages
3. **Lazy load** file attachments and images
4. **Throttle auto-save** operations to prevent excessive database calls
5. **Clean up** old sessions regularly to manage storage

## 🐛 Common Issues

### Session Not Loading
- Check user authentication status
- Verify session ID format (must be valid UUID)
- Ensure proper error handling in `onSessionNotFound`

### Messages Not Saving
- Confirm user has write permissions
- Check network connectivity
- Verify session exists in database

### Rendering Issues
- Ensure content is properly escaped
- Check for malformed markdown
- Verify image URLs are accessible

## 🔗 Related Components

- **ChatHistorySidebar**: Session management UI
- **ChatMessage**: Individual message wrapper
- **ModelSelector**: AI model selection
- **FileUpload**: File attachment handling

## 📚 API Reference

See individual component files for detailed JSDoc documentation:
- [useConversationManager](./useConversationManager.tsx)
- [ConversationMessageRenderer](../ConversationMessageRenderer/index.tsx)
- [Types](./types.ts)