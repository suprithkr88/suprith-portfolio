(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const easel = $('.easel');
  let canvas = null;
  let context = null;
  let painting = false;
  let selectedColor = '#1C2FD0';
  const portraitSketch = new Image();

  if (easel) {
    easel.innerHTML = '<canvas id="paint-me-canvas" aria-label="Your custom portrait canvas"></canvas>';
    canvas = $('#paint-me-canvas', easel);
    context = canvas.getContext('2d');
  }

  const resizePaintCanvas = () => {
    if (!canvas || !context || !easel) return;
    const rect = easel.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = '#f4f1e8';
    context.fillRect(0, 0, rect.width, rect.height);
    if (portraitSketch.complete && portraitSketch.naturalWidth) {
      const scale = Math.min(rect.width / portraitSketch.naturalWidth, rect.height / portraitSketch.naturalHeight);
      const width = portraitSketch.naturalWidth * scale;
      const height = portraitSketch.naturalHeight * scale;
      context.save();
      context.globalCompositeOperation = 'multiply';
      context.filter = 'invert(1)';
      context.drawImage(portraitSketch, (rect.width - width) / 2, (rect.height - height) / 2, width, height);
      context.restore();
    }
  };
  portraitSketch.addEventListener('load', resizePaintCanvas);
  portraitSketch.src = window.PICTURES.front.pencil;
  resizePaintCanvas();

  const tubes = $('.tubes');
  if (tubes) {
    const colors = ['#1C2FD0', '#FFC20E', '#E5391B', '#0B7F5C', '#6432C4', '#D22B66', '#17161A', '#F4F1E8'];
    tubes.innerHTML = colors.map((color, index) => `
      <button type="button" aria-label="Use ${color}" aria-pressed="${index === 0}" style="background:${color}"></button>
    `).join('');
    $$('.tubes button').forEach(button => button.addEventListener('click', () => {
      $$('.tubes button').forEach(item => item.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');
      selectedColor = button.style.backgroundColor;
    }));
  }

  if (canvas && context) {
    const position = event => {
      const rect = canvas.getBoundingClientRect();
      const pointer = event.touches ? event.touches[0] : event;
      return { x: pointer.clientX - rect.left, y: pointer.clientY - rect.top };
    };
    canvas.addEventListener('pointerdown', event => {
      painting = true;
      canvas.setPointerCapture?.(event.pointerId);
      const point = position(event);
      context.beginPath();
      context.moveTo(point.x, point.y);
    });
    canvas.addEventListener('pointermove', event => {
      if (!painting) return;
      const point = position(event);
      const size = Number($('#size')?.value || 42);
      context.lineTo(point.x, point.y);
      context.strokeStyle = selectedColor;
      context.lineWidth = size;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.stroke();
    });
    window.addEventListener('pointerup', () => { painting = false; });
  }

  $('#wipe')?.addEventListener('click', resizePaintCanvas);
  $('#save')?.addEventListener('click', () => {
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'suprith-portfolio-art.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  $$('[data-href="github"]').forEach(link => {
    link.href = window.SITE.github;
    link.target = '_blank';
    link.rel = 'noopener';
  });

  const bar = $('.bar');
  const sections = $$('main section');
  const updateHeader = () => {
    bar?.classList.toggle('moved', window.scrollY > innerHeight * .35);
    let active = null;
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= innerHeight * .45 && rect.bottom > innerHeight * .45) active = section.id;
    });
    $$('nav a', bar).forEach(link => {
      if (link.getAttribute('href') === `#${active}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const total = $$('.piece').length + $$('.story li').length;
  const totalElement = $('#total');
  if (totalElement) totalElement.textContent = String(total);
  let completed = 0;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (!entry.target.dataset.counted) {
          entry.target.dataset.counted = 'true';
          completed += 1;
          const done = $('#done');
          if (done) done.textContent = String(completed);
        }
      }
    });
  }, { threshold: .18 });
  $$('.piece, .story li, .paint').forEach(element => observer.observe(element));

  window.addEventListener('resize', resizePaintCanvas);

  document.body.classList.add('ready');
})();

(() => {
  const paintCanvas = document.getElementById('paint');
  const brushCanvas = document.getElementById('brushes');
  if (!paintCanvas || !brushCanvas || !window.Paint || !window.Crew || !window.Brushes) return;

  if (!window.Paint.init(paintCanvas)) {
    document.body.classList.add('flat');
    return;
  }
  if (!window.Brushes.init(brushCanvas)) {
    document.body.classList.add('flat');
    return;
  }

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  let resizeTimer = 0;
  let tourActive = true;
  let tourReady = false;
  let tourTarget = null;
  let tourResumeAt = 0;

  function scrollImmediately(top) {
    const root = document.documentElement;
    root.classList.add('touring');
    void root.offsetHeight;
    window.scrollTo(0, top);
    root.classList.remove('touring');
  }

  function yieldTour(event) {
    if (event.target?.closest?.('.tray')) return;
    if (tourTarget !== null) scrollImmediately(window.scrollY);
    tourTarget = null;
    tourResumeAt = performance.now() + 1500;
  }

  window.addEventListener('wheel', yieldTour, { passive: true });
  window.addEventListener('touchstart', yieldTour, { passive: true });
  window.addEventListener('touchmove', yieldTour, { passive: true });
  document.addEventListener('click', event => {
    if (event.target?.closest?.('a[href^="#"]')) yieldTour(event);
  });
  document.addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) yieldTour(event);
  });

  function buildTasks() {
    window.Crew.reset();
    tourTarget = null;
    window.Paint.clear();
    window.Paint.resize();
    window.Brushes.resize();

    window.Crew.hire('brush', 12);
    window.Crew.hire('pencil', 2);
    window.Crew.hire('wide', 2);

    const palette = ['#1C2FD0', '#263CE0', '#101A86', '#3E63FF'];
    const sectionPaint = new Map();
    const pageSections = $$('main section');
    const sectionColor = section => section.id === 'work' ? '#1C2FD0'
      : section.id === 'paint-me' ? '#FFC20E'
        : section.id === 'hello' ? '#E5391B' : '#F1F2F0';

    pageSections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const painting = new window.Paint.Painting(section, '#F1F2F0');
      sectionPaint.set(section, painting);

      const target = sectionColor(section) === '#F1F2F0' ? null : sectionColor(section);
      if (!target) return;

      const width = Math.min(150, Math.max(88, rect.width * 0.18));
      const rowStep = width * 0.58;
      for (let y = -width * 0.35, row = 0; y < rect.height + width * 0.35; y += rowStep, row++) {
        const stroke = window.Crew.step.stroke(painting, [
          [-width, y],
          [rect.width + width, y + Math.sin(row * 0.7) * 5],
        ], {
          width,
          c: [target, row % 3 === 0 ? '#3E63FF' : target, row % 4 === 0 ? '#101A86' : target],
          body: 0.75,
          dry: 0.12,
          rag: 0.14,
          press: 1.2,
          smooth: true,
        }, 1050);
        const top = rect.top + window.scrollY + y;
        window.Crew.add({
          kind: 'wide',
          top,
          bottom: top + width,
          order: row,
          steps: [stroke],
        });
      }
    });

    $$('.paint').forEach((heading, headingIndex) => {
      const rect = heading.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const section = heading.closest('section');
      if (!sectionPaint.has(section)) return;
      const painting = new window.Paint.Painting(heading, sectionColor(section));
      const text = heading.textContent.trim().toUpperCase();
      if (!text) return;

      const mask = document.createElement('canvas');
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      mask.width = Math.ceil(rect.width * ratio);
      mask.height = Math.ceil(rect.height * ratio);
      const context = mask.getContext('2d');
      if (!context) return;
      context.scale(ratio, ratio);
      context.fillStyle = '#fff';
      context.font = getComputedStyle(heading).font;
      context.textBaseline = 'top';
      context.fillText(text, 0, 0, rect.width);
      painting.mask = window.Paint.maskFrom(mask);
      painting.maskRect = [0, 0, rect.width, rect.height];

      const ink = heading.closest('[data-ink]')?.dataset.ink === 'light'
        ? '#FFFFFF'
        : palette[headingIndex % palette.length];
      const width = clamp(rect.height * 0.24, 22, 54);
      const rowStep = width * 0.48;
      const sketchTasks = [0.28, 0.5, 0.72].map((line, sketchIndex) => {
        const sketchStroke = window.Crew.step.stroke(painting, [
          [-8, rect.height * line],
          [rect.width + 8, rect.height * (line + (sketchIndex - 1) * 0.012)],
        ], {
          width: clamp(rect.height * 0.065, 2.5, 4),
          c: ['#625E58', '#77716A', '#4D4944'],
          body: 0.35,
          dry: 0.42,
          rag: 0.04,
          alpha: 0.82,
          masked: true,
          smooth: true,
        }, 190);
        const sketchTop = rect.top + window.scrollY + rect.height * line;
        return window.Crew.add({
          kind: 'pencil',
          top: sketchTop,
          bottom: sketchTop + rect.height * 0.08,
          order: 90 + sketchIndex,
          steps: [sketchStroke],
        });
      });

      for (let y = -width * 0.25, row = 0; y < rect.height + width * 0.25; y += rowStep, row++) {
        const color = heading.closest('[data-ink]')?.dataset.ink === 'light'
          ? ink
          : palette[(headingIndex + row) % palette.length];
        const stroke = window.Crew.step.stroke(painting, [
          [-width, y],
          [rect.width + width, y + Math.sin(row * 0.8) * 2],
        ], {
          width,
          c: [color, row % 2 ? ink : color, row % 3 ? color : ink],
          body: 0.9,
          dry: 0.22,
          rag: 0.1,
          press: 1,
          masked: true,
          smooth: true,
        }, 1250);
        const top = rect.top + window.scrollY + y;
        window.Crew.add({
          kind: 'brush',
          top,
          bottom: top + width,
          order: 100 + row,
          needs: sketchTasks,
          steps: [stroke],
        });
      }
    });

    $$('.wash:not(.paint)').forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width) return;
      const top = rect.top + window.scrollY;
      window.Crew.add({
        kind: 'wide',
        top,
        bottom: top + rect.height,
        order: -100 + index,
        steps: [window.Crew.step.wash(element, palette[index % palette.length])],
        time: 0.65,
      });
    });

    Crew.changed = () => {
      const [done, total] = window.Crew.progress();
      const doneElement = $('#done');
      const totalElement = $('#total');
      if (doneElement) doneElement.textContent = String(done);
      if (totalElement) totalElement.textContent = String(total);
    };
    tourReady = true;
  }

  function advanceTour() {
    if (!tourActive || !tourReady || window.Crew.state.paused || document.hidden || performance.now() < tourResumeAt) return;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    if (tourTarget !== null) {
      if (Math.abs(scrollY - tourTarget) > 2) return;
      tourTarget = null;
    }
    if (window.Crew.waiting()) return;
    const imageLoading = $$('main img').some(image => {
      const rect = image.getBoundingClientRect();
      return rect.top < innerHeight * 0.85 && rect.bottom > 0 && !image.complete;
    });
    if (imageLoading) return;
    if (scrollY >= maxScroll - 2) {
      const [done, total] = window.Crew.progress();
      if (done === total) tourActive = false;
      return;
    }

    tourTarget = Math.min(maxScroll, scrollY + innerHeight * 0.68);
    window.scrollTo({ top: tourTarget, behavior: 'smooth' });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  window.document.fonts.ready.then(buildTasks);

  const pauseButton = $('#pause');
  if (pauseButton) {
    pauseButton.addEventListener('click', () => {
      window.Crew.state.paused = !window.Crew.state.paused;
      pauseButton.textContent = window.Crew.state.paused ? 'Play' : 'Pause';
      if (window.Crew.state.paused && tourTarget !== null) {
        tourTarget = null;
        scrollImmediately(window.scrollY);
      }
    });
  }

  const speedButton = $('#speed');
  const speeds = [2.5, 4, 1];
  let speedIndex = 0;
  if (speedButton) {
    speedButton.textContent = `${speeds[speedIndex]}×`;
    speedButton.addEventListener('click', () => {
      speedIndex = (speedIndex + 1) % speeds.length;
      window.Crew.state.speed = speeds[speedIndex];
      speedButton.textContent = `${speeds[speedIndex]}×`;
    });
  }

  const soundButton = $('#sound');
  if (soundButton && window.Sound) {
    soundButton.addEventListener('click', () => {
      const on = window.Sound.toggle();
      soundButton.textContent = on ? 'Sound on' : 'Sound off';
      soundButton.setAttribute('aria-pressed', String(on));
    });
  }

  const musicButton = $('#music');
  if (musicButton && window.Music) {
    musicButton.addEventListener('click', () => {
      const on = window.Music.toggle();
      musicButton.textContent = on ? 'Music on' : 'Music off';
      musicButton.setAttribute('aria-pressed', String(on));
    });
  }

  const againButton = $('#again');
  if (againButton) {
    againButton.addEventListener('click', () => {
      window.Crew.state.paused = false;
      window.Crew.state.speed = 1;
      speedIndex = 0;
      if (pauseButton) pauseButton.textContent = 'Pause';
      if (speedButton) speedButton.textContent = `${speeds[speedIndex]}×`;
      scrollImmediately(0);
      buildTasks();
      tourActive = true;
    });
  }

  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => window.document.fonts.ready.then(buildTasks), 180);
  });

  let previousTime = performance.now();
  function frame(time) {
    const dt = Math.min(0.034, (time - previousTime) / 1000);
    previousTime = time;
    window.Crew.update(dt);
    advanceTour();
    window.Paint.render();
    window.Brushes.draw(window.Crew.agents);
    if (window.Sound) window.Sound.update(window.Crew.state.activity, time / 1000);
    if (window.Music) window.Music.update();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
