
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Share2, Copy, FileText } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface Recommendation {
  step: number;
  tool: string;
  purpose: string;
  prompt?: string;
  tips: string[];
  estimatedTime: string;
  estimatedCost: string;
  costValue: number;
}

interface ExportOptionsProps {
  projectName: string;
  query: string;
  recommendations: Recommendation[];
}

const ExportOptions = ({ projectName, query, recommendations }: ExportOptionsProps) => {
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const { toast } = useToast();

  const generatePDF = () => {
    const content = `
# ${projectName || 'AI Assistant Workflow'}

**Goal:** ${query}

## Workflow Steps

${recommendations.map((rec, index) => `
### Step ${rec.step}: ${rec.tool}
**Purpose:** ${rec.purpose}
**Time:** ${rec.estimatedTime}
**Cost:** ${rec.estimatedCost}

${rec.prompt ? `**Recommended Prompt:**
\`${rec.prompt}\`` : ''}

**Tips:**
${rec.tips.map(tip => `- ${tip}`).join('\n')}
`).join('\n')}

## Summary
- Total Steps: ${recommendations.length}
- Total Cost: $${recommendations.reduce((sum, rec) => sum + rec.costValue, 0).toFixed(2)}
    `;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'workflow'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Export Successful",
      description: "Workflow exported as Markdown file",
    });
  };

  const generateShareLink = async () => {
    const data = {
      projectName,
      query,
      recommendations,
      timestamp: Date.now(),
    };
    
    const encoded = btoa(JSON.stringify(data));
    const shareUrl = `${window.location.origin}/?shared=${encoded}`;
    
    await navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Share Link Copied",
      description: "Share link copied to clipboard",
    });
  };

  const copyChecklist = async () => {
    const checklist = `${projectName || 'AI Workflow'} Checklist

Goal: ${query}

${recommendations.map((rec, index) => `
☐ Step ${rec.step}: ${rec.tool}
   Purpose: ${rec.purpose}
   Time: ${rec.estimatedTime} | Cost: ${rec.estimatedCost}
   ${rec.prompt ? `Prompt: ${rec.prompt}` : ''}
`).join('\n')}`;

    await navigator.clipboard.writeText(checklist);
    toast({
      title: "Checklist Copied",
      description: "Workflow checklist copied to clipboard",
    });
  };

  const exportJSON = () => {
    const data = {
      projectName,
      query,
      recommendations,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'workflow'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Export Successful",
      description: "Workflow exported as JSON file",
    });
  };

  return (
    <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Export Options</DialogTitle>
          <DialogDescription>
            Choose how you'd like to export your workflow
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Card className="cursor-pointer hover:bg-secondary/50" onClick={generatePDF}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <Download className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-sm">Download PDF</CardTitle>
                  <CardDescription className="text-xs">Get a formatted document</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-secondary/50" onClick={generateShareLink}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <Share2 className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-sm">Share Link</CardTitle>
                  <CardDescription className="text-xs">Create a shareable URL</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-secondary/50" onClick={copyChecklist}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <Copy className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-sm">Copy Checklist</CardTitle>
                  <CardDescription className="text-xs">Text format for notes</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className="cursor-pointer hover:bg-secondary/50" onClick={exportJSON}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-sm">Export JSON</CardTitle>
                  <CardDescription className="text-xs">Machine-readable format</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExportOptions;
