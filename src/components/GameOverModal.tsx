import React from 'react';
import { PlayerEntity, CHARACTERS } from '../types/game';
import { Trophy, RotateCcw, Home, Sparkles, Flame, Shield } from 'lucide-react';
import { sound } from '../audio/soundSystem';

interface GameOverModalProps {
  p1: PlayerEntity;
  p2: PlayerEntity;
  onRematch: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  p1,
  p2,
  onRematch,
  onMenu
}) => {
  const p1Char = CHARACTERS[p1.charKey] || CHARACTERS.digger;
  const p2Char = CHARACTERS[p2.charKey] || CHARACTERS.honk;

  const isP1Win = p1.score > p2.score;
  const isP2Win = p2.score > p1.score;
  const isTie = p1.score === p2.score;

  const winner = isP1Win ? p1 : isP2Win ? p2 : null;
  const winnerChar = winner ? (CHARACTERS[winner.charKey] || CHARACTERS.digger) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-xl bg-stone-900 border-4 border-amber-500 rounded-3xl p-6 md:p-8 text-white shadow-2xl relative text-center">
        {/* That's All Folks Ring Banner */}
        <div className="mb-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-red-600 border-4 border-yellow-200 text-4xl shadow-lg mb-2 animate-bounce">
            {winnerChar ? winnerChar.avatarEmoji : '🤝'}
          </div>
          <h2 className="font-cartoon text-3xl md:text-4xl text-yellow-400 drop-shadow-[0_2px_0_#990000]">
            {isTie
              ? '狂暴大平局！'
              : `${winnerChar?.name} 勇奪冠軍！`}
          </h2>
          <p className="text-sm text-amber-200/90 font-medium">
            {isTie
              ? '「這真是一場不可理喻的經典混戰！」'
              : winnerChar?.tagline}
          </p>
        </div>

        {/* Final Scoreboard */}
        <div className="flex items-center justify-center gap-6 py-4 px-6 bg-stone-950/80 rounded-2xl border-2 border-stone-700 mb-6">
          <div className="text-center">
            <div className="text-xs text-cyan-400 font-bold mb-1">
              {p1.name}
            </div>
            <div className="font-cartoon text-4xl md:text-5xl text-white font-mono">
              {p1.score}
            </div>
          </div>

          <div className="font-cartoon text-2xl text-stone-500">VS</div>

          <div className="text-center">
            <div className="text-xs text-red-400 font-bold mb-1">
              {p2.name}
            </div>
            <div className="font-cartoon text-4xl md:text-5xl text-white font-mono">
              {p2.score}
            </div>
          </div>
        </div>

        {/* Slapstick Match Stats */}
        <div className="grid grid-cols-2 gap-3 text-left mb-6 text-xs">
          <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
            <div className="text-amber-400 font-bold mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{p1.name} 數據</span>
            </div>
            <div className="space-y-1 text-stone-300">
              <div className="flex justify-between">
                <span>進球 / 得分:</span>
                <span className="font-bold text-white">{p1.stats.goals}</span>
              </div>
              <div className="flex justify-between">
                <span>抄截搶球:</span>
                <span className="font-bold text-white">{p1.stats.steals}</span>
              </div>
              <div className="flex justify-between">
                <span>ZAPCO 道具部署:</span>
                <span className="font-bold text-white">{p1.stats.itemsUsed}</span>
              </div>
              <div className="flex justify-between">
                <span>專屬大招爆發:</span>
                <span className="font-bold text-white">{p1.stats.ultimatesUsed}</span>
              </div>
            </div>
          </div>

          <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
            <div className="text-amber-400 font-bold mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{p2.name} 數據</span>
            </div>
            <div className="space-y-1 text-stone-300">
              <div className="flex justify-between">
                <span>進球 / 得分:</span>
                <span className="font-bold text-white">{p2.stats.goals}</span>
              </div>
              <div className="flex justify-between">
                <span>抄截搶球:</span>
                <span className="font-bold text-white">{p2.stats.steals}</span>
              </div>
              <div className="flex justify-between">
                <span>ZAPCO 道具部署:</span>
                <span className="font-bold text-white">{p2.stats.itemsUsed}</span>
              </div>
              <div className="flex justify-between">
                <span>專屬大招爆發:</span>
                <span className="font-bold text-white">{p2.stats.ultimatesUsed}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              sound.playGoal();
              onRematch();
            }}
            className="comic-btn-yellow py-3 px-6 rounded-full font-cartoon text-lg flex-1 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <RotateCcw className="w-5 h-5" />
            <span>再戰一局！</span>
          </button>

          <button
            onClick={() => {
              sound.playHit();
              onMenu();
            }}
            className="bg-stone-800 hover:bg-stone-700 text-stone-200 border-2 border-stone-600 py-3 px-6 rounded-full font-bold text-sm flex-1 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Home className="w-4 h-4" />
            <span>更換角色與項目</span>
          </button>
        </div>
      </div>
    </div>
  );
};
