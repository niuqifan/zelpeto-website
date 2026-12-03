(() => {
  const experience = document.querySelector('#try-button');
  const canvas = experience.querySelector('#button-model');
  const photo = experience.querySelector('#button-model-photo');
  const status = experience.querySelector('#button-model-status');
  const viewButtons = experience.querySelectorAll('[data-button-view]');
  const audio = new Audio('assets/sample-play.wav');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cameraDistance = 5.2;
  const focalLength = 3.05;
  const capY = .395;
  const capRadius = .93;
  const frontPitch = .66;
  const bottomPitch = -Math.PI / 2;
  const frontPhoto = photo.getAttribute('src');

  function lathe(gl, profile) {
    const segments = 96;
    const vertices = [];
    const normals = [];
    const indices = [];
    profile.forEach(([radius, y], index) => {
      const before = profile[Math.max(0, index - 1)];
      const after = profile[Math.min(profile.length - 1, index + 1)];
      const dr = after[0] - before[0];
      const dy = after[1] - before[1];
      const length = Math.hypot(dr, dy) || 1;
      for (let segment = 0; segment <= segments; segment++) {
        const angle = (segment / segments) * 2 * Math.PI;
        const x = Math.cos(angle);
        const z = Math.sin(angle);
        vertices.push(radius * x, y, radius * z);
        normals.push((dy / length) * x, -dr / length, (dy / length) * z);
        if (index > 0 && segment > 0) {
          const i = index * (segments + 1) + segment;
          const previous = i - segments - 1;
          indices.push(previous - 1, previous, i - 1, previous, i, i - 1);
        }
      }
    });

    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    const normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    return {vertexBuffer, normalBuffer, indexBuffer, count: indices.length};
  }

  function undersideTexture(gl) {
    const source = document.createElement('canvas');
    source.width = source.height = 512;
    const context = source.getContext('2d');
    context.fillStyle = '#deddd8';
    context.fillRect(0, 0, 512, 512);
    const disc = (x, y, radius, fill) => {
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      context.fillStyle = fill;
      context.fill();
    };
    disc(256, 256, 251, '#e5e4df');
    disc(256, 256, 242, '#f1f0ec');
    for (const [x, y] of [[124,115], [394,115], [90,352], [422,352]]) {
      disc(x, y, 26, '#d6d4ce');
      disc(x, y, 21, '#17191b');
      disc(x, y, 16, '#101213');
    }
    const holesPerRow = [3, 5, 7, 7, 7, 5, 3];
    holesPerRow.forEach((count, row) => {
      for (let index = 0; index < count; index++) {
        const x = 256 + (index - (count - 1) / 2) * 25;
        disc(x, 72 + row * 20, 5.8, '#24272a');
      }
    });
    context.fillStyle = '#eae9e4';
    context.strokeStyle = '#c9c7c0';
    context.lineWidth = 3;
    context.fillRect(125, 273, 262, 132);
    context.strokeRect(125, 273, 262, 132);
    context.fillStyle = '#595a58';
    context.fillRect(222, 403, 68, 12);
    context.fillStyle = '#f2f1ed';
    context.fillRect(228, 405, 56, 7);
    context.fillStyle = '#222426';
    context.fillRect(373, 291, 6, 45);
    disc(365, 215, 12, '#2b2928');
    disc(365, 215, 7, '#c8322e');
    disc(110, 253, 7, '#4b3230');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }

  function createRenderer() {
    const gl = canvas.getContext('webgl', {alpha: true, antialias: true});
    if (!gl) return null;

    const vertex = `
      attribute vec3 a_position;
      attribute vec3 a_normal;
      uniform float u_pitch, u_yaw, u_aspect, u_lift, u_focal, u_distance;
      varying vec3 v_normal, v_position;
      varying vec2 v_uv;
      vec3 rotateObject(vec3 p) {
        float sy = sin(u_yaw), cy = cos(u_yaw);
        float sx = sin(u_pitch), cx = cos(u_pitch);
        p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
        return vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
      }
      void main() {
        v_position = rotateObject(a_position + vec3(0., u_lift, 0.));
        v_normal = rotateObject(a_normal);
        v_uv = .5 + a_position.xz / 1.96;
        float depth = u_distance - v_position.z;
        gl_Position = vec4(v_position.x * u_focal / u_aspect, v_position.y * u_focal, depth * 1.006689 - .200669, depth);
      }
    `;
    const fragment = `
      precision mediump float;
      uniform vec3 u_color;
      uniform float u_gloss;
      uniform int u_bottom;
      uniform sampler2D u_texture;
      varying vec3 v_normal, v_position;
      varying vec2 v_uv;
      void main() {
        vec3 normal = normalize(v_normal);
        vec3 eye = normalize(vec3(0., 0., 5.2) - v_position);
        vec3 light = normalize(vec3(-.54, .72, .88));
        vec3 fill = normalize(vec3(.9, .28, .70));
        float diffuse = max(0., dot(normal, light));
        float second = max(0., dot(normal, fill));
        float shine = pow(max(0., dot(normal, normalize(light + eye))), 22.) * u_gloss;
        float rim = pow(1. - max(0., dot(normal, eye)), 3.) * .12;
        vec3 color = u_color;
        if (u_bottom == 1) color = texture2D(u_texture, v_uv).rgb;
        gl_FragColor = vec4(clamp(color * (.57 + .34 * diffuse + .14 * second) + vec3(shine + rim), 0., 1.), 1.);
      }
    `;
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    const position = gl.getAttribLocation(program, 'a_position');
    const normal = gl.getAttribLocation(program, 'a_normal');
    const uniforms = {};
    for (const name of ['pitch','yaw','aspect','lift','focal','distance','color','gloss','bottom','texture']) {
      uniforms[name] = gl.getUniformLocation(program, `u_${name}`);
    }
    gl.uniform1f(uniforms.focal, focalLength);
    gl.uniform1f(uniforms.distance, cameraDistance);
    gl.uniform1i(uniforms.texture, 0);

    const base = lathe(gl, [
      [0,-.29], [.99,-.29], [1.065,-.275], [1.10,-.237], [1.108,-.193], [1.09,-.155],
      [1.056,-.138], [1.015,-.134], [1.017,-.10], [1.054,-.081], [1.066,-.045],
      [1.058,-.012], [1.024,.015], [1.004,.027], [1.003,.098], [.985,.14],
      [.951,.174], [.918,.191], [.881,.193], [0,.193],
    ]);
    const cap = lathe(gl, [
      [0,.163], [.815,.163], [.871,.178], [.908,.207], [.928,.25], [.928,.292],
      [.909,.326], [.879,.353], [.817,.374], [.72,.383], [.49,.393], [0,capY],
    ]);
    const back = lathe(gl, [[0,-.307],[.927,-.307],[.979,-.307]]);
    const texture = undersideTexture(gl);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);

    function draw(mesh, color, gloss, lift, showTexture) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertexBuffer);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(position);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normalBuffer);
      gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(normal);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
      gl.uniform3fv(uniforms.color, color);
      gl.uniform1f(uniforms.gloss, gloss);
      gl.uniform1f(uniforms.lift, lift);
      gl.uniform1i(uniforms.bottom, showTexture ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    return (pitch, yaw, lift) => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uniforms.aspect, width / height);
      gl.uniform1f(uniforms.pitch, pitch);
      gl.uniform1f(uniforms.yaw, yaw);
      draw(base, [.065,.069,.075], .38, 0, false);
      draw(cap, [.98,.42,.07], .26, lift, false);
      draw(back, [1,1,1], .025, 0, true);
    };
  }

  let renderer;
  try { renderer = createRenderer(); } catch (error) { console.warn('3D button renderer:', error); }
  if (renderer) {
    experience.classList.add('is-ready');
    canvas.hidden = false;
    photo.hidden = true;
  }

  let pitch = frontPitch;
  let yaw = 0;
  let frameId;
  let transition;
  let pressedAt = -Infinity;
  let cueRequest = 0;
  let pointer;
  let followScroll = location.hash !== '#try-button';
  let currentView = 'front';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function inView() {
    const bounds = canvas.getBoundingClientRect();
    return bounds.bottom > 0 && bounds.top < innerHeight;
  }

  function updateScrollAngle() {
    if (!followScroll || reducedMotion.matches || !inView()) return;
    const top = canvas.getBoundingClientRect().top;
    const progress = clamp((innerHeight * .86 - top) / (innerHeight * .70), 0, 1);
    const smooth = (value) => value * value * (3 - 2 * value);
    if (progress < .44) {
      const phase = smooth(progress / .44);
      pitch = frontPitch + (.14 - frontPitch) * phase;
      yaw = .82 * phase;
    } else {
      const phase = smooth((progress - .44) / .56);
      pitch = .14 + (bottomPitch - .14) * phase;
      yaw = .82 * (1 - phase);
    }
    markView(progress === 0 ? 'front' : progress === 1 ? 'bottom' : 'orbit');
  }

  function onScroll() {
    if (!renderer) return;
    if (!inView()) {
      followScroll = true;
      return;
    }
    if (followScroll && !reducedMotion.matches) invalidate();
  }

  function redraw(now) {
    frameId = undefined;
    if (!renderer) return;
    if (transition) {
      const time = clamp((now - transition.start) / 420, 0, 1);
      const amount = 1 - (1 - time) ** 3;
      pitch = transition.pitch + (transition.target - transition.pitch) * amount;
      yaw = transition.yaw * (1 - amount);
      if (time === 1) transition = undefined;
    } else {
      updateScrollAngle();
    }
    const elapsed = now - pressedAt;
    const pressing = elapsed >= 0 && elapsed < 310;
    const lift = pressing ? -.086 * Math.sin(Math.PI * elapsed / 310) : 0;
    renderer(pitch, yaw, lift);
    if (transition || pressing) invalidate();
  }

  function invalidate() {
    if (renderer && frameId === undefined) frameId = requestAnimationFrame(redraw);
  }

  function markView(view) {
    if (currentView === view) return;
    currentView = view;
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.buttonView === view));
  }

  function selectView(view) {
    followScroll = false;
    markView(view);
    if (!renderer) {
      photo.src = view === 'bottom' ? 'assets/button-underside-photo.webp' : frontPhoto;
      photo.alt = view === 'bottom' ? 'Reference photo of the recording button underside' : 'Black-base recording button';
      return;
    }
    const target = view === 'bottom' ? bottomPitch : frontPitch;
    if (reducedMotion.matches) {
      transition = undefined;
      pitch = target;
      yaw = 0;
    } else {
      transition = {start: performance.now(), pitch, yaw, target};
    }
    invalidate();
  }

  function playCue() {
    followScroll = false;
    const request = ++cueRequest;
    pressedAt = reducedMotion.matches ? -Infinity : performance.now();
    invalidate();
    audio.pause();
    audio.currentTime = 0;
    status.textContent = 'Playing “Play”';
    audio.play().catch(() => {
      if (request === cueRequest) status.textContent = 'Audio unavailable. The sample cue is “Play”.';
    });
  }

  function inverseRotate(x, y, z) {
    const sx = Math.sin(pitch), cx = Math.cos(pitch);
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    const rotatedZ = -sx * y + cx * z;
    return [cy * x - sy * rotatedZ, cx * y + sx * z, sy * x + cy * rotatedZ];
  }

  function hitCap(x, y) {
    const bounds = canvas.getBoundingClientRect();
    const ndcX = ((x - bounds.left) / bounds.width) * 2 - 1;
    const ndcY = 1 - ((y - bounds.top) / bounds.height) * 2;
    const origin = inverseRotate(0, 0, cameraDistance);
    const ray = inverseRotate(ndcX * (bounds.width / bounds.height) / focalLength, ndcY / focalLength, -1);
    if (origin[1] <= capY || ray[1] >= 0) return false;
    const distance = (capY - origin[1]) / ray[1];
    return Math.hypot(origin[0] + distance * ray[0], origin[2] + distance * ray[2]) <= capRadius;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (pointer || event.button !== 0) return;
    followScroll = false;
    transition = undefined;
    canvas.setPointerCapture(event.pointerId);
    pointer = {id: event.pointerId, x: event.clientX, y: event.clientY, pitch, yaw};
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragged && Math.hypot(dx, dy) < 5) return;
    pointer.dragged = true;
    markView('orbit');
    yaw = pointer.yaw + dx * .012;
    pitch = clamp(pointer.pitch + dy * .012, -Math.PI / 2, Math.PI / 2);
    invalidate();
  });
  canvas.addEventListener('pointerup', (event) => {
    if (pointer?.id !== event.pointerId) return;
    if (!pointer.dragged && hitCap(event.clientX, event.clientY)) playCue();
    pointer = undefined;
  });
  canvas.addEventListener('lostpointercapture', () => { pointer = undefined; });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      playCue();
      return;
    }
    const movements = {ArrowLeft: [-.13,0], ArrowRight: [.13,0], ArrowUp: [0,.13], ArrowDown: [0,-.13]};
    const move = movements[event.key];
    if (!move) return;
    followScroll = false;
    event.preventDefault();
    transition = undefined;
    markView('orbit');
    yaw += move[0];
    pitch = clamp(pitch + move[1], -Math.PI / 2, Math.PI / 2);
    invalidate();
  });
  for (const button of viewButtons) button.addEventListener('click', () => selectView(button.dataset.buttonView));
  document.querySelector('a[href="#try-button"]')?.addEventListener('click', () => selectView('front'));
  window.addEventListener('scroll', onScroll, {passive: true});
  experience.querySelector('#play-3d-cue').addEventListener('click', playCue);
  audio.addEventListener('ended', () => { if (audio.ended) status.textContent = '“Play” · Tap to replay'; });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    renderer = null;
    canvas.hidden = true;
    photo.hidden = false;
    experience.classList.remove('is-ready');
    selectView('front');
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(invalidate).observe(canvas);
  else window.addEventListener('resize', invalidate);
  invalidate();
})();
