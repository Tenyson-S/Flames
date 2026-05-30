/**
 * flames.js
 * Core FLAMES game logic — pure functions, no DOM dependencies.
 * All functions are exported via the global `FlamesEngine` object.
 */

(function (global) {
  'use strict';

  /* ── FLAMES Constants ──────────────────────────────────────── */
  const FLAMES_LETTERS = ['F', 'L', 'A', 'M', 'E', 'S'];

  const FLAMES_DATA = {
    F: {
      word: 'Friend',
      icon: '🤝',
      message: "You two share a beautiful friendship! True friends are rare treasures. 💙",
      emoji: '👫',
    },
    L: {
      word: 'Love',
      icon: '💖',
      message: "Aww! Romantic love blooms between you! Your hearts beat as one. 💕",
      emoji: '💑',
    },
    A: {
      word: 'Affection',
      icon: '🥰',
      message: "Deep affection and warmth connect you both. A special bond indeed! 🌸",
      emoji: '🫂',
    },
    M: {
      word: 'Marriage',
      icon: '💍',
      message: "Destiny says you're meant to be life partners! Wedding bells ring! 🎊",
      emoji: '💒',
    },
    E: {
      word: 'Enemy',
      icon: '😤',
      message: "Sparks fly, but not always in a good way! Maybe give each other space? 😅",
      emoji: '⚡',
    },
    S: {
      word: 'Soul Mate',
      icon: '✨',
      message: "You've found your soul mate! Two souls perfectly matched by the universe! 🌟",
      emoji: '🌠',
    },
  };

  /* ── Core Algorithm Functions ──────────────────────────────── */

  /**
   * Normalize a name: lowercase, remove spaces and non-alphabetic chars
   * @param {string} name
   * @returns {string}
   */
  function normalizeName(name) {
    return name.toLowerCase().replace(/[^a-z]/g, '');
  }

  /**
   * Remove common letters from both names (case-insensitive).
   * Each occurrence of a shared letter is removed once per match.
   *
   * Algorithm:
   *  1. Build a frequency map for name1.
   *  2. For each letter in name2, if it exists in the map with count > 0,
   *     mark it as eliminated in BOTH names (once per occurrence).
   *  3. Return marked arrays for visualization + the remaining count.
   *
   * @param {string} name1 - raw name 1
   * @param {string} name2 - raw name 2
   * @returns {{
   *   p1Letters: Array<{char: string, eliminated: boolean}>,
   *   p2Letters: Array<{char: string, eliminated: boolean}>,
   *   remainingCount: number,
   *   commonLetters: string[]
   * }}
   */
  function processNames(name1, name2) {
    const n1 = normalizeName(name1);
    const n2 = normalizeName(name2);

    // Build mutable arrays tracking elimination status
    const p1Letters = n1.split('').map(c => ({ char: c, eliminated: false }));
    const p2Letters = n2.split('').map(c => ({ char: c, eliminated: false }));

    const commonLetters = [];

    // For each letter in p1, try to find a match in p2
    for (let i = 0; i < p1Letters.length; i++) {
      if (p1Letters[i].eliminated) continue;

      for (let j = 0; j < p2Letters.length; j++) {
        if (!p2Letters[j].eliminated && p2Letters[j].char === p1Letters[i].char) {
          // Mark both as eliminated
          p1Letters[i].eliminated = true;
          p2Letters[j].eliminated = true;
          commonLetters.push(p1Letters[i].char.toUpperCase());
          break; // only remove one pair per letter
        }
      }
    }

    const remaining1 = p1Letters.filter(l => !l.eliminated).length;
    const remaining2 = p2Letters.filter(l => !l.eliminated).length;
    const remainingCount = remaining1 + remaining2;

    return {
      p1Letters,
      p2Letters,
      remainingCount,
      commonLetters,
    };
  }

  /**
   * Run the FLAMES algorithm and return the step-by-step elimination sequence.
   *
   * Algorithm:
   *  1. Start with all 6 FLAMES letters active.
   *  2. Count `count` positions (skipping already-eliminated letters),
   *     wrapping around.
   *  3. Eliminate the letter at that position.
   *  4. Repeat until only one letter remains.
   *
   * @param {number} count - the remaining letter count from processNames
   * @returns {{
   *   steps: Array<{eliminated: string, activeAfter: string[]}>,
   *   result: string
   * }}
   */
  function runFlames(count) {
    if (count <= 0) count = 1;

    let active = [...FLAMES_LETTERS]; // ['F','L','A','M','E','S']
    const steps = [];
    let startIndex = 0; // where the next count begins (0-based in active array)

    while (active.length > 1) {
      // Count `count` positions from startIndex, wrapping in active array
      // The index to eliminate is: (startIndex + count - 1) % active.length
      const elimIdx = (startIndex + count - 1) % active.length;
      const eliminated = active[elimIdx];

      // Remove the eliminated letter
      active = active.filter((_, i) => i !== elimIdx);

      // Next count starts from elimIdx (now pointing to the next element)
      // If we removed the last element, wrap around to 0
      startIndex = elimIdx % active.length;

      steps.push({
        eliminated,
        activeAfter: [...active],
      });
    }

    return {
      steps,
      result: active[0],
    };
  }

  /**
   * Get display data for a FLAMES result letter.
   * @param {string} letter - one of F, L, A, M, E, S
   * @returns {object}
   */
  function getResultData(letter) {
    return FLAMES_DATA[letter] || FLAMES_DATA['F'];
  }

  /**
   * Validate a name input.
   * @param {string} name
   * @returns {{ valid: boolean, error: string }}
   */
  function validateName(name) {
    const trimmed = name.trim();
    if (!trimmed) {
      return { valid: false, error: 'Please enter a name! 🥺' };
    }
    if (trimmed.length < 2) {
      return { valid: false, error: 'Name must be at least 2 characters! 💭' };
    }
    if (!/[a-zA-Z]/.test(trimmed)) {
      return { valid: false, error: 'Name must contain letters! 📝' };
    }
    return { valid: true, error: '' };
  }

  /* ── Export ────────────────────────────────────────────────── */
  global.FlamesEngine = {
    FLAMES_LETTERS,
    FLAMES_DATA,
    normalizeName,
    processNames,
    runFlames,
    getResultData,
    validateName,
  };

})(window);
