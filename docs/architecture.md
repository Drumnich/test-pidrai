# System Architecture

## Overview

The PIDRAI AI Platform follows a modern serverless architecture with clear separation of concerns between frontend presentation, backend services, and data persistence layers.

## High-Level Architecture

```mermaid
graph TB
    User[👤 User] --> Frontend[🖥️ React Frontend]
    Frontend --> EdgeFunctions[⚡ Supabase Edge Functions]
    Frontend --> Database[(🗄️ PostgreSQL Database)]
    
    EdgeFunctions --> AIProviders[🤖 AI Providers]
    EdgeFunctions --> Database
    
    AIProviders --> OpenAI[OpenAI GPT]
    AIProviders --> Suno[Suno API - Music]
    
    Database --> RLS[🛡️ Row Level Security]
    Database --> Storage[📁 File Storage]
    
    style Frontend fill:#e1f5fe
    style EdgeFunctions fill:#f3e5f5
    style Database fill:#e8f5e8
    style AIProviders fill:#fff3e0
```

## Core Components

### 1. Frontend Layer (React + TypeScript)

**Main Entry Points:**
- `src/main.tsx` - Application bootstrap with React Query setup
- `src/App.tsx` - Root component with routing and context providers
- `src/pages/Index.tsx` - Primary dashboard and chat interface

**Key Features:**
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Real-time Streaming**: WebSocket-like streaming for AI responses
- **Context Management**: React Context for global state (Auth, Subscription, Projects)
- **Component Library**: Shadcn/ui components with custom theming

### 2. Backend Layer (Supabase Edge Functions)

**Core Functions:**
- `ai-chat-stream` - Streaming AI chat responses with session management
- `ai-orchestrator` - Multi-step task orchestration and planning
- `music-send` - Music generation via Suno API integration
- `chat-send` - Non-streaming chat for mobile compatibility

**Security & Performance:**
- JWT authentication validation on all protected endpoints
- Request throttling and rate limiting
- CORS configuration for secure browser access
- Database connection pooling and query optimization

### 3. Data Layer (PostgreSQL + Supabase)

**Core Tables:**
- `chat_sessions` - Conversation threads with user associations
- `messages` - Individual chat messages with type and content
- `profiles` - Extended user information and preferences
- `subscriptions` - User subscription tiers and billing information

**Storage:**
- File uploads and user-generated content
- Audio files for music generation
- Project exports and code snapshots

## AI Integration Architecture

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant EdgeFunction
    participant OpenAI
    participant Database
    
    User->>Frontend: Send message
    Frontend->>EdgeFunction: POST /ai-chat-stream
    EdgeFunction->>Database: Save user message
    EdgeFunction->>OpenAI: Stream chat completion
    
    loop Streaming Response
        OpenAI-->>EdgeFunction: Partial response
        EdgeFunction-->>Frontend: Server-sent events
        Frontend-->>User: Real-time display
    end
    
    EdgeFunction->>Database: Save complete response
    EdgeFunction-->>Frontend: Response complete
```

## Component Architecture

### Chat System Components

```mermaid
graph TD
    PidraiChatWrapper[PidraiChatWrapper] --> PidraiChatbot[PidraiChatbot]
    PidraiChatWrapper --> MobilePidraiChatbot[MobilePidraiChatbot]
    
    PidraiChatbot --> MessageRenderer[MessageRenderer]
    PidraiChatbot --> ChatHistorySidebar[ChatHistorySidebar]
    
    MessageRenderer --> BoldTextRenderer[BoldTextRenderer]
    MessageRenderer --> DraStepsRenderer[DraStepsRenderer]
    MessageRenderer --> JsonResponseRenderer[JsonResponseRenderer]
    
    MobilePidraiChatbot --> MobileMessageRenderer[Mobile Message Renderer]
    
    style PidraiChatWrapper fill:#e3f2fd
    style MessageRenderer fill:#f1f8e9
    style ChatHistorySidebar fill:#fce4ec
```

### Workspace Architecture

```mermaid
graph TD
    DraPersonaSelect[Persona Selection] --> WorkspaceRouter{Workspace Type}
    
    WorkspaceRouter --> BusinessWorkspace[Business Workspace]
    WorkspaceRouter --> DeveloperWorkspace[Developer Workspace] 
    WorkspaceRouter --> ArtistWorkspace[Artist Workspace]
    WorkspaceRouter --> StudentWorkspace[Student Workspace]
    WorkspaceRouter --> AnalystWorkspace[Analyst Workspace]
    WorkspaceRouter --> ExecutiveWorkspace[Executive Workspace]
    
    BusinessWorkspace --> WorkspaceChatLayout[Shared Chat Layout]
    DeveloperWorkspace --> CodingWorkspace[Coding Workspace]
    ArtistWorkspace --> WorkspaceChatLayout
    
    style DraPersonaSelect fill:#e8eaf6
    style WorkspaceRouter fill:#f3e5f5
    style CodingWorkspace fill:#e0f2f1
