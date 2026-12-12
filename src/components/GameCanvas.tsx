import React, { useEffect, useRef, useState } from 'react';
import { GameEngine, CANVAS_WIDTH, CANVAS_HEIGHT } from '../game/physics';
import { GameRenderer } from '../game/renderer';
import { GameMode, SportType, Difficulty, PlayerEntity } from '../types/game';
import { GameHUD } from './GameHUD';
import { TouchControls } from './TouchControls';
import { sound } from '../audio/soundSystem';

interface GameCanvasProps {
  p1Char: string;
  p2Char: string;
  sport: SportType;
  mode: GameMode;
  duration: number;
  difficulty: Difficulty;
  onGameOver: (p1: PlayerEntity, p2: PlayerEntity) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  p1Char,
  p2Char,
  sport,
  mode,
  duration,
  difficulty,
  onGameOver
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<any>(null);

  // Re-render HUD state
  const [hudState, setHudState] = useState<{
    p1: PlayerEntity | null;
    p2: PlayerEntity | null;
    timeRemaining: number;
  }>({
    p1: null,
    p2: null,
    timeRemaining: duration
  });

  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Detect touch capability
    if (typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) {
      setIsTouchDevice(true);
    }
  }, []);

  useEffect(() => {
    sound.init();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isP2AI = mode !== '2P_LOCAL';
    const engine = new GameEngine(
      p1Char,
      p2Char,
      isP2AI,
      sport,
      duration,
      difficulty
    );
    engineRef.current = engine;
    const renderer = new GameRenderer(ctx);

    // Initial HUD update
    setHudState({
      p1: { ...engine.players[0] },
      p2: { ...engine.players[1] },
      timeRemaining: engine.matchTimeRemaining
    });

    // Whistle at game start
    sound.playWhistle();

    // Match Timer Countdown (1-sec intervals)
    if (mode !== 'TRAINING') {
      timerIntervalRef.current = setInterval(() => {
        if (!engine.isPaused && !engine.isOver) {
          engine.matchTimeRemaining--;
          setHudState(prev => ({
            ...prev,
            timeRemaining: engine.matchTimeRemaining
          }));

          if (engine.matchTimeRemaining <= 0) {
            engine.isOver = true;
            sound.playBuzzer();
            clearInterval(timerIntervalRef.current);
            onGameOver(engine.players[0], engine.players[1]);
          }
        }
      }, 1000);
    }

    // Keyboard Event Handlers
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser scrolling on space/arrow keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      const p1 = engine.players[0];
      const p2 = engine.players[1];

      // P1 Controls: WASD + J / K / L
      switch (e.key.toLowerCase()) {
        case 'a': p1.keys.left = true; break;
        case 'd': p1.keys.right = true; break;
        case 'w': p1.keys.up = true; break;
        case 's': p1.keys.down = true; break;
        case 'j': p1.keys.attack = true; break;
        case 'k': p1.keys.item = true; break;
        case 'l': p1.keys.skill = true; break;
      }

      // P2 Controls (if 2P local): Arrows + 1/2/3 or , . /
      if (!p2.isAI) {
        switch (e.key) {
          case 'ArrowLeft': p2.keys.left = true; break;
          case 'ArrowRight': p2.keys.right = true; break;
          case 'ArrowUp': p2.keys.up = true; break;
          case 'ArrowDown': p2.keys.down = true; break;
          case '1':
          case ',':
            p2.keys.attack = true; break;
          case '2':
          case '.':
            p2.keys.item = true; break;
          case '3':
          case '/':
            p2.keys.skill = true; break;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const p1 = engine.players[0];
      const p2 = engine.players[1];

      switch (e.key.toLowerCase()) {
        case 'a': p1.keys.left = false; break;
        case 'd': p1.keys.right = false; break;
        case 'w': p1.keys.up = false; break;
        case 's': p1.keys.down = false; break;
      }

      if (!p2.isAI) {
        switch (e.key) {
          case 'ArrowLeft': p2.keys.left = false; break;
          case 'ArrowRight': p2.keys.right = false; break;
          case 'ArrowUp': p2.keys.up = false; break;
          case 'ArrowDown': p2.keys.down = false; break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Main Game Loop (60 FPS)
    let lastHudSync = 0;
    const loop = (timestamp: number) => {
      engine.update();
      renderer.render(engine);

      // Throttled HUD sync to React state (~10 times/sec)
      if (timestamp - lastHudSync > 100) {
        lastHudSync = timestamp;
        setHudState({
          p1: { ...engine.players[0] },
          p2: { ...engine.players[1] },
          timeRemaining: engine.matchTimeRemaining
        });
      }

      if (!engine.isOver) {
        animFrameIdRef.current = requestAnimationFrame(loop);
      }
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [p1Char, p2Char, sport, mode, duration, difficulty, onGameOver]);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-2 select-none">
      {/* HUD Header */}
      {hudState.p1 && hudState.p2 && (
        <GameHUD
          p1={hudState.p1}
          p2={hudState.p2}
          timeRemaining={hudState.timeRemaining}
          sport={sport}
        />
      )}

      {/* Canvas Container with Cartoon Border */}
      <div className="w-full relative rounded-3xl overflow-hidden border-4 border-yellow-400 shadow-2xl bg-black aspect-video max-h-[70vh]">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full block object-contain"
        />
      </div>

      {/* Touch Controls (Visible on mobile/tablets or if enabled) */}
      {engineRef.current && (
        <div className="w-full max-w-3xl block sm:hidden">
          <TouchControls player={engineRef.current.players[0]} />
        </div>
      )}

      {/* Quick Keyboard Reference below Canvas */}
      <div className="text-center text-xs text-amber-200/80 hidden sm:block">
        【鍵盤操作】<span className="text-yellow-300 font-bold">A / D</span> 移動 ｜ <span className="text-yellow-300 font-bold">W</span> 跳躍 ｜ <span className="text-cyan-300 font-bold">J</span> 拍球/抄截/射門 ｜ <span className="text-amber-300 font-bold">K</span> ZAPCO道具 ｜ <span className="text-red-300 font-bold">L</span> 滿能大招
      </div>
    </div>
  );
};
