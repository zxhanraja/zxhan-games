

import React from 'react';
import Sidebar from './Sidebar';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row min-h-screen">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full lg:w-auto flex">
        {children}
      </main>
    </div>
  );
};

export default Layout;