// Renderizador da geometria compacta do C. O pôster permanece até o primeiro desenho.
function loadConsutecModel(canvas, onReady, onFallback) {
  const gl = canvas.getContext('webgl', {alpha: true, antialias: true, powerPreference: 'low-power'});
  if (!gl) return;
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    onFallback();
  });
  const script = document.createElement('script');
  script.src = 'assets/marca/c-malha.js';
  script.onload = () => {
    const mesh = window.consutecMesh;
    delete window.consutecMesh;
    if (!mesh || gl.isContextLost()) return;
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
      varying vec3 tint;
      void main() {
        float cy=cos(angles.x), sy=sin(angles.x), cx=cos(angles.y), sx=sin(angles.y);
        mat3 turn=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
        mat3 tilt=mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
        vec3 p=tilt*turn*position;
        vec3 n=normalize(tilt*turn*normal);
        float diffuse=clamp(dot(n,normalize(vec3(-.43,.50,.74))),-.40,1.);
        tint=color*(.82+.24*diffuse)+vec3(.045)*pow(max(diffuse,0.),12.);
        gl_Position=vec4(p.xy*zoom, -p.z*.5, 1.-p.z*.09);
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec3 tint;
      void main() { gl_FragColor=vec4(tint,1.); }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    function bytes(value) { return Uint8Array.from(atob(value), ch => ch.charCodeAt(0)); }
    for (const [name,type] of [['position',gl.SHORT],['normal',gl.BYTE],['color',gl.UNSIGNED_BYTE]]) {
      const location=gl.getAttribLocation(program,name);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,bytes(mesh[name]),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location,3,type,true,0,0);
    }
    const indices=bytes(mesh.indices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    const angles=gl.getUniformLocation(program,'angles');
    const zoom=gl.getUniformLocation(program,'zoom');
    onReady((yaw, pitch, scale) => {
      const size=Math.max(1,Math.min(820,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))));
      if (canvas.width!==size || canvas.height!==size) {
        canvas.width=canvas.height=size;
        gl.viewport(0,0,size,size);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angles,yaw*Math.PI/180,pitch*Math.PI/180);
      gl.uniform1f(zoom,scale);
      gl.drawElements(gl.TRIANGLES,indices.byteLength/2,gl.UNSIGNED_SHORT,0);
    });
  };
  document.head.append(script);
}
