import React, { useEffect, useRef } from 'react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, Loader2, Music, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface GenerationProgressPopupProps {
  taskId: string | null;
  onComplete?: () => void;
  onClose?: () => void;
}

export const GenerationProgressPopup: React.FC<GenerationProgressPopupProps> = ({ 
  taskId, 
  onComplete,
  onClose
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState<string>('PENDING');
  const [tracks, setTracks] = React.useState<any[]>([]);
  const [progress, setProgress] = React.useState(0);
  const [isManualSaving, setIsManualSaving] = React.useState(false);
  const calledRef = useRef(false);

  const visible = !!taskId;

  useEffect(() => {
    if (!taskId) return;
    let timer: any;
    calledRef.current = false;

    const poll = async () => {
      try {
        const { data } = await supabase.functions.invoke("suno-status", { body: { taskId } });
        const payload = typeof data === "string" ? JSON.parse(data) : data;
        const statusUpper = (payload?.status || "PENDING").toString().toUpperCase();
        const tracks = payload?.sunoData || [];
        
        setStatus(statusUpper);
        setTracks(tracks);

        // Update progress based on status
        switch (statusUpper) {
          case 'PENDING':
            setProgress(10);
            break;
          case 'GENERATING':
            setProgress(30);
            break;
          case 'PROCESSING':
            setProgress(60);
            break;
          case 'SUCCESS':
          case 'TEXT_SUCCESS':
            setProgress(90);
            break;
          case 'COMPLETE':
            setProgress(100);
            break;
          case 'FAILED':
          case 'ERROR':
            setProgress(0);
            break;
          default:
            setProgress(20);
        }

        // Auto-save when complete
        if (!calledRef.current && (statusUpper === "SUCCESS" || statusUpper === "TEXT_SUCCESS") && Array.isArray(tracks) && tracks.length > 0) {
          calledRef.current = true;
          const r = await supabase.functions.invoke("store-audio", { body: { jobId: taskId } });
          if ((r as any)?.error && (r as any)?.error.status === 409) calledRef.current = false;
          queryClient.invalidateQueries({ queryKey: ["songs", user?.id] });
          if (r.data?.ok) {
            setProgress(100);
            setTimeout(() => {
              onComplete?.();
            }, 1500);
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
        setStatus('ERROR');
        setProgress(0);
      }
    };

    poll();
    timer = setInterval(poll, 3000);
    return () => clearInterval(timer);
  }, [taskId, user?.id, queryClient, onComplete]);

  const getStatusIcon = () => {
    if (status === 'SUCCESS' || status === 'TEXT_SUCCESS' || status === 'COMPLETE' || progress === 100) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    if (status === 'FAILED' || status === 'ERROR') {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
    return <Loader2 className="w-5 h-5 animate-spin text-primary" />;
  };

  const getStatusText = () => {
    switch (status) {
      case 'PENDING': return 'Queued for generation...';
      case 'GENERATING': return 'Creating your music...';
      case 'PROCESSING': return 'Processing audio...';
      case 'SUCCESS':
      case 'TEXT_SUCCESS': return 'Almost ready!';
      case 'COMPLETE': return 'Complete!';
      case 'FAILED': return 'Generation failed';
      case 'ERROR': return 'An error occurred';
      default: return 'Processing...';
    }
  };

  const handleManualSave = async () => {
    setIsManualSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke('store-audio', {
        body: { jobId: taskId }
      });
      
      if (error) {
        toast.error(`Save Failed: ${error.message}`);
        return;
      }
      
      if (data?.ok || data?.stored > 0) {
        queryClient.invalidateQueries({ queryKey: ["songs", user?.id] });
        toast.success('Track saved to your library!');
        setProgress(100);
        setTimeout(() => {
          onComplete?.();
        }, 1500);
      } else {
        toast.error("No tracks were saved. Please try again.");
      }
    } catch (error: any) {
      toast.error(`Save Failed: ${error?.message || "Please try again."}`);
    } finally {
      setIsManualSaving(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      className={cn(
        "fixed z-50 bottom-6 right-6 w-[360px] transition-all duration-300 ease-in-out",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      )}
    >
      <Card className="p-4 bg-background/95 backdrop-blur-sm border shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold">Generation Progress</div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            className="h-6 w-6 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-shrink-0">
            {getStatusIcon()}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm">{getStatusText()}</span>
              <span className="text-xs text-muted-foreground">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
        
        {tracks.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Music className="w-4 h-4" />
            <span>{tracks.length} track(s) generated</span>
          </div>
        )}
        
        {(status === 'SUCCESS' || status === 'TEXT_SUCCESS') && tracks.length > 0 && progress < 100 && (
          <Button 
            onClick={handleManualSave}
            disabled={isManualSaving}
            size="sm"
            className="w-full"
          >
            {isManualSaving ? 'Saving...' : 'Save Now'}
          </Button>
        )}
      </Card>
    </div>
  );
};