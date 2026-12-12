import React from 'react';
import { GameMode, SportType, Difficulty } from '../types/game';
import { Trophy, Users, User, Target, Clock, Zap } from 'lucide-react';
import { sound } from '../audio/soundSystem';

interface ModeSelectProps {
  sport: SportType;
  mode: GameMode;
  duration: number;
  difficulty: Difficulty;
  onSelectSport: (sport: SportType) => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectDuration: (dur: number) => void;
  onSelectDifficulty: (diff: Difficulty) => void;
  onContinue: () => void;
}

export const ModeSelect: React.FC<ModeSelectProps> = ({
  sport,
  mode,
  duration,
  difficulty,
  onSelectSport,
  onSelectMode,
  onSelectDuration,
  onSelectDifficulty,
  onContinue
}) => {
  const sports = [
    {
      id: 'BASKETBALL' as SportType,
      name: '狂暴籃球',
      icon: '🏀',
      desc: '三分投射、高空灌籃、籃板反彈大亂鬥！'
    },
    {
      id: 'SOCCER' as SportType,
      name: '瘋狂足球',
      icon: '⚽',
      desc: '貼地重砲、門框撞擊、大範圍衝撞射門！'
    },
    {
      id: 'VOLLEYBALL' as SportType,
      name: '彈力排球',
      icon: '🏐',
      desc: '隔網扣殺、高空攔截、球落地即得分！'
    }
  ];

  const modes = [
    {
      id: '1P_VS_AI' as GameMode,
      name: '單人挑戰 (vs AI)',
      desc: '挑選你最愛的卡通巨星，單挑狡猾的 ZAPCO 電腦對手！',
      icon: User
    },
    {
      id: '2P_LOCAL' as GameMode,
      name: '雙人同屏本地對戰',
      desc: '與好友在同一鍵盤上一較高下！(WASD vs 方向鍵)',
      icon: Users
    },
    {
      id: 'TRAINING' as GameMode,
      name: 'ZAPCO 自由練習場',
      desc: '無限時間測試大招、投籃彈道與 ZAPCO 道具效果！',
      icon: Target
    }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto bg-stone-900/95 border-4 border-amber-500 rounded-3xl p-6 md:p-8 text-white shadow-2xl relative overflow-hidden backdrop-blur-md">
      {/* Decorative Bullseye Rings Glow */}
      <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full border-[24px] border-amber-500/20 pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full border-[24px] border-red-500/20 pointer-events-none" />

      <div className="text-center mb-6">
        <h2 className="font-cartoon text-3xl md:text-4xl text-yellow-400 drop-shadow-[0_3px_0_#990000]">
          選擇比賽項目與模式
        </h2>
        <p className="text-amber-200/90 text-sm mt-1">
          準備好迎接鐵砧空投、TNT 爆破與各角色的終極狂暴大招了嗎？
        </p>
      </div>

      {/* 1. Sport Selection */}
      <div className="mb-6">
        <label className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2 block">
          第一步：選擇運動項目
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {sports.map(s => {
            const active = sport === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  sound.playBoing();
                  onSelectSport(s.id);
                }}
                className={`p-4 rounded-2xl border-3 text-left transition-all cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'bg-amber-500 text-stone-950 border-yellow-200 scale-102 shadow-lg shadow-amber-500/30'
                    : 'bg-stone-800/80 text-white border-stone-700 hover:border-amber-400/60 hover:bg-stone-800'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl">{s.icon}</span>
                  <span className="font-cartoon text-lg">{s.name}</span>
                </div>
                <p className={`text-xs ${active ? 'text-stone-900 font-medium' : 'text-stone-400'}`}>
                  {s.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Game Mode Selection */}
      <div className="mb-6">
        <label className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2 block">
          第二步：選擇對戰模式
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {modes.map(m => {
            const active = mode === m.id;
            const IconComp = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => {
                  sound.playBoing();
                  onSelectMode(m.id);
                }}
                className={`p-4 rounded-2xl border-3 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-red-600 text-white border-yellow-300 scale-102 shadow-lg shadow-red-600/30'
                    : 'bg-stone-800/80 text-white border-stone-700 hover:border-red-400/60 hover:bg-stone-800'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <IconComp className={`w-5 h-5 ${active ? 'text-yellow-300' : 'text-stone-400'}`} />
                  <span className="font-cartoon text-base">{m.name}</span>
                </div>
                <p className={`text-xs ${active ? 'text-red-100 font-medium' : 'text-stone-400'}`}>
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Match Options (Duration & Difficulty) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {/* Match Duration */}
        <div className="bg-stone-800/60 p-4 rounded-2xl border-2 border-stone-700">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase mb-2.5">
            <Clock className="w-4 h-4" />
            <span>比賽時間長度</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[30, 60, 90].map(d => (
              <button
                key={d}
                onClick={() => {
                  sound.playHit();
                  onSelectDuration(d);
                }}
                className={`py-2 rounded-xl text-sm font-bold border-2 transition cursor-pointer ${
                  duration === d
                    ? 'bg-yellow-400 text-stone-950 border-white shadow'
                    : 'bg-stone-700/60 text-stone-300 border-stone-600 hover:bg-stone-700'
                }`}
              >
                {d} 秒
              </button>
            ))}
          </div>
        </div>

        {/* AI Difficulty */}
        <div className="bg-stone-800/60 p-4 rounded-2xl border-2 border-stone-700">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase mb-2.5">
            <Zap className="w-4 h-4" />
            <span>AI 電腦難度</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'EASY' as Difficulty, label: '休閒' },
              { id: 'NORMAL' as Difficulty, label: '正規' },
              { id: 'WACKY' as Difficulty, label: '狂暴' }
            ].map(diff => (
              <button
                key={diff.id}
                onClick={() => {
                  sound.playHit();
                  onSelectDifficulty(diff.id);
                }}
                className={`py-2 rounded-xl text-sm font-bold border-2 transition cursor-pointer ${
                  difficulty === diff.id
                    ? 'bg-amber-500 text-stone-950 border-white shadow'
                    : 'bg-stone-700/60 text-stone-300 border-stone-600 hover:bg-stone-700'
                }`}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Continue to Character Select CTA */}
      <div className="flex justify-center">
        <button
          onClick={() => {
            sound.playGoal();
            onContinue();
          }}
          className="comic-btn-yellow px-10 py-3.5 rounded-full text-xl md:text-2xl font-cartoon tracking-wider cursor-pointer transform hover:scale-105 transition"
        >
          前往選擇出場巨星 →
        </button>
      </div>
    </div>
  );
};
