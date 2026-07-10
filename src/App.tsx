import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Sliders,
  HelpCircle,
  Database,
  Volume2,
  VolumeX,
  Sparkles,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  Settings,
  Skull,
  ShieldAlert,
  Gamepad2,
} from 'lucide-react';
import { audioSynth } from './utils/audio';
import GameCanvas from './components/GameCanvas';
import CRTOverlay from './components/CRTOverlay';

// Multilingual translations standard (EN / TH)
const TRANSLATIONS = {
  EN: {
    title: 'RETRO COOKIE RUN 3D',
    subtitle: 'ENDLESS BEAN & COIN RETRO RUNNER',
    play: 'Start Running',
    options: 'Runner Options',
    howToPlay: 'Runner Handbook',
    logs: 'Runner Records',
    back: 'Back to Lobby',
    difficulty: 'Obstacle Density Difficulty',
    easy: 'EASY (Vanguard)',
    normal: 'NORMAL (Sentinel)',
    hard: 'HARD (Overlord)',
    crt: 'CRT Scanner Scanlines',
    crtDesc: 'Renders nostalgic phosphor scanlines and vignette shading.',
    sound: 'Audio Synthesizer',
    soundDesc: 'Generates procedural jump, slide, and coin collect tones.',
    music: 'Ambient Techno Music',
    musicDesc: 'Synthesizes real-time retro technobeats and basslines.',
    lang: 'Lobby Language / สลับภาษา',
    langDesc: 'Toggle the system layout language standard.',
    reset: 'Clear Saved Records',
    highScore: 'Sector Peak Score',
    gamesPlayed: 'Runs Launched',
    manualTitle: 'Cookie Run Training Handbook',
    manualIntro: 'Welcome, Runner. Master the advanced double jump, slides, and retro attack moves to collect gold, silver, and colorful beans while dodging deadly spikes and high laser blades. Survive as long as you can while your health continuously drains!',
    combatRules: 'TACTICAL INSTRUCTIONS',
    rule1: 'Jump & Double Jump: Press W, Up Arrow, or Space to jump over ground spikes and gaps.',
    rule2: 'Slide/Duck: Press S, Down Arrow, or Left Shift to slide under high cyber lasers.',
    rule3: 'Punch (P): Smash crates in your path to reveal hidden coins/beans with a custom 16 FPS hit animation.',
    rule4: 'Special Blast (O): Consume 30 energy to emit an expanding ring that vaporizes obstacles and pulls items.',
    rule5: 'Stay Alive: Health decreases continuously as you run. Collect Giant Green Potions to restore health!',
    footer: 'PROJECT ATHENA RUNNER V3.0 • POWERED BY THREE.JS FIBER',
  },
  TH: {
    title: 'คุกกี้รัน อารีน่า 3 มิติ',
    subtitle: 'วิ่งเก็บเหรียญทองและถั่วหลากสีไร้ขีดจำกัด',
    play: 'เริ่มวิ่งท้าลุย',
    options: 'ตั้งค่าการวิ่ง',
    howToPlay: 'คู่มือฝึกซ้อมวิ่ง',
    logs: 'บันทึกคะแนนวิ่ง',
    back: 'กลับห้องบัญชาการ',
    difficulty: 'ระดับความเร็วและอุปสรรค',
    easy: 'ง่าย (ผู้ฝึกหัด)',
    normal: 'ปกติ (นักวิ่งมือฉกาจ)',
    hard: 'ยาก (ราชาความเร็ว)',
    crt: 'เปิดเส้นสแกนจอ CRT',
    crtDesc: 'จำลองเส้นสแกนแนวนอนและมุมมืดขอบจอสไตล์เกมตู้ยุคเก๋า',
    sound: 'เสียงสังเคราะห์พิเศษ',
    soundDesc: 'สร้างเสียงเอฟเฟกต์กระโดด สไลด์ ต่อยกล่อง และเก็บเหรียญผ่าน Web Audio',
    music: 'เสียงเพลงเทคโนแบ็กกราวด์',
    musicDesc: 'สังเคราะห์บีตเทคโนและเบสไลน์สดตามเวลาจริง',
    lang: 'ภาษาในระบบ / Language',
    langDesc: 'สลับสัญชาติตัวอักษรและการตั้งค่าระบบ',
    reset: 'ล้างประวัติบันทึกการรบ',
    highScore: 'คะแนนสูงสุดในเซกเตอร์',
    gamesPlayed: 'จำนวนรอบวิ่งสะสม',
    manualTitle: 'คู่มือการฝึกซ้อมวิ่งลุย',
    manualIntro: 'ยินดีต้อนรับนักวิ่งผู้กล้า! วิ่งฝ่าฟันอารีน่าเรขาคณิตสามมิติ เก็บเหรียญทอง เงิน และถั่วหลากสีเพื่อคะแนนอันสูงสุด ระวังกระโดดหลบหนามแหลมและสิ่งกีดขวางบนพื้น และกดสไลด์ใต้ลำแสงเลเซอร์ความเข้มสูง!',
    combatRules: 'กฎกติกาและปุ่มควบคุม',
    rule1: 'กระโดดและดับเบิ้ลจัมพ์: กดปุ่ม W, ปุ่มลูกศรขึ้น หรือ Spacebar เพื่อกระโดดข้ามหนามและเหว',
    rule2: 'สไลด์ตัว: กดปุ่ม S, ปุ่มลูกศรลง หรือ Shift ซ้ายค้างเพื่อสไลด์ตัวมุดหลบเลเซอร์ที่ลอยสูง',
    rule3: 'ชกทำลายกล่อง (P): กดปุ่ม P ต่อยกล่องไม้ที่ขวางทางเพื่อรับคะแนนโบนัสและไอเทมที่ซ่อนอยู่',
    rule4: 'ระเบิดคลื่นพลังเวท (O): ใช้พลังงาน 30 หน่วย ระเบิดพลังวงแหวนเวทเวหาขยายตัว ทำลายสิ่งกีดขวางและดึงเหรียญ',
    rule5: 'ระวังเลือดลดหมดตัว: เลือดจะลดลงเรื่อยๆ ขณะวิ่งอย่างต่อเนื่อง เก็บขวดยาสีเขียวเพื่อฟื้นฟูเลือด!',
    footer: 'โครงการเอเธน่าคุกกี้รัน V3.0 • ขับเคลื่อนด้วย THREE.JS FIBER',
  }
};

