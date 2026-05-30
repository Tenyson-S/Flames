/**
 * ui.js
 * UI helper utilities — DOM manipulation, animations, bear states.
 * Exports global `UI` object.
 */

(function (global) {
  'use strict';

  /* ── Bear Speech Messages ──────────────────────────────────── */
  const SPEECH = {
    idle:       ["Let's find out! 🌟", "Enter your names! 💕", "I'm excited! ✨"],
    thinking:   ["Hmm, let me think... 🤔", "Counting letters! 🔢", "Almost there! 💭"],
    running:    ["Let the magic begin! 🔮", "Counting down... ⏳", "Who will survive? 🎯"],
    result_F:   ["Best friends forever! 🤝", "Friendship wins! 💙"],
    result_L:   ["Love is in the air! 💕", "Romance blooms! 💖"],
    result_A:   ["So much warmth! 🥰", "Deep affection! 🌸"],
    result_M:   ["Wedding bells! 💍", "Destined to marry! 🎊"],
    result_E:   ["Uh oh! 😅", "Keep your distance! 😤"],
    result_S:   ["Soul mates! ✨", "Written in the stars! 🌟"],
  };

  function randomSpeech(state) {
    const arr = SPEECH[state] || SPEECH.idle;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* ── Bear State Manager ────────────────────────────────────── */
  const Bear = {
    _heroImg:    null,
    _resultImg:  null,
    _bubbleEl:   null,
    _bubbleTimeout: null,

    init() {
      this._heroImg   = document.getElementById('hero-bear-img');
      this._resultImg = document.getElementById('result-bear');
      this._bubbleEl  = document.getElementById('bear-speech');
    },

    /**
     * Set bear emotion state and speech.
     * @param {'happy'|'excited'|'thinking'|'celebrating'|'sad'} state
     * @param {string} [speech] - optional speech bubble text
     */
    setState(state, speech) {
      const imgs = [this._heroImg, this._resultImg].filter(Boolean);
      const stateClass = `bear-state-${state}`;

      imgs.forEach(img => {
        img.className = img.className.replace(/bear-state-\w+/g, '').trim();
        img.classList.add(stateClass);
      });

      if (speech !== undefined && this._bubbleEl) {
        this.speak(speech, state);
      }
    },

    /**
     * Show speech bubble with message.
     * @param {string} text
     * @param {string} [state]
     */
    speak(text, state) {
      if (!this._bubbleEl) return;

      // Remove existing speech type classes
      this._bubbleEl.className = 'bear-speech-bubble';

      if (state === 'thinking') this._bubbleEl.classList.add('speech-thinking');
      else if (state === 'excited' || state === 'celebrating') this._bubbleEl.classList.add('speech-excited');
      else this._bubbleEl.classList.add('speech-love');

      this._bubbleEl.textContent = text;

      // Re-trigger animation
      this._bubbleEl.style.animation = 'none';
      void this._bubbleEl.offsetWidth; // reflow
      this._bubbleEl.style.animation = '';

      // Clear previous timeout
      if (this._bubbleTimeout) clearTimeout(this._bubbleTimeout);
    },

    randomSpeakIdle() {
      this.speak(randomSpeech('idle'));
    },
  };

  /* ── DOM Helpers ───────────────────────────────────────────── */
  const DOM = {
    /**
     * Show a card element with animation.
     * @param {string} id
     */
    showCard(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('hidden');
      // Trigger reflow for animation
      void el.offsetWidth;
      el.style.animation = 'card-enter 0.8s cubic-bezier(0.25, 1.15, 0.45, 1.0) both';
    },

    /**
     * Hide a card element.
     * @param {string} id
     */
    hideCard(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    },

    /**
     * Set text content of an element.
     * @param {string} id
     * @param {string} text
     */
    setText(id, text) {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    },

    /**
     * Add a CSS class to an element.
     * @param {string} id
     * @param {string} className
     */
    addClass(id, className) {
      const el = document.getElementById(id);
      if (el) el.classList.add(className);
    },

    /**
     * Remove a CSS class from an element.
     * @param {string} id
     * @param {string} className
     */
    removeClass(id, className) {
      const el = document.getElementById(id);
      if (el) el.classList.remove(className);
    },
  };

  /* ── Letter Box Renderer ───────────────────────────────────── */
  const LetterRenderer = {
    /**
     * Render letter boxes for a name into a container.
     * @param {HTMLElement} container
     * @param {Array<{char: string, eliminated: boolean}>} letters
     */
    render(container, letters) {
      container.innerHTML = '';

      letters.forEach((letterObj, i) => {
        const box = document.createElement('div');
        box.className = 'letter-box' + (letterObj.eliminated ? ' eliminated' : '');
        box.id = `lb-${container.id}-${i}`;
        box.setAttribute('aria-label', `Letter ${letterObj.char.toUpperCase()}${letterObj.eliminated ? ', eliminated' : ''}`);

        const char = document.createElement('span');
        char.className = 'lbl';
        char.textContent = letterObj.char.toUpperCase();
        box.appendChild(char);

        // Stagger animation
        box.style.animationDelay = `${i * 0.06}s`;

        container.appendChild(box);
      });
    },
  };

  /* ── FLAMES Letters Renderer ───────────────────────────────── */
  const FlamesRenderer = {
    _letters: ['F', 'L', 'A', 'M', 'E', 'S'],

    /**
     * Reset all FLAMES letters to active state.
     */
    reset() {
      this._letters.forEach(letter => {
        const el = document.getElementById(`fl-${letter}`);
        if (!el) return;
        el.className = 'flames-letter active';
      });
    },

    /**
     * Strike out a FLAMES letter (animate elimination).
     * @param {string} letter
     */
    strike(letter) {
      const el = document.getElementById(`fl-${letter}`);
      if (!el) return;

      el.classList.add('anim-shake');
      setTimeout(() => {
        el.className = 'flames-letter struck';
      }, 350);
    },

    /**
     * Highlight the "current" letter being counted to.
     * @param {string|null} letter
     */
    highlight(letter) {
      this._letters.forEach(l => {
        const el = document.getElementById(`fl-${l}`);
        if (!el) return;
        el.classList.remove('current');
        if (l === letter && !el.classList.contains('struck')) {
          el.classList.add('current');
        }
      });
    },

    /**
     * Mark the winning letter.
     * @param {string} letter
     */
    markWinner(letter) {
      this.highlight(null);
      const el = document.getElementById(`fl-${letter}`);
      if (el) {
        el.className = 'flames-letter winner';
      }
    },
  };

  /* ── Toast Notification ────────────────────────────────────── */
  const Toast = {
    _el: null,
    _timeout: null,

    init() {
      this._el = document.getElementById('share-toast');
    },

    /**
     * Show a toast message.
     * @param {string} message
     * @param {number} [duration=2500]
     */
    show(message, duration = 2500) {
      if (!this._el) return;
      this._el.textContent = message;
      this._el.classList.add('show');

      if (this._timeout) clearTimeout(this._timeout);
      this._timeout = setTimeout(() => {
        this._el.classList.remove('show');
      }, duration);
    },
  };

  /* ── Intersection Observer for Reveal Animations ───────────── */
  function initRevealObserver() {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll('.step-card, .meaning-card').forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ── Export ────────────────────────────────────────────────── */
  global.UI = {
    Bear,
    DOM,
    LetterRenderer,
    FlamesRenderer,
    Toast,
    randomSpeech,
    initRevealObserver,
  };

  document.addEventListener('DOMContentLoaded', () => {
    Bear.init();
    Toast.init();
    initRevealObserver();
  });

})(window);
