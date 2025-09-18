import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Edit2, Trash2, Pin, PinOff, Check, X, Plus, Bot, GraduationCap, Palette, Sparkles, FileText, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { ConfirmationDialog } from '@/components/ConfirmationDialog';
interface ChatSession {
  id: string;
  title: string;
  starred: boolean;
  updated_at: string;
  created_at: string;
  persona?: string;
  project?: any; // Add project field to check for saved data
}
interface ChatHistorySidebarProps {
  currentSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewChat: () => void;
  currentPersona?: string;
}
const ChatHistorySidebar: React.FC<ChatHistorySidebarProps> = ({
  currentSessionId,
  onSessionSelect,
  onNewChat,
  currentPersona = 'original'
}) => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const {
    toast
  } = useToast();
  const {
    fetchAllSessions
  } = useConversationManager(currentPersona);
  useEffect(() => {
    fetchSessionsAndUpdate();
  }, [currentPersona]);

  // Listen for session refresh and prepend events
  useEffect(() => {
    const handleSessionsRefresh = (event: CustomEvent) => {
      const {
        persona: eventPersona,
        retryCount
      } = event.detail || {};

      // Only refresh if it matches current persona
      if (eventPersona === currentPersona) {
        console.log(`ChatHistorySidebar: Refreshing sessions for ${eventPersona} (retry: ${retryCount})`);
        fetchSessionsAndUpdate();
      }
    };
    const handleSessionPrepend = (event: CustomEvent) => {
      const {
        session,
        persona: eventPersona
      } = event.detail || {};

      // Only prepend if it matches current persona
      if (eventPersona === currentPersona && session) {
        console.log('ChatHistorySidebar: Optimistically adding session:', session.id);
        setSessions(prevSessions => {
          // Remove existing session with same ID if any, then prepend new one
          const filtered = prevSessions.filter(s => s.id !== session.id);
          return [session, ...filtered];
        });
      }
    };
    window.addEventListener('sessionsRefreshed', handleSessionsRefresh as EventListener);
    window.addEventListener('sessionPrepend', handleSessionPrepend as EventListener);
    return () => {
      window.removeEventListener('sessionsRefreshed', handleSessionsRefresh as EventListener);
      window.removeEventListener('sessionPrepend', handleSessionPrepend as EventListener);
    };
  }, [currentPersona]);

  // Fetch all sessions and update sidebar - now properly filtered by persona
  const fetchSessionsAndUpdate = async () => {
    setLoading(true);
    try {
      const {
        data: {
          user
        }
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      let query = supabase.from('chat_sessions').select('id, title, starred, updated_at, created_at, persona, project').eq('user_id', user.id);

      // Filter by current persona - this is the key fix
      if (currentPersona && currentPersona !== 'original') {
        query = query.eq('persona', currentPersona);
      } else {
        // For 'original' persona, get sessions with no persona or 'original' persona
        query = query.or('persona.is.null,persona.eq.original');
      }
      const {
        data,
        error
      } = await query.order('starred', {
        ascending: false
      }).order('updated_at', {
        ascending: false
      });
      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error fetching chat sessions:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch chat sessions',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  const handleNewChat = async () => {
    await onNewChat();
    await fetchSessionsAndUpdate();
  };
  const handleSessionSelect = async (sessionId: string) => {
    console.log('ChatHistorySidebar: handleSessionSelect called with:', sessionId);
    try {
      await onSessionSelect(sessionId);
      console.log('ChatHistorySidebar: Session selection completed for:', sessionId);
    } catch (error) {
      console.error('ChatHistorySidebar: Error selecting session:', error);
    }
  };
  const getPersonaIcon = (persona?: string) => {
    switch (persona) {
      case 'pi':
        return <Sparkles className="h-3 w-3 text-purple-600" />;
      case 'student':
        return <GraduationCap className="h-3 w-3 text-blue-600" />;
      case 'artist':
        return <Palette className="h-3 w-3 text-purple-600" />;
      case 'dra':
        return;
      default:
        return <Bot className="h-3 w-3 text-gray-600" />;
    }
  };
  const getPersonaLabel = (persona?: string) => {
    switch (persona) {
      case 'pi':
        return 'Pidra Orchestrator';
      case 'student':
        return 'Student';
      case 'artist':
        return 'Artist';
      case 'dra':
        return 'Dra';
      default:
        return 'Original';
    }
  };
  const handleEditStart = (session: ChatSession) => {
    setEditingId(session.id);
    setEditingTitle(session.title);
  };
  const handleEditSave = async (sessionId: string) => {
    if (!editingTitle.trim()) return;

    // 1) Attempt the update and destructure data+error
    const {
      data,
      error
    } = await supabase.from('chat_sessions').update({
      title: editingTitle.trim(),
      updated_at: new Date().toISOString()
    }).eq('id', sessionId);

    // 2) Handle errors
    if (error) {
      // a) Permission denied
      if (error.code === '42501' || error.message?.toLowerCase().includes('permission')) {
        console.warn('Cannot update session title: permission denied.');
        toast({
          title: 'Permission Denied',
          description: "You don't have permission to edit this chat session.",
          variant: 'destructive'
        });
      } else {
        // b) Other database error
        console.error('Error updating session title:', error.message);
        toast({
          title: 'Error',
          description: 'Failed to update chat title.',
          variant: 'destructive'
        });
      }
      return;
    }

    // 3) On success: update your local React state
    setSessions(prev => prev.map(session => session.id === sessionId ? {
      ...session,
      title: editingTitle.trim(),
      updated_at: new Date().toISOString()
    } : session));

    // 4) Exit edit mode
    setEditingId(null);
    setEditingTitle('');
  };
  const handleEditCancel = () => {
    setEditingId(null);
    setEditingTitle('');
  };
  const handleDeleteClick = (sessionId: string) => {
    setDeleteConfirmId(sessionId);
  };
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return;
    try {
      const {
        error
      } = await supabase.from('chat_sessions').delete().eq('id', deleteConfirmId);
      if (error) throw error;
      setSessions(prev => prev.filter(session => session.id !== deleteConfirmId));
      if (currentSessionId === deleteConfirmId) {
        onNewChat();
      }
      toast({
        title: "Success",
        description: "Chat deleted successfully"
      });
    } catch (error) {
      console.error('Error deleting chat:', error);
      toast({
        title: "Error",
        description: "Failed to delete chat",
        variant: "destructive"
      });
    } finally {
      setDeleteConfirmId(null);
    }
  };
  const handleTogglePin = async (sessionId: string, currentStarred: boolean) => {
    try {
      const {
        error
      } = await supabase.from('chat_sessions').update({
        starred: !currentStarred,
        updated_at: new Date().toISOString()
      }).eq('id', sessionId);
      if (error) throw error;
      setSessions(prev => {
        const updated = prev.map(session => session.id === sessionId ? {
          ...session,
          starred: !currentStarred,
          updated_at: new Date().toISOString()
        } : session);

        // Re-sort: starred first, then by updated_at
        return updated.sort((a, b) => {
          if (a.starred && !b.starred) return -1;
          if (!a.starred && b.starred) return 1;
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        });
      });
    } catch (error) {
      console.error('Error toggling pin:', error);
      toast({
        title: "Error",
        description: "Failed to update chat",
        variant: "destructive"
      });
    }
  };
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };
  if (loading) {
    return <div className={`${isCollapsed ? 'w-12' : 'w-64'} bg-gray-900 text-white transition-all duration-200 ease-in-out border-r border-gray-700`}>
        <div className="animate-pulse p-3 space-y-3">
          <div className="h-10 bg-gray-800 rounded-lg"></div>
          {!isCollapsed && (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-800 rounded-lg"></div>)}
            </div>
          )}
        </div>
      </div>;
  }
  return <div className={`${isCollapsed ? 'w-12' : 'w-64'} bg-gray-900 text-white flex flex-col h-full transition-all duration-200 ease-in-out border-r border-gray-700`}>
      {/* Header */}
      <div className={`${isCollapsed ? 'p-2' : 'p-3'} flex flex-col gap-2`}>
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Button
              onClick={() => setIsCollapsed(false)}
              variant="ghost"
              size="sm"
              className="w-8 h-8 p-0 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white"
              title="Open sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button 
              onClick={handleNewChat} 
              variant="ghost"
              className="w-8 h-8 p-0 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white"
              title="New chat"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <Button 
                onClick={handleNewChat} 
                variant="ghost"
                className="flex-1 justify-start gap-3 h-10 px-3 text-sm font-medium text-white hover:bg-gray-700 rounded-lg border border-gray-600"
              >
                <Plus className="h-4 w-4" />
                New chat
              </Button>
              <Button
                onClick={() => setIsCollapsed(true)}
                variant="ghost"
                size="sm"
                className="w-8 h-8 p-0 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white ml-2"
                title="Close sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Chat List - Only show when not collapsed */}
      {!isCollapsed && (
        <ScrollArea className="flex-1 px-2">
          <div className="space-y-1 py-2">
            {sessions.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                <MessageSquare className="h-6 w-6 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No conversations yet</p>
              </div>
            ) : sessions.map(session => (
              <div 
                key={session.id} 
                className={`group relative p-2 rounded-lg cursor-pointer transition-all duration-150 ${currentSessionId === session.id ? 'bg-gray-700' : 'hover:bg-gray-800'}`} 
                onClick={e => {
                  console.log('ChatHistorySidebar: Chat item clicked!', session.id);
                  e.preventDefault();
                  e.stopPropagation();
                  handleSessionSelect(session.id);
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex-1 min-w-0">
                    {editingId === session.id ? (
                      <div className="flex items-center gap-2">
                        <Input 
                          value={editingTitle} 
                          onChange={e => setEditingTitle(e.target.value)} 
                          onMouseDown={e => e.stopPropagation()} 
                          onClick={e => e.stopPropagation()} 
                          className="text-sm bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-gray-500" 
                          autoFocus 
                          onBlur={() => handleEditSave(session.id)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleEditSave(session.id);
                            if (e.key === 'Escape') handleEditCancel();
                          }} 
                        />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span 
                          className="text-sm text-white truncate flex-1 min-w-0"
                          onDoubleClick={() => handleEditStart(session)}
                        >
                          {session.title || 'New chat'}
                        </span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                          {session.starred && (
                            <Pin className="h-3 w-3 text-blue-400" />
                          )}
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 p-0 hover:bg-gray-700 text-gray-400 hover:text-white"
                            onClick={e => {
                              e.stopPropagation();
                              handleEditStart(session);
                            }}
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 p-0 hover:bg-gray-700 text-gray-400 hover:text-red-400"
                            onClick={e => {
                              e.stopPropagation();
                              handleDeleteClick(session.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 p-0 hover:bg-gray-700 text-gray-400 hover:text-blue-400"
                            onClick={e => {
                              e.stopPropagation();
                              handleTogglePin(session.id, session.starred);
                            }}
                          >
                            {session.starred ? <Pin className="h-3 w-3" /> : <PinOff className="h-3 w-3" />}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
      
      <ConfirmationDialog 
        isOpen={deleteConfirmId !== null} 
        onClose={() => setDeleteConfirmId(null)} 
        onConfirm={handleDeleteConfirm} 
        title="Delete chat?" 
        description="This will delete the conversation." 
        confirmText="Delete" 
        cancelText="Cancel" 
        variant="destructive" 
      />
    </div>;
};
export default ChatHistorySidebar;