/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export default function CRTOverlay() {
  return (
    <div
      id="crt-screen-overlay"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Scanlines effect */}
      <div
        id="crt-scanlines"
        className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)+50%,rgba(0,0,0,0.25)+50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]"
      />

      {/* Phosphor glow & vignette */}
      <div
        id="crt-vignette"
        className="absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.85)]"
      />

      {/* Screen flicker animation */}
      <div
        id="crt-flicker"
        className="absolute inset-0 animate-pulse bg-transparent opacity-[0.015] pointer-events-none"
        style={{
          animationDuration: '0.15s',
          backgroundColor: 'rgb(255, 255, 255)',
        }}
      />
    </div>
  );
}
