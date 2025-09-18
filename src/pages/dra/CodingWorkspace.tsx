import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PageMeta from '@/ui/PageMeta';
import NavigationSidebar from '@/components/NavigationSidebar';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Code2, Settings, Play, Save, Download } from 'lucide-react';
import { useProjects } from '@/hooks/useProjects';
import { useToast } from '@/hooks/use-toast';
import CodeEditorPanel from '@/components/coding/CodeEditorPanel';
import CodingAssistantChat from '@/components/coding/CodingAssistantChat';
import { downloadCode } from '@/utils/downloadCode';
import { showSuccessToast, showErrorToast } from '@/components/ui/enhanced-toast';

const CodingWorkspace: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getProject } = useProjects();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloadLoading, setDownloadLoading] = useState(false);
  
  const projectId = searchParams.get('project');

  useEffect(() => {
    if (!projectId) {
      navigate('/coding-studio');
      return;
    }

    let isMounted = true;

    const loadProject = async () => {
      if (!isMounted) return;
      
      try {
        setLoading(true);
        const projectData = await getProject(projectId);
        
        if (!isMounted) return;
        
        if (!projectData) {
          toast({
            title: "Project not found",
            description: "The project you're looking for doesn't exist.",
            variant: "destructive",
          });
          navigate('/coding-studio');
          return;
        }
        setProject(projectData);
      } catch (error) {
        if (!isMounted) return;
        
        console.error('Failed to load project:', error);
        toast({
          title: "Error loading project",
          description: "Failed to load project details. Please try again.",
          variant: "destructive",
        });
        navigate('/coding-studio');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProject();

    return () => {
      isMounted = false;
    };
  }, [projectId]); // Only depend on projectId

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <NavigationSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Code2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Loading project...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const handleDownloadCode = async () => {
    if (!project?.content?.trim()) {
      showErrorToast('Cannot download empty code', 'Please write some code first');
      return;
    }

    try {
      setDownloadLoading(true);
      downloadCode({
        code: project.content,
        projectName: project.name,
        language: project.language || 'javascript',
      });
      showSuccessToast('Code downloaded successfully', `${project.name} has been saved to your downloads`);
    } catch (error) {
      console.error('Download failed:', error);
      showErrorToast('Download failed', 'There was an error downloading your code');
    } finally {
      setDownloadLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <NavigationSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <PageMeta
          title={`${project.name} – Coding Workspace`}
          description={`Working on ${project.name} coding project with AI assistance.`}
          canonicalUrl={typeof window !== 'undefined' ? `${window.location.origin}/dra/coding?project=${projectId}` : undefined}
          openGraph={{
            title: `${project.name} – Coding Workspace`,
            description: `AI-powered coding workspace for ${project.name}`,
            url: typeof window !== 'undefined' ? `${window.location.origin}/dra/coding?project=${projectId}` : undefined,
            type: 'website',
          }}
        />

        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-border bg-card">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/coding-studio')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Code2 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">{project.name}</h1>
                <p className="text-sm text-muted-foreground">{project.language} Project</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            <Button variant="outline" size="sm">
              <Play className="h-4 w-4 mr-2" />
              Run
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleDownloadCode}
              disabled={downloadLoading || !project?.content?.trim()}
            >
              <Download className="h-4 w-4 mr-2" />
              {downloadLoading ? 'Downloading...' : 'Download'}
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Main Content - Split Layout */}
        <div className="flex-1 overflow-hidden p-6 gap-6 flex">
          {/* Code Editor Panel */}
          <div className="flex-1">
            <CodeEditorPanel
              projectId={projectId!}
              code={project.content || '# Your code here...'}
              language={project.language || 'python'}
              fileName={`main.${project.language === 'python' ? 'py' : project.language}`}
              onCodeChange={(newCode) => {
                setProject(prev => prev ? { ...prev, content: newCode } : null);
              }}
              onSave={() => {
                toast({
                  title: "Saved",
                  description: "Code saved successfully",
                });
              }}
              onRun={() => {
                toast({
                  title: "Running",
                  description: "Code execution would happen here",
                });
              }}
            />
          </div>
          
          {/* AI Assistant Panel */}
          <div className="w-96">
            <CodingAssistantChat
              projectId={projectId!}
              code={project.content || ''}
              language={project.language || 'python'}
              filePath={`main.${project.language === 'python' ? 'py' : project.language}`}
              onCodeChange={(newCode) => {
                setProject(prev => prev ? { ...prev, content: newCode } : null);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingWorkspace;