/**
 * app.js
 * Main application controller.
 * Wires up events, manages game state, and coordinates
 * FlamesEngine + UI modules.
 */

(function (global) {
  'use strict';

  /* ── Game State ────────────────────────────────────────────── */
  const State = {
    name1: '',
    name2: '',
    processedData: null,   // result of FlamesEngine.processNames()
    flamesResult: null,    // result of FlamesEngine.runFlames()
    currentStep: 0,        // index into flamesResult.steps
    autoPlayInterval: null,
    isAutoPlaying: false,
    phase: 'input',        // 'input' | 'elimination' | 'flames' | 'result'
  };

  /* ── DOM Element References ────────────────────────────────── */
  let elForm, elPerson1, elPerson2,
      elRunFlamesBtn, elStepBtn, elAutoBtn,
      elPlayBtn, elResetBtn, elResultResetBtn, elShareBtn,
      elRemainingCount, elStepCount, elTotalCount,
      elFlamesSubtitle, elEliminationSubtitle,
      elResultLetter, elResultTitle, elResultMeaning,
      elResultMessage, elResultBadge, elResultBear,
      elRnName1, elRnName2,
      elLettersP1, elLettersP2,
      elResultConfetti;

  /* ── Initialise ────────────────────────────────────────────── */
  function init() {
    // Grab DOM elements
    elForm             = document.getElementById('flames-form');
    elPerson1          = document.getElementById('person1');
    elPerson2          = document.getElementById('person2');
    elRunFlamesBtn     = document.getElementById('run-flames-btn');
    elStepBtn          = document.getElementById('step-btn');
    elAutoBtn          = document.getElementById('auto-btn');
    elPlayBtn          = document.getElementById('play-btn');
    elResetBtn         = document.getElementById('reset-btn');
    elResultResetBtn   = document.getElementById('result-reset-btn');
    elShareBtn         = document.getElementById('share-btn');
    elRemainingCount   = document.getElementById('remaining-count');
    elStepCount        = document.getElementById('count-step');
    elTotalCount       = document.getElementById('count-total');
    elFlamesSubtitle   = document.getElementById('flames-subtitle');
    elEliminationSubtitle = document.getElementById('elim-subtitle');
    elResultLetter     = document.getElementById('result-letter');
    elResultTitle      = document.getElementById('result-title');
    elResultMeaning    = document.getElementById('result-meaning');
    elResultMessage    = document.getElementById('result-message');
    elResultBadge      = document.getElementById('result-badge');
    elResultBear       = document.getElementById('result-bear');
    elRnName1          = document.getElementById('rn-name1');
    elRnName2          = document.getElementById('rn-name2');
    elLettersP1        = document.getElementById('letters-p1');
    elLettersP2        = document.getElementById('letters-p2');
    elResultConfetti   = document.getElementById('result-confetti');

    // Set footer year
    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Bind events
    elForm.addEventListener('submit', handleFormSubmit);
    elResetBtn.addEventListener('click', handleReset);
    elResultResetBtn.addEventListener('click', handleReset);
    elRunFlamesBtn.addEventListener('click', startFlamesGame);
    elStepBtn.addEventListener('click', handleStep);
    elAutoBtn.addEventListener('click', handleAutoPlay);
    elShareBtn.addEventListener('click', handleShare);

    // Input interactions — change bear speech
    elPerson1.addEventListener('focus', () => {
      UI.Bear.setState('happy', "Tell me your name! 💕");
    });
    elPerson2.addEventListener('focus', () => {
      UI.Bear.setState('happy', "And your special someone? 🌸");
    });
    elPerson1.addEventListener('input', clearError.bind(null, 'error-person1'));
    elPerson2.addEventListener('input', clearError.bind(null, 'error-person2'));

    // Initial bear state
    UI.Bear.setState('happy', UI.randomSpeech('idle'));

    // Cycle bear speech every 5s on idle
    setInterval(() => {
      if (State.phase === 'input') {
        UI.Bear.setState('happy', UI.randomSpeech('idle'));
      }
    }, 6000);
  }

  /* ── Form Submit ───────────────────────────────────────────── */
  function handleFormSubmit(e) {
    e.preventDefault();

    const rawName1 = elPerson1.value.trim();
    const rawName2 = elPerson2.value.trim();

    // Validate
    const v1 = FlamesEngine.validateName(rawName1);
    const v2 = FlamesEngine.validateName(rawName2);

    let hasError = false;

    if (!v1.valid) {
      showError('error-person1', v1.error);
      elPerson1.classList.add('error', 'anim-shake');
      setTimeout(() => elPerson1.classList.remove('anim-shake'), 600);
      hasError = true;
    }

    if (!v2.valid) {
      showError('error-person2', v2.error);
      elPerson2.classList.add('error', 'anim-shake');
      setTimeout(() => elPerson2.classList.remove('anim-shake'), 600);
      hasError = true;
    }

    if (hasError) {
      UI.Bear.setState('sad', "Oops! Check the names! 🥺");
      return;
    }

    // Clear errors
    clearError('error-person1');
    clearError('error-person2');
    elPerson1.classList.remove('error');
    elPerson2.classList.remove('error');

    State.name1 = rawName1;
    State.name2 = rawName2;



    // Process names
    State.processedData = FlamesEngine.processNames(rawName1, rawName2);
    State.phase = 'elimination';

    UI.Bear.setState('thinking', "Removing common letters... 🤔");

    // Render elimination card
    renderEliminationCard();
  }

  /* ── Elimination Card ──────────────────────────────────────── */
  function renderEliminationCard() {
    const { p1Letters, p2Letters, remainingCount } = State.processedData;

    // Render letters
    UI.LetterRenderer.render(elLettersP1, p1Letters);
    UI.LetterRenderer.render(elLettersP2, p2Letters);

    // Show count
    elRemainingCount.textContent = remainingCount;

    // Update subtitle
    const eliminated = p1Letters.filter(l => l.eliminated);
    if (eliminated.length === 0) {
      elEliminationSubtitle.textContent = "No common letters found! All letters count ✨";
    } else {
      elEliminationSubtitle.textContent =
        `Removed ${eliminated.length} common letter${eliminated.length > 1 ? 's' : ''} · ${remainingCount} remain`;
    }

    // Show card, scroll to it
    UI.DOM.showCard('elimination-card');
    scrollToCard('elimination-card');

    // Animate eliminated letters with a slight delay
    animateEliminatedLetters();
  }

  /**
   * Stagger-animate the eliminated letter boxes so user can see them cross out.
   */
  function animateEliminatedLetters() {
    const eliminatedBoxes = document.querySelectorAll('.letter-box.eliminated');
    eliminatedBoxes.forEach((box, i) => {
      // First show as normal, then cross out with delay
      box.classList.remove('eliminated');
      setTimeout(() => {
        box.classList.add('eliminated');
      }, 450 + i * 250);
    });
  }

  /* ── Start FLAMES Game ─────────────────────────────────────── */
  function startFlamesGame() {
    const { remainingCount } = State.processedData;

    // Run algorithm
    State.flamesResult = FlamesEngine.runFlames(remainingCount);
    State.currentStep  = 0;
    State.phase        = 'flames';

    // Reset FLAMES display
    UI.FlamesRenderer.reset();

    // Update counters
    elTotalCount.textContent = State.processedData.remainingCount;
    elStepCount.textContent  = '0';

    elFlamesSubtitle.textContent =
      `Using count: ${remainingCount} · ${State.flamesResult.steps.length} step${State.flamesResult.steps.length !== 1 ? 's' : ''} to go!`;

    UI.Bear.setState('excited', "Let the games begin! 🎯");

    UI.DOM.showCard('flames-card');
    scrollToCard('flames-card');
  }

  /* ── Step Through FLAMES ───────────────────────────────────── */
  function handleStep() {
    if (State.currentStep >= State.flamesResult.steps.length) {
      showResult();
      return;
    }

    const step = State.flamesResult.steps[State.currentStep];

    // Flash current letter before striking
    UI.FlamesRenderer.highlight(step.eliminated);

    setTimeout(() => {
      // Strike the letter
      UI.FlamesRenderer.strike(step.eliminated);
      State.currentStep++;

      // Update step counter
      elStepCount.textContent = State.currentStep;

      // Check if done
      if (State.currentStep >= State.flamesResult.steps.length) {
        stopAutoPlay();
        // Show winner after a short delay
        setTimeout(() => {
          UI.FlamesRenderer.markWinner(State.flamesResult.result);
          UI.Bear.setState('celebrating', "And the winner is...! 🎉");
          elFlamesSubtitle.textContent = `${State.flamesResult.result} is the last one standing!`;

          setTimeout(showResult, 1800);
        }, 850);
      } else {
        // Update subtitle
        const remaining = State.flamesResult.steps.length - State.currentStep;
        elFlamesSubtitle.textContent =
          `${remaining} step${remaining !== 1 ? 's' : ''} remaining...`;
      }
    }, 450);
  }

  /* ── Auto Play ─────────────────────────────────────────────── */
  function handleAutoPlay() {
    if (State.isAutoPlaying) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  }

  function startAutoPlay() {
    State.isAutoPlaying = true;
    elAutoBtn.querySelector('.btn-text').textContent = 'Pause';
    elAutoBtn.querySelector('.btn-icon').textContent = '⏸️';
    elStepBtn.disabled = true;
    elStepBtn.style.opacity = '0.5';

    State.autoPlayInterval = setInterval(() => {
      if (State.currentStep >= State.flamesResult.steps.length) {
        stopAutoPlay();
        return;
      }
      handleStep();
    }, 1200);
  }

  function stopAutoPlay() {
    State.isAutoPlaying = false;
    if (State.autoPlayInterval) {
      clearInterval(State.autoPlayInterval);
      State.autoPlayInterval = null;
    }
    if (elAutoBtn) {
      elAutoBtn.querySelector('.btn-text').textContent = 'Auto Play';
      elAutoBtn.querySelector('.btn-icon').textContent = '⚡';
    }
    if (elStepBtn) {
      elStepBtn.disabled = false;
      elStepBtn.style.opacity = '1';
    }
  }

  /* ── Show Result ───────────────────────────────────────────── */
  function showResult() {
    const result = State.flamesResult.result;
    const data   = FlamesEngine.getResultData(result);
    State.phase  = 'result';

    // Populate result card
    elResultLetter.textContent  = result;
    elResultTitle.textContent   = 'You Are...';
    elResultMeaning.textContent = data.word + '!';
    elResultMessage.textContent = data.message;
    elRnName1.textContent       = State.name1;
    elRnName2.textContent       = State.name2;

    // Apply type-specific styles
    elResultBadge.className = `result-badge badge-${result}`;
    elResultMeaning.className = `result-meaning type-${result}`;
    elResultBear.className = `result-bear result-${result}`;

    // Show & scroll
    UI.DOM.showCard('result-card');
    scrollToCard('result-card');

    // Confetti burst
    setTimeout(() => {
      ParticlesSystem.burstConfetti(elResultConfetti, result);
    }, 300);



    // Bear celebrate
    const stateKey = `result_${result}`;
    UI.Bear.setState('celebrating', UI.randomSpeech(stateKey));

    // Scroll to result
    setTimeout(() => scrollToCard('result-card'), 200);
  }

  /* ── Reset ─────────────────────────────────────────────────── */
  function handleReset() {
    stopAutoPlay();

    // Clear state
    State.name1         = '';
    State.name2         = '';
    State.processedData = null;
    State.flamesResult  = null;
    State.currentStep   = 0;
    State.phase         = 'input';

    // Clear inputs
    elPerson1.value = '';
    elPerson2.value = '';
    clearError('error-person1');
    clearError('error-person2');
    elPerson1.classList.remove('error');
    elPerson2.classList.remove('error');

    // Hide cards
    UI.DOM.hideCard('elimination-card');
    UI.DOM.hideCard('flames-card');
    UI.DOM.hideCard('result-card');

    // Reset FLAMES
    UI.FlamesRenderer.reset();

    // Reset step
    if (elStepBtn) { elStepBtn.disabled = false; elStepBtn.style.opacity = '1'; }

    // Reset bear
    UI.Bear.setState('happy', "Let's try again! 💕");

    // Scroll to form
    scrollToCard('input-card');

    // Focus first input
    setTimeout(() => elPerson1.focus(), 400);
  }

  /* ── Share ─────────────────────────────────────────────────── */
  function handleShare() {
    const result = State.flamesResult?.result;
    if (!result) return;

    const data = FlamesEngine.getResultData(result);
    const text = `🐻 FLAMES Game Result!\n${State.name1} + ${State.name2} = ${data.word} ${data.icon}\n${data.message}\n\nPlay at: ${window.location.href}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        UI.Toast.show('Result copied to clipboard! 📋');

      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      UI.Toast.show('Result copied! 📋');
    } catch {
      UI.Toast.show('Could not copy 😢', 2000);
    }
    document.body.removeChild(ta);
  }

  /* ── Utilities ─────────────────────────────────────────────── */
  function showError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  }

  function clearError(id) {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  }

  function scrollToCard(id) {
    const el = document.getElementById(id);
    if (!el) return;
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  /* ── Bootstrap ─────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', init);

})(window);
