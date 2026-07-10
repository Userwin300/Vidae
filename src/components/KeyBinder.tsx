/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ControlSettings, KeyBinding, ControlKey, DEFAULT_CONTROLS } from '../types';
import { audioSynth } from '../utils/audio';
import { RotateCcw, Keyboard, Check, ShieldAlert, Award, Info } from 'lucide-react';

interface KeyBinderProps {
  controls: ControlSettings;
  onChangeControls: (controls: ControlSettings) => void;
}

const CONTROL_LABELS: Record<ControlKey, string> = {
  moveUp: 'Move Up / Thrusters',
  moveDown: 'Move Down / Retro-Rockets',
  moveLeft: 'Move Left / Roll Left',
  moveRight: 'Move Right / Roll Right',
  shoot: 'Fire Plasma Laser',
  special: 'Deploy Energy Shield',
};

export default function KeyBinder({ controls, onChangeControls }: KeyBinderProps) {
  const [activeRebind, setActiveRebind] = useState<ControlKey | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Helper to make key names user-friendly
  const getFriendlyKeyName = (code: string, key: string): string => {
    if (code === 'Space') return 'Spacebar';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code === 'ArrowUp') return '↑ Arrow Up';
    if (code === 'ArrowDown') return '↓ Arrow Down';
    if (code === 'ArrowLeft') return '← Arrow Left';
    if (code === 'ArrowRight') return '→ Arrow Right';
    if (code === 'ShiftLeft') return 'Left Shift';
    if (code === 'ShiftRight') return 'Right Shift';
    if (code === 'ControlLeft') return 'Left Ctrl';
    if (code === 'ControlRight') return 'Right Ctrl';
    if (code === 'AltLeft') return 'Left Alt';
    if (code === 'AltRight') return 'Right Alt';
    if (code === 'Enter') return 'Enter / Return';
    return key.toUpperCase() || code;
  };

  useEffect(() => {
    if (!activeRebind) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      
      // Prevent mapping Escape to avoid lock-outs
      if (e.key === 'Escape') {
        setActiveRebind(null);
        audioSynth.playSelect();
        return;
      }

      const selectedCode = e.code;
      const friendlyName = getFriendlyKeyName(e.code, e.key);

      // Check for duplicates in other bindings
      let duplicateKey: ControlKey | null = null;
      (Object.keys(controls) as ControlKey[]).forEach((key) => {
        if (key !== activeRebind && controls[key].code === selectedCode) {
          duplicateKey = key;
        }
      });

      if (duplicateKey) {
        setErrorMsg(`"${friendlyName}" is already bound to ${CONTROL_LABELS[duplicateKey as ControlKey]}`);
        audioSynth.playHit();
        setTimeout(() => setErrorMsg(null), 3500);
        return;
      }

      // Create new binding
      const updatedControls = {
        ...controls,
        [activeRebind]: {
          code: selectedCode,
          keyName: friendlyName,
        } as KeyBinding,
      };

      onChangeControls(updatedControls);
      audioSynth.playPowerUp();
      setActiveRebind(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeRebind, controls, onChangeControls]);

  const applyPreset = (type: 'WASD' | 'ARROWS' | 'IJKL') => {
    audioSynth.playSelect();
    if (type === 'WASD') {
      onChangeControls(DEFAULT_CONTROLS);
    } else if (type === 'ARROWS') {
      onChangeControls({
        moveUp: { code: 'ArrowUp', keyName: '↑ Arrow Up' },
        moveDown: { code: 'ArrowDown', keyName: '↓ Arrow Down' },
        moveLeft: { code: 'ArrowLeft', keyName: '← Arrow Left' },
        moveRight: { code: 'ArrowRight', keyName: '→ Arrow Right' },
        shoot: { code: 'Space', keyName: 'Spacebar' },
        special: { code: 'ShiftLeft', keyName: 'Left Shift' },
      });
    } else if (type === 'IJKL') {
      onChangeControls({
        moveUp: { code: 'KeyI', keyName: 'I' },
        moveDown: { code: 'KeyK', keyName: 'K' },
        moveLeft: { code: 'KeyJ', keyName: 'J' },
        moveRight: { code: 'KeyL', keyName: 'L' },
        shoot: { code: 'Space', keyName: 'Spacebar' },
        special: { code: 'KeyO', keyName: 'O' },
      });
    }
  };

  return (
    <div id="keybinder-container" className="flex flex-col h-full text-[#e0e0e0]">
      {/* Options Header */}
      <div id="binder-header" className="mb-6">
        <h3 className="text-2xl tracking-widest text-white uppercase font-serif flex items-center gap-3">
          <Keyboard className="w-5 h-5 text-white/60" />
          Rebind Fighter Controls
        </h3>
        <p className="text-xs text-white/50 font-sans mt-2 tracking-wide uppercase">
          Customize individual input keys to match your spaceship tactical piloting style.
        </p>
      </div>

      {/* Quick Presets */}
      <div id="preset-buttons" className="grid grid-cols-3 gap-3 mb-6">
        <button
          id="btn-preset-wasd"
          onClick={() => applyPreset('WASD')}
          className="py-2.5 px-4 bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 text-xs font-sans tracking-widest uppercase transition-all duration-300 text-white rounded cursor-pointer"
        >
          WASD + Space
        </button>
        <button
          id="btn-preset-arrows"
          onClick={() => applyPreset('ARROWS')}
          className="py-2.5 px-4 bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 text-xs font-sans tracking-widest uppercase transition-all duration-300 text-white rounded cursor-pointer"
        >
          Arrows + Space
        </button>
        <button
          id="btn-preset-ijkl"
          onClick={() => applyPreset('IJKL')}
          className="py-2.5 px-4 bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 text-xs font-sans tracking-widest uppercase transition-all duration-300 text-white rounded cursor-pointer"
        >
          IJKL Preset
        </button>
      </div>

      {/* Duplicate Bindings Warning */}
      {errorMsg && (
        <div
          id="binder-warning-alert"
          className="mb-4 p-3 bg-red-950/20 border border-red-500/30 rounded flex items-start gap-2.5 text-red-300 text-xs font-mono animate-pulse"
        >
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Controls List Grid */}
      <div id="binder-controls-list" className="flex-1 space-y-3">
        {(Object.keys(controls) as ControlKey[]).map((key) => {
          const isRebindingThis = activeRebind === key;
          const binding = controls[key];

          return (
            <div
              id={`control-row-${key}`}
              key={key}
              className={`flex items-center justify-between p-4 border transition-all duration-300 ${
                isRebindingThis
                  ? 'bg-white/10 border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.05)]'
                  : 'bg-white/5 border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex flex-col">
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-white/40">
                  {key.replace(/([A-Z])/g, ' $1')}
                </span>
                <span className="text-sm font-light text-[#e0e0e0] font-serif tracking-wide mt-0.5">
                  {CONTROL_LABELS[key]}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`min-w-[100px] h-10 border flex items-center justify-center font-sans font-bold bg-white/5 rounded transition-all duration-300 text-xs uppercase tracking-wider ${
                    isRebindingThis
                      ? 'border-white/50 text-white animate-pulse'
                      : 'border-white/20 text-[#e0e0e0]'
                  }`}
                >
                  {isRebindingThis ? 'PRESS...' : binding.keyName}
                </div>

                <button
                  id={`btn-rebind-${key}`}
                  onClick={() => {
                    audioSynth.playSelect();
                    setActiveRebind(key);
                  }}
                  disabled={activeRebind !== null}
                  className={`px-4 py-2 text-xs font-sans tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                    isRebindingThis
                      ? 'bg-white text-black hover:bg-white/90'
                      : 'bg-transparent text-white/60 border border-white/10 hover:border-white/30 hover:text-white disabled:opacity-20 disabled:pointer-events-none'
                  }`}
                >
                  {isRebindingThis ? 'Listening' : 'Rebind'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Helpful Instructions */}
      <div id="binder-info-box" className="mt-5 p-4 bg-white/[0.02] border border-white/5 rounded flex gap-3 text-xs text-white/50 font-sans leading-relaxed">
        <Info className="w-4 h-4 text-white/60 shrink-0 mt-0.5" />
        <div>
          <span className="text-white font-medium tracking-wider uppercase block mb-0.5 text-[10px]">Quick Pro-Tip</span>
          Click any <strong className="text-white">Rebind</strong> button, then press any physical keyboard key. We support arrows, letters, shifts, control, spacebar, and numbers. Press <strong className="text-white">ESC</strong> to abort.
        </div>
      </div>
    </div>
  );
}
