import React, { useState, useEffect, useRef } from 'react';

const TRACKS = [
  { 
    id: 1, 
    title: 'ERR: MEMORY_CORRUPT', 
    artist: 'SYS_ADMIN', 
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' 
  },
  { 
    id: 2, 
    title: 'SYNTHETIC_DECAY', 
    artist: 'NEURAL_NET_V4', 
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' 
  },
  { 
    id: 3, 
    title: 'SECTOR_0_GROOVE', 
    artist: 'ALG0RITHM', 
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3' 
  },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error("Playback failed:", err);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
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
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setProgress(val);
    if (audioRef.current) {
      audioRef.current.currentTime = (val / 100) * audioRef.current.duration;
    }
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-between border-4 border-cyan bg-black p-4 md:p-6 shadow-[8px_8px_0px_#ff00ff] relative overflow-hidden">
      {/* Background interference */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-magenta/10 to-transparent mix-blend-screen pointer-events-none" />
      
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={handleNext}
        onTimeUpdate={handleTimeUpdate}
      />

      {/* Track Info */}
      <div className="flex-1 w-full lg:w-auto mb-6 lg:mb-0 border-b-2 lg:border-b-0 lg:border-r-2 border-magenta pb-4 lg:pb-0 lg:pr-6 overflow-hidden">
        <h3 className="text-cyan text-2xl md:text-3xl font-bold tracking-widest uppercase mb-2 truncate">
          {isPlaying ? '> STREAMING::' : '> HALTED::'} {currentTrack.title}
        </h3>
        <p className="text-magenta text-xl tracking-widest uppercase truncate animate-pulse">
          SRC: {currentTrack.artist}
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center justify-center w-full lg:w-1/2 px-0 lg:px-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={handlePrev} className="text-cyan hover:bg-magenta hover:text-black border-2 border-cyan hover:border-magenta px-4 py-2 text-2xl font-bold uppercase transition-none cursor-pointer">
            [L]
          </button>
          <button 
            onClick={togglePlay} 
            className="text-black bg-cyan hover:bg-magenta hover:text-white border-2 border-white hover:border-cyan px-8 py-2 text-2xl font-bold uppercase transition-none w-40 text-center cursor-pointer"
          >
            {isPlaying ? 'PAUSE' : 'EXEC'}
          </button>
          <button onClick={handleNext} className="text-cyan hover:bg-magenta hover:text-black border-2 border-cyan hover:border-magenta px-4 py-2 text-2xl font-bold uppercase transition-none cursor-pointer">
            [R]
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="flex items-center w-full gap-4 text-xl font-bold text-magenta">
          <span className="w-12 text-right">{formatTime(audioRef.current?.currentTime || 0)}</span>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={progress} 
            onChange={handleSeek}
            className="flex-1 h-3 bg-black border-2 border-cyan appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:bg-magenta [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
          />
          <span className="w-12 text-left">{formatTime(audioRef.current?.duration || 0)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="hidden lg:flex items-center justify-end w-1/4 border-l-2 border-magenta pl-6">
        <span className="text-cyan text-2xl font-bold mr-4">{isMuted || volume === 0 ? 'MUTE' : 'VOL'}</span>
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
          className="w-24 h-3 bg-black border-2 border-cyan appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:bg-magenta"
        />
      </div>
    </div>
  );
}
