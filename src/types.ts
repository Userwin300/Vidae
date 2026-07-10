/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KeyBinding {
  code: string;       // e.g., "KeyW"
  keyName: string;    // e.g., "W" or "ArrowUp"
}

export interface ControlSettings {
  moveUp: KeyBinding;
  moveDown: KeyBinding;
  moveLeft: KeyBinding;
  moveRight: KeyBinding;
  shoot: KeyBinding;
  special: KeyBinding;
}

export type ControlKey = keyof ControlSettings;

export interface GameSettings {
  crtEnabled: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  difficulty: 'EASY' | 'NORMAL' | 'HARD';
}

export interface GameStats {
  highScore: number;
  gamesPlayed: number;
}

export const DEFAULT_CONTROLS: ControlSettings = {
  moveUp: { code: 'KeyW', keyName: 'W' },
  moveDown: { code: 'KeyS', keyName: 'S' },
  moveLeft: { code: 'KeyA', keyName: 'A' },
  moveRight: { code: 'KeyD', keyName: 'D' },
  shoot: { code: 'Space', keyName: 'Space' },
  special: { code: 'ShiftLeft', keyName: 'Left Shift' },
};

export const DEFAULT_SETTINGS: GameSettings = {
  crtEnabled: true,
  soundEnabled: true,
  musicEnabled: true,
  difficulty: 'NORMAL',
};
