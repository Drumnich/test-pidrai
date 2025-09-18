
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VideoModalProps {
  show: boolean;
  setShow: (show: boolean) => void;
  videoUrl: string;
}

const VideoModal: React.FC<VideoModalProps> = ({ show, setShow, videoUrl }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 animate-fade-in">
      <div className="relative w-full max-w-4xl mx-4 bg-white rounded-2xl shadow-3xl animate-scale-in">
        <div className="absolute top-4 right-4 z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShow(false)}
            className="h-10 w-10 rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-lg"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="aspect-video w-full">
          <iframe
            src={videoUrl}
            title="Video"
            className="w-full h-full rounded-2xl"
            frameBorder="0"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
