# PIDRAI AI Platform

> **Advanced AI-Powered Workspace** - Specialized AI assistants for professionals across different industries and roles.

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](https://choosealicense.com/licenses/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.0+-blue.svg)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-green.svg)](https://supabase.com/)

## 🚀 Quick Start

```bash
# Clone the repository
git clone [repository-url]
cd digital-ai-mentor

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Configure your Supabase credentials in .env

# Start development server
npm run dev

# Open http://localhost:5173
```

## 📋 Table of Contents

- [🎯 Project Overview](#-project-overview)
- [🏗️ Architecture](#️-architecture)
- [🧭 Project Structure](#-project-structure)
- [✨ Key Features](#-key-features)
- [🔧 Technology Stack](#-technology-stack)
- [📚 Documentation](#-documentation)
- [🛠️ Development](#️-development)
- [🚢 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)

## 🎯 Project Overview

PIDRAI is a comprehensive AI platform that provides specialized artificial intelligence assistants tailored for different professional personas:

- **🎨 Artist Workspace** - Creative tools and AI assistance for artists and designers
- **👨‍💼 Business Workspace** - Strategic planning and business intelligence tools
- **👩‍💻 Developer Workspace** - Code analysis, debugging, and development assistance
- **🎓 Student Workspace** - Educational support and learning enhancement
- **📊 Analyst Workspace** - Data analysis and reporting capabilities
- **🏢 Executive Workspace** - Leadership and decision-making support

### 🎵 Additional Features
- **Music Studio** - AI-powered music generation and editing
- **Code Analysis** - Advanced code review and optimization tools
- **Real-time Chat** - Streaming AI responses with persistent conversation history
- **Project Management** - Collaborative workspaces with version control

## 🏗️ Architecture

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
```

**Key Architectural Principles:**
- **Serverless-First** - Scalable edge functions for backend logic
- **Real-time Streaming** - WebSocket-like streaming for AI responses
- **Security by Design** - Row-level security on all database operations
- **Mobile-Responsive** - Adaptive interfaces for all device types

## 🧭 Project Structure

```
📦 PIDRAI AI Platform
├── 📁 src/                          # Frontend application source
│   ├── 📁 components/               # Reusable UI components
│   │   ├── 📁 ui/                   # Base UI components (shadcn/ui)
│   │   ├── 📁 chat/                 # Chat-related components
│   │   ├── 📁 orchestrator/         # AI orchestration components
│   │   ├── 📁 mobile/               # Mobile-specific components
│   │   └── 📁 workspaces/           # Workspace management
│   ├── 📁 pages/                    # Route components
│   │   ├── 📁 dra/                  # DRA workspace pages
│   │   └── 📄 Index.tsx             # Main dashboard page
│   ├── 📁 contexts/                 # React context providers
│   │   ├── 📄 AuthContext.tsx       # Authentication state
│   │   ├── 📄 SubscriptionContext.tsx # Subscription management
│   │   └── 📄 ProjectContext.tsx    # Project state management
│   ├── 📁 hooks/                    # Custom React hooks
│   │   ├── 📄 useChatSessions.tsx   # Chat session management
│   │   ├── 📄 useAutoSave.ts        # Auto-save functionality
│   │   └── 📄 useMusicPlayer.ts     # Music player controls
│   ├── 📁 utils/                    # Utility functions
│   │   ├── 📄 safeDataAccess.ts     # Safe data operations
│   │   ├── 📄 analytics.ts          # Analytics tracking
│   │   └── 📄 requestThrottler.ts   # API rate limiting
│   └── 📁 integrations/             # Third-party integrations
│       └── 📁 supabase/             # Supabase client & types
├── 📁 supabase/                     # Backend services
│   ├── 📁 functions/                # Edge functions (serverless)
│   │   ├── 📄 ai-chat-stream/       # Streaming chat responses
│   │   ├── 📄 ai-orchestrator/      # Multi-step AI orchestration
│   │   ├── 📄 music-send/           # Music generation API
│   │   └── 📄 chat-send/            # Non-streaming chat
│   ├── 📁 migrations/               # Database schema changes
│   └── 📄 config.toml               # Supabase configuration
├── 📁 docs/                         # Comprehensive documentation
│   ├── 📄 architecture.md           # System architecture
│   ├── 📄 api-reference.md          # API documentation
│   ├── 📄 database-schema.md        # Database structure
│   └── 📄 user-flows.md             # User journey diagrams
├── 📁 public/                       # Static assets
└── 📄 package.json                  # Project dependencies
```

## ✨ Key Features

### 🤖 AI-Powered Assistance
- **Multi-Model Support** - OpenAI GPT integration with custom model selection
- **Streaming Responses** - Real-time AI response streaming for better UX
- **Context Awareness** - Persistent conversation history and session management
- **Persona-Specific** - AI behavior tailored to professional roles

### 💬 Advanced Chat System
- **Real-time Streaming** - Server-sent events for immediate response display
- **Message Persistence** - All conversations saved with full history
- **Session Management** - Organized chat sessions with titles and metadata
- **Mobile Optimized** - Responsive chat interface for all devices

### 🎵 Music Generation
- **AI Music Creation** - Integration with Suno API for music generation
- **Playlist Management** - Organize and manage generated music tracks
- **Audio Player** - Built-in music player with playback controls
- **Export Options** - Download and share generated music

### 👨‍💻 Code Analysis
- **Intelligent Code Review** - AI-powered code analysis and suggestions
- **Multi-Language Support** - Support for various programming languages
- **Project Management** - Code project organization and collaboration
- **Export Capabilities** - Download code projects and analyses

### 🔐 Security & Privacy
- **Row-Level Security** - Database-level access control for all user data
- **JWT Authentication** - Secure token-based authentication system
- **Data Encryption** - All sensitive data encrypted at rest and in transit
- **GDPR Compliant** - Privacy-focused data handling and user controls

## 🔧 Technology Stack

### Frontend
- **⚛️ React 18** - Modern React with hooks and concurrent features
- **📘 TypeScript 5.0+** - Type-safe development with advanced TypeScript features
- **🎨 Tailwind CSS** - Utility-first CSS framework with custom design system
- **⚡ Vite** - Fast build tool and development server
- **🧩 Shadcn/ui** - High-quality component library with accessibility focus

### Backend
- **🚀 Supabase** - Backend-as-a-Service with PostgreSQL database
- **⛅ Edge Functions** - Serverless functions running on Deno runtime
- **🐘 PostgreSQL** - Robust relational database with advanced features
- **🔐 Row Level Security** - Database-level access control and security

### AI & External Services
- **🤖 OpenAI API** - GPT models for chat and content generation
- **🎵 Suno API** - AI music generation and audio processing
- **📊 Analytics** - User behavior tracking and performance monitoring

### DevOps & Deployment
- **📱 Vercel** - Frontend deployment with global CDN
- **☁️ Supabase Cloud** - Managed database and edge functions hosting
- **🔄 GitHub Actions** - Automated testing and deployment pipelines

## 📚 Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[📖 Full Documentation](./docs/README.md)** - Complete documentation index
- **[🏗️ Architecture Guide](./docs/architecture.md)** - System design and component relationships
- **[📊 Database Schema](./docs/database-schema.md)** - Complete database structure
- **[🔌 API Reference](./docs/api-reference.md)** - Edge functions and API endpoints
- **[🧩 Component Guide](./docs/components.md)** - UI components and usage examples
- **[👤 User Flows](./docs/user-flows.md)** - User journey visualizations

### 🧪 Testing

- **[✅ Testing Checklist](./TESTING.md)** - Comprehensive QA testing guide for chat functionality

## 🛠️ Development

### Prerequisites
- **Node.js 18+** - Latest LTS version recommended
- **npm 9+** - Package manager
- **Supabase CLI** - For local development and migrations

### Environment Setup

1. **Clone and install dependencies**
   ```bash
   git clone [repository-url]
   cd digital-ai-mentor
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build locally

# Code Quality
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm test             # Run test suite (Deno tests)

# Database
npx supabase start   # Start local Supabase instance
npx supabase db push # Push schema changes
npx supabase gen types # Generate TypeScript types
```

### Code Quality Standards

- **📏 ESLint** - Consistent code style and error prevention
- **🎯 TypeScript** - Strict type checking for better code quality
- **💄 Prettier** - Automated code formatting
- **🔍 Husky** - Git hooks for pre-commit quality checks

### Testing

#### Manual Testing
Before making changes to chat-related code, run the comprehensive testing checklist:

```bash
# Manual testing checklist
open TESTING.md

# Verify all chat functionality works correctly:
# - Session handling and persistence
# - Message logic and UI behavior  
# - Error handling and edge cases
# - Cross-browser compatibility
```

#### Automated E2E Testing
End-to-end tests are implemented with Playwright to cover critical user flows:

```bash
# Install Playwright browsers (first time only)
npm run test:setup

# Run E2E tests headless
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui

# Debug tests step-by-step
npm run test:e2e:debug
```

The automated test suite covers:
- Session creation and persistence
- Message handling and streaming
- Error scenarios and UI states
- Cross-browser compatibility

**Important:** Always run both manual and automated tests when:
- Modifying chat-related components
- Making changes to conversation management
- Before major releases
- After dependency updates that might affect chat functionality

## 🚢 Deployment

### Production Deployment

1. **Frontend (Vercel)**
   ```bash
   # Connected to GitHub for automatic deployments
   # Environment variables configured in Vercel dashboard
   ```

2. **Backend (Supabase)**
   ```bash
   # Database and Edge Functions deployed automatically
   # Migrations applied through Supabase CLI
   supabase db push --linked
   ```

### Environment Configuration

**Required Environment Variables:**
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key
- `OPENAI_API_KEY` - OpenAI API key (server-side)
- `SUNO_API_KEY` - Suno API key for music generation

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](./CONTRIBUTING.md) for details on:

- **🐛 Bug Reports** - How to report issues effectively
- **✨ Feature Requests** - Proposing new features and enhancements  
- **💻 Code Contributions** - Development workflow and pull request process
- **📖 Documentation** - Improving and maintaining documentation

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes with proper testing
4. Commit using conventional commits (`git commit -m 'feat: add amazing feature'`)
5. Push to your branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request with detailed description

---

## 📄 License

This project is proprietary. All rights reserved.

## 🆘 Support

- **📧 Email**: [support@pidrai.com](mailto:support@pidrai.com)
- **💬 Discord**: [Join our community](https://discord.gg/pidrai)
- **📚 Documentation**: [docs.pidrai.com](https://docs.pidrai.com)
- **🐛 Bug Reports**: [GitHub Issues](https://github.com/pidrai/issues)

---

<div align="center">
  <p><strong>Built with ❤️ by the PIDRAI Team</strong></p>
  <p>Empowering professionals with AI-driven productivity tools</p>
</div>
