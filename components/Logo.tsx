import React from 'react';

const Logo: React.FC = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 7 7"
    xmlns="http://www.w3.org/2000/svg"
    className="fill-current text-retro-text dark:text-dark-text"
    shapeRendering="crispEdges"
  >
    {/* P */}
    <rect x="1" y="1" width="1" height="4" />
    <rect x="2" y="1" width="1" height="1" />
    <rect x="3" y="2" width="1" height="1" />
    <rect x="2" y="3" width="1" height="1" />
    {/* Z */}
    <rect x="4" y="1" width="2" height="1" />
    <rect x="5" y="2" width="1" height="1" />
    <rect x="4" y="3" width="1" height="1" />
    <rect x="4" y="4" width="2" height="1" />
  </svg>
);

export default Logo;
