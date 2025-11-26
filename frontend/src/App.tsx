import React from 'react';
import ChatInterface from './components/ChatInterface';
import './App.css';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bubt-shell text-white relative overflow-hidden">
      <div className="bubt-orb orb-left" />
      <div className="bubt-orb orb-right" />
      <div className="bubt-grid-overlay" />

      <div className="relative z-10">
        <header className="px-6 pt-10 pb-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Bangladesh University of Business & Technology
                </p>
                <h1 className="text-4xl md:text-5xl font-semibold mt-2 leading-tight">
                  BUBT AI Assistant
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 pb-12">
          <div className="grid gap-6">
            <ChatInterface />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;

