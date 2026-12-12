/* Original veranda house. X is the east-west axis, +Z faces the veranda. */
(function (root) {
  'use strict';
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = (n) => {
    n = clamp(n);
    return n * n * (3 - 2 * n);
  };
  const colors = {
    ground: '#d9d5c3',
    edge: '#978e7a',
    tile: '#d9c5a8',
    wall: '#eee7d6',
    teak: '#79533c',
    metal: '#474e4b',
    glass: '#647f7a',
    frame: '#5b4838',
    brick: '#a9593d',
    paper: '#f1e7d4',
    sheet: '#f8f3e8',
    pillow: '#e2d4bb',
    ink: '#6a6459',
    leaf: '#6c7756',
    planter: '#b78561',
  };
  function geometry(progress) {
    const polygons = [];
    function face(pts, color) {
      polygons.push({ pts, color: colors[color] || color });
    }
    function box(x, y, z, w, h, d, color) {
      if (w <= 0 || h <= 0.0001 || d <= 0) return;
      const X = x + w,
        Y = y + h,
        Z = z + d;
      const p = [
        [x, y, z],
        [X, y, z],
        [X, y, Z],
        [x, y, Z],
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ];
      for (const f of [
        [4, 7, 6, 5],
        [3, 2, 6, 7],
        [0, 4, 5, 1],
        [2, 1, 5, 6],
        [0, 3, 7, 4],
      ])
        face(
          f.map((i) => p[i]),
          color,
        );
    }
    const rise = ease(progress / 0.53),
      finish = ease((progress - 0.49) / 0.48);
    const wallH = 0.12 + 2.78 * rise;
    box(-6.28, -0.17, -3.48, 12.56, 0.18, 7.03, 'edge');
    box(-6.1, 0, -3.37, 12.2, 0.06, 6.74, 'paper');
    box(-3.9, -0.07, 3.32, 7.8, 0.12, 1.85, 'tile');
    for (let k = 0; k < 18; k++) box(-3.89 + k * 0.43, 0.052, 3.34, 0.012, 0.004, 1.8, 'edge');
    // Floor finishes are visible in plan and inside the unfinished shell.
    for (const [x, z, w, d] of [
      [-5.82, -3.1, 3.0, 2.54],
      [1.94, -3.1, 3.88, 2.47],
      [-5.82, -0.33, 2.94, 3.42],
      [1.96, -0.34, 3.81, 3.42],
    ])
      box(x, 0.061, z, w, 0.003, d, '#e6dac5');
    for (const x of [-4.85, 4.55]) {
      box(x, 0.075, 0.78, 0.56, 0.29, 0.35, 'teak');
      box(x + 0.04, 0.37, 0.8, 0.48, 0.08, 0.27, 'pillow');
    }
    for (let i = 0; i < 3; i++) box(-1.85, -0.2 - i * 0.085, 5.17 + i * 0.32, 3.7, 0.17, 0.32, 'edge');
    // The same perimeter and door breaks define both the drawing and raised rooms.
    const wallTone = rise < 0.16 ? 'ink' : 'wall';
    const alongX = (x, z, len, material = wallTone) =>
      box(x, 0.06, z, len, wallH, 0.16, rise < 0.16 ? 'ink' : material);
    const alongZ = (x, z, len, material = wallTone) => box(x, 0.06, z, 0.16, wallH, len, material);
    alongX(-6, -3.3, 12);
    alongZ(-6, -3.3, 6.6);
    alongZ(5.84, -3.3, 6.6);
    for (const [x, len, mat] of [
      [-6, 0.75, 'brick'],
      [-3.5, 0.75, 'brick'],
      [-2.75, 0.37, 'wall'],
      [0.8, 1.1, 'wall'],
      [4.85, 1.15, 'wall'],
    ])
      alongX(x, 3.14, len, mat);
    alongZ(-2.76, -3.14, 4.2);
    alongZ(-2.76, 2.03, 1.11);
    alongZ(1.75, -3.14, 2.45);
    alongZ(1.75, 0.34, 2.8);
    alongX(-5.84, -0.53, 2.13);
    alongX(1.9, -0.57, 2.45);
    alongX(5.21, -0.57, 0.63);
    // Beds, kitchen benches and living room seating also read in the overhead plan.
    function bed(x, z) {
      box(x, 0.06, z, 1.62, 0.21, 1.87, 'teak');
      box(x + 0.04, 0.27, z + 0.04, 1.54, 0.13, 1.79, 'sheet');
      box(x + 0.12, 0.4, z + 0.1, 0.62, 0.08, 0.35, 'pillow');
      box(x + 0.88, 0.4, z + 0.1, 0.6, 0.08, 0.35, 'pillow');
    }
    bed(-5.55, 0.46);
    bed(3.41, 0.34);
    box(-5.77, 0.06, -2.99, 0.6, 0.42, 2.0, 'tile');
    box(-5.17, 0.06, -2.99, 2.13, 0.42, 0.56, 'tile');
    box(-2.36, 0.06, -2.55, 2.01, 0.33, 0.72, 'teak');
    box(-2.31, 0.39, -2.51, 1.92, 0.13, 0.62, 'pillow');
    box(-1.82, 0.06, -1.16, 1.02, 0.26, 0.53, 'teak');
    box(2.03, 0.06, -2.96, 2.61, 0.47, 0.59, 'tile');
    for (const x of [-3.78, 3.55]) box(x, 0.06, 4.8, 0.23, wallH, 0.23, 'teak');
    // Architectural finish fills the real openings; the central entrance stays clear.
    if (finish > 0.001) {
      for (const [x, w] of [
        [-5.25, 1.75],
        [-2.38, 3.18],
        [1.9, 2.95],
      ]) {
        box(x, 0.08, 3.17, w, 2.43 * finish, 0.07, 'glass');
        for (let i = 0; i <= 3; i++)
          box(x + ((w - 0.065) * i) / 3, 0.08, 3.25, 0.065, 2.44 * finish, 0.08, 'frame');
        box(x, 0.08 + 2.38 * finish, 3.24, w, 0.065, 0.1, 'frame');
      }
      for (let i = 0; i < 9; i++) box(-5.99 + i * 0.14, 0.08, 3.31, 0.052, 2.78 * finish, 0.08, 'teak');
      box(-6.46, 2.99, -3.74, 12.92, 0.14 * finish, 7.56, 'teak');
      const e = 3.01 + 0.12 * finish,
        ridge = e + 1.78 * finish,
        A = [-6.52, e, -3.83],
        B = [6.52, e, -3.83],
        C = [6.52, e, 3.89],
        D = [-6.52, e, 3.89],
        L = [-3.59, ridge, 0.03],
        R = [3.59, ridge, 0.03];
      face([A, B, R, L], '#555b54');
      face([D, L, R, C], '#60675f');
      face([A, L, D], '#444c47');
      face([B, C, R], '#72786d');
      // Narrow courses follow the front hip plane and describe the pitch.
      for (let k = 1; k < 14; k++) {
        const q = k / 15,
          zz = 3.89 - 3.86 * q,
          yy = e + (ridge - e) * q + 0.004,
          xx = 6.52 - 2.93 * q;
        const step = 0.033,
          dy = (step * (ridge - e)) / 3.86;
        face(
          [
            [-xx, yy, zz],
            [-xx + 0.025, yy + dy, zz - step],
            [xx - 0.025, yy + dy, zz - step],
            [xx, yy, zz],
          ],
          '#464d49',
        );
      }
      // Fascia, transoms and veranda seating share the original footprint.
      for (const [x, w] of [
        [-5.25, 1.75],
        [-2.38, 3.18],
        [1.9, 2.95],
      ])
        box(x, 1.89, 3.27, w, 0.046, 0.06, 'teak');
      for (const x of [-2.95, 2.35]) {
        box(x, 0.1, 3.65, 0.67, 0.39, 0.62, 'teak');
        box(x + 0.04, 0.49, 3.69, 0.59, 0.1, 0.54, 'pillow');
        box(x, 0.55, 3.65, 0.67, 0.45, 0.08, 'teak');
      }
      const a = [-4.18, 3.18, 3.15],
        b = [4.18, 3.18, 3.15],
        c = [4.18, 3.18 - 0.31 * finish, 5.42],
        d = [-4.18, 3.18 - 0.31 * finish, 5.42];
      face([a, d, c, b], '#71766b');
      box(-4.19, 2.79, 5.32, 8.38, 0.13 * finish, 0.13, 'teak');
    }
    return polygons;
  }
  function view(p, aspect, orbit = 0) {
    const t = ease(p / 0.82),
      yaw = -0.55 * t + orbit,
      pitch = 1.5707 - 0.97 * t;
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    const halfWidth = Math.max(8.1, 6.4 * aspect),
      halfHeight = halfWidth / aspect;
    return ([x, y, z]) => {
      y -= 0.08 + 1.04 * t;
      z -= 0.94;
      return [
        (x * cy - z * sy) / halfWidth,
        (-x * sy * sp + y * cp - z * cy * sp) / halfHeight,
        -(x * sy * cp + y * sp + z * cy * cp) / 24,
      ];
    };
  }
  function rgb(poly) {
    const [a, b, c] = poly.pts,
      u = b.map((v, i) => v - a[i]),
      v = c.map((n, i) => n - a[i]);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[1] < 0) n = n.map((q) => -q);
    const length = Math.hypot(...n) || 1,
      light = 0.83 + (0.19 * (n[0] * -0.45 + n[1] * 0.85 + n[2] * 0.3)) / length;
    return [1, 3, 5].map((i) => clamp((parseInt(poly.color.slice(i, i + 2), 16) * light) / 255, 0, 1));
  }
  function renderer(canvas, onLost) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw Error('3D unavailable');
    function shader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error('Shader failed');
      return sh;
    }
    const pr = gl.createProgram();
    gl.attachShader(
      pr,
      shader(
        gl.VERTEX_SHADER,
        'attribute vec3 pos;attribute vec3 col;varying vec3 shade;void main(){gl_Position=vec4(pos,1.0);shade=col;}',
      ),
    );
    gl.attachShader(
      pr,
      shader(
        gl.FRAGMENT_SHADER,
        'precision mediump float;varying vec3 shade;void main(){gl_FragColor=vec4(shade,1.0);}',
      ),
    );
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('Link failed');
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (const [name, offset] of [
      ['pos', 0],
      ['col', 12],
    ]) {
      const loc = gl.getAttribLocation(pr, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0, 0, 0, 0);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      onLost();
    });
    return function draw(p, orbit = 0) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const project = view(p, w / h, orbit),
        data = [];
      for (const f of geometry(p)) {
        const color = rgb(f),
          pts = f.pts.map(project);
        for (let i = 1; i < pts.length - 1; i++)
          for (const pt of [pts[0], pts[i], pts[i + 1]]) data.push(...pt, ...color);
      }
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
    };
  }
  const api = { renderer, geometry, view, rgb };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LKHouse = api;
})(typeof window === 'undefined' ? globalThis : window);
