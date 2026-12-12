import React, { useState } from 'react';
import { CHARACTERS, CharacterDef, GameMode } from '../types/game';
import { ArrowLeft, Sparkles, Zap, Flame, Wind } from 'lucide-react';
import { sound } from '../audio/soundSystem';

interface CharacterSelectProps {
  p1Char: string;
  p2Char: string;
  mode: GameMode;
  onSelectP1: (id: string) => void;
  onSelectP2: (id: string) => void;
  onStartMatch: () => void;
  onBack: () => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({
  p1Char,
  p2Char,
  mode,
  onSelectP1,
  onSelectP2,
  onStartMatch,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<'P1' | 'P2'>('P1');
  const characterList = Object.values(CHARACTERS);

  const selectedChar = CHARACTERS[activeTab === 'P1' ? p1Char : p2Char] || CHARACTERS.digger;

  const handlePick = (id: string) => {
    sound.playBoing();
    if (activeTab === 'P1') {
      onSelectP1(id);
      if (mode === '2P_LOCAL') {
        setActiveTab('P2');
      }
    } else {
      onSelectP2(id);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-stone-900/95 border-4 border-amber-500 rounded-3xl p-6 md:p-8 text-white shadow-2xl relative backdrop-blur-md">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-700">
        <button
          onClick={() => {
            sound.playHit();
            onBack();
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border-2 border-stone-600 transition cursor-pointer text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回模式選擇</span>
        </button>

        <h2 className="font-cartoon text-2xl md:text-3xl text-yellow-400 drop-shadow-[0_2px_0_#000]">
          選擇你的狂暴球星
        </h2>

        {/* 2P Toggle Tab */}
        {mode === '2P_LOCAL' ? (
          <div className="flex items-center bg-stone-800 p-1 rounded-xl border-2 border-stone-700">
            <button
              onClick={() => {
                sound.playHit();
                setActiveTab('P1');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'P1' ? 'bg-cyan-500 text-black' : 'text-stone-300'
              }`}
            >
              玩家 1 (P1)
            </button>
            <button
              onClick={() => {
                sound.playHit();
                setActiveTab('P2');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'P2' ? 'bg-red-500 text-white' : 'text-stone-300'
              }`}
            >
              玩家 2 (P2)
            </button>
          </div>
        ) : (
          <div className="text-xs text-amber-300 font-bold bg-amber-950/80 px-3 py-1.5 rounded-lg border border-amber-700">
            對手：AI 隨機/指派電腦
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Character Cards Grid */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {characterList.map(char => {
            const isP1 = p1Char === char.id;
            const isP2 = p2Char === char.id;
            const isCurrentActive = activeTab === 'P1' ? isP1 : isP2;

            return (
              <button
                key={char.id}
                onClick={() => handlePick(char.id)}
                className={`p-3 rounded-2xl border-3 text-center transition-all cursor-pointer relative group flex flex-col items-center justify-between ${
                  isCurrentActive
                    ? 'border-yellow-400 bg-amber-950/90 scale-104 shadow-lg shadow-yellow-500/30'
                    : 'border-stone-700 bg-stone-800/80 hover:border-amber-400/50 hover:bg-stone-800'
                }`}
              >
                {/* Badges for selected status */}
                <div className="absolute top-2 right-2 flex gap-1">
                  {isP1 && (
                    <span className="bg-cyan-500 text-black font-extrabold text-[10px] px-1.5 py-0.5 rounded shadow">
                      P1
                    </span>
                  )}
                  {isP2 && (
                    <span className="bg-red-500 text-white font-extrabold text-[10px] px-1.5 py-0.5 rounded shadow">
                      {mode === '2P_LOCAL' ? 'P2' : 'AI'}
                    </span>
                  )}
                </div>

                <div className="text-5xl my-2 transform group-hover:scale-115 transition">
                  {char.avatarEmoji}
                </div>

                <div>
                  <div className="font-cartoon text-base text-yellow-300">
                    {char.name}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {char.englishName}
                  </div>
                </div>

                <div className="mt-2 text-[10px] text-amber-200/80 font-medium bg-stone-900/60 w-full py-1 rounded-md">
                  {char.skillName}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Selected Character Spotlight & Stats Card */}
        <div className="lg:col-span-5 bg-stone-800/90 border-3 border-amber-600 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  {activeTab === 'P1' ? '玩家 1 選擇中' : '玩家 2 選擇中'}
                </span>
                <h3 className="font-cartoon text-3xl text-yellow-300">
                  {selectedChar.name}
                </h3>
                <div className="text-xs text-stone-400 italic">
                  {selectedChar.englishName}
                </div>
              </div>
              <div className="text-6xl p-2 bg-stone-900 rounded-2xl border-2 border-stone-700">
                {selectedChar.avatarEmoji}
              </div>
            </div>

            <p className="text-xs text-amber-100/90 italic bg-amber-950/60 p-2.5 rounded-xl border border-amber-800/50 mb-4">
              {selectedChar.tagline}
            </p>

            {/* Character Stats */}
            <div className="space-y-2.5 mb-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-stone-300 mb-1">
                  <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-cyan-400" /> 速度 (Speed)</span>
                  <span className="text-cyan-400 font-mono">{selectedChar.speed.toFixed(1)} / 10</span>
                </div>
                <div className="w-full bg-stone-900 h-2.5 rounded-full overflow-hidden border border-stone-700">
                  <div
                    className="bg-cyan-400 h-full rounded-full transition-all"
                    style={{ width: `${(selectedChar.speed / 10) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-stone-300 mb-1">
                  <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-400" /> 彈跳 (Jump)</span>
                  <span className="text-yellow-400 font-mono">{Math.abs(selectedChar.jump).toFixed(1)} / 15</span>
                </div>
                <div className="w-full bg-stone-900 h-2.5 rounded-full overflow-hidden border border-stone-700">
                  <div
                    className="bg-yellow-400 h-full rounded-full transition-all"
                    style={{ width: `${(Math.abs(selectedChar.jump) / 16) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-stone-300 mb-1">
                  <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-red-400" /> 力量 (Power)</span>
                  <span className="text-red-400 font-mono">{selectedChar.power.toFixed(1)} / 10</span>
                </div>
                <div className="w-full bg-stone-900 h-2.5 rounded-full overflow-hidden border border-stone-700">
                  <div
                    className="bg-red-400 h-full rounded-full transition-all"
                    style={{ width: `${(selectedChar.power / 10) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Ultimate Skill Spotlight */}
            <div className="bg-stone-900/80 p-3.5 rounded-xl border border-yellow-500/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-yellow-400 mb-1">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span>專屬大招：{selectedChar.skillName}</span>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                {selectedChar.skillDesc}
              </p>
            </div>
          </div>

          {/* Start Game CTA */}
          <div className="mt-6 pt-4 border-t border-stone-700 flex flex-col gap-2">
            <button
              onClick={() => {
                sound.playGoal();
                onStartMatch();
              }}
              className="comic-btn-red py-3.5 rounded-full text-xl font-cartoon tracking-wider cursor-pointer w-full text-center shadow-lg"
            >
              進入瘋狂賽場開打！ →
            </button>
            <div className="text-[11px] text-center text-amber-200/70">
              按 J 鍵搶球投球 ｜ K 鍵使用道具 ｜ L 鍵滿能量開大！
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
