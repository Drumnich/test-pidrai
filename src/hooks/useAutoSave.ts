import { useCallback, useEffect, useRef } from 'react';
import { useProjects } from './useProjects';
import { useToast } from './use-toast';

interface UseAutoSaveProps {
  projectId: string | null;
  code: string;
  enabled: boolean;
  delay?: number;
}

export const useAutoSave = ({ projectId, code, enabled, delay = 2000 }: UseAutoSaveProps) => {
  const { updateProjectCode } = useProjects();
  const { toast } = useToast();
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedCodeRef = useRef<string>('');

  const autoSave = useCallback(async () => {
    if (!projectId || !enabled || code === lastSavedCodeRef.current) return;

    try {
      await updateProjectCode(projectId, code);
      lastSavedCodeRef.current = code;
    } catch (error) {
      console.error('Auto-save failed:', error);
      // Silently fail for auto-save, user can manually save
    }
  }, [projectId, code, enabled, updateProjectCode]);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (enabled && projectId && code !== lastSavedCodeRef.current) {
      timeoutRef.current = setTimeout(autoSave, delay);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [code, autoSave, delay, enabled, projectId]);

  // Update last saved code when project changes
  useEffect(() => {
    lastSavedCodeRef.current = code;
  }, [projectId]);

  const hasUnsavedChanges = code !== lastSavedCodeRef.current;

  return { hasUnsavedChanges, lastSavedCode: lastSavedCodeRef.current };
};