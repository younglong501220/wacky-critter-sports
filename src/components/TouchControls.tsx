import React from 'react';
import { PlayerEntity } from '../types/game';
import { ArrowLeft, ArrowRight, ArrowUp, Zap, Sparkles, Package } from 'lucide-react';

interface TouchControlsProps {
  player: PlayerEntity;
}

export const TouchControls: React.FC<TouchControlsProps> = ({ player }) => {
  const handleTouchStart = (key: keyof PlayerEntity['keys'], e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    player.keys[key] = true;
  };

  const handleTouchEnd = (key: keyof PlayerEntity['keys'], e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (key !== 'attack' && key !== 'item' && key !== 'skill') {
      player.keys[key] = false;
    }
  };

  return (
    <div className="w-full flex items-center justify-between px-3 py-2 pointer-events-auto select-none">
      {/* Left / Right & Jump D-Pad */}
      <div className="flex items-center gap-2">
        <button
          onTouchStart={e => handleTouchStart('left', e)}
          onTouchEnd={e => handleTouchEnd('left', e)}
          onMouseDown={e => handleTouchStart('left', e)}
          onMouseUp={e => handleTouchEnd('left', e)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-stone-900/90 border-2 border-stone-600 text-white flex items-center justify-center active:bg-amber-600 shadow-md touch-manipulation"
        >
          <ArrowLeft className="w-7 h-7" />
        </button>

        <button
          onTouchStart={e => handleTouchStart('right', e)}
          onTouchEnd={e => handleTouchEnd('right', e)}
          onMouseDown={e => handleTouchStart('right', e)}
          onMouseUp={e => handleTouchEnd('right', e)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-stone-900/90 border-2 border-stone-600 text-white flex items-center justify-center active:bg-amber-600 shadow-md touch-manipulation"
        >
          <ArrowRight className="w-7 h-7" />
        </button>

        <button
          onTouchStart={e => handleTouchStart('up', e)}
          onTouchEnd={e => handleTouchEnd('up', e)}
          onMouseDown={e => handleTouchStart('up', e)}
          onMouseUp={e => handleTouchEnd('up', e)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-600/90 border-2 border-yellow-300 text-white flex items-center justify-center active:bg-amber-500 shadow-md touch-manipulation"
        >
          <ArrowUp className="w-7 h-7" />
        </button>
      </div>

      {/* Action Buttons: Attack / Item / Ultimate */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Attack / Shoot / Steal Button */}
        <button
          onTouchStart={e => handleTouchStart('attack', e)}
          onMouseDown={e => handleTouchStart('attack', e)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-cyan-600/90 border-2 border-cyan-300 text-white flex flex-col items-center justify-center active:bg-cyan-500 shadow-md touch-manipulation"
        >
          <Zap className="w-5 h-5 text-yellow-300" />
          <span className="text-[10px] font-bold">拍/射門</span>
        </button>

        {/* ZAPCO Item Button */}
        <button
          onTouchStart={e => handleTouchStart('item', e)}
          onMouseDown={e => handleTouchStart('item', e)}
          disabled={!player.item}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex flex-col items-center justify-center shadow-md touch-manipulation ${
            player.item
              ? 'bg-amber-500 border-yellow-200 text-stone-950 active:bg-amber-400'
              : 'bg-stone-800/60 border-stone-700 text-stone-500 opacity-60'
          }`}
        >
          <Package className="w-5 h-5" />
          <span className="text-[10px] font-bold">道具</span>
        </button>

        {/* Ultimate Skill Button */}
        <button
          onTouchStart={e => handleTouchStart('skill', e)}
          onMouseDown={e => handleTouchStart('skill', e)}
          disabled={player.skillMeter < 100}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex flex-col items-center justify-center shadow-md touch-manipulation ${
            player.skillMeter >= 100
              ? 'bg-gradient-to-br from-red-600 to-amber-500 border-yellow-300 text-white animate-pulse active:scale-95'
              : 'bg-stone-800/60 border-stone-700 text-stone-500 opacity-60'
          }`}
        >
          <Sparkles className="w-5 h-5 text-yellow-300" />
          <span className="text-[10px] font-bold">大招</span>
        </button>
      </div>
    </div>
  );
};
