import React, { useState, useEffect } from 'react';
import PaperSection from './components/PaperSection';
import Messenger from './components/Messenger';
import SecureClipboard from './components/SecureClipboard';
import ThemeToggle from './components/ThemeToggle';
import { SectionType } from './types';
import { GraduationCap } from 'lucide-react';

const App: React.FC = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    
    if (newTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const sections: SectionType[] = ['paper1', 'paper2', 'paper3', 'paper4', 'paper5'];

  return (
    <div className="min-h-screen pb-12 transition-colors duration-300">
      
      {/* Header */}
      <header className="pt-8 pb-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl shadow-2xl p-8 md:p-12 text-white relative overflow-hidden">
            
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-indigo-900 opacity-20 rounded-full blur-3xl"></div>

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                    <div className="bg-white/20 p-2 rounded-xl">
                        <GraduationCap className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Academic Portal</h1>
                </div>
                <p className="text-indigo-100 text-lg md:text-xl font-medium max-w-xl">
                  Secure file transfer, real-time communication, and code sharing for engineering students.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-2 rounded-full border border-white/20">
                <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 space-y-12">
        
        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map(section => (
            <PaperSection key={section} sectionKey={section} />
          ))}
          
          {/* Messenger takes up the last slot */}
          <Messenger />
        </div>

        {/* Secure Clipboard Section - Full Width Bottom */}
        <section className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800">
            <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Secure Copy & Paste</h3>
                <p className="text-gray-500 dark:text-gray-400">Share snippets instantly across devices using a 4-digit pin.</p>
            </div>
            <SecureClipboard />
        </section>

      </main>

      <footer className="mt-20 text-center py-8 text-gray-400 dark:text-gray-600 text-sm">
        <p>&copy; {new Date().getFullYear()} Academic Portal Pro. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;