
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface FeedbackSystemProps {
  stepNumber: number;
  tool: string;
  onFeedback: (feedback: 'positive' | 'negative', details?: string) => void;
  currentFeedback?: 'positive' | 'negative' | null;
}

const FeedbackSystem = ({ stepNumber, tool, onFeedback, currentFeedback }: FeedbackSystemProps) => {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [feedbackDetails, setFeedbackDetails] = useState('');
  const [pendingFeedback, setPendingFeedback] = useState<'positive' | 'negative' | null>(null);
  const { toast } = useToast();

  const handleQuickFeedback = (type: 'positive' | 'negative') => {
    onFeedback(type);
    toast({
      title: "Feedback Recorded",
      description: `Thank you for rating this ${type === 'positive' ? 'positively' : 'negatively'}`,
    });
  };

  const handleDetailedFeedback = () => {
    if (pendingFeedback && feedbackDetails.trim()) {
      onFeedback(pendingFeedback, feedbackDetails);
      setFeedbackDetails('');
      setIsDetailOpen(false);
      toast({
        title: "Detailed Feedback Sent",
        description: "Your feedback helps us improve recommendations",
      });
    }
  };

  const openDetailDialog = (type: 'positive' | 'negative') => {
    setPendingFeedback(type);
    setIsDetailOpen(true);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Rate this step:</span>
      
      <Button
        variant={currentFeedback === 'positive' ? 'default' : 'outline'}
        size="sm"
        onClick={() => handleQuickFeedback('positive')}
      >
        <ThumbsUp className="h-4 w-4" />
      </Button>
      
      <Button
        variant={currentFeedback === 'negative' ? 'default' : 'outline'}
        size="sm"
        onClick={() => handleQuickFeedback('negative')}
      >
        <ThumbsDown className="h-4 w-4" />
      </Button>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" onClick={() => setIsDetailOpen(true)}>
            <MessageSquare className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detailed Feedback</DialogTitle>
            <DialogDescription>
              Help us improve our recommendations for {tool} in step {stepNumber}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button
                variant={pendingFeedback === 'positive' ? 'default' : 'outline'}
                onClick={() => setPendingFeedback('positive')}
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                Helpful
              </Button>
              <Button
                variant={pendingFeedback === 'negative' ? 'default' : 'outline'}
                onClick={() => setPendingFeedback('negative')}
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                Not Helpful
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  {pendingFeedback === 'positive' ? 'What worked well?' : 'What could be improved?'}
                </CardTitle>
                <CardDescription>
                  {pendingFeedback === 'positive' 
                    ? 'Tell us what made this recommendation valuable'
                    : 'Help us understand what went wrong or could be better'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder={
                    pendingFeedback === 'positive'
                      ? 'The tool worked perfectly for my use case...'
                      : 'The tool was too expensive / complicated / gave poor results...'
                  }
                  value={feedbackDetails}
                  onChange={(e) => setFeedbackDetails(e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleDetailedFeedback}
                disabled={!pendingFeedback || !feedbackDetails.trim()}
              >
                Send Feedback
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FeedbackSystem;
