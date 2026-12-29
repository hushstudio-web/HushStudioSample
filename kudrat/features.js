// Each interaction is optional. Links, photographs and captions work without JS.
(() => {
  const toggle = document.querySelector('.sky-switch');
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const dark = toggle.closest('.opening').toggleAttribute('data-night');
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.querySelector('span').textContent = dark ? 'Day view' : 'Night view';
    });
  }

  const book = document.querySelector('.fieldbook');
  if (book) {
    const leaves = [...book.querySelectorAll('.leaf')];
    const reel = book.querySelector('.reel');
    const frames = [...reel.querySelectorAll('.frames button')];
    let active = 0;
    function show(position) {
      active = (position + leaves.length) % leaves.length;
      leaves.forEach((leaf, i) => {
        leaf.hidden = i !== active;
        frames[i].setAttribute('aria-pressed', String(i === active));
      });
    }
    show(0);
    frames.forEach((frame, i) => frame.addEventListener('click', () => show(i)));
    reel.firstElementChild.addEventListener('click', () => show(active - 1));
    reel.lastElementChild.addEventListener('click', () => show(active + 1));
    reel.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') show(0);
      else if (event.key === 'End') show(leaves.length - 1);
      else show(active + (event.key === 'ArrowRight' ? 1 : -1));
      if (frames.includes(event.target)) frames[active].focus({preventScroll:true});
    });
    let start;
    const photos = book.querySelector('.plates');
    photos.addEventListener('touchstart', event => {
      start = event.touches.length === 1 && event.target.closest('.exposure') ? event.touches[0] : null;
    }, {passive:true});
    photos.addEventListener('touchend', event => {
      if (!start || event.touches.length) return;
      const x = start.clientX - event.changedTouches[0].clientX;
      const y = start.clientY - event.changedTouches[0].clientY;
      if (Math.abs(x) > Math.max(48, 2 * Math.abs(y))) show(active + Math.sign(x));
      start = null;
    }, {passive:true});
    reel.hidden = false;
  }

  const lesson = document.querySelector('.lesson');
  if (!lesson) return;
  // Uncontracted lowercase English. Bits represent dots 1–3 on the left and 4–6 on the right.
  const alphabet = [1,3,9,25,17,11,27,19,10,26,5,7,13,29,21,15,31,23,14,30,37,39,58,45,61,53];
  const phrase = lesson.querySelector('#phrase');
  const examples = [...lesson.querySelectorAll('[data-word]')];
  const slate = lesson.querySelector('.embossing');
  const spoken = lesson.querySelector('.spoken-dots');
  const feedback = lesson.querySelector('#lesson-feedback');
  const clear = lesson.querySelector('#clear-phrase');
  let timer;
  function writeDots() {
    const invalid = /[^a-zA-Z ]/.test(phrase.value);
    const value = phrase.value.trim().replace(/ +/g, ' ').toLowerCase();
    phrase.setAttribute('aria-invalid', String(invalid));
    feedback.textContent = invalid ? 'Please use only the letters A to Z and spaces.' : '';
    examples.forEach(b => b.setAttribute('aria-pressed', String(!invalid && value === b.dataset.word.toLowerCase())));
    clear.disabled = !phrase.value;
    clearTimeout(timer);
    slate.replaceChildren();
    if (invalid || !value) {
      spoken.textContent = '';
      slate.textContent = invalid ? 'Use English letters to see the dots.' : 'Your letters will appear here.';
      return;
    }
    const descriptions = [];
    for (const word of value.split(' ')) {
      const group = document.createElement('span');
      group.className = 'dot-word';
      slate.append(group);
      for (const letter of word) {
        const cell = document.createElement('span');
        cell.className = 'dot-cell';
        const bits = alphabet[letter.charCodeAt(0) - 97];
        const raised = [];
        for (let i=0; i<6; i++) {
          const dot = document.createElement('i');
          if (bits & (1 << i)) {
            dot.className = 'raised';
            raised.push(i+1);
          }
          cell.append(dot);
        }
        const key = document.createElement('b');
        key.textContent = letter;
        cell.append(key);
        group.append(cell);
        descriptions.push(letter + (raised.length > 1 ? ', dots ' : ', dot ') + raised.join(', '));
      }
      descriptions.push('space');
    }
    descriptions.pop();
    timer = setTimeout(() => { spoken.textContent = descriptions.join('. ') + '.'; }, 400);
  }
  phrase.addEventListener('input', writeDots);
  phrase.addEventListener('focus', () => phrase.select());
  clear.addEventListener('click', () => {
    phrase.value = '';
    writeDots();
    phrase.focus({preventScroll:true});
  });
  examples.forEach(button => button.addEventListener('click', () => {
    phrase.value = button.dataset.word;
    writeDots();
  }));
  writeDots();
  lesson.querySelector('.practice').hidden = false;
  lesson.querySelector('.slate').hidden = false;
})();
