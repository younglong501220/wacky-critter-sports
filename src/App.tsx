import React, { useState } from 'react';
import { GameMode, SportType, Difficulty, PlayerEntity } from './types/game';
import { TopNav } from './components/TopNav';
import { ModeSelect } from './components/ModeSelect';
import { CharacterSelect } from './components/CharacterSelect';
import { GameCanvas } from './components/GameCanvas';
import { GameOverModal } from './components/GameOverModal';
import { ControlsGuideModal } from './components/ControlsGuideModal';
import { sound } from './audio/soundSystem';

export default function App() {
  const [view, setView] = useState<'MODE_SELECT' | 'CHAR_SELECT' | 'PLAYING' | 'GAME_OVER'>('MODE_SELECT');
  const [sport, setSport] = useState<SportType>('BASKETBALL');
  const [mode, setMode] = useState<GameMode>('1P_VS_AI');
  const [duration, setDuration] = useState<number>(60);
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');

  const [p1Char, setP1Char] = useState<string>('digger');
  const [p2Char, setP2Char] = useState<string>('honk');

  const [gameOverResult, setGameOverResult] = useState<{ p1: PlayerEntity; p2: PlayerEntity } | null>(null);
  const [showControls, setShowControls] = useState<boolean>(false);
  const [sfxMuted, setSfxMuted] = useState<boolean>(false);
  const [bgmMuted, setBgmMuted] = useState<boolean>(true);

  // Handle Game Over
  const handleGameOver = (p1: PlayerEntity, p2: PlayerEntity) => {
    setGameOverResult({ p1, p2 });
    setView('GAME_OVER');
  };

  // Audio Toggles
  const handleToggleSfx = () => {
    sound.sfxEnabled = !sound.sfxEnabled;
    setSfxMuted(!sound.sfxEnabled);
    if (sound.sfxEnabled) {
      sound.playBoing();
    }
  };

  const handleToggleBgm = () => {
    const isPlaying = sound.toggleBgm();
    setBgmMuted(!isPlaying);
  };

  return (
    <div className="min-h-screen flex flex-col bg-radial-[circle_at_center] from-amber-600 via-orange-800 to-amber-950 text-white select-none">
      {/* Top Bar adhering to the design contract */}
      <TopNav
        onRestart={() => {
          sound.playHit();
          setView('MODE_SELECT');
        }}
        onOpenControls={() => {
          sound.playBoing();
          setShowControls(true);
        }}
        onOpenModes={() => {
          sound.playHit();
          setView('MODE_SELECT');
        }}
        isGameActive={view === 'PLAYING'}
        sfxMuted={sfxMuted}
        bgmMuted={bgmMuted}
        onToggleSfx={handleToggleSfx}
        onToggleBgm={handleToggleBgm}
      />

      {/* Main View Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6 w-full max-w-7xl mx-auto">
        {view === 'MODE_SELECT' && (
          <ModeSelect
            sport={sport}
            mode={mode}
            duration={duration}
            difficulty={difficulty}
            onSelectSport={setSport}
            onSelectMode={setMode}
            onSelectDuration={setDuration}
            onSelectDifficulty={setDifficulty}
            onContinue={() => setView('CHAR_SELECT')}
          />
        )}

        {view === 'CHAR_SELECT' && (
          <CharacterSelect
            p1Char={p1Char}
            p2Char={p2Char}
            mode={mode}
            onSelectP1={setP1Char}
            onSelectP2={setP2Char}
            onStartMatch={() => setView('PLAYING')}
            onBack={() => setView('MODE_SELECT')}
          />
        )}

        {view === 'PLAYING' && (
          <GameCanvas
            p1Char={p1Char}
            p2Char={p2Char}
            sport={sport}
            mode={mode}
            duration={duration}
            difficulty={difficulty}
            onGameOver={handleGameOver}
          />
        )}

        {view === 'GAME_OVER' && gameOverResult && (
          <GameOverModal
            p1={gameOverResult.p1}
            p2={gameOverResult.p2}
            onRematch={() => {
              sound.playGoal();
              setView('PLAYING');
            }}
            onMenu={() => {
              sound.playHit();
              setView('MODE_SELECT');
            }}
          />
        )}
      </main>

      {/* Controls & Rules Guide Modal */}
      {showControls && (
        <ControlsGuideModal onClose={() => setShowControls(false)} />
      )}
    </div>
  );
}
