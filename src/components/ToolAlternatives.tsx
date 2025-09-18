
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Zap, DollarSign, Shield, Clock } from 'lucide-react';

interface ToolAlternative {
  name: string;
  category: string;
  cost: 'free' | 'low' | 'medium' | 'high';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  privacy: 'public' | 'private';
  speed: 'slow' | 'medium' | 'fast';
  quality: 'good' | 'great' | 'excellent';
  description: string;
}

interface ToolAlternativesProps {
  currentTool: string;
  category: string;
  onToolChange: (newTool: string) => void;
}

const ToolAlternatives = ({ currentTool, category, onToolChange }: ToolAlternativesProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [constraint, setConstraint] = useState<string>('all');

  const getAlternatives = (category: string): ToolAlternative[] => {
    const alternatives: Record<string, ToolAlternative[]> = {
      'text': [
        {
          name: 'ChatGPT',
          category: 'text',
          cost: 'low',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'fast',
          quality: 'excellent',
          description: 'Most versatile AI for text generation and conversation'
        },
        {
          name: 'Claude',
          category: 'text',
          cost: 'low',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'fast',
          quality: 'excellent',
          description: 'Great for analysis and long-form content'
        },
        {
          name: 'Gemini',
          category: 'text',
          cost: 'free',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'fast',
          quality: 'great',
          description: 'Google\'s AI with web search integration'
        },
        {
          name: 'Ollama (Local)',
          category: 'text',
          cost: 'free',
          difficulty: 'advanced',
          privacy: 'private',
          speed: 'medium',
          quality: 'good',
          description: 'Run AI models locally for complete privacy'
        }
      ],
      'image': [
        {
          name: 'Midjourney',
          category: 'image',
          cost: 'medium',
          difficulty: 'intermediate',
          privacy: 'public',
          speed: 'medium',
          quality: 'excellent',
          description: 'Best for artistic and stylized images'
        },
        {
          name: 'DALL-E',
          category: 'image',
          cost: 'low',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'fast',
          quality: 'great',
          description: 'Easy to use with natural language prompts'
        },
        {
          name: 'Stable Diffusion',
          category: 'image',
          cost: 'free',
          difficulty: 'advanced',
          privacy: 'private',
          speed: 'medium',
          quality: 'great',
          description: 'Open source, run locally or on cloud'
        },
        {
          name: 'Ideogram',
          category: 'image',
          cost: 'free',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'fast',
          quality: 'good',
          description: 'Good for text-in-image generation'
        }
      ],
      'video': [
        {
          name: 'Runway ML',
          category: 'video',
          cost: 'high',
          difficulty: 'intermediate',
          privacy: 'public',
          speed: 'slow',
          quality: 'excellent',
          description: 'Professional video generation and editing'
        },
        {
          name: 'Luma AI',
          category: 'video',
          cost: 'medium',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'medium',
          quality: 'great',
          description: 'Easy video creation from text prompts'
        },
        {
          name: 'Pika Labs',
          category: 'video',
          cost: 'medium',
          difficulty: 'beginner',
          privacy: 'public',
          speed: 'medium',
          quality: 'good',
          description: 'Simple video generation for social media'
        }
      ]
    };

    return alternatives[category] || [];
  };

  const filterAlternatives = (alternatives: ToolAlternative[]) => {
    if (constraint === 'all') return alternatives;
    
    const filters: Record<string, (alt: ToolAlternative) => boolean> = {
      'free': (alt) => alt.cost === 'free',
      'beginner': (alt) => alt.difficulty === 'beginner',
      'private': (alt) => alt.privacy === 'private',
      'fast': (alt) => alt.speed === 'fast',
    };

    return alternatives.filter(filters[constraint] || (() => true));
  };

  const getCostIcon = (cost: string) => {
    const icons = {
      'free': '🆓',
      'low': '$',
      'medium': '$$',
      'high': '$$$'
    };
    return icons[cost as keyof typeof icons];
  };

  const alternatives = filterAlternatives(getAlternatives(category));

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Zap className="h-4 w-4 mr-1" />
          Alternatives
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Alternative Tools</DialogTitle>
          <DialogDescription>
            Explore other options based on your preferences and constraints
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Filter by:</label>
            <Select value={constraint} onValueChange={setConstraint}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Options</SelectItem>
                <SelectItem value="free">Free Only</SelectItem>
                <SelectItem value="beginner">Beginner Friendly</SelectItem>
                <SelectItem value="private">Privacy Focused</SelectItem>
                <SelectItem value="fast">Fast Results</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {alternatives.map((alt) => (
              <Card 
                key={alt.name} 
                className={`cursor-pointer transition-colors ${
                  alt.name === currentTool ? 'ring-2 ring-primary' : 'hover:bg-secondary/50'
                }`}
                onClick={() => {
                  onToolChange(alt.name);
                  setIsOpen(false);
                }}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{alt.name}</CardTitle>
                    <div className="flex gap-1">
                      <Badge variant="outline">{getCostIcon(alt.cost)}</Badge>
                      <Badge variant="outline" className="capitalize">{alt.difficulty}</Badge>
                      {alt.privacy === 'private' && <Badge variant="outline"><Shield className="h-3 w-3" /></Badge>}
                      {alt.speed === 'fast' && <Badge variant="outline"><Clock className="h-3 w-3" /></Badge>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription>{alt.description}</CardDescription>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary">Quality: {alt.quality}</Badge>
                    <Badge variant="secondary">Speed: {alt.speed}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ToolAlternatives;
