import React from 'react';
import { PlayerEntity, SportType, ItemType, CHARACTERS } from '../types/game';
import { Zap, Sparkles, ShieldAlert, Award } from 'lucide-react';

interface GameHUDProps {
  p1: PlayerEntity;
  p2: PlayerEntity;
  timeRemaining: number;
  sport: SportType;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  p1,
  p2,
  timeRemaining,
  sport
}) => {
  const p1Char = CHARACTERS[p1.charKey] || CHARACTERS.digger;
  const p2Char = CHARACTERS[p2.charKey] || CHARACTERS.honk;

  const getItemLabel = (item: ItemType | null) => {
    if (!item) return '無';
    switch (item) {
      case 'ANVIL': return '1000t 鐵砧';
      case 'TNT': return 'TNT 炸藥';
      case 'SPRING': return '超級彈簧';
      case 'MAGNET': return 'ZAPCO 磁鐵';
      case 'BANANA': return '香蕉皮';
    }
  };

  const getItemEmoji = (item: ItemType | null) => {
    if (!item) return '📦';
    switch (item) {
      case 'ANVIL': return '🔨';
      case 'TNT': return '🧨';
      case 'SPRING': return '🦘';
      case 'MAGNET': return '🧲';
      case 'BANANA': return '🍌';
    }
  };

  const getSportIcon = () => {
    switch (sport) {
      case 'BASKETBALL': return '🏀 籃球賽';
      case 'SOCCER': return '⚽ 足球賽';
      case 'VOLLEYBALL': return '🏐 排球賽';
    }
  };

  return (
    <div className="w-full flex flex-col gap-1 pointer-events-none select-none">
      {/* Top Main Scoreboard & Timers */}
      <div className="flex items-center justify-between px-2 sm:px-4 py-2 bg-stone-950/80 rounded-2xl border-2 border-amber-600/70 shadow-lg backdrop-blur-sm">
        {/* P1 Section */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="text-2xl sm:text-4xl p-1 bg-stone-900 rounded-xl border border-cyan-500/60 shadow">
            {p1Char.avatarEmoji}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cartoon text-sm sm:text-base text-yellow-300">
                {p1.name}
              </span>
              <span className="text-[10px] bg-cyan-600 text-white font-extrabold px-1.5 py-0.2 rounded">
                P1
              </span>
            </div>
            <div className="font-cartoon text-2xl sm:text-3xl text-white font-mono leading-tight">
              {p1.score}
            </div>
            {/* Skill Bar */}
            <div className="flex items-center gap-1 mt-0.5">
              <div className="w-16 sm:w-32 h-2.5 bg-stone-900 rounded-full border border-stone-700 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${
                    p1.skillMeter >= 100
                      ? 'bg-gradient-to-r from-yellow-400 to-amber-300 animate-pulse'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                  }`}
                  style={{ width: `${p1.skillMeter}%` }}
                />
              </div>
              {p1.skillMeter >= 100 && (
                <span className="text-[10px] font-black text-yellow-400 animate-bounce tracking-tighter">
                  大招 (L) 就緒!
                </span>
              )}
            </div>
            {/* ZAPCO Item Tag */}
            <div className="text-[11px] text-stone-300 mt-0.5 flex items-center gap-1 font-medium">
              <span>{getItemEmoji(p1.item)}</span>
              <span>道具: {getItemLabel(p1.item)}</span>
              {p1.item && <span className="text-amber-400 font-bold">[按 K]</span>}
            </div>
          </div>
        </div>

        {/* Center Timer & Sport Name */}
        <div className="flex flex-col items-center">
          <div className="text-[10px] font-bold text-amber-300 uppercase tracking-widest mb-0.5">
            {getSportIcon()}
          </div>
          <div
            className={`font-cartoon text-2xl sm:text-4xl px-3 sm:px-4 py-0.5 rounded-full border-2 font-mono leading-none tracking-wider shadow-inner ${
              timeRemaining <= 10
                ? 'bg-red-700 text-white border-yellow-300 animate-pulse'
                : 'bg-stone-900 text-yellow-400 border-amber-500'
            }`}
          >
            {timeRemaining}s
          </div>
        </div>

        {/* P2 Section */}
        <div className="flex items-center gap-1.5 sm:gap-3 text-right flex-row-reverse">
          <div className="text-2xl sm:text-4xl p-1 bg-stone-900 rounded-xl border border-red-500/60 shadow">
            {p2Char.avatarEmoji}
          </div>
          <div>
            <div className="flex items-center justify-end gap-2">
              <span className="text-[10px] bg-red-600 text-white font-extrabold px-1.5 py-0.2 rounded">
                {p2.isAI ? 'AI' : 'P2'}
              </span>
              <span className="font-cartoon text-sm sm:text-base text-yellow-300">
                {p2.name}
              </span>
            </div>
            <div className="font-cartoon text-2xl sm:text-3xl text-white font-mono leading-tight">
              {p2.score}
            </div>
            {/* Skill Bar */}
            <div className="flex items-center justify-end gap-1 mt-0.5">
              {!p2.isAI && p2.skillMeter >= 100 && (
                <span className="text-[10px] font-black text-yellow-400 animate-bounce tracking-tighter">
                  大招就緒!
                </span>
              )}
              <div className="w-16 sm:w-32 h-2.5 bg-stone-900 rounded-full border border-stone-700 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${
                    p2.skillMeter >= 100
                      ? 'bg-gradient-to-r from-yellow-400 to-amber-300 animate-pulse'
                      : 'bg-gradient-to-r from-red-500 to-amber-500'
                  }`}
                  style={{ width: `${p2.skillMeter}%` }}
                />
              </div>
            </div>
            {/* ZAPCO Item Tag */}
            <div className="text-[11px] text-stone-300 mt-0.5 flex items-center justify-end gap-1 font-medium">
              {!p2.isAI && p2.item && <span className="text-amber-400 font-bold">[按 2]</span>}
              <span>道具: {getItemLabel(p2.item)}</span>
              <span>{getItemEmoji(p2.item)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
