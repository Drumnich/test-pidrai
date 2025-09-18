import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { useSongGeneration } from '@/hooks/useSongGeneration';
import { SongGenerationParams } from '@/types/song';
import { Music, Sparkles, Settings, Wand2 } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SongGeneratorProps {
  onGenerationStart?: (taskId: string) => void;
}

export const SongGenerator: React.FC<SongGeneratorProps> = ({ onGenerationStart }) => {
  const [prompt, setPrompt] = useState('');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [params, setParams] = useState<Partial<SongGenerationParams>>({
    lyrics: '',
    title: '',
    customMode: false,
    instrumental: false,
    negativeTags: '',
    vocalGender: 'm',
    styleWeight: 50,
    weirdnessConstraint: 50,
  });

  const { generateSong, isLoading } = useSongGeneration();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const generationParams: SongGenerationParams = {
      prompt: prompt.trim(),
      ...params,
    };

    try {
      const taskId = await generateSong(generationParams);
      onGenerationStart?.(taskId);
      
      // Reset form
      setPrompt('');
      setParams({
        lyrics: '',
        title: '',
        customMode: false,
        instrumental: false,
        negativeTags: '',
        vocalGender: 'm',
        styleWeight: 50,
        weirdnessConstraint: 50,
      });
    } catch (error) {
      console.error('Generation failed:', error);
    }
  };

  const updateParam = (key: keyof SongGenerationParams, value: any) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleOptimizePrompt = async () => {
    if (!prompt.trim()) {
      toast({
        title: "No prompt to optimize",
        description: "Please enter a music description first.",
        variant: "destructive",
      });
      return;
    }

    setIsOptimizing(true);
    try {
      const { data, error } = await supabase.functions.invoke('optimize-prompt', {
        body: {
          prompt: prompt.trim(),
          platform: 'suno',
          assistantId: 'asst_wogLcURv203OIeU3aOqNjsDo'
        }
      });

      if (error) {
        throw new Error(error.message || 'Failed to optimize prompt');
      }

      if (data?.success && data?.optimizedPrompt) {
        setPrompt(data.optimizedPrompt);
        toast({
          title: "Prompt optimized!",
          description: "Your music description has been enhanced for better results.",
        });
      } else {
        throw new Error('No optimized prompt received');
      }
    } catch (error) {
      console.error('Prompt optimization failed:', error);
      toast({
        title: "Optimization failed",
        description: error instanceof Error ? error.message : 'Failed to optimize prompt',
        variant: "destructive",
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music className="w-5 h-5" />
          Generate Music
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Prompt */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Music Description</label>
            <Button
              variant="outline"
              size="sm"
              onClick={handleOptimizePrompt}
              disabled={!prompt.trim() || isOptimizing}
              className="text-xs"
            >
              {isOptimizing ? (
                <>
                  <Wand2 className="w-3 h-3 mr-1 animate-spin" />
                  Optimizing...
                </>
              ) : (
                <>
                  <Wand2 className="w-3 h-3 mr-1" />
                  Optimize
                </>
              )}
            </Button>
          </div>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the music you want to create... (e.g., 'Upbeat jazz with saxophone solo')"
            className="min-h-[100px]"
          />
        </div>

        {/* Quick Options */}
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="instrumental"
              checked={params.instrumental}
              onCheckedChange={(checked) => updateParam('instrumental', checked)}
            />
            <label htmlFor="instrumental" className="text-sm">Instrumental</label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="customMode"
              checked={params.customMode}
              onCheckedChange={(checked) => updateParam('customMode', checked)}
            />
            <label htmlFor="customMode" className="text-sm">Custom Mode</label>
          </div>
        </div>

        {/* Advanced Options */}
        <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-start">
              <Settings className="w-4 h-4 mr-2" />
              Advanced Options
              <div className={cn("ml-auto transition-transform", isAdvancedOpen && "rotate-180")}>
                ↓
              </div>
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            <Separator />
            
            {/* Song Title */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Song Title (Optional)</label>
              <Input
                value={params.title}
                onChange={(e) => updateParam('title', e.target.value)}
                placeholder="Enter a title for your song"
              />
            </div>

            {/* Lyrics */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Custom Lyrics (Optional)</label>
              <Textarea
                value={params.lyrics}
                onChange={(e) => updateParam('lyrics', e.target.value)}
                placeholder="Enter custom lyrics or leave empty for auto-generated lyrics"
                className="min-h-[80px]"
              />
            </div>

            {/* Vocal Gender */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Vocal Gender</label>
              <Select value={params.vocalGender} onValueChange={(value) => updateParam('vocalGender', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="m">Male</SelectItem>
                  <SelectItem value="f">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Style Weight */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Style Weight: {params.styleWeight}%</label>
              <Slider
                value={[params.styleWeight || 50]}
                onValueChange={(value) => updateParam('styleWeight', value[0])}
                max={100}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                How strictly to follow the style description
              </p>
            </div>

            {/* Weirdness Constraint */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Creativity: {params.weirdnessConstraint}%</label>
              <Slider
                value={[params.weirdnessConstraint || 50]}
                onValueChange={(value) => updateParam('weirdnessConstraint', value[0])}
                max={100}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Higher values create more experimental results
              </p>
            </div>

            {/* Negative Tags */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Negative Tags (Optional)</label>
              <Input
                value={params.negativeTags}
                onChange={(e) => updateParam('negativeTags', e.target.value)}
                placeholder="What to avoid (e.g., 'slow, sad, minor key')"
              />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Generate Button */}
        <Button 
          onClick={handleGenerate}
          disabled={!prompt.trim() || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <Sparkles className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Music
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};