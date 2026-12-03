
const MAX_WAVES = 6;
const WAVE_LIFE = 1.04;

const vertexSource = [
  'attribute vec2 a_position;',
  'varying vec2 v_uv;',
  'void main() {',
  '  v_uv = vec2((a_position.x + 1.0) * 0.5, (1.0 - a_position.y) * 0.5);',
  '  gl_Position = vec4(a_position, 0.0, 1.0);',
  '}'
].join('\n');

const fragmentSource = [
  'precision mediump float;',
  'uniform sampler2D u_image;',
  'uniform vec2 u_size;',
  'uniform vec2 u_drift;',
  'uniform vec4 u_waves[6];',
  'varying vec2 v_uv;',
  '',
  'float ellipse(vec2 uv, vec2 center, vec2 radii) {',
  '  return 1.0 - smoothstep(0.82, 1.12, length((uv - center) / radii));',
  '}',
  '',
  'float robotMask(vec2 uv) {',
  '  float bulb = ellipse(uv, vec2(.523,.357), vec2(.151,.125));',
  '  float head = ellipse(uv, vec2(.534,.519), vec2(.13,.077));',
  '  float body = ellipse(uv, vec2(.526,.708), vec2(.249,.169));',
  '  float leftArm = ellipse(uv, vec2(.275,.788), vec2(.098,.135));',
  '  float rightArm = ellipse(uv, vec2(.756,.785), vec2(.105,.142));',
  '  float silhouette = max(max(bulb,head),max(body,max(leftArm,rightArm)));',
  '  float printSafe = smoothstep(.217,.238,uv.y) * (1.0 - smoothstep(.858,.880,uv.y));',
  '  return silhouette * printSafe;',
  '}',
  '',
  'void main() {',
  '  float mask = robotMask(v_uv);',
  '  if (mask < .008) discard;',
  '  float radius = clamp(u_size.x * .27, 78.0, 142.0);',
  '  vec2 shift = u_drift * 1.9;',
  '  float signal = 0.0;',
  '  for (int i = 0; i < 6; i++) {',
  '    vec4 wave = u_waves[i];',
  '    vec2 delta = (v_uv - wave.xy) * u_size;',
  '    float distancePx = length(delta);',
  '    float age = wave.z;',
  '    float spread = radius * (.13 + age * .82);',
  '    float offsetPx = distancePx - spread;',
  '    float band = offsetPx / (radius * .27);',
  '    float envelope = exp(-band * band) *',
  '                     (1.0 - smoothstep(radius * .75, radius * 1.30, distancePx));',
  '    float decay = pow(max(1.0 - age, 0.0), 2.0);',
  '    float ripple = sin(offsetPx * .165) * envelope * decay * wave.w;',
  '    shift += (delta / max(distancePx, 1.0)) * ripple * 6.8;',
  '    signal += max(0.0, ripple) * .055;',
  '  }',
  '  shift *= min(1.0, 7.0 / max(length(shift), .001)) * mask;',
  '  vec3 art = texture2D(u_image, v_uv + shift / u_size).rgb;',
  '  vec3 cyan = vec3(0.0, .737, .894);',
  '  vec3 warm = vec3(1.0, .341, .133);',
  '  float inBulb = ellipse(v_uv, vec2(.523,.326), vec2(.138,.101));',
  '  art = mix(art, mix(cyan,warm,inBulb * .58), min(.085, signal) * mask);',
  '  gl_FragColor = vec4(art, mask);',
  '}'
].join('\n');

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to allocate WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const reason = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(reason);
  }
  return shader;
}

