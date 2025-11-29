import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, toggleTheme }) => {
  return (
    <button
      onClick={toggleTheme}
      className={`
        relative p-2 rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500
        ${isDark ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600' : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}
      `}
      aria-label="Toggle Dark Mode"
    >
      <div className="relative w-6 h-6">
        <Sun 
          className={`absolute inset-0 w-6 h-6 transition-transform duration-500 ${isDark ? 'rotate-90 opacity-0 scale-0' : 'rotate-0 opacity-100 scale-100'}`} 
        />
        <Moon 
          className={`absolute inset-0 w-6 h-6 transition-transform duration-500 ${isDark ? 'rotate-0 opacity-100 scale-100' : '-rotate-90 opacity-0 scale-0'}`} 
        />
      </div>
    </button>
  );
};

export default ThemeToggle;