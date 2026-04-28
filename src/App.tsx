import React from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan font-mono overflow-x-hidden selection:bg-magenta selection:text-black">
      <div className="scanlines"></div>

      <div className="relative z-10 min-h-screen flex flex-col p-4 sm:p-8 screen-tear">
        
        {/* Header */}
        <header className="border-b-4 border-magenta pb-4 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-widest glitch-wrapper uppercase">
              <span className="glitch" data-text="SYS.CORE.V9">SYS.CORE.V9</span>
            </h1>
            <p className="text-magenta text-xl md:text-2xl mt-2 animate-pulse uppercase tracking-wider">
              {'>'}{'>'} audio_visual_subroutine_engaged
            </p>
          </div>
          <div className="text-left sm:text-right font-bold tracking-widest">
            <p className="text-cyan text-xl md:text-2xl">MEM_HOG: 89.4%</p>
            <p className="text-magenta text-xl md:text-2xl animate-pulse">STATUS: UNSTABLE</p>
            <p className="text-white text-lg mt-2">SECTOR: 7G</p>
          </div>
        </header>

        {/* Main Content (Center) */}
        <main className="flex-1 flex flex-col items-center justify-center w-full mb-8 z-10">
          <SnakeGame />
        </main>

        {/* Footer Player */}
        <div className="border-t-4 border-magenta pt-6 mt-auto z-10">
          <MusicPlayer />
        </div>

      </div>
    </div>
  );
}
