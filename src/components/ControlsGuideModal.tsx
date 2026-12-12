import React from 'react';
import { X, Gamepad2, Sparkles, AlertTriangle } from 'lucide-react';
import { sound } from '../audio/soundSystem';

interface ControlsGuideModalProps {
  onClose: () => void;
}

export const ControlsGuideModal: React.FC<ControlsGuideModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl bg-stone-900 border-4 border-amber-500 rounded-3xl p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playHit();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-600 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex p-2 bg-amber-500/20 rounded-2xl border border-amber-500/40 text-amber-400 mb-2">
            <Gamepad2 className="w-7 h-7" />
          </div>
          <h2 className="font-cartoon text-2xl md:text-3xl text-yellow-400">
            狂暴運動會操作指南
          </h2>
          <p className="text-xs text-amber-200/80">
            支持鍵盤雙人對決、單人遊玩以及行動裝置觸控虛擬按鍵！
          </p>
        </div>

        {/* 1. Keyboard Controls Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* P1 Controls */}
          <div className="bg-stone-800/90 p-4 rounded-2xl border-2 border-cyan-500/70">
            <div className="flex items-center gap-1.5 font-cartoon text-cyan-400 text-sm mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
              <span>玩家 1 (P1) 按鍵操作</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">左右移動:</span>
                <span className="font-mono font-bold bg-stone-700 px-2 py-0.5 rounded text-yellow-300">A / D</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">跳躍 / 滯空:</span>
                <span className="font-mono font-bold bg-stone-700 px-2 py-0.5 rounded text-yellow-300">W</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">拍球 / 抄截 / 射門:</span>
                <span className="font-mono font-bold bg-cyan-900 text-cyan-200 px-2 py-0.5 rounded">J</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">使用 ZAPCO 道具:</span>
                <span className="font-mono font-bold bg-amber-900 text-amber-200 px-2 py-0.5 rounded">K</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">釋放專屬大招:</span>
                <span className="font-mono font-bold bg-red-900 text-red-200 px-2 py-0.5 rounded">L (滿能)</span>
              </div>
            </div>
          </div>

          {/* P2 Controls */}
          <div className="bg-stone-800/90 p-4 rounded-2xl border-2 border-red-500/70">
            <div className="flex items-center gap-1.5 font-cartoon text-red-400 text-sm mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
              <span>玩家 2 (P2 同屏對決)</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">左右移動:</span>
                <span className="font-mono font-bold bg-stone-700 px-2 py-0.5 rounded text-yellow-300">← / →</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">跳躍 / 滯空:</span>
                <span className="font-mono font-bold bg-stone-700 px-2 py-0.5 rounded text-yellow-300">↑</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">拍球 / 抄截 / 射門:</span>
                <span className="font-mono font-bold bg-cyan-900 text-cyan-200 px-2 py-0.5 rounded">小鍵盤 1 或 ,</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">使用 ZAPCO 道具:</span>
                <span className="font-mono font-bold bg-amber-900 text-amber-200 px-2 py-0.5 rounded">小鍵盤 2 或 .</span>
              </div>
              <div className="flex justify-between items-center bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-700">
                <span className="text-stone-300">釋放專屬大招:</span>
                <span className="font-mono font-bold bg-red-900 text-red-200 px-2 py-0.5 rounded">小鍵盤 3 或 /</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. ZAPCO Arsenal Reference */}
        <div className="bg-stone-800/70 p-4 rounded-2xl border border-stone-700 mb-6">
          <div className="flex items-center gap-1.5 font-cartoon text-yellow-400 text-sm mb-3">
            <Sparkles className="w-4 h-4" />
            <span>ZAPCO 瘋狂空投武器一覽</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
            <div className="p-2 bg-stone-900/80 rounded-xl border border-stone-700">
              <div className="text-2xl mb-1">🔨</div>
              <div className="font-bold text-yellow-300">1000t 鐵砧</div>
              <div className="text-[10px] text-stone-400 mt-1">天降巨物砸扁對手定身！</div>
            </div>
            <div className="p-2 bg-stone-900/80 rounded-xl border border-stone-700">
              <div className="text-2xl mb-1">🧨</div>
              <div className="font-bold text-red-400">ZAPCO TNT</div>
              <div className="text-[10px] text-stone-400 mt-1">倒數引爆，震飛所有人與球！</div>
            </div>
            <div className="p-2 bg-stone-900/80 rounded-xl border border-stone-700">
              <div className="text-2xl mb-1">🦘</div>
              <div className="font-bold text-green-400">超級彈簧鞋</div>
              <div className="text-[10px] text-stone-400 mt-1">跳躍高度與速度飆升1.5倍！</div>
            </div>
            <div className="p-2 bg-stone-900/80 rounded-xl border border-stone-700">
              <div className="text-2xl mb-1">🧲</div>
              <div className="font-bold text-cyan-400">超強磁鐵</div>
              <div className="text-[10px] text-stone-400 mt-1">瞬間將金屬球體吸至手中！</div>
            </div>
            <div className="p-2 bg-stone-900/80 rounded-xl border border-stone-700">
              <div className="text-2xl mb-1">🍌</div>
              <div className="font-bold text-yellow-400">香蕉皮</div>
              <div className="text-[10px] text-stone-400 mt-1">踩到立刻失控滑倒摔跤！</div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={() => {
              sound.playBoing();
              onClose();
            }}
            className="comic-btn-yellow py-2.5 px-8 rounded-full font-cartoon text-base cursor-pointer"
          >
            了解！回到遊戲
          </button>
        </div>
      </div>
    </div>
  );
};
