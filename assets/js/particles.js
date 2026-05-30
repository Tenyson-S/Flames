/**
 * particles.js
 * Background floating particle / emoji system.
 * Creates ambient floating hearts, stars and flowers in the background.
 */

(function (global) {
  'use strict';

  const PARTICLE_EMOJIS = ['💕', '✨', '🌸', '⭐', '💫', '🌟', '💖', '🌺', '🍀', '🌙'];

  const PARTICLE_COUNT = 18;

  /**
   * Create a single particle element.
   * @param {HTMLElement} container
   */
  function createParticle(container) {
    const el = document.createElement('span');
    el.className = 'particle';
    el.setAttribute('aria-hidden', 'true');

    const emoji = PARTICLE_EMOJIS[Math.floor(Math.random() * PARTICLE_EMOJIS.length)];
    el.textContent = emoji;

    // Random size between 0.6rem and 1.4rem
    const size = (0.6 + Math.random() * 0.8).toFixed(2);
    // Random duration between 6s and 14s
    const dur = (6 + Math.random() * 8).toFixed(1);
    // Random delay so they don't all start at once
    const delay = (Math.random() * 8).toFixed(1);

    el.style.setProperty('--size', `${size}rem`);
    el.style.setProperty('--dur', `${dur}s`);
    el.style.left = `${Math.random() * 100}%`;
    el.style.top  = `${Math.random() * 100}%`;
    el.style.animationDelay = `${delay}s`;
    el.style.animationDuration = `${dur}s`;
    el.style.opacity = (0.15 + Math.random() * 0.35).toFixed(2);

    container.appendChild(el);
  }

  /**
   * Initialise the particles system.
   */
  function init() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      createParticle(container);
    }
  }

  /* ── Burst Effect ──────────────────────────────────────────── */
  /**
   * Create a short burst of confetti/hearts from a specific element.
   * Used when the result is shown.
   * @param {HTMLElement} container  - element to append confetti to
   * @param {string}      resultType - F/L/A/M/E/S
   */
  function burstConfetti(container, resultType) {
    const colors = {
      F: ['#74c0fc', '#4da6ff', '#b5d8ff'],
      L: ['#ff7eb3', '#e8559a', '#ffadd0'],
      A: ['#ffa94d', '#e8823f', '#ffcb8e'],
      M: ['#a78bfa', '#7c3aed', '#d0c4ff'],
      E: ['#ff6b6b', '#e03030', '#ffb3b3'],
      S: ['#63e6be', '#20c997', '#b5f5e4'],
    };

    const typeColors = colors[resultType] || colors['L'];
    const shapes = ['●', '★', '♥', '◆', '▲'];

    for (let i = 0; i < 30; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.textContent = shapes[Math.floor(Math.random() * shapes.length)];

      const color = typeColors[Math.floor(Math.random() * typeColors.length)];
      piece.style.color = color;
      piece.style.left  = `${10 + Math.random() * 80}%`;
      piece.style.top   = `${-10 + Math.random() * 30}%`;
      piece.style.fontSize = `${0.5 + Math.random() * 1.2}rem`;
      piece.style.animationDelay    = `${Math.random() * 0.8}s`;
      piece.style.animationDuration = `${1 + Math.random() * 1.5}s`;

      container.appendChild(piece);
    }

    // Clean up after animation
    setTimeout(() => {
      container.innerHTML = '';
    }, 3500);
  }

  /* ── Export ────────────────────────────────────────────────── */
  global.ParticlesSystem = {
    init,
    burstConfetti,
  };

  // Auto-init on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', init);

})(window);
