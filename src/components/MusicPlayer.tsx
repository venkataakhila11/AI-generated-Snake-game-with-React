import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "MEM_LEAK.WAV",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/200/200?grayscale"
  },
  {
    id: 2,
    title: "BUFFER_OVERRUN",
    artist: "SYS_ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/200/200?grayscale"
  },
  {
    id: 3,
    title: "NULL_POINTER",
    artist: "DAEMON_PROCESS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/200/200?grayscale"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (newProgress / 100) * audioRef.current.duration;
    }
  };

  return (
    <div className="flex flex-col w-full max-w-md p-6 bg-black border-4 border-[#f0f] shadow-[8px_8px_0px_#0ff] rounded-none">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleNext}
      />
      
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-20 h-20 border-2 border-[#0ff] shrink-0 bg-black">
          <img src={currentTrack.cover} alt="Cover" className="w-full h-full object-cover contrast-200 grayscale opacity-80 mix-blend-screen" referrerPolicy="no-referrer" />
          {isPlaying && (
            <div className="absolute inset-0 bg-[#f0f]/30 mix-blend-overlay animate-pulse" />
          )}
        </div>
        
        <div className="flex-1 overflow-hidden">
          <h3 className="text-xl font-pixel text-[#0ff] truncate mb-2">
            {currentTrack.title}
          </h3>
          <p className="text-[#f0f] text-sm truncate font-sans tracking-widest">
            SRC: {currentTrack.artist}
          </p>
          
          <div className="flex items-center gap-2 mt-2">
            <Terminal size={14} className="text-[#0ff]" />
            <div className="text-xs text-[#0ff] font-sans">SECTOR {currentTrackIndex + 1}/{TRACKS.length}</div>
          </div>
        </div>
      </div>

      <div className="mb-6 relative">
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={handleProgressChange}
          className="w-full h-2 bg-black border border-[#0ff] appearance-none cursor-pointer accent-[#f0f]"
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#0ff]">
          <button onClick={() => setIsMuted(!isMuted)} className="hover:text-[#f0f] transition-colors">
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="w-20 h-2 bg-black border border-[#0ff] appearance-none cursor-pointer accent-[#f0f]"
          />
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handlePrev}
            className="p-2 text-[#0ff] hover:text-black hover:bg-[#0ff] border border-transparent hover:border-[#0ff] transition-none"
          >
            <SkipBack size={20} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="p-3 bg-black border-2 border-[#f0f] text-[#f0f] hover:bg-[#f0f] hover:text-black shadow-[4px_4px_0px_#0ff] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
          </button>
          
          <button 
            onClick={handleNext}
            className="p-2 text-[#0ff] hover:text-black hover:bg-[#0ff] border border-transparent hover:border-[#0ff] transition-none"
          >
            <SkipForward size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
