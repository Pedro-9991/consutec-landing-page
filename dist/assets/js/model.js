// Renderizador da geometria compacta do C. O pôster permanece até o primeiro desenho.
// A malha vem de assets/marca/c-malha.js (13.784 triângulos); o GLB original não é carregado.
function loadConsutecModel(canvas, onReady, onFallback) {
  const gl = canvas.getContext('webgl', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power'});
  if (!gl) { onFallback(); return; }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    onFallback();
  });
  const script = document.createElement('script');
  script.src = 'assets/marca/c-malha.js';
  script.onerror = onFallback;
  script.onload = () => {
    const mesh = window.consutecMesh;
    delete window.consutecMesh;
    if (!mesh || gl.isContextLost()) { onFallback(); return; }
    const program = gl.createProgram();
    function shader(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec3 position, normal, color;
      uniform vec2 angles;
      uniform float zoom;
      varying vec3 vColor;
      varying vec3 vNormal;
      void main() {
        float cy=cos(angles.x), sy=sin(angles.x), cx=cos(angles.y), sx=sin(angles.y);
        mat3 turn=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
        mat3 tilt=mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
        vec3 p=tilt*turn*position;
        vNormal=tilt*turn*normal;
        vColor=color;
        gl_Position=vec4(p.xy*zoom, -p.z*.5, 1.-p.z*.09);
      }`);
    // Luz de estúdio: uma principal que acompanha levemente o ponteiro, brilho especular
    // curto e um contorno quente que separa a peça do fundo branco.
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      uniform vec3 light;
      varying vec3 vColor;
      varying vec3 vNormal;
      void main() {
        vec3 n=normalize(vNormal);
        vec3 l=normalize(light);
        float diffuse=clamp(dot(n,l),-.35,1.);
        float spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),42.);
        float rim=pow(1.-max(n.z,0.),3.);
        vec3 tint=vColor*(.80+.30*diffuse)+vec3(.10,.09,.085)*spec+vec3(.07,.02,.015)*rim;
        gl_FragColor=vec4(tint,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { onFallback(); return; }
    gl.useProgram(program);
    function bytes(value) { return Uint8Array.from(atob(value), ch => ch.charCodeAt(0)); }
    for (const [name, type] of [['position', gl.SHORT], ['normal', gl.BYTE], ['color', gl.UNSIGNED_BYTE]]) {
      const location = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, bytes(mesh[name]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 3, type, true, 0, 0);
    }
    const indices = bytes(mesh.indices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    const angles = gl.getUniformLocation(program, 'angles');
    const zoom = gl.getUniformLocation(program, 'zoom');
    const light = gl.getUniformLocation(program, 'light');
    onReady((yaw, pitch, scale, lightX = 0, lightY = 0) => {
      const size = Math.max(1, Math.min(1600, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2))));
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = canvas.height = size;
        gl.viewport(0, 0, size, size);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angles, yaw * Math.PI / 180, pitch * Math.PI / 180);
      gl.uniform1f(zoom, scale);
      gl.uniform3f(light, -.45 + lightX * .35, .52 - lightY * .3, .74);
      gl.drawElements(gl.TRIANGLES, indices.byteLength / 2, gl.UNSIGNED_SHORT, 0);
    });
  };
  document.head.append(script);
}
