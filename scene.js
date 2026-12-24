/* The 3D view. x = pitch (low and long on the left, high and short on the right), sound rolls in from the far end.
   Lane height = measured loudness at that pitch; after the wires it drops by the share they caught. */
window.HarvScene = function (canvas, FREQ, NW, reduce) {
  "use strict";
  var NB = FREQ.length, LANES = 40, ROWS = 4, SEG = 110, XW = 10, FAR = -8.4, NEAR = 3.1, REST = .6, AMP = .6;
  var R = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.setClearColor(0, 0);
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 120);
  var world = new THREE.Group(); scene.add(world);                             // stretched upward on tall phone screens

  function X(p) { return (p / (NB - 1) - .5) * XW; }
  function at(arr, p) { var a = Math.max(0, Math.min(NB - 1, p)), i = Math.min(NB - 2, a | 0), f = a - i; return arr[i] * (1 - f) + arr[i + 1] * f; }
  function wireLen(p) { return .45 + 3.9 * Math.sqrt(FREQ[0] / at(FREQ, p)); }      // same thickness: pitch falls with length squared
  function omega(p) { return 3.2 + 8.5 * p / (NB - 1); }                      // slowed down so the eye can follow

  var LIGHT = "const vec3 L=vec3(-.42,.78,.46);";
  /* ---- tray ---- */
  var trayMat = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: "varying vec3 n;varying vec3 w;void main(){n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 n;varying vec3 w;void main(){vec3 c=n.y>.5?(w.y>.1?vec3(.25,.42,.47):vec3(.043,.102,.129)):vec3(.15,.28,.33);" +
      "float f=smoothstep(" + FAR.toFixed(2) + "," + (FAR + 3.4).toFixed(2) + ",w.z);gl_FragColor=vec4(c,f);}"
  });
  [[XW + .5, .2, NEAR - FAR, 0, -.1, (NEAR + FAR) / 2], [XW + .5, .5, .12, 0, .05, NEAR + .06],
   [.12, .5, NEAR - FAR, -XW / 2 - .19, .05, (NEAR + FAR) / 2], [.12, .5, NEAR - FAR, XW / 2 + .19, .05, (NEAR + FAR) / 2]].forEach(function (b) {
    var g = new THREE.BoxGeometry(b[0], b[1], b[2]); g.translate(b[3], b[4], b[5]); world.add(new THREE.Mesh(g, trayMat));
  });

  /* ---- sound lanes (one instance per pitch lane) ---- */
  function inst(name, n, size, geo) { var a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; }
  var lg = new THREE.InstancedBufferGeometry(), v = [], ix = [], k;
  for (k = 0; k <= SEG; k++) { var z = FAR + (NEAR - FAR) * k / SEG; v.push(-.5, 0, z, .5, 0, z); if (k < SEG) { var q = k * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
  lg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); lg.setIndex(ix); lg.instanceCount = LANES;
  var lA = inst("aS", LANES, 4, lg), lB = inst("aW", LANES, 3, lg);           // x, loudness, caught share, glow | wave number, phase, width
  var laneMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true,
    vertexShader: "attribute vec4 aS;attribute vec3 aW;varying float vD,vA,vG,vZ,vH;void main(){float z=position.z;" +
      "float a=aS.y*(1.-aS.z*smoothstep(-1.1,1.1,z))*smoothstep(" + FAR.toFixed(2) + "," + (FAR + 1.6).toFixed(2) + ",z);" +
      "float th=aW.y-aW.x*z;float h=a*" + AMP.toFixed(2) + "*sin(th);vD=-a*" + AMP.toFixed(2) + "*aW.x*cos(th);vA=a;vG=aS.w;vZ=z;vH=sin(th);" +
      "gl_Position=projectionMatrix*modelViewMatrix*vec4(aS.x+position.x*aW.z," + REST.toFixed(2) + "+h,z,1.);}",
    fragmentShader: "varying float vD,vA,vG,vZ,vH;" + LIGHT + "void main(){" +
      "vec3 n=normalize(vec3(0.,1.,-vD));float d=clamp(dot(n,normalize(L)),0.,1.);float a=smoothstep(0.,.75,vA);" +
      "vec3 c=mix(vec3(.106,.224,.267),vec3(.40,.68,.735),a);c*=.42+.78*d;c+=vec3(.20,.25,.25)*a*smoothstep(.35,1.,vH);" +
      "float g=vG*exp(-vZ*vZ*.42);c=mix(c,vec3(.93,.62,.27)*(.55+.55*d),clamp(g,0.,.72));" +
      "float f=smoothstep(" + FAR.toFixed(2) + "," + (FAR + 3.4).toFixed(2) + ",vZ);gl_FragColor=vec4(c,f);}"
  });
  var lanes = new THREE.Mesh(lg, laneMat); lanes.frustumCulled = false; lanes.renderOrder = 1; world.add(lanes);
  for (k = 0; k < LANES; k++) { var u = k / (LANES - 1); lB.array[k * 3] = 2 * Math.PI / (3.6 * Math.pow(.55 / 3.6, u)); lB.array[k * 3 + 2] = XW / LANES * .86; }

  /* ---- wires and their lamps ---- */
  var N = NW * ROWS;
  var BEND = "attribute vec3 aP;attribute vec3 aM;vec3 bend(float y){float s=y*y*aM.x*sin(aM.y);return vec3(aP.x+s*.8,0.,aP.y+s*.6);}";   // aP: x,z,length  aM: sway, phase, light
  function wireGeo(src) { var g = new THREE.InstancedBufferGeometry(); g.index = src.index; g.attributes.position = src.attributes.position; g.attributes.normal = src.attributes.normal; g.instanceCount = N; return g; }
  var cyl = new THREE.CylinderGeometry(.034, .05, 1, 8, 14, true); cyl.translate(0, .5, 0);
  var wg = wireGeo(cyl), bg = wireGeo(new THREE.SphereGeometry(1, 16, 12));
  var aP = inst("aP", N, 3, wg), aM = inst("aM", N, 3, wg); bg.setAttribute("aP", aP); bg.setAttribute("aM", aM);
  var FRAG = "varying vec3 n;varying float vL,vY;" + LIGHT + "void main(){float d=.45+.65*clamp(dot(normalize(n),normalize(L)),0.,1.);";
  var wires = new THREE.Mesh(wg, new THREE.ShaderMaterial({
    vertexShader: BEND + "varying vec3 n;varying float vL,vY;void main(){float y=position.y;vec3 b=bend(y);n=normal;vL=aM.z;vY=y;gl_Position=projectionMatrix*modelViewMatrix*vec4(b.x+position.x,y*aP.z,b.z+position.z,1.);}",
    fragmentShader: FRAG + "vec3 c=mix(vec3(.60,.66,.67),vec3(.97,.70,.34),vL*(.35+.65*vY));gl_FragColor=vec4(c*d,1.);}"
  }));
  var beads = new THREE.Mesh(bg, new THREE.ShaderMaterial({
    vertexShader: BEND + "varying vec3 n;varying float vL,vY;void main(){vec3 b=bend(1.);n=normal;vL=aM.z;vY=1.;vec4 m=modelViewMatrix*vec4(b+vec3(0.,aP.z,0.),1.);m.xyz+=(viewMatrix*vec4(position,0.)).xyz*(.075+.075*vL);gl_Position=projectionMatrix*m;}",
    fragmentShader: FRAG + "vec3 off=vec3(.50,.57,.59)*d;gl_FragColor=vec4(mix(off,vec3(1.,.86,.60)*(.82+.2*d),smoothstep(.05,.6,vL)),1.);}"
  }));
  wires.frustumCulled = beads.frustumCulled = false; wires.renderOrder = beads.renderOrder = 2; wires.material.transparent = beads.material.transparent = true; world.add(wires, beads);

  /* ---- camera: put the tray inside the free rectangle between the HUD and the controls ---- */
  var ppu = 40;
  function layout(W, H, r) {
    R.setSize(W, H, false);
    var tall = Math.max(0, Math.min(1, (1.9 - r.width / r.height) / .9)), pitch = .45 + .12 * tall, yaw = -.17, up = 1 + .9 * tall, P = new THREE.Vector3();
    world.scale.y = up;
    var pts = [[-5.3, 4.4 * up, 0], [5.3, 1.1, 0], [-5.3, -.2, NEAR], [5.3, -.2, NEAR], [-5.3, .5, -6], [5.3, .5, -6]], lo = 6, hi = 90, b, i;
    cam.clearViewOffset(); cam.aspect = r.width / r.height;
    function box(d, cy) {
      var t = new THREE.Vector3(0, cy, -.7);
      cam.position.set(t.x + d * Math.sin(yaw) * Math.cos(pitch), t.y + d * Math.sin(pitch), t.z + d * Math.cos(yaw) * Math.cos(pitch));
      cam.lookAt(t); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      var o = { l: 9, r: -9, b: 9, t: -9 };
      for (i = 0; i < pts.length; i++) { P.set(pts[i][0], pts[i][1], pts[i][2]).project(cam); o.l = Math.min(o.l, P.x); o.r = Math.max(o.r, P.x); o.b = Math.min(o.b, P.y); o.t = Math.max(o.t, P.y); }
      return o;
    }
    for (k = 0; k < 24; k++) { var m = (lo + hi) / 2; b = box(m, .9); if (b.r - b.l > 1.98 || b.t - b.b > 1.96) lo = m; else hi = m; }
    b = box(hi, .9);
    var ox = (b.l + b.r) / 4 * r.width, oy = -(b.b + .98) / 2 * r.height + Math.max(0, 1.96 - b.t + b.b) * .12 * r.height;   // centred sideways, resting near the controls
    cam.setViewOffset(r.width, r.height, -r.left + ox, -r.top + oy, W, H);
    var p0 = new THREE.Vector3(-5, 0, 0).project(cam), p1 = new THREE.Vector3(5, 0, 0).project(cam);
    ppu = (p1.x - p0.x) / 2 * W / XW;
    p0.set(-5.2, 0, NEAR).project(cam); p1.set(5.2, 0, NEAR).project(cam);
    return [(p0.x + 1) / 2 * W, (p1.x + 1) / 2 * W];                           // screen x of the tray's front corners
  }

  var ph = new Float32Array(LANES), wph = new Float32Array(NW), lit = new Float32Array(NW);
  /* S: sound now, c: share caught per bin, wp: wire positions, hear: 0..1 per wire, dark: lamps cut */
  function update(S, c, wp, hear, dark, dt) {
    var i, j, m = 0, t = reduce ? 0 : dt;
    for (j = 0; j < NB; j++) if (S[j] > m) m = S[j];
    for (i = 0; i < NW; i++) { lit[i] += ((dark ? 0 : hear[i]) - lit[i]) * (reduce ? 1 : Math.min(1, dt * 9)); wph[i] = (wph[i] + omega(wp[i]) * t) % 6.283185; }
    for (i = 0; i < LANES; i++) {
      var p = (i + .5) * NB / LANES - .5, x = X(p), g = 0;
      for (j = 0; j < NW; j++) { var d = X(wp[j]) - x; g += lit[j] * Math.exp(-d * d * 9); }
      ph[i] = (ph[i] + omega(p) * t) % 6.283185;
      lA.array[i * 4] = x; lA.array[i * 4 + 1] = at(S, p) / (m || 1); lA.array[i * 4 + 2] = at(c, p); lA.array[i * 4 + 3] = Math.min(1, g * .8);
      lB.array[i * 3 + 1] = ph[i];
    }
    for (i = 0; i < NW; i++) for (j = 0; j < ROWS; j++) {
      var n = (i * ROWS + j) * 3, zz = (j - (ROWS - 1) / 2) * .62 + ((i % 3) - 1) * .18, len = wireLen(wp[i]);
      aP.array[n] = X(wp[i]); aP.array[n + 1] = zz; aP.array[n + 2] = len;
      aM.array[n] = hear[i] * (.16 + .1 * len); aM.array[n + 1] = reduce ? 1.1 : wph[i] - zz * 1.2; aM.array[n + 2] = lit[i];
    }
    lA.needsUpdate = lB.needsUpdate = aP.needsUpdate = aM.needsUpdate = true;
    R.render(scene, cam);
  }
  return { layout: layout, update: update, pxPerBin: function () { return ppu * XW / (NB - 1); } };
};
