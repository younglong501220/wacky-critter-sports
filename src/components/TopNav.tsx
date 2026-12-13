import React from 'react';
import { Volume2, VolumeX, Music, HelpCircle, RotateCcw, Maximize } from 'lucide-react';
import { sound } from '../audio/soundSystem';

interface TopNavProps {
  onRestart: () => void;
  onOpenControls: () => void;
  onOpenModes: () => void;
  isGameActive: boolean;
  sfxMuted: boolean;
  bgmMuted: boolean;
  onToggleSfx: () => void;
  onToggleBgm: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  onRestart,
  onOpenControls,
  onOpenModes,
  isGameActive,
  sfxMuted,
  bgmMuted,
  onToggleSfx,
  onToggleBgm
}) => {
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header className="w-full bg-amber-950/90 border-b-4 border-amber-600 px-4 py-2.5 flex flex-wrap gap-y-2 items-center justify-between text-white shadow-lg sticky top-0 z-40 backdrop-blur-md">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-2">
        <span className="font-cartoon text-xl md:text-2xl text-yellow-400 tracking-wider drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] whitespace-nowrap">
          WACKY CRITTER SPORTS
        </span>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-amber-200">
        <button
          onClick={onOpenModes}
          className="hover:text-yellow-400 transition-colors whitespace-nowrap cursor-pointer"
        >
          模式與項目
        </button>
        <button
          onClick={onOpenControls}
          className="hover:text-yellow-400 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1"
        >
          <HelpCircle className="w-4 h-4" />
          操作說明
        </button>
      </nav>

      {/* Zone 3: Primary Actions & Audio Toggles */}
      <div className="flex items-center gap-2">
        {/* SFX Toggle */}
        <button
          onClick={onToggleSfx}
          title={sfxMuted ? '開啟音效' : '靜音音效'}
          className="p-2 rounded-lg bg-amber-900 hover:bg-amber-800 text-yellow-300 border-2 border-amber-700 transition cursor-pointer"
        >
          {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* BGM Toggle */}
        <button
          onClick={onToggleBgm}
          title={bgmMuted ? '開啟卡通BGM' : '關閉BGM'}
          className={`p-2 rounded-lg border-2 transition cursor-pointer ${
            !bgmMuted
              ? 'bg-amber-500 text-amber-950 border-yellow-300 font-bold'
              : 'bg-amber-900 text-amber-300 border-amber-700 hover:bg-amber-800'
          }`}
        >
          <Music className="w-4 h-4" />
        </button>

        {/* Fullscreen */}
        <button
          onClick={toggleFullScreen}
          title="全螢幕切換"
          className="p-2 rounded-lg bg-amber-900 hover:bg-amber-800 text-yellow-300 border-2 border-amber-700 transition cursor-pointer hidden sm:block"
        >
          <Maximize className="w-4 h-4" />
        </button>

        {/* Restart / Menu Button */}
        {isGameActive && (
          <button
            onClick={onRestart}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs border-2 border-red-800 transition cursor-pointer whitespace-nowrap shadow"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重新開局</span>
          </button>
        )}
      </div>
    </header>
  );
};
