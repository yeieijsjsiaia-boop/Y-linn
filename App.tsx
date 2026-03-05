
import React, { useState, useEffect } from 'react';
import { VideoGenerator } from './components/VideoGenerator';
import { Icons } from './constants';

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      const exists = await window.aistudio.hasSelectedApiKey();
      setHasKey(exists);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    try {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      // Assume success as per instructions to avoid race conditions
      setHasKey(true);
    } catch (error) {
      console.error("Failed to select key", error);
    }
  };

  if (hasKey === null) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950">
      <div className="animate-pulse text-blue-400 font-medium">Initializing Studio...</div>
    </div>
  );

  if (!hasKey) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950">
        <div className="max-w-md w-full glass-panel rounded-2xl p-8 text-center border border-slate-800 shadow-2xl">
          <div className="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
            {Icons.Key}
          </div>
          <h1 className="text-3xl font-bold mb-4 gradient-text">Paid API Key Required</h1>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Google Veo 3.1 requires an API key from a <strong>paid Google Cloud project</strong>. Please select a project with billing enabled.
          </p>
          <div className="space-y-4">
            <button
              onClick={handleSelectKey}
              className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
            >
              {Icons.Key} Select Paid Project Key
            </button>
            <a
              href="https://ai.google.dev/gemini-api/docs/billing"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-400 transition-colors"
            >
              Check Billing Documentation {Icons.Info}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass-panel sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-xl shadow-lg">
            {Icons.Video}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">DreamVeo <span className="text-blue-400">Studio</span></h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Powered by Google Veo 3.1</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleSelectKey}
            className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-md border border-slate-700 transition-colors flex items-center gap-2"
          >
            {Icons.Key} Switch Key
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-auto">
        <VideoGenerator />
      </main>

      <footer className="glass-panel py-4 px-6 text-center text-xs text-slate-500 border-t border-slate-800">
        &copy; {new Date().getFullYear()} DreamVeo AI Studio. All generated content is AI-synthesized.
      </footer>
    </div>
  );
};

export default App;