function surface(gl, image) {
  const resources = { vertex:null, fragment:null, program:null, buffer:null, texture:null };
  const release = () => {
    gl.deleteTexture(resources.texture);
    gl.deleteBuffer(resources.buffer);
    gl.deleteProgram(resources.program);
    gl.deleteShader(resources.vertex);
    gl.deleteShader(resources.fragment);
  };
  try {
    resources.vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    resources.fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = resources.program = gl.createProgram();
    gl.attachShader(program, resources.vertex);
    gl.attachShader(program, resources.fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    resources.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, resources.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    resources.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, resources.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Unable to upload poster texture');
    gl.uniform1i(gl.getUniformLocation(program, 'u_image'), 0);
    const size = gl.getUniformLocation(program, 'u_size');
    const waves = gl.getUniformLocation(program, 'u_waves[0]');
    const drift = gl.getUniformLocation(program, 'u_drift');
    return {
      draw(canvas, box, packed, dx, dy) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(size, box.width, box.height);
        gl.uniform2f(drift, dx, dy);
        gl.uniform4fv(waves, packed);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      release
    };
  } catch (error) {
    release();
    throw error;
  }
}

function withinIllustration(x, y) {
  return y > .22 && y < .88 && x > .16 && x < .88;
}

export function mountRobot(poster) {
  if (!window.IntersectionObserver || !window.ResizeObserver) return undefined;
  const canvas = poster.querySelector('canvas');
  const image = poster.querySelector('img');
  const controller = new AbortController();
  const { signal } = controller;
  const packed = new Float32Array(MAX_WAVES * 4);
  const waves = [];
  let renderer;
  let gl;
  let visible = false;
  let previous;
  let lastRipple = -Infinity;
  let frame = 0;
  let driftX = 0;
  let driftY = 0;
  let targetX = 0;
  let targetY = 0;
  let box = poster.getBoundingClientRect();

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    waves.length = 0;
    previous = undefined;
    driftX = driftY = targetX = targetY = 0;
    delete poster.dataset.active;
    delete poster.dataset.bulb;
  }
  function updateVisibility() {
    const enabled = Boolean(visible && renderer && !document.hidden);
    poster.toggleAttribute('data-visible', enabled);
    if (!enabled) stop();
  }
  function initialize() {
    if (signal.aborted || !image.naturalWidth) return;
    try {
      gl ??= canvas.getContext('webgl', {
        alpha:true, premultipliedAlpha:false, antialias:false, depth:false, stencil:false,
        powerPreference:'low-power'
      });
      if (!gl || gl.isContextLost()) return;
      renderer?.release();
      renderer = surface(gl, image);
    } catch {
      renderer = undefined;
    }
    updateVisibility();
  }
  function render(now) {
    frame = 0;
    if (!renderer || !visible || document.hidden || !box.width || !box.height) return;
    while (waves[0] && now - waves[0].time >= WAVE_LIFE * 1000) waves.shift();
    const motion = previous ? Math.max(0, 1 - (now - previous.time) / 310) : 0;
    driftX += (targetX * motion - driftX) * .16;
    driftY += (targetY * motion - driftY) * .16;
    if (!waves.length && Math.abs(driftX) + Math.abs(driftY) < .018) {
      delete poster.dataset.active;
      return;
    }
    packed.fill(0);
    waves.forEach((wave, index) => {
      packed.set([wave.x, wave.y, Math.max(0, (now - wave.time) / (WAVE_LIFE * 1000)), wave.strength], index * 4);
    });
    renderer.draw(canvas, box, packed, driftX, driftY);
    poster.setAttribute('data-active', '');
    frame = requestAnimationFrame(render);
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function move(event) {
    if (!renderer || !visible || document.hidden || !box.width || !box.height || !event.isPrimary) return;
    if (event.pointerType === 'touch' && event.type !== 'pointerdown') return;
    const {left, top} = poster.getBoundingClientRect();
    const x = (event.clientX - left) / box.width;
    const y = (event.clientY - top) / box.height;
    if (!withinIllustration(x, y)) {
      leave();
      return;
    }
    const now = performance.now();
    poster.toggleAttribute('data-bulb', Math.hypot((x - .523) / .15, (y - .326) / .1) < 1);
    targetX = (x - .5) * 1.5;
    targetY = (y - .5) * 1.5;
    const distance = previous ? Math.hypot((x - previous.x) * box.width, (y - previous.y) * box.height) : 4;
    const velocity = previous ? distance / Math.max(now - previous.time, 8) : .2;
    if ((distance > 1.2 && now - lastRipple > 55) || event.pointerType === 'touch') {
      waves.push({x,y,time:now,strength:Math.min(1, .26 + velocity * .54)});
      if (waves.length > MAX_WAVES) waves.shift();
      lastRipple = now;
    }
    previous = {x,y,time:now};
    queue();
  }
  function leave() {
    previous = undefined;
    targetX = targetY = 0;
    delete poster.dataset.bulb;
  }
  function resize() {
    box = poster.getBoundingClientRect();
    const finePointer = matchMedia('(pointer: fine)').matches;
    const pixelBudget = finePointer ? 800_000 : 360_000;
    const quality = Math.min(devicePixelRatio || 1, finePointer ? 1.65 : 1.25,
      Math.sqrt(pixelBudget / Math.max(1, box.width * box.height)));
    const width = Math.max(1, Math.round(box.width * quality));
    const height = Math.max(1, Math.round(box.height * quality));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      if (waves.length) queue();
    }
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !gl && image.complete) initialize();
    updateVisibility();
  }, {threshold:0.02});
  const observer = new ResizeObserver(resize);
  resize();
  observer.observe(poster);
  intersection.observe(poster);
  image.addEventListener('load', () => { if (visible) initialize(); }, {signal});
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    renderer = undefined;
    updateVisibility();
  }, {signal});
  canvas.addEventListener('webglcontextrestored', initialize, {signal});
  document.addEventListener('visibilitychange', updateVisibility, {signal});
  poster.addEventListener('pointermove', move, {signal, passive:true});
  poster.addEventListener('pointerdown', move, {signal, passive:true});
  for (const type of ['pointerleave','pointercancel','pointerup']) {
    poster.addEventListener(type, leave, {signal, passive:true});
  }
  return () => {
    controller.abort();
    observer.disconnect();
    intersection.disconnect();
    stop();
    renderer?.release();
    delete poster.dataset.visible;
  };
}
