
import React from 'react';

const AnimatedBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 h-full w-full bg-dark-bg">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-brand-purple/20 blur-3xl animate-pulse"></div>
      <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-brand-cyan/20 blur-3xl animate-pulse delay-2000"></div>
    </div>
  );
};

export default AnimatedBackground;
