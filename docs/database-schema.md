# Database Schema Documentation

This document describes the complete database schema for the PIDRAI AI Platform, including all tables, relationships, and security policies.

## Core Tables

### Authentication & User Management

#### `profiles` table
Extended user information and preferences.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  profile_completed BOOLEAN DEFAULT FALSE,
  subscription_tier TEXT DEFAULT 'free',
  credits INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**RLS Policies:**
- Users can view and update their own profile
- Public read access for display names and avatars

### Chat System

#### `chat_sessions` table
Conversation threads with metadata and user associations.

```sql
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New Chat',
  persona TEXT DEFAULT 'general',
  starred BOOLEAN DEFAULT FALSE,
  archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Indexes:**
```sql
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_chat_sessions_updated_at ON chat_sessions(updated_at DESC);
```

**RLS Policies:**
- Users can create, read, update, and delete their own sessions

#### `messages` table
Individual chat messages with content and metadata.

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Indexes:**
```sql
CREATE INDEX idx_messages_session_id ON messages(session_id);
CREATE INDEX idx_messages_user_id ON messages(user_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

**RLS Policies:**
- Users can create and read messages in their own sessions
- Messages are automatically filtered by session ownership

### Project Management

#### `projects` table
User projects and workspaces for code and content.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT DEFAULT 'general' CHECK (type IN ('general', 'coding', 'music', 'writing')),
  content JSONB DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  visibility TEXT DEFAULT 'private' CHECK (visibility IN ('private', 'public', 'shared')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Indexes:**
```sql
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_type ON projects(type);
CREATE INDEX idx_projects_updated_at ON projects(updated_at DESC);
```

#### `project_collaborators` table
Project sharing and collaboration permissions.

```sql
CREATE TABLE project_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('owner', 'editor', 'viewer')),
  invited_by UUID REFERENCES auth.users(id),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);
```

### Music Generation

#### `songs` table
Generated music tracks with metadata and user associations.

```sql
CREATE TABLE songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  prompt TEXT NOT NULL,
  model_version TEXT DEFAULT 'v3.5',
  suno_id TEXT,
  audio_url TEXT,
  image_url TEXT,
  duration INTEGER, -- in seconds
  tags TEXT[] DEFAULT '{}',
  lyrics TEXT,
  status TEXT DEFAULT 'generating' CHECK (status IN ('generating', 'completed', 'failed')),
  generation_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
```

**Indexes:**
```sql
CREATE INDEX idx_songs_user_id ON songs(user_id);
CREATE INDEX idx_songs_status ON songs(status);
CREATE INDEX idx_songs_created_at ON songs(created_at DESC);
CREATE INDEX idx_songs_suno_id ON songs(suno_id) WHERE suno_id IS NOT NULL;
```

#### `music_playlists` table
User-created playlists for organizing generated music.

```sql
CREATE TABLE music_playlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `playlist_songs` table
Many-to-many relationship between playlists and songs.

```sql
CREATE TABLE playlist_songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  playlist_id UUID NOT NULL REFERENCES music_playlists(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(playlist_id, song_id)
);
```

### Subscription Management

#### `subscriptions` table
User subscription details and billing information.

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'business', 'enterprise')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'incomplete')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `usage_tracking` table
Track API usage and feature consumption for billing.

```sql
CREATE TABLE usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature TEXT NOT NULL, -- 'chat', 'music', 'coding', etc.
  usage_count INTEGER DEFAULT 1,
  date DATE DEFAULT CURRENT_DATE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, feature, date)
);
```

### Draft System

#### `drafts` table
Auto-saved drafts for various content types.

```sql
CREATE TABLE drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('chat', 'coding', 'music', 'image')),
  context_id TEXT NOT NULL, -- session_id, project_id, etc.
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, kind, context_id)
);
```

## Database Functions

### Automatic Timestamp Updates

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to relevant tables
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_sessions_updated_at
  BEFORE UPDATE ON chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Usage Tracking Function

```sql
CREATE OR REPLACE FUNCTION track_usage(
  p_user_id UUID,
  p_feature TEXT,
  p_count INTEGER DEFAULT 1
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO usage_tracking (user_id, feature, usage_count, date)
  VALUES (p_user_id, p_feature, p_count, CURRENT_DATE)
  ON CONFLICT (user_id, feature, date)
  DO UPDATE SET usage_count = usage_tracking.usage_count + p_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Row Level Security (RLS) Policies

### General Security Principles

1. **User Isolation**: All user data is isolated using RLS policies
2. **Resource Ownership**: Users can only access resources they own or have been granted access to
3. **Subscription Validation**: Feature access is controlled by subscription tier
4. **Content Privacy**: Private content remains private unless explicitly shared

### Example RLS Policies

```sql
-- Chat Sessions - Users can only access their own sessions
CREATE POLICY "Users can view their own chat sessions"
  ON chat_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own chat sessions"
  ON chat_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat sessions"
  ON chat_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Messages - Users can only access messages in their sessions
CREATE POLICY "Users can view messages in their sessions"
  ON messages FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM chat_sessions WHERE id = messages.session_id
    )
  );

-- Projects - Users can access projects they own or collaborate on
CREATE POLICY "Users can view accessible projects"
  ON projects FOR SELECT
  USING (
    auth.uid() = user_id OR
    auth.uid() IN (
      SELECT user_id FROM project_collaborators 
      WHERE project_id = projects.id AND accepted_at IS NOT NULL
    )
  );
```

## Storage Buckets

### File Storage Configuration

```sql
-- User uploads (avatars, attachments)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('user-uploads', 'user-uploads', false);

-- Music files (generated audio)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('music-files', 'music-files', false);

-- Project exports
INSERT INTO storage.buckets (id, name, public) 
VALUES ('project-exports', 'project-exports', false);
```

### Storage Policies

```sql
-- User uploads - users can manage their own files
CREATE POLICY "Users can upload their own files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'user-uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
```

## Performance Considerations

### Indexing Strategy

1. **Primary Keys**: All tables use UUID primary keys for distributed scaling
2. **Foreign Keys**: Indexed for efficient joins and cascading operations
3. **Query Patterns**: Indexes based on common query patterns and filters
4. **Composite Indexes**: For complex query patterns involving multiple columns

### Query Optimization

1. **Connection Pooling**: Efficient database connection management
2. **Prepared Statements**: Reduced query parsing overhead
3. **Batch Operations**: Bulk inserts and updates for better performance
4. **Pagination**: Cursor-based pagination for large result sets

### Monitoring

1. **Query Performance**: Regular analysis of slow queries
2. **Index Usage**: Monitoring index effectiveness
3. **Connection Health**: Database connection monitoring
4. **Storage Growth**: Tracking database and storage growth patterns

This schema provides a robust foundation for the PIDRAI AI Platform with proper security, performance, and scalability considerations.