export default function App() {
  const [screen, setScreen] = useState<'LOBBY' | 'GAME' | 'SETTINGS' | 'MANUAL' | 'LOGS'>('LOBBY');
  const [lang, setLang] = useState<'EN' | 'TH'>('EN');

  // Game Settings State
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [difficulty, setDifficulty] = useState<'EASY' | 'NORMAL' | 'HARD'>('NORMAL');

  // persistent stats
  const [highScore, setHighScore] = useState<number>(0);
  const [gamesPlayed, setGamesPlayed] = useState<number>(0);
  const [lastScore, setLastScore] = useState<number | null>(null);

  // Initialize and load saved state from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('sprite_rpg_high_score');
    const savedGamesPlayed = localStorage.getItem('sprite_rpg_games_played');
    const savedLang = localStorage.getItem('sprite_rpg_lang');
    
    if (savedHighScore) setHighScore(parseInt(savedHighScore, 10));
    if (savedGamesPlayed) setGamesPlayed(parseInt(savedGamesPlayed, 10));
    if (savedLang) setLang(savedLang as 'EN' | 'TH');

    // Trigger starting synthesizer values
    audioSynth.setSoundEnabled(soundEnabled);
    audioSynth.setMusicEnabled(musicEnabled);
  }, []);

  // Sync settings back to audio context dynamically
  useEffect(() => {
    audioSynth.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    audioSynth.setMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  // Handle game termination
  const handleGameOver = (finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('sprite_rpg_high_score', finalScore.toString());
    }
    setLastScore(finalScore);
    audioSynth.stopMusic();
    setScreen('LOBBY');
  };

  const handleLaunchGame = () => {
    audioSynth.playStartGame();
    
    const nextGamesPlayed = gamesPlayed + 1;
    setGamesPlayed(nextGamesPlayed);
    localStorage.setItem('sprite_rpg_games_played', nextGamesPlayed.toString());
    
    setScreen('GAME');
  };

  const clearRecords = () => {
    audioSynth.playHit();
    setHighScore(0);
    setGamesPlayed(0);
    localStorage.removeItem('sprite_rpg_high_score');
    localStorage.removeItem('sprite_rpg_games_played');
  };

  const t = TRANSLATIONS[lang];

  return (
    <div id="lobby-root" className="relative w-screen h-screen bg-[#050508] text-white font-sans overflow-hidden select-none">
      {/* Background cyber grid layout */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)+50%,rgba(0,0,0,0.45)+50%)] bg-[size:100%_8px] pointer-events-none opacity-40" />

      {/* Retro scanlines overlay when activated */}
      {crtEnabled && <CRTOverlay />}

      {/* Screen Transitions */}
      <AnimatePresence mode="wait">
        {screen === 'LOBBY' && (
          <motion.div
            key="lobby-screen"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="absolute inset-0 flex flex-col items-center justify-between p-6 sm:p-12 text-center"
          >
            {/* Lang switcher in top-right */}
            <div className="w-full flex justify-end gap-2.5 z-10">
              <button
                onClick={() => {
                  const nextLang = lang === 'EN' ? 'TH' : 'EN';
                  setLang(nextLang);
                  localStorage.setItem('sprite_rpg_lang', nextLang);
                  audioSynth.playSelect();
                }}
                className="py-1.5 px-3 bg-white/5 border border-white/10 hover:border-white/30 rounded text-xs tracking-wider uppercase flex items-center gap-1.5 hover:bg-white/10 transition cursor-pointer"
              >
                🌍 {lang === 'EN' ? 'ภาษาไทย' : 'English'}
              </button>
            </div>

            {/* Core Header Brand Logo */}
            <div className="flex flex-col items-center mt-6 sm:mt-12 group">
              <div className="relative mb-2 flex items-center justify-center p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl group-hover:bg-indigo-500/20 transition duration-500 shadow-lg shadow-indigo-500/5">
                <Gamepad2 className="w-12 h-12 text-indigo-400" />
                {/* Visual pulse glow circles */}
                <span className="absolute inset-0 rounded-2xl border border-indigo-500 animate-ping opacity-10" />
              </div>
              <h1 className="text-3xl sm:text-5xl font-serif tracking-[0.18em] font-light uppercase text-indigo-50 leading-tight">
                {t.title}
              </h1>
              <p className="text-[10px] sm:text-xs text-indigo-300/60 tracking-[0.4em] uppercase font-semibold mt-2.5">
                {t.subtitle}
              </p>
            </div>

            {/* Central Navigation Deck */}
            <div className="flex flex-col gap-3 w-full max-w-xs sm:max-w-sm z-10 my-8">
              {/* Enter Game Button */}
              <button
                onClick={handleLaunchGame}
                className="w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 border-b-2 border-indigo-800 hover:border-indigo-600 font-bold text-xs tracking-[0.25em] uppercase rounded-lg shadow-xl shadow-indigo-900/30 transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2.5"
              >
                <Play className="w-4 h-4 fill-current text-white" />
                {t.play}
              </button>

              {/* Options */}
              <button
                onClick={() => {
                  audioSynth.playSelect();
                  setScreen('SETTINGS');
                }}
                className="w-full py-3.5 px-6 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sliders className="w-3.5 h-3.5" />
                {t.options}
              </button>

              {/* Handbook */}
              <button
                onClick={() => {
                  audioSynth.playSelect();
                  setScreen('MANUAL');
                }}
                className="w-full py-3.5 px-6 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpen className="w-3.5 h-3.5" />
                {t.howToPlay}
              </button>

              {/* Stats Log */}
              <button
                onClick={() => {
                  audioSynth.playSelect();
                  setScreen('LOGS');
                }}
                className="w-full py-3.5 px-6 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Database className="w-3.5 h-3.5" />
                {t.logs}
              </button>

              {/* Last Score Display if available */}
              {lastScore !== null && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-2 bg-rose-500/10 border border-rose-500/20 px-4 py-2.5 rounded-lg text-xs tracking-wider uppercase font-mono text-rose-300 flex items-center justify-between"
                >
                  <span>{lang === 'EN' ? 'LAST RUN SCORE' : 'คะแนนรอบล่าสุด'}:</span>
                  <span className="text-white font-bold">{lastScore}</span>
                </motion.div>
              )}
            </div>

            {/* Footer with telemetry credits */}
            <div className="text-[10px] text-white/30 tracking-widest font-mono select-none">
              {t.footer}
            </div>
          </motion.div>
        )}

        {screen === 'SETTINGS' && (
          <motion.div
            key="settings-screen"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
          >
            <div className="w-full max-w-md bg-zinc-950 border border-white/5 p-6 sm:p-8 rounded-xl shadow-2xl relative">
              <h2 className="text-2xl font-serif text-white tracking-widest uppercase mb-6 flex items-center gap-3">
                <Settings className="w-6 h-6 text-indigo-400" />
                {t.options}
              </h2>

              {/* Controls Form Grid */}
              <div className="space-y-6 text-left mb-8">
                {/* 1. Mute toggling */}
                <div className="flex justify-between items-center bg-white/[0.02] p-3 rounded border border-white/5">
                  <div className="flex flex-col pr-4">
                    <span className="text-xs font-semibold uppercase text-white/90">{t.sound}</span>
                    <span className="text-[10px] text-white/40 mt-0.5 leading-snug">{t.soundDesc}</span>
                  </div>
                  <button
                    onClick={() => {
                      audioSynth.playSelect();
                      setSoundEnabled(!soundEnabled);
                    }}
                    className={`p-2.5 rounded border transition cursor-pointer ${
                      soundEnabled ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-white/5 border-white/10 text-white/30'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                </div>

                {/* 2. Music Toggling */}
                <div className="flex justify-between items-center bg-white/[0.02] p-3 rounded border border-white/5">
                  <div className="flex flex-col pr-4">
                    <span className="text-xs font-semibold uppercase text-white/90">{t.music}</span>
                    <span className="text-[10px] text-white/40 mt-0.5 leading-snug">{t.musicDesc}</span>
                  </div>
                  <button
                    onClick={() => {
                      audioSynth.playSelect();
                      setMusicEnabled(!musicEnabled);
                    }}
                    className={`p-2.5 rounded border transition cursor-pointer ${
                      musicEnabled ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-white/5 border-white/10 text-white/30'
                    }`}
                  >
                    {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                </div>

                {/* 3. CRT Scanline Toggle */}
                <div className="flex justify-between items-center bg-white/[0.02] p-3 rounded border border-white/5">
                  <div className="flex flex-col pr-4">
                    <span className="text-xs font-semibold uppercase text-white/90">{t.crt}</span>
                    <span className="text-[10px] text-white/40 mt-0.5 leading-snug">{t.crtDesc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={crtEnabled}
                    onChange={(e) => {
                      audioSynth.playSelect();
                      setCrtEnabled(e.target.checked);
                    }}
                    className="w-4 h-4 text-indigo-600 border-white/10 bg-white/5 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                </div>

                {/* 4. Slime Difficulty */}
                <div className="bg-white/[0.02] p-3 rounded border border-white/5">
                  <span className="text-xs font-semibold uppercase text-white/90 block mb-2">{t.difficulty}</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['EASY', 'NORMAL', 'HARD'] as const).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => {
                          audioSynth.playSelect();
                          setDifficulty(diff);
                        }}
                        className={`py-2 px-2.5 text-[10px] tracking-wider uppercase font-bold rounded border transition cursor-pointer ${
                          difficulty === diff
                            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                            : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                        }`}
                      >
                        {diff === 'EASY' ? t.easy.split(' ')[0] : diff === 'NORMAL' ? t.normal.split(' ')[0] : t.hard.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Back out button */}
              <button
                onClick={() => {
                  audioSynth.playSelect();
                  setScreen('LOBBY');
                }}
                className="w-full py-3 bg-white text-black font-bold text-xs tracking-widest uppercase rounded-lg hover:bg-white/95 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.back}
              </button>
            </div>
          </motion.div>
        )}

        {screen === 'MANUAL' && (
          <motion.div
            key="manual-screen"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 overflow-y-auto"
          >
            <div className="w-full max-w-xl bg-zinc-950 border border-white/5 p-6 sm:p-8 rounded-xl shadow-2xl relative text-left">
              <h2 className="text-2xl font-serif text-white tracking-widest uppercase mb-4 flex items-center gap-2.5">
                <HelpCircle className="w-6 h-6 text-indigo-400" />
                {t.manualTitle}
              </h2>

              <p className="text-xs text-white/50 leading-relaxed font-sans mb-6">
                {t.manualIntro}
              </p>

              <h3 className="text-xs font-bold tracking-widest text-indigo-300 uppercase mb-3 border-b border-indigo-950 pb-1.5 flex items-center gap-2">
                <Gamepad2 className="w-3.5 h-3.5" />
                {t.combatRules}
              </h3>

              <div className="space-y-3.5 font-sans text-xs text-white/80 pr-1 max-h-[220px] overflow-y-auto">
                <div className="flex gap-2.5 leading-relaxed bg-white/[0.01] p-2.5 rounded border border-white/5">
                  <span className="text-indigo-400 font-bold font-mono">01</span>
                  <span>{t.rule1}</span>
                </div>
                <div className="flex gap-2.5 leading-relaxed bg-white/[0.01] p-2.5 rounded border border-white/5">
                  <span className="text-indigo-400 font-bold font-mono">02</span>
                  <span>{t.rule2}</span>
                </div>
                <div className="flex gap-2.5 leading-relaxed bg-white/[0.01] p-2.5 rounded border border-white/5">
                  <span className="text-indigo-400 font-bold font-mono">03</span>
                  <span className="text-yellow-300/90">{t.rule3}</span>
                </div>
                <div className="flex gap-2.5 leading-relaxed bg-white/[0.01] p-2.5 rounded border border-white/5">
                  <span className="text-indigo-400 font-bold font-mono">04</span>
                  <span className="text-indigo-300">{t.rule4}</span>
                </div>
                <div className="flex gap-2.5 leading-relaxed bg-white/[0.01] p-2.5 rounded border border-white/5">
                  <span className="text-indigo-400 font-bold font-mono">05</span>
                  <span>{t.rule5}</span>
                </div>
              </div>

              {/* Bottom Back Button */}
              <button
                onClick={() => {
                  audioSynth.playSelect();
                  setScreen('LOBBY');
                }}
                className="w-full py-3 mt-8 bg-white text-black font-bold text-xs tracking-widest uppercase rounded-lg hover:bg-white/95 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.back}
              </button>
            </div>
          </motion.div>
        )}

        {screen === 'LOGS' && (
          <motion.div
            key="logs-screen"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
          >
            <div className="w-full max-w-md bg-zinc-950 border border-white/5 p-6 sm:p-8 rounded-xl shadow-2xl relative text-left">
              <h2 className="text-2xl font-serif text-white tracking-widest uppercase mb-6 flex items-center gap-2.5">
                <Database className="w-6 h-6 text-indigo-400" />
                {t.logs}
              </h2>

              <div className="space-y-4 mb-8 font-mono text-xs">
                {/* Score */}
                <div className="flex justify-between items-center bg-white/[0.01] border border-white/5 p-3 rounded">
                  <span className="text-white/50 tracking-wider uppercase">{t.highScore}</span>
                  <span className="text-xl text-yellow-400 font-semibold">{highScore}</span>
                </div>

                {/* Runs */}
                <div className="flex justify-between items-center bg-white/[0.01] border border-white/5 p-3 rounded">
                  <span className="text-white/50 tracking-wider uppercase">{t.gamesPlayed}</span>
                  <span className="text-lg text-white font-semibold">{gamesPlayed}</span>
                </div>

                {/* Technical status */}
                <div className="flex justify-between items-center bg-white/[0.01] border border-white/5 p-3 rounded text-[10px]">
                  <span className="text-white/40 tracking-wider uppercase">SIMULATOR GRID STATUS:</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    ONLINE & LOADED
                  </span>
                </div>
              </div>

              {/* Control triggers */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={clearRecords}
                  disabled={highScore === 0 && gamesPlayed === 0}
                  className="flex-1 py-3 border border-red-500/30 text-red-400 hover:bg-red-950/20 font-bold text-xs tracking-wider uppercase rounded-lg disabled:opacity-40 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.reset}
                </button>
                <button
                  onClick={() => {
                    audioSynth.playSelect();
                    setScreen('LOBBY');
                  }}
                  className="flex-1 py-3 bg-white text-black font-bold text-xs tracking-wider uppercase rounded-lg hover:bg-white/95 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.back}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {screen === 'GAME' && (
          <motion.div
            key="game-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 w-full h-full z-10"
          >
            <GameCanvas
              onGameOver={handleGameOver}
              onExit={() => {
                audioSynth.playSelect();
                audioSynth.stopMusic();
                setScreen('LOBBY');
              }}
              highScore={highScore}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
