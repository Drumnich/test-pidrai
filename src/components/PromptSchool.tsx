import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Copy, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface OptimizationSuggestion {
  type: 'missing' | 'improvement' | 'good';
  category: string;
  message: string;
  example?: string;
}

const PromptSchool = () => {
  const [userPrompt, setUserPrompt] = useState('');
  const [selectedAI, setSelectedAI] = useState('chatgpt');
  const [autoGenerateVariables, setAutoGenerateVariables] = useState(false);
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const { toast } = useToast();

  const analyzePrompt = (prompt: string): OptimizationSuggestion[] => {
    const suggestions: OptimizationSuggestion[] = [];
    const lowercasePrompt = prompt.toLowerCase();

    // Check for specificity
    if (prompt.length < 20) {
      suggestions.push({
        type: 'missing',
        category: 'Specificity',
        message: 'Your prompt is too short. Add more specific details about what you want.',
        example: 'Instead of "Write a story" try "Write a 500-word mystery story about a detective in 1920s Paris"'
      });
    }

    // Check for context
    const contextWords = ['for', 'about', 'regarding', 'in the style of', 'targeting', 'audience'];
    if (!contextWords.some(word => lowercasePrompt.includes(word))) {
      suggestions.push({
        type: 'missing',
        category: 'Context',
        message: 'Add context to help the AI understand your needs better.',
        example: 'Specify your target audience, purpose, or style preferences'
      });
    }

    // Check for role definition
    const roleWords = ['act as', 'you are', 'as a', 'role:', 'persona:'];
    if (!roleWords.some(word => lowercasePrompt.includes(word))) {
      suggestions.push({
        type: 'improvement',
        category: 'Role Definition',
        message: 'Define a role for the AI to get more targeted responses.',
        example: 'Start with "Act as a professional copywriter..." or "You are an expert in..."'
      });
    }

    // Check for good practices
    if (prompt.length > 50 && lowercasePrompt.includes('specific')) {
      suggestions.push({
        type: 'good',
        category: 'Specificity',
        message: 'Good! Your prompt includes specific requirements.'
      });
    }

    return suggestions;
  };


  const optimizePrompt = async () => {
    if (!userPrompt.trim() || userPrompt.length < 10) return;
    
    setIsOptimizing(true);
    try {
      // Map platforms to assistant IDs (normalized to lowercase)
      const assistantMap: { [key: string]: string } = {
        'chatgpt': 'asst_WfcWbb6pt3n2S7xTKuDuybDj',
        'claude': 'asst_cQR9bvVyntnfjewMUiMPQ63V',
        'midjourney': 'asst_UDitfEBHMNqE6e6odYnvJOcb',
        'suno': 'asst_wogLcURv203OIeU3aOqNjsDo'
      };

      const assistantId = assistantMap[selectedAI.toLowerCase()];
      if (!assistantId) {
        throw new Error(`No assistant configured for ${selectedAI}`);
      }

      const { data, error } = await supabase.functions.invoke('optimize-prompt', {
        body: {
          prompt: userPrompt,
          platform: selectedAI,
          assistantId: assistantId
        }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to optimize prompt');

      setOptimizedPrompt(data.optimizedPrompt);
      toast({
        title: 'Prompt Optimized!',
        description: 'Your prompt has been successfully optimized.',
      });
    } catch (error) {
      console.error('Error optimizing prompt:', error);
      toast({
        title: 'Optimization Failed',
        description: 'Could not optimize your prompt. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!optimizedPrompt) return;
    
    try {
      await navigator.clipboard.writeText(optimizedPrompt);
      toast({
        title: 'Copied!',
        description: 'Optimized prompt copied to clipboard.',
      });
    } catch (error) {
      toast({
        title: 'Copy Failed',
        description: 'Could not copy to clipboard.',
        variant: 'destructive'
      });
    }
  };

  const handleClearAll = () => {
    setUserPrompt('');
    setOptimizedPrompt('');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-6 h-[calc(100vh-3rem)]">
          {/* Left Panel - Prompt to optimize */}
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-foreground">Prompt to optimize</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col space-y-6">
              {/* Target AI Platform */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Target AI Platform</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'chatgpt', label: 'ChatGPT' },
                    { value: 'claude', label: 'Claude' },
                    { value: 'midjourney', label: 'Midjourney' },
                    { value: 'suno', label: 'Suno' }
                  ].map((ai) => (
                    <Button
                      key={ai.value}
                      variant={selectedAI === ai.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedAI(ai.value)}
                    >
                      {ai.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Textarea */}
              <div className="flex-1 flex flex-col space-y-2">
                <Textarea
                  placeholder={
                    selectedAI === 'chatgpt' ? "E.g., 'Debug a snippet of code'" :
                    selectedAI === 'claude' ? "E.g., 'Analyze this business strategy'" :
                    selectedAI === 'midjourney' ? "E.g., 'A serene landscape with mountains'" :
                    selectedAI === 'suno' ? "E.g., 'Upbeat jazz with piano and drums'" :
                    "E.g., 'Debug a snippet of code'"
                  }
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  className="flex-1 min-h-[200px] resize-none"
                />
                <div className="text-xs text-muted-foreground">
                  {userPrompt.length < 10 
                    ? "Write a prompt or at least 10 characters to get started."
                    : `${userPrompt.length} characters`
                  }
                </div>
              </div>

              {/* Variables Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">Variables</h3>
                <p className="text-xs text-muted-foreground">
                  Prompt variables are snippets of text that you can dynamically fill later in order to make your prompt reusable.
                </p>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="auto-generate"
                    checked={autoGenerateVariables}
                    onCheckedChange={setAutoGenerateVariables}
                  />
                  <label htmlFor="auto-generate" className="text-sm text-foreground">
                    Auto-generate variables to use
                  </label>
                </div>
              </div>

              {/* Optimize Button */}
              <Button
                onClick={optimizePrompt}
                disabled={isOptimizing || userPrompt.length < 10}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3"
              >
                {isOptimizing ? 'Optimizing...' : 'Optimize Prompt'}
              </Button>

              {/* Version Info */}
              <div className="text-xs text-muted-foreground text-center">
                Prompt Optimizer version 2.2.0 - Last updated: 7th July 2025
              </div>
            </CardContent>
          </Card>

          {/* Right Panel - Optimized prompt */}
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground">Optimized prompt</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyToClipboard}
                    disabled={!optimizedPrompt}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy to clipboard
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearAll}
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Clear All
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="h-full border border-border rounded-md p-4 bg-muted/30">
                {isOptimizing ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center space-y-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-sm text-muted-foreground">Optimizing your prompt...</p>
                    </div>
                  </div>
                ) : optimizedPrompt ? (
                  <div className="whitespace-pre-wrap text-sm text-foreground">
                    {optimizedPrompt}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground text-center">
                      The optimized prompt will be generated here.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PromptSchool;