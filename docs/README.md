# PIDRAI AI Platform Documentation

Welcome to the comprehensive documentation for the PIDRAI AI Platform - an advanced AI-powered workspace that provides specialized assistants for different professional roles.

## 📖 Documentation Index

- [Architecture Overview](./architecture.md) - System design and component relationships
- [API Reference](./api-reference.md) - Edge functions and database schema
- [Component Guide](./components.md) - UI components and their usage
- [Development Setup](./development.md) - Local development environment setup
- [Deployment Guide](./deployment.md) - Production deployment instructions
- [Database Schema](./database-schema.md) - Complete database structure
- [User Flow Diagrams](./user-flows.md) - User journey visualizations

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd digital-ai-mentor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment**
   ```bash
   cp .env.example .env
   # Fill in your Supabase credentials
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Route components
├── contexts/           # React context providers
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── integrations/       # Third-party integrations
└── types/              # TypeScript type definitions

supabase/
├── functions/          # Edge functions (serverless)
├── migrations/         # Database migrations
└── config.toml        # Supabase configuration
```

## 🎯 Key Features

- **Multi-Persona AI Assistants** - Specialized AI for different professional roles
- **Real-time Chat Interface** - Streaming responses with message persistence
- **Workspace Management** - Project-based organization and collaboration
- **Music Generation** - AI-powered music creation and editing
- **Code Analysis** - Advanced code review and optimization
- **Subscription Management** - Flexible pricing tiers and feature access

## 🔧 Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **AI Integration**: OpenAI GPT models, custom AI orchestration
- **State Management**: React Context + Custom hooks
- **Authentication**: Supabase Auth with JWT
- **Deployment**: Vercel (frontend) + Supabase (backend)

## 📱 Supported Platforms

- **Desktop**: Full-featured web application
- **Mobile**: Responsive design with touch-optimized interface
- **Tablet**: Adaptive layout for medium-screen devices

## 🔐 Security Features

- Row Level Security (RLS) on all database tables
- JWT-based authentication and authorization
- Request throttling and rate limiting
- Input validation and sanitization
- CORS configuration for secure API access

## 📊 Monitoring & Analytics

- Real-time error tracking and logging
- User interaction analytics
- Performance monitoring
- Database query optimization
- Edge function execution metrics

## 🤝 Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for development guidelines and contribution process.

## 📄 License

This project is proprietary. All rights reserved.