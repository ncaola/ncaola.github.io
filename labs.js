(() => {
  'use strict';

  const teal = '#61f0d3', pink = '#ff92ba', gold = '#ffd477', tau = Math.PI * 2;

  // The caller disposes of this instance when the dialog closes.
  window.startLab = function startLab(type, host, en = false) {
    const t = (zh, english) => en ? english : zh;
    const diffusion = type === 'diffusion';
    const events = new AbortController();
    const on = (node, event, callback) => node.addEventListener(event, callback, {signal: events.signal});
    let fieldNumber = 0;
    const field = (label, min, max, step, value, id = 'lab-' + type + '-' + ++fieldNumber) =>
      `<label class="lab-field" for="${id}"><span>${label}</span><output for="${id}" aria-live="off"></output>
        <input id="${id}" type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

    host.innerHTML = `<canvas role="img" style="display:block;width:100%;height:auto;aspect-ratio:2.15;min-height:164px"></canvas>
      <div class="lab-readout"></div>
      ${diffusion
        ? field(t('扩散系数 D', 'Diffusivity D'), 0.1, 2, 0.1, 1) + field(t('时间 t', 'Time t'), 0, 10, 0.05, 1)
        : field(t('B 的频率', 'Frequency of B'), 1, 8, 0.25, 3) + field(t('B 的初相位', 'Phase of B'), 0, 360, 15, 90)}
      <div class="lab-controls"><button type="button" class="small-button"></button>
        <button type="button" class="small-button">${t('重置','Reset')}</button></div>
      <p class="lab-caption">${diffusion
        ? t('256 个模拟粒子从中心开始二维随机游走。粉线追踪一个粒子，黄圈半径为理论均方根位移 √(4Dt)。',
            '256 simulated walkers start at the center. Pink traces one path. The gold circle has radius √(4Dt), the predicted root mean square displacement.')
        : t('两条振幅为 1 的模拟正弦波逐点相加，A 固定为 2 Hz。让 B 也取 2 Hz、相位差为 180°，两条波会完全相消。',
            'Two synthetic unit sine waves add point by point. A stays at 2 Hz. Set B to 2 Hz and its phase to 180° to cancel A.')}</p>`;
    const canvas = host.querySelector('canvas'), ctx = canvas.getContext('2d');
    const [a, b] = host.querySelectorAll('input'), [av, bv] = host.querySelectorAll('output');
    const [main, reset] = host.querySelectorAll('button'), info = host.querySelector('.lab-readout');
    let w, h, frame, playing = false, previous = 0, remainder = 0;

    function line(x1, y1, x2, y2, color, width = 1) {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    function text(label, x, y, color = '#e3e0fb', align = 'left') {
      ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(label, x, y);
    }

    // Seeded unit-D trajectories. Multiplication by sqrt(D) preserves paths when scrubbing.
    const count = 256, rate = 20, frames = 10 * rate;
    const paths = [];
    let radius = 12;
    if (diffusion) {
      let seed = 972;
      paths.push(new Float32Array(count * 2));
      for (let i = 1; i <= frames; i++) {
        const xy = paths[i - 1].slice();
        for (let j = 0; j < xy.length; j += 2) {
          seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
          const angle = tau * seed / 4294967296;
          xy[j] += Math.cos(angle) * Math.sqrt(4 / rate);
          xy[j + 1] += Math.sin(angle) * Math.sqrt(4 / rate);
          radius = Math.max(radius, Math.abs(xy[j]), Math.abs(xy[j + 1]));
        }
        paths.push(xy);
      }
    }

    function drawWalk(D, time) {
      const step = Math.round(time * rate), xy = paths[step], x = w / 2, y = h / 2;
      const unit = (Math.min(x, y) - 4) / (radius * Math.SQRT2), scale = unit * Math.sqrt(D);
      let sum = 0;
      for (let i = -Math.floor(x / (5 * unit)); i <= x / (5 * unit); i++) {
        const delta = i * unit * 5, ink = i ? '#ffffff13' : '#ffffff30';
        line(x + delta, 0, x + delta, h, ink);
        line(0, y + delta, w, y + delta, ink);
      }
      ctx.fillStyle = teal;
      for (let i = 0; i < xy.length; i += 2) {
        sum += xy[i] ** 2 + xy[i + 1] ** 2;
        ctx.fillRect(x + scale * xy[i] - 1.25, y + scale * xy[i + 1] - 1.25, 2.5, 2.5);
      }
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 1; i <= step; i++) ctx.lineTo(x + scale * paths[i][0], y + scale * paths[i][1]);
      ctx.lineWidth = 1.7; ctx.strokeStyle = pink; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, unit * Math.sqrt(4 * D * time), 0, tau);
      ctx.strokeStyle = gold; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      line(13, h - 13, 13 + unit * 5, h - 13, '#e3e0fb', 2);
      text('5 μm', 13, h - 21);
      av.textContent = D.toFixed(1) + ' μm²/s'; bv.textContent = time.toFixed(2) + ' s';
      info.textContent = t('均方位移', 'MSD') + ' ' + (D * sum / count).toFixed(2) + ' μm²  ·  4Dt = ' + (4 * D * time).toFixed(2) + ' μm²';
    }

    function drawWaves(freq, degrees) {
      const samples = 1024, left = 46, right = w - 14, unit = (h - 30) / 10;
      const A = time => Math.sin(tau * 2 * time);
      const B = time => Math.sin(tau * (freq * time + degrees / 360));
      const sum = time => A(time) + B(time);
      let power = 0;
      for (let i = 0; i < samples; i++) power += sum(i / samples) ** 2;
      for (let i = 0; i <= 10; i++) {
        const x = left + (right - left) * i / 10;
        line(x, 5, x, h - 24, '#ffffff1a');
        if (i % 5 === 0) text((i / 10) + ' s', x, h - 7, '#d5d2ec', 'center');
      }
      function plot(name, fn, row, color) {
        const y = row * unit + 4;
        line(left, y, right, y, '#ffffff32');
        text(name, 9, y + 4, color);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const time = i / samples;
          ctx.lineTo(left + (right - left) * time, y - unit * fn(time));
        }
        ctx.stroke();
      }
      plot('A', A, 1.5, teal); plot('B', B, 4.5, pink); plot('A+B', sum, 8, gold);
      av.textContent = Number(freq.toFixed(2)) + ' Hz'; bv.textContent = degrees + '°';
      info.textContent = t('合成波均方根', 'Sum RMS') + ' ' + Math.sqrt(power / samples).toFixed(3) + '  ·  1 s / 1024 Hz';
    }

    function draw() {
      ctx.fillStyle = '#24213d'; ctx.fillRect(0, 0, w, h);
      ctx.font = 'bold 12px monospace';
      (diffusion ? drawWalk : drawWaves)(+a.value, +b.value);
      canvas.setAttribute('aria-label', (diffusion ? t('二维扩散', '2D diffusion') : t('正弦波叠加', 'Sine wave sum')) + ' · ' + info.textContent);
    }
    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
    }
    function play(active) {
      playing = active;
      cancelAnimationFrame(frame);
      main.textContent = playing ? t('暂停', 'Pause') : t('播放', 'Play');
      if (playing) {
        if (+b.value >= 10) b.value = 0;
        previous = performance.now(); remainder = 0;
        frame = requestAnimationFrame(tick);
      }
    }
    function tick(now) {
      remainder += Math.min(Math.max(now - previous, 0), 100) * rate / 1000;
      previous = now;
      const steps = Math.floor(remainder);
      if (steps) {
        remainder -= steps;
        b.value = Math.min(10, +b.value + steps / rate); draw();
      }
      if (+b.value >= 10) play(false);
      else frame = requestAnimationFrame(tick);
    }
    on(a, 'input', draw);
    on(b, 'input', () => { if (diffusion) play(false); draw(); });
    on(reset, 'click', () => {
      if (diffusion) play(false);
      a.value = a.defaultValue; b.value = diffusion ? 0 : b.defaultValue; draw();
    });
    if (diffusion) {
      on(main, 'click', () => play(!playing));
      play(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } else {
      main.textContent = t('相消示例', 'Show cancellation');
      on(main, 'click', () => { a.value = 2; b.value = 180; draw(); });
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas); resize();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); events.abort(); };
  };
})();
