import React from 'react';
import Lottie from 'lottie-react';
import animationData from '../assets/designer-animation.json';

interface DesignerAnimationProps {
  width?: number | string;
  height?: number | string;
  className?: string;
}

const DesignerAnimation: React.FC<DesignerAnimationProps> = ({ 
  width = 900, 
  height = 800, 
  className = "" 
}) => {
  return (
    <div className={`flex items-center justify-center overflow-hidden ${className}`} style={{ width, height }}>
      <Lottie 
        animationData={animationData} 
        loop={true} 
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default DesignerAnimation;
