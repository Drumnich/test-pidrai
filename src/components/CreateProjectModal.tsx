import React, { useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '@/hooks/useProjects';
import { useToast } from '@/hooks/use-toast';
import { LANGUAGE_OPTIONS, type LanguageValue } from '@/constants/languages';

// Modal to create a new project
// Uses DB trigger to set user_id automatically

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated?: () => void;
}

const CreateProjectModal: React.FC<Props> = ({ open, onOpenChange, onCreated }) => {
  const { createProject } = useProjects();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [language, setLanguage] = useState<LanguageValue | ''>('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = name.trim().length > 0 && !!language;

  async function handleCreate() {
    if (!canSubmit) {
      toast({ title: 'Missing fields', description: 'Please enter a name and choose a language.' });
      return;
    }
    setSubmitting(true);
    try {
      const created = await createProject({ name: name.trim(), language: language as LanguageValue });
      if (created) {
        toast({ title: 'Project created', description: created.name });
        setName('');
        setLanguage('');
        onCreated?.();
        navigate(`/dra/coding?project=${created.id}`);
      } else {
        throw new Error('No project returned');
      }
    } catch (e: any) {
      toast({ title: 'Failed to create project', description: e?.message || 'Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="project-name">Project Name</Label>
            <Input id="project-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="My Awesome Tool" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-language">Language</Label>
            <select
              id="project-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageValue)}
              className="text-sm bg-background border border-border rounded px-2 py-2 w-full"
            >
              <option value="" disabled>Select language…</option>
              {LANGUAGE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
          <Button onClick={handleCreate} disabled={submitting || !canSubmit}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectModal;
