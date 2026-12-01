(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const intro = document.querySelector('.intro');
  const canvas = intro.querySelector('canvas');
  const title = intro.querySelector('.intro-title');
  const titleText = title.querySelector('span');
  const root = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  const homeColor = theme.content;
  const page = document.querySelectorAll('body > header, body > main, body > footer');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;

  const soilColors = ['#382317', '#5a3722', '#74462b', '#8d5532', '#a0653e', '#b88050'];
  const greenColors = ['#25482a', '#395d2e', '#557837', '#769446', '#a7b65f', '#c2cd83'];
  const stages = { rain: 1670, grass: 2850, wheat: 5180, title: 6270, dissolve: 7550, reveal: 8300 };
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const particles = (count, colors) => Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random(),
    delay: Math.random(),
    drift: Math.random() - .5,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const soil = particles(175, soilColors).map((grain) => ({
    ...grain,
    edge: Array.from({ length: 10 }, () => .77 + Math.random() * .23),
  }));
  const rain = particles(110, ['#f9dfbb', '#fff2d6', '#d2bc9e']);
  const grass = particles(250, greenColors);
  // Cada gota destacada tiene una raíz con la misma coordenada horizontal.
  const seeds = particles(31, greenColors).map((seed) => ({
    ...seed,
    impact: stages.rain + 420 + seed.delay * 990,
  }));
  const patches = particles(74, greenColors);
  const ears = particles(58, ['#89602c', '#a16b2e', '#c18a3d', '#e7aa3a', '#ffe181']);
  const texture = document.createElement('canvas');
  texture.width = texture.height = 144;
  const paper = texture.getContext('2d');
  for (let i = 0; i < 3200; i += 1) {
    paper.fillStyle = i % 3 ? 'rgba(58,36,21,.14)' : 'rgba(255,249,228,.32)';
    paper.fillRect(Math.random() * 144, Math.random() * 144, 1 + Math.random() * 1.4, 1);
  }
  const grainPattern = context.createPattern(texture, 'repeat');
  const edgeColors = [
    [0, '#ffffff'],
    [850, '#966340'],
    [2280, '#bd854f'],
    [3840, '#638243'],
    [5440, '#eab13f'],
    [stages.reveal, homeColor],
  ];
  let edgeIndex = -1;
  let start;

  function updateEdge(time) {
    let index = edgeIndex;
    while (edgeColors[index + 1]?.[0] <= time) index += 1;
    if (index === edgeIndex) return;
    edgeIndex = index;
    const color = edgeColors[index][1];
    root.style.setProperty('--intro-edge', color);
    theme.content = color;
  }

  function dot(x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function pigment(x, y, radius, grain) {
    if (radius < 3) {
      dot(x, y, radius, grain.color);
      return;
    }
    context.fillStyle = grain.color;
    context.beginPath();
    for (let i = 0; i < grain.edge.length; i += 1) {
      const angle = i * Math.PI * 2 / grain.edge.length;
      const edge = radius * grain.edge[i];
      context.lineTo(x + Math.cos(angle) * edge, y + Math.sin(angle) * edge * (.9 + grain.drift * .5));
    }
    context.closePath();
    context.fill();
  }

  function drawSoil(width, height, time) {
    const progress = ease((time - 1000) / 720);
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);

    const ground = context.createLinearGradient(0, 0, width, height);
    ground.addColorStop(0, '#9d623c');
    ground.addColorStop(.52, '#72482d');
    ground.addColorStop(1, '#432c20');
    context.globalAlpha = progress;
    context.fillStyle = ground;
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;

    const scale = Math.min(width, height);
    for (const grain of soil) {
      const falling = clamp((time - grain.delay * 760) / (450 + grain.size * 360));
      if (!falling) continue;

      const radius = 1 + (0.025 + grain.size * .12) * scale * falling ** 2;
      const x = grain.x * width + grain.drift * (1 - falling) * 55;
      const y = -25 + (grain.y * height + 25) * falling ** 1.5;
      context.globalAlpha = .78 - progress * .38;
      pigment(x, y, radius, grain);
    }
    context.globalAlpha = 1;
  }

  function drawRain(width, height, time) {
    if (time < stages.rain) return;
    const glow = ease((time - 1970) / 1200);
    const light = context.createLinearGradient(0, 0, width, height);
    light.addColorStop(0, '#f2c68d');
    light.addColorStop(.48, '#d49655');
    light.addColorStop(1, '#895230');
    context.fillStyle = light;
    context.globalAlpha = glow * .75;
    context.fillRect(0, 0, width, height);

    for (const seed of seeds) {
      const elapsed = time - seed.impact;
      if (elapsed < -430 || elapsed > 890) continue;

      const x = seed.x * width;
      const ground = height * (1.01 - seed.size * .045);
      if (elapsed < 0) {
        const y = ground + elapsed * (height / 480);
        context.globalAlpha = ease(1 + elapsed / 430) * .85;
        context.strokeStyle = '#fff3d4';
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(x + 10, y - 59);
        context.lineTo(x, y);
        context.stroke();
        continue;
      }

      const halo = 16 + Math.min(width, height) * (.13 + seed.size * .18) * ease(elapsed / 470);
      const light = context.createRadialGradient(x, ground, 0, x, ground, halo);
      light.addColorStop(0, '#ffdf9a');
      light.addColorStop(1, '#ffdf9a00');
      context.globalAlpha = .8 * (1 - ease(elapsed / 890));
      context.fillStyle = light;
      context.fillRect(x - halo, ground - halo, halo * 2, halo * 2);
    }

    const intensity = ease((time - stages.rain) / 350) * (1 - ease((time - 3050) / 780));
    for (const drop of rain) {
      const length = 11 + drop.size * Math.min(height * .14, 105);
      const y = ((drop.y + (time - stages.rain) * (.00065 + drop.size * .00065)) % 1) * (height + length);
      const x = drop.x * width;
      context.globalAlpha = intensity * (.24 + drop.size * .63);
      context.strokeStyle = drop.color;
      context.lineWidth = .65 + drop.size * 1.15;
      context.beginPath();
      context.moveTo(x + length * .13, y - length);
      context.lineTo(x, y);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function drawGrass(width, height, time) {
    if (time < stages.grass) return;
    const age = time - stages.grass;
    const meadow = context.createLinearGradient(0, 0, 0, height);
    meadow.addColorStop(0, '#9bb467');
    meadow.addColorStop(.55, '#52783b');
    meadow.addColorStop(1, '#294b30');
    context.fillStyle = meadow;
    context.globalAlpha = ease((age - 1350) / 1060);
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;

    // Los rodales ascienden a distintas alturas y se superponen con bordes difusos.
    for (const patch of patches) {
      const growth = ease((age - patch.delay * 1150) / (1060 + patch.size * 410));
      if (!growth) continue;

      const x = patch.x * width + patch.drift * 75 * growth;
      const y = height * (1 - patch.y * growth);
      const radius = Math.max(width * .105, height * .15) * (.35 + patch.size * .8) * growth;
      const tint = context.createRadialGradient(x, y, radius * .14, x, y, radius);
      tint.addColorStop(0, patch.color);
      tint.addColorStop(1, patch.color + '00');
      context.globalAlpha = .4 + patch.size * .45;
      context.fillStyle = tint;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    context.globalAlpha = 1;

    for (const seed of seeds) {
      const shoot = ease((time - seed.impact - 180) / (680 + seed.size * 580));
      if (!shoot) continue;
      const x = seed.x * width;
      const ground = height * (1.01 - seed.size * .045);
      const tip = x + seed.drift * 75 * shoot;
      const y = ground - height * (.08 + seed.y * .45) * shoot;
      context.strokeStyle = seed.color;
      context.lineWidth = 1 + seed.size * 3;
      context.beginPath();
      context.moveTo(x, ground);
      context.quadraticCurveTo(x, (y + ground) / 2, tip, y);
      context.stroke();
      dot(tip, y, 1 + seed.size * 2.5, seed.color);
    }

    for (const blade of grass) {
      const growth = ease((age - blade.delay * 1120) / (650 + blade.size * 540));
      if (!growth) continue;

      const root = blade.x * width;
      const tip = root + blade.drift * Math.min(width * .29, 180) * growth;
      const rise = (height + 12) * (.12 + blade.y * .9) * growth;
      const y = height + 12 - rise;
      context.globalAlpha = .27 + blade.size * .6;
      if (blade.delay < .25) {
        dot(tip, y, 1 + blade.size * 4 * growth, blade.color);
        continue;
      }

      context.strokeStyle = blade.color;
      context.lineWidth = 1 + blade.size * 5 * growth;
      context.beginPath();
      context.moveTo(root, height + 12);
      context.quadraticCurveTo(root, height + 12 - rise * .57, tip, y);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function drawWheat(width, height, time) {
    if (time < stages.wheat) return;
    const age = time - stages.wheat;
    const gold = context.createLinearGradient(0, 0, width * .35, height);
    gold.addColorStop(0, '#ffeb9c');
    gold.addColorStop(.58, '#efb83f');
    gold.addColorStop(1, '#b1762b');
    context.globalAlpha = ease(age / 1180);
    context.fillStyle = gold;
    context.fillRect(0, 0, width, height);

    for (const ear of ears) {
      const ripening = ease((age - ear.delay * 380) / 760);
      if (!ripening) continue;

      const root = ear.x * width;
      const unit = Math.min(width, height) * (.009 + ear.size * .012);
      const lean = ear.drift * unit * 7 + Math.sin(time / 650 + ear.x * 17) * unit * .55;
      const x = root + lean;
      const y = height * (.15 + ear.y * .72);
      context.globalAlpha = ripening * (.33 + ear.size * .48);
      context.strokeStyle = ear.color;
      context.fillStyle = ear.color;
      context.lineWidth = Math.max(.65, unit * .13);
      context.beginPath();
      context.moveTo(root, height + 5);
      context.quadraticCurveTo(root + lean * .25, (height + y) / 2, x, y);
      context.stroke();
      context.beginPath();
      for (let kernel = 0; kernel < 6; kernel += 1) {
        const side = kernel % 2 === 0 ? 1 : -1;
        const cx = x + side * unit * .27;
        const cy = y + kernel * unit * .45;
        const angle = side * -.8;
        context.moveTo(cx + Math.cos(angle) * unit * .55, cy + Math.sin(angle) * unit * .55);
        context.ellipse(cx, cy, unit * .55, unit * .21, angle, 0, Math.PI * 2);
      }
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function render(now) {
    start ??= now;
    const time = now - start;
    updateEdge(time);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * ratio);
    const pixelsHigh = Math.round(height * ratio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
      title.style.setProperty('--title-width', String(title.clientWidth * .94 / Math.max(1, titleText.offsetWidth)));
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (reducedMotion.matches) {
      // La misma secuencia cromática, sin lluvia ni partículas en movimiento.
      const washes = [
        ['#fff', 1],
        ['#805034', ease(time / stages.rain)],
        ['#d4985e', ease((time - stages.rain) / 1250)],
        ['#54783c', ease((time - stages.grass) / 2350)],
        ['#efb83f', ease((time - stages.wheat) / 1180)],
      ];
      for (const [color, opacity] of washes) {
        context.fillStyle = color;
        context.globalAlpha = opacity;
        context.fillRect(0, 0, width, height);
      }
    } else {
      drawSoil(width, height, time);
      drawRain(width, height, time);
      drawGrass(width, height, time);
      drawWheat(width, height, time);
    }
    context.fillStyle = grainPattern;
    context.globalAlpha = .43 * ease(time / 650);
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;

    if (time >= stages.title) {
      const arrival = ease((time - stages.title) / 390);
      const dissolve = ease((time - stages.dissolve) / (stages.reveal - stages.dissolve));
      title.style.opacity = String(arrival * (1 - dissolve));
      title.style.filter = reducedMotion.matches ? '' : `blur(${dissolve * 18}px)`;
    }

    if (time >= stages.reveal) {
      intro.classList.add('is-ending');
      setTimeout(finish, reducedMotion.matches ? 0 : 650);
      return;
    }
    requestAnimationFrame(render);
  }

  function finish() {
    intro.hidden = true;
    root.classList.remove('intro-active');
    root.style.removeProperty('--intro-edge');
    for (const element of page) element.inert = false;
  }

  for (const element of page) element.inert = true;
  root.classList.add('intro-active');
  updateEdge(0);
  intro.hidden = false;
  requestAnimationFrame(render);
})();
