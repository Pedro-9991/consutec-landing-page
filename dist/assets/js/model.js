// Renderizador da geometria compacta do C. O pôster permanece até o primeiro desenho.
// A malha vem de assets/marca/c-malha.js (18.000 triângulos e textura WebP 1024 px);
// o GLB original não é carregado pela página.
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
  script.onload = async () => {
    const mesh = window.consutecMesh;
    delete window.consutecMesh;
    if (!mesh || !mesh.uv || !mesh.texture || gl.isContextLost()) { onFallback(); return; }

    const img = new Image();
    img.src = mesh.texture;
    try { await img.decode(); } catch { onFallback(); return; }
    if (gl.isContextLost()) { onFallback(); return; }

    const program = gl.createProgram();
    function shader(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec3 position, normal;
      attribute vec2 uv;
      uniform vec2 angles;
      uniform float zoom;
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        float cy=cos(angles.x), sy=sin(angles.x), cx=cos(angles.y), sx=sin(angles.y);
        mat3 turn=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
        mat3 tilt=mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
        vec3 p=tilt*turn*position;
        vNormal=tilt*turn*normal;
        vUv=uv;
        gl_Position=vec4(p.xy*zoom, -p.z*.5, 1.-p.z*.09);
      }`);
    // Luz de estúdio com textura mapeada: preserva filetes prateados, arestas das colunas e transição vermelho/vinho.
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      uniform vec3 light;
      uniform sampler2D map;
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vec3 n=normalize(vNormal);
        vec3 l=normalize(light);
        float diffuse=clamp(dot(n,l),-.35,1.);
        float spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),42.);
        float rim=pow(1.-max(n.z,0.),3.);
        vec3 base=texture2D(map, vUv).rgb;
        vec3 tint=base*(.80+.30*diffuse)+vec3(.10,.09,.085)*spec+vec3(.07,.02,.015)*rim;
        gl_FragColor=vec4(tint,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { onFallback(); return; }
    gl.useProgram(program);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

    function bytes(value) { return Uint8Array.from(atob(value), ch => ch.charCodeAt(0)); }
    for (const [name, size, type] of [['position', 3, gl.SHORT], ['normal', 3, gl.BYTE], ['uv', 2, gl.UNSIGNED_SHORT]]) {
      const location = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, bytes(mesh[name]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, type, true, 0, 0);
    }
    const indices = bytes(mesh.indices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    const angles = gl.getUniformLocation(program, 'angles');
    const zoom = gl.getUniformLocation(program, 'zoom');
    const light = gl.getUniformLocation(program, 'light');
    const mapLoc = gl.getUniformLocation(program, 'map');
    gl.uniform1i(mapLoc, 0);
    onReady((yaw, pitch, scale, lightX = 0, lightY = 0) => {
      const dpr = Math.min(Math.max(devicePixelRatio || 1, 1.5), 2);
      const size = Math.max(1, Math.min(1600, Math.round(canvas.clientWidth * dpr)));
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