```

## Data Flow Architecture

### Message Processing Pipeline

```mermaid
flowchart LR
    UserInput[User Input] --> Validation{Input Validation}
    Validation -->|Valid| MessageQueue[Message Queue]
    Validation -->|Invalid| ErrorHandler[Error Handler]
    
    MessageQueue --> AIProcessor[AI Processor]
    AIProcessor --> StreamingHandler[Streaming Handler]
    StreamingHandler --> ResponseBuffer[Response Buffer]
    
    ResponseBuffer --> MessagePersistence[(Message Storage)]
    ResponseBuffer --> UserInterface[User Interface]
    
    MessagePersistence --> SessionManager[Session Manager]
    SessionManager --> ChatHistory[Chat History]
    
    style UserInput fill:#e3f2fd
    style AIProcessor fill:#fff3e0
    style MessagePersistence fill:#e8f5e8
```

### State Management Flow

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Authenticating: Login attempt
    Authenticating --> Authenticated: Success
    Authenticating --> Unauthenticated: Failure
    
    Authenticated --> LoadingProfile: Check profile
    LoadingProfile --> ProfileComplete: Profile exists
    LoadingProfile --> ProfileIncomplete: No profile
    
    ProfileIncomplete --> OnboardingFlow: Complete profile
    OnboardingFlow --> PersonaSelection: Profile created
    PersonaSelection --> WorkspaceAccess: Persona selected
    
    ProfileComplete --> SubscriptionCheck: Existing user
    SubscriptionCheck --> WorkspaceAccess: Valid subscription
    SubscriptionCheck --> SubscriptionGate: No subscription
    
    SubscriptionGate --> WorkspaceAccess: Upgrade completed
    WorkspaceAccess --> ActiveSession: Begin chat
    
    ActiveSession --> MessageProcessing: Send message
    MessageProcessing --> ActiveSession: Response received
    ActiveSession --> [*]: Logout
```

## Security Architecture

### Authentication & Authorization

```mermaid
graph TD
    User[User Request] --> AuthMiddleware[Auth Middleware]
    AuthMiddleware --> JWTValidation{JWT Valid?}
    
    JWTValidation -->|No| Unauthorized[401 Unauthorized]
    JWTValidation -->|Yes| RLSCheck[RLS Policy Check]
    
    RLSCheck --> UserContext[User Context]
    UserContext --> ResourceAccess{Resource Access?}
    
    ResourceAccess -->|Allowed| ProcessRequest[Process Request]
    ResourceAccess -->|Denied| Forbidden[403 Forbidden]
    
    ProcessRequest --> Response[Response]
    
    style AuthMiddleware fill:#ffebee
    style RLSCheck fill:#e8f5e8
    style UserContext fill:#e3f2fd
```

### Database Security Model

All database tables implement Row Level Security (RLS) with policies that ensure:

1. **User Isolation**: Users can only access their own data
2. **Session Validation**: Chat sessions are bound to authenticated users
3. **Content Protection**: Messages are only visible to session participants
4. **Subscription Enforcement**: Feature access is validated against subscription tiers

## Performance Optimization

### Caching Strategy

```mermaid
graph LR
    Request[API Request] --> CacheCheck{Cache Hit?}
    CacheCheck -->|Yes| CacheResponse[Return Cached]
    CacheCheck -->|No| DatabaseQuery[Query Database]
    DatabaseQuery --> CacheStore[Store in Cache]
    CacheStore --> Response[Return Response]
    
    style CacheCheck fill:#e8f5e8
    style CacheStore fill:#fff3e0
```

### Database Optimization

- **Connection Pooling**: Efficient database connection management
- **Query Optimization**: Indexed queries for fast data retrieval
- **Batch Operations**: Bulk inserts and updates for better performance
- **Real-time Subscriptions**: Efficient change notifications

## Deployment Architecture

```mermaid
graph TD
    Developer[👩‍💻 Developer] --> GitRepo[📂 Git Repository]
    GitRepo --> VercelDeploy[🚀 Vercel Deployment]
    GitRepo --> SupabaseDeploy[⚡ Supabase Deployment]
    
    VercelDeploy --> CDN[🌐 Global CDN]
    SupabaseDeploy --> EdgeFunctions[⚡ Edge Functions]
    SupabaseDeploy --> Database[(🗄️ Database)]
    
    CDN --> Users[👥 Users]
    EdgeFunctions --> Users
    Database --> EdgeFunctions
    
    style VercelDeploy fill:#e3f2fd
    style SupabaseDeploy fill:#e8f5e8
    style CDN fill:#fff3e0
```

## Scalability Considerations

### Horizontal Scaling
- **Edge Functions**: Auto-scaling serverless functions
- **Database**: Read replicas for improved performance
- **CDN**: Global content distribution
- **File Storage**: Distributed storage with regional caching

### Vertical Scaling
- **Database Optimization**: Query performance tuning
- **Connection Pooling**: Efficient resource utilization
- **Caching Layers**: Reduced database load
- **Background Jobs**: Async processing for heavy operations

This architecture ensures high availability, security, and performance while maintaining developer productivity and system maintainability.