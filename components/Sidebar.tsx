import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Search } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import Logo from './Logo';

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Favorites', path: '/favorites' },
  { name: 'About', path: '/about' },
];

const Sidebar: React.FC = () => {
  const { theme, toggleTheme, searchQuery, setSearchQuery } = useAppContext();
  const location = useLocation();
  const showSearch = location.pathname === '/' || location.pathname === '/favorites';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `py-2 px-4 text-lg transition-colors duration-200 text-center whitespace-nowrap border-2 flex-shrink-0
     ${
       isActive
         ? 'bg-transparent text-retro-text border-retro-border dark:text-dark-text dark:border-dark-border'
         : 'bg-retro-ui text-retro-ui-text border-retro-border hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text dark:border-dark-border'
     }`;
  
  const themeButtonClass = `p-2.5 border-2 text-retro-text border-retro-border hover:bg-retro-text/10 dark:text-dark-text dark:border-dark-border dark:hover:bg-dark-text/10`;

  return (
    <aside className="w-full lg:w-64 p-4 flex-shrink-0 lg:h-screen lg:sticky lg:top-0 border-b-2 lg:border-r-2 lg:border-b-0 border-retro-border dark:border-dark-border">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full h-full lg:flex-col lg:items-stretch lg:justify-start">
        <Link to="/" className="flex items-center gap-3 flex-shrink-0">
          <Logo />
          <h1 className="hidden sm:block text-xl sm:text-2xl tracking-widest uppercase">PlayZone 2.0</h1>
        </Link>
        
        <div className="flex items-center justify-end flex-wrap gap-2 flex-grow lg:flex-nowrap lg:flex-col lg:items-stretch lg:gap-4">
          <nav className="flex flex-row gap-2 lg:flex-col">
            {navItems.map(item => (
              <NavLink key={item.name} to={item.path} className={navLinkClass}>
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
          
          <button 
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`${themeButtonClass} lg:w-full lg:flex lg:justify-center lg:items-center lg:gap-2`}
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            <span className="hidden lg:inline">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          {showSearch && (
            <div className="relative w-full mt-2 lg:w-full lg:mt-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-retro-text/70 dark:text-dark-text/70 pointer-events-none" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-full pl-10 pr-4 py-2 text-lg bg-transparent border-2 border-retro-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-retro-accent dark:focus:ring-dark-accent"
              />
            </div>
          )}
        </div>
        
      </div>
    </aside>
  );
};

export default Sidebar;