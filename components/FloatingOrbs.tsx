
import React from 'react';

const FloatingOrbs: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="orb w-[500px] h-[500px] bg-blue-600 top-[-10%] left-[-10%] animate-float" />
      <div className="orb w-[400px] h-[400px] bg-purple-600 bottom-[-10%] right-[-10%] animate-float [animation-delay:2s]" />
      <div className="orb w-[300px] h-[300px] bg-pink-600 top-[40%] left-[60%] animate-float [animation-delay:4s]" />
    </div>
  );
};

export default FloatingOrbs;
