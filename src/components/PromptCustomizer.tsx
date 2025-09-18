
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings, Copy, RotateCcw } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface PromptCustomizerProps {
  originalPrompt: string;
  tool: string;
  onPromptUpdate: (newPrompt: string) => void;
}

const PromptCustomizer = ({ originalPrompt, tool, onPromptUpdate }: PromptCustomizerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(originalPrompt);
  const [isAdvanced, setIsAdvanced] = useState(false);
  const { toast } = useToast();

  const getAdvancedPromptTemplate = (tool: string, basePrompt: string) => {
    const templates = {
      'ChatGPT': `Context: You are an expert assistant helping with creative projects.

Task: ${basePrompt}

Requirements:
- Provide detailed, actionable output
- Include specific examples where relevant
- Structure your response clearly
- Consider the target audience and use case

Output Format: [Specify desired format]

Additional Notes: [Add any specific requirements]`,
      
      'Midjourney': `${basePrompt}

Style Parameters:
- Aspect Ratio: --ar 16:9
- Version: --v 6
- Style: --style raw
- Quality: --q 2

Advanced Options:
- Chaos: --chaos 0-100
- Stylize: --stylize 0-1000
- Stop: --stop 10-100

Negative Prompts: [Specify what to avoid]`,
      
      'DALL-E': `${basePrompt}

Style Guidelines:
- Art Style: [photorealistic/artistic/cartoon/etc]
- Color Palette: [specify colors]
- Composition: [close-up/wide shot/etc]
- Lighting: [natural/dramatic/soft/etc]
- Mood: [professional/playful/serious/etc]

Technical Requirements:
- Resolution: High quality
- Format: Square/landscape/portrait`,
    };

    return templates[tool as keyof typeof templates] || basePrompt;
  };

  const handleAdvancedToggle = (checked: boolean) => {
    setIsAdvanced(checked);
    if (checked) {
      setCustomPrompt(getAdvancedPromptTemplate(tool, originalPrompt));
    } else {
      setCustomPrompt(originalPrompt);
    }
  };

  const handleSave = () => {
    onPromptUpdate(customPrompt);
    setIsOpen(false);
    toast({
      title: "Prompt Updated",
      description: "Your custom prompt has been saved",
    });
  };

  const handleReset = () => {
    setCustomPrompt(originalPrompt);
    setIsAdvanced(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(customPrompt);
    toast({
      title: "Copied",
      description: "Prompt copied to clipboard",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Settings className="h-4 w-4 mr-1" />
          Customize
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Customize Prompt for {tool}</DialogTitle>
          <DialogDescription>
            Modify the prompt to better suit your specific needs
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch
                id="advanced-mode"
                checked={isAdvanced}
                onCheckedChange={handleAdvancedToggle}
              />
              <Label htmlFor="advanced-mode">Advanced Mode</Label>
            </div>
            <div className="flex gap-2">
              <Badge variant={isAdvanced ? "default" : "secondary"}>
                {isAdvanced ? "Advanced" : "Beginner"}
              </Badge>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                {isAdvanced ? "Advanced Prompt Template" : "Simple Prompt"}
              </CardTitle>
              <CardDescription>
                {isAdvanced 
                  ? "Detailed prompt with parameters and formatting options"
                  : "Simple, straightforward prompt for quick results"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={isAdvanced ? 12 : 6}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-1" />
                Reset
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="h-4 w-4 mr-1" />
                Copy
              </Button>
            </div>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PromptCustomizer;
