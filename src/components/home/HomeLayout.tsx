import React, { useState } from 'react';
import VideoModal from '@/components/VideoModal';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import StreamingChatInterface from '../StreamingChatInterface';
import Footer from '../Footer';

interface HomeLayoutProps {
  children: React.ReactNode;
}

const HomeLayout: React.FC<HomeLayoutProps> = ({ children }) => {
  const [showVideo, setShowVideo] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900 relative overflow-hidden">
      {/* Cosmic Background */}
      <div className="fixed inset-0 cosmic-grid opacity-30 parallax-element" data-speed="0.2"></div>
      <div className="fixed inset-0 cosmic-dots opacity-20 parallax-element" data-speed="0.3"></div>
      
      <main className="relative z-10">
        <VideoModal 
          show={showVideo} 
          setShow={setShowVideo} 
          videoUrl="https://www.youtube.com/embed/dQw4w9WgXcQ" 
        />
        <Dialog open={showChat} onOpenChange={setShowChat}>
          <DialogContent className={cn(
            "p-0 glass-dark border-purple-500/30",
            isMobile ? "max-w-full h-full max-h-full rounded-none border-0" : "max-w-2xl"
          )}>
            <StreamingChatInterface isOpen={true} onToggle={() => setShowChat(false)} />
          </DialogContent>
        </Dialog>
        
        {children}
      </main>

      <Footer />

      {/* Floating Chat Button */}
      <div className={cn(
        "fixed z-50",
        isMobile ? "bottom-4 right-4" : "bottom-6 right-6"
      )}>
        <StreamingChatInterface isOpen={false} onToggle={() => setShowChat(true)} />
      </div>
    </div>
  );
};

export default HomeLayout;