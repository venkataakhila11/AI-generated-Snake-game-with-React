import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-[#0ff] font-sans overflow-hidden relative flex flex-col items-center justify-center p-4">
      <div className="static-bg" />
      <div className="scanline" />
      
      {/* Header */}
      <div className="absolute top-8 text-center z-10 tear">
        <h1 className="text-3xl md:text-4xl font-pixel text-white glitch" data-text="SYS.SNAKE_PROTOCOL">
          SYS.SNAKE_PROTOCOL
        </h1>
        <p className="text-[#f0f] mt-4 font-sans text-xl tracking-widest bg-black inline-block px-2 border border-[#f0f]">
          STATUS: ONLINE // AWAITING_INPUT
        </p>
      </div>

      <div className="z-10 flex flex-col items-center justify-center gap-8 w-full max-w-6xl mt-20">
        <div className="w-full flex justify-center tear" style={{ animationDelay: '0.5s' }}>
          <SnakeGame onScoreChange={() => {}} />
        </div>

        <div className="w-full flex justify-center tear" style={{ animationDelay: '1.2s' }}>
          <MusicPlayer />
        </div>
      </div>
      
      <div className="absolute bottom-6 flex flex-col items-center gap-2 w-full pointer-events-none opacity-80">
        <ArrowUp className="w-10 h-10 text-[#f0f]" />
        <div className="flex gap-8">
          <ArrowLeft className="w-10 h-10 text-[#0ff]" />
          <ArrowDown className="w-10 h-10 text-[#f0f]" />
          <ArrowRight className="w-10 h-10 text-[#0ff]" />
        </div>
      </div>
    </div>
  );
}
