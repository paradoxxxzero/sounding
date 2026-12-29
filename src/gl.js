import { VERT, FRAG } from './shaders.js';

const UNIFORM_NAMES = [
  'u_resolution', 'u_time', 'u_spectrum',
  'u_bass', 'u_mid', 'u_treble', 'u_level',
  'u_beatStrength', 'u_beatAge', 'u_palette',
  'u_dropEnv', 'u_buildTension', 'u_calm', 'u_section',
];

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) throw new Error('WebGL2 is not supported by this browser');
    this.gl = gl;

    this.program = this._buildProgram(VERT, FRAG);
    gl.useProgram(this.program);

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    this.uniforms = {};
    for (const name of UNIFORM_NAMES) {
      this.uniforms[name] = gl.getUniformLocation(this.program, name);
    }

    // 1D spectrum texture (R8), uploaded every frame
    this.bins = 1024;
    this.spectrumTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.spectrumTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, this.bins, 1, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.uniforms.u_spectrum, 0);
  }

  _buildProgram(vsSrc, fsSrc) {
    const gl = this.gl;
    const compile = (type, src) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        const numbered = src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n');
        throw new Error(`Shader compile failed:\n${log}\n${numbered}`);
      }
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error('Program link failed: ' + gl.getProgramInfoLog(program));
    }
    return program;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  render(features, time, palette) {
    const gl = this.gl;
    this.resize();
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.spectrumTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.bins, 1, gl.RED, gl.UNSIGNED_BYTE, features.spectrum);

    const u = this.uniforms;
    gl.uniform2f(u.u_resolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.u_time, time);
    gl.uniform1f(u.u_bass, features.bass);
    gl.uniform1f(u.u_mid, features.mid);
    gl.uniform1f(u.u_treble, features.treble);
    gl.uniform1f(u.u_level, features.level);
    gl.uniform1f(u.u_beatStrength, features.beatStrength);
    gl.uniform1f(u.u_beatAge, features.beatAge);
    gl.uniform1i(u.u_palette, palette);
    gl.uniform1f(u.u_dropEnv, features.dropEnv);
    gl.uniform1f(u.u_buildTension, features.buildTension);
    gl.uniform1f(u.u_calm, features.calm);
    const sectionMap = { groove: 0, build: 1, drop: 2, breakdown: 3 };
    gl.uniform1f(u.u_section, sectionMap[features.section] || 0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}