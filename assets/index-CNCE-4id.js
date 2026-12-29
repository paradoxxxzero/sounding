(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var h=.3,y=.75,O=.015,A=Math.round(.45/O),i=.35,a=.1,o=.05,s=1.5,c=12,l=8,u=.02,d=.045,f=-.06,p=.07,m=4,ee=3,te=.9,e=class{constructor(){this.ctx=null,this.buffer=null,this.source=null,this.playing=!1,this.loop=!1,this.offset=0,this.startedAt=0,this.volume=.8,this.fftSize=2048,this.freqData=null,this.timeData=null,this.bass=0,this.mid=0,this.treble=0,this.level=0,this.spectrumFade=0,this.spectrum=new Uint8Array(this.fftSize/2),this.rawRender=new Uint8Array(this.fftSize/2),this._now=0,this.sensitivityK=2.2,this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10,this.fluxHist=[],this.prevSpectrum=new Uint8Array(this.fftSize/2),this.rawSpectrum=new Uint8Array(this.fftSize/2),this.fluxWeights=null,this.onsetTimes=[],this.beatTimes=[],this.ioiHist=new Float32Array(A),this._ioiSmooth=new Float32Array(A),this._foldedIOIs=[],this.tempo=null,this.tempoConf=0,this.gridNext=null,this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`,this.systemActive=!1,this.systemStream=null,this.systemSource=null,this.micActive=!1,this.micStream=null,this.micSource=null}ensureContext(){this.ctx||(this.ctx=new(window.AudioContext||window.webkitAudioContext),this.gain=this.ctx.createGain(),this.gain.gain.value=this.volume,this.mute=this.ctx.createGain(),this.mute.gain.value=0,this.mute.connect(this.ctx.destination),this.analyser=this.ctx.createAnalyser(),this.analyser.fftSize=this.fftSize,this.analyser.smoothingTimeConstant=.78,this.analyser.minDecibels=-100,this.analyser.maxDecibels=0,this.analyser.connect(this.mute),this.analyserFast=this.ctx.createAnalyser(),this.analyserFast.fftSize=this.fftSize,this.analyserFast.smoothingTimeConstant=.25,this.analyserFast.connect(this.mute),this.gain.connect(this.ctx.destination),this.gain.connect(this.analyser),this.gain.connect(this.analyserFast),this.freqData=new Uint8Array(this.analyser.frequencyBinCount),this.freqDataFast=new Uint8Array(this.analyserFast.frequencyBinCount),this.timeData=new Uint8Array(this.fftSize),this.computeFluxWeights()),this.ctx.state===`suspended`&&this.ctx.resume()}computeFluxWeights(){let e=this.fftSize/2,t=Math.min(16e3,this.ctx.sampleRate*.45)/30;this.fluxWeights=new Float32Array(e);for(let n=0;n<e;n++){let r=30*t**+((n+.5)/e);this.fluxWeights[n]=1/(1+(r/550)**2)}}async loadArrayBuffer(e){this.ensureContext(),this.stopSource(),this.buffer=await this.ctx.decodeAudioData(e),this.offset=0,this.resetBeatState(),this.play()}play(){if(!this.buffer)return;this.ensureContext(),this.stopSource();let e=this.ctx.createBufferSource();e.buffer=this.buffer,e.loop=this.loop,e.connect(this.gain),e.onended=()=>{this.source===e&&!this.loop&&(this.playing=!1,this.offset=0,this.source=null)};let t=Math.min(this.offset,this.buffer.duration);e.start(0,t),this.source=e,this.startedAt=this.ctx.currentTime-t,this.playing=!0}pause(){this.playing&&=(this.offset=this.currentTime,this.stopSource(),!1)}stopSource(){if(this.source){this.source.onended=null;try{this.source.stop()}catch{}this.source.disconnect(),this.source=null}}toggle(){this.playing?this.pause():this.play()}seek(e){this.buffer&&(this.resetBeatState(),e=Math.max(0,Math.min(e,this.buffer.duration-.01)),this.playing?(this.offset=e,this.play()):this.offset=e)}setVolume(e){this.volume=e,this.gain&&this.gain.gain.setTargetAtTime(e,this.ctx.currentTime,.02)}setLoop(e){this.loop=e,this.source&&(this.source.loop=e)}setSensitivity(e){this.sensitivityK=e}resetBeatState(){this.onsetTimes.length=0,this.beatTimes.length=0,this.ioiHist.fill(0),this.tempo=null,this.tempoConf=0,this.gridNext=null,this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}updateTempo(){let e=this.onsetTimes;if(this.tempoConf=0,e.length<6){this.gridNext=null;return}let t=this.ioiHist;t.fill(0);let n=this._foldedIOIs;n.length=0;let r=0;for(let i=1;i<e.length;i++){let a=e[i]-e[i-1];for(;a>y;)a/=2;for(;a<h;)a*=2;let o=Math.floor((a-h)/O);o>=0&&o<A&&(t[o]++,r++,n.push(a))}if(r<5){this.gridNext=null;return}let a=this._ioiSmooth,s=0,c=-1;for(let e=0;e<A;e++){let n=e=>e<0||e>=A?0:t[e];a[e]=n(e-2)+2*n(e-1)+3*n(e)+2*n(e+1)+n(e+2),a[e]>c&&(c=a[e],s=e)}if(this.tempoConf=c/(3*r),this.tempoConf<i){this.gridNext=null;return}let l=h+(s+.5)*O,u=0,d=0;for(let e of n)Math.abs(e-l)<=o&&(u+=e,d++);let f=d>=3?u/d:l,p=this.tempo===null||Math.abs(f-this.tempo)/this.tempo>.12;p&&(this.tempo=f),(p||this.gridNext===null)&&(this.gridNext=e[e.length-1]+this.tempo)}async findSystemDevice(){let e=e=>e.find(e=>e.kind===`audioinput`&&/loopback/i.test(e.label)),t=await navigator.mediaDevices.enumerateDevices(),n=e(t);if(!n&&t.some(e=>e.kind===`audioinput`&&e.label===``)){try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(e=>e.stop())}catch{return null}t=await navigator.mediaDevices.enumerateDevices(),n=e(t)}return n||null}async startSystemAudio(e){this.ensureContext();let t=await navigator.mediaDevices.getUserMedia({audio:{...e?{deviceId:{exact:e}}:{},echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});return this.systemStream=t,this.systemSource=this.ctx.createMediaStreamSource(t),this.systemSource.connect(this.analyser),this.systemSource.connect(this.analyserFast),this.systemActive=!0,t}stopSystemAudio(){this.systemSource&&=(this.systemSource.disconnect(),null),this.systemStream&&=(this.systemStream.getTracks().forEach(e=>e.stop()),null),this.systemActive=!1}async startMic(){this.ensureContext();let e=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});return this.micStream=e,this.micSource=this.ctx.createMediaStreamSource(e),this.micSource.connect(this.analyser),this.micSource.connect(this.analyserFast),this.micActive=!0,e}stopMic(){this.micSource&&=(this.micSource.disconnect(),null),this.micStream&&=(this.micStream.getTracks().forEach(e=>e.stop()),null),this.micActive=!1}get currentTime(){return this.ctx?this.playing?this.ctx.currentTime-this.startedAt:this.offset:0}get duration(){return this.buffer?this.buffer.duration:0}bandAvg(e,t,n,r){let i=Math.max(1,Math.floor(t/r)),a=Math.min(e.length-1,Math.ceil(n/r)),o=0;for(let t=i;t<=a;t++)o+=e[t];return o/((a-i+1)*255)}resampleLog(e,t){let n=t.length,r=this.ctx.sampleRate/this.fftSize,i=Math.min(16e3,this.ctx.sampleRate*.45)/30,a=e.length;for(let o=0;o<n;o++){let s=30*i**+(o/n),c=30*i**+((o+1)/n),l=Math.max(0,Math.min(a-1,Math.floor(s/r))),u=Math.max(l+1,Math.min(a,Math.ceil(c/r))),d=0;for(let t=l;t<u;t++)d+=e[t];t[o]=d/(u-l)}}update(e){this._now+=e;let t=this._now;if(this.analyser&&(this.playing||this.systemActive||this.micActive)){this.analyser.getByteFrequencyData(this.freqData),this.analyser.getByteTimeDomainData(this.timeData);let n=this.ctx.sampleRate/this.fftSize,r=this.bandAvg(this.freqData,20,250,n),o=this.bandAvg(this.freqData,250,2e3,n),h=this.bandAvg(this.freqData,2e3,1e4,n),g=0;for(let e=0;e<this.timeData.length;e++){let t=(this.timeData[e]-128)/128;g+=t*t}let _=Math.min(1,Math.sqrt(g/this.timeData.length)*1.4),v=1-Math.exp(-e*14);this.bass+=(r-this.bass)*v,this.mid+=(o-this.mid)*v,this.treble+=(h-this.treble)*v,this.level+=(_-this.level)*(1-Math.exp(-e*8)),this.spectrumFade+=(1-this.spectrumFade)*(1-Math.exp(-e*6)),this.resampleLog(this.freqData,this.rawRender);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]=this.rawRender[e]*this.spectrumFade;this.analyserFast.getByteFrequencyData(this.freqDataFast),this.resampleLog(this.freqDataFast,this.rawSpectrum);let y=0;for(let e=0;e<this.rawSpectrum.length;e++){let t=this.rawSpectrum[e]-this.prevSpectrum[e];t>0&&(y+=this.fluxWeights[e]*t)}if(y/=this.rawSpectrum.length*255,this.prevSpectrum.set(this.rawSpectrum),this.fluxHist.push(y),this.fluxHist.length>90&&this.fluxHist.shift(),this.sensitivityK!==null&&t-this.lastBeatAt>.3){let e=this.fluxHist.length,n=Array.from(this.fluxHist).sort((e,t)=>e-t)[e>>1],r=1.4826*Array.from(this.fluxHist,e=>Math.abs(e-n)).sort((e,t)=>e-t)[e>>1]+.002,i=n+this.sensitivityK*r+.003;if(e>=20&&y>i&&y>.01){this.lastBeatAt=t;let e=Math.max(0,(y-i)/(i+.01));if(this.beatStrength=Math.min(1,.3+.7*e),this.beatAge=0,this.beatCount++,this.beatTimes.push(t),this.beatTimes.length>64&&this.beatTimes.shift(),this.onsetTimes.push(t),this.onsetTimes.length>24&&this.onsetTimes.shift(),this.updateTempo(),this.gridNext!==null){let e=Math.round((t-this.gridNext)/this.tempo),n=this.gridNext+e*this.tempo;Math.abs(t-n)<a&&(this.gridNext=n+this.tempo)}}}this.gridNext!==null&&this.tempoConf>=i&&this.level>.04&&(t-this.gridNext>2*this.tempo?this.gridNext=t+this.tempo:t>=this.gridNext&&(t-this.lastBeatAt>.3&&(this.lastBeatAt=this.gridNext,this.beatStrength=.25+.35*this.tempoConf,this.beatAge=0,this.beatCount++,this.beatTimes.push(this.gridNext),this.beatTimes.length>64&&this.beatTimes.shift()),this.gridNext+=this.tempo)),this.gridNext!==null&&this.onsetTimes.length&&t-this.onsetTimes[this.onsetTimes.length-1]>4&&(this.gridNext=null,this.tempoConf=0),this.sectionTime+=e,this.eShort+=(this.level-this.eShort)*(1-Math.exp(-e/s)),this.eSlow+=(this.level-this.eSlow)*(1-Math.exp(-e/c));let b=this.eShort-this.eSlow,x=e>0?(b-this.prevGap)/e:0;if(this.gapRate+=(x-this.gapRate)*(1-Math.exp(-e/.5)),this.gapRateSlow+=(x-this.gapRateSlow)*(1-Math.exp(-e/3.5)),this.prevGap=b,this.dropEnv*=Math.exp(-e/te),this.dropHold>0&&(this.dropHold-=e),this.sectionTime>l){if(this.eShort>p&&this.gapRate>u&&t-this.lastDropAt>m&&(this.lastDropAt=t,this.dropEnv=1,this.dropHold=ee,this.buildTension=0,this.calm=0),this.dropHold>0)this.section=`drop`;else if(b<f)this.section=`breakdown`,this.calm=Math.min(1,this.calm+e*.3),this.buildTension=Math.max(0,this.buildTension-e*.7);else if(this.eShort>p){let n=t-this.lastDropAt>m,r=b>d&&this.gapRateSlow>-.002&&n;this.buildTension=r?Math.min(1,this.buildTension+e*.4):Math.max(0,this.buildTension-e*.7),this.section=this.buildTension>(this.section===`build`?.15:.45)?`build`:`groove`,this.calm=Math.max(0,this.calm-e*.7)}else this.section=`groove`,this.buildTension=Math.max(0,this.buildTension-e*.7),this.calm=Math.max(0,this.calm-e*.7)}else this.section=`groove`}else{let t=Math.exp(-e*3);this.bass*=t,this.mid*=t,this.treble*=t,this.level*=t,this.spectrumFade*=Math.exp(-e*2);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]*=this.spectrumFade;this.fluxHist.length=0,this.prevSpectrum.fill(0),this.resetBeatState(),this.beatStrength*=Math.exp(-e*4)}return this.beatAge=Math.min(this.beatAge+e,10),{spectrum:this.spectrum,bass:this.bass,mid:this.mid,treble:this.treble,level:this.level,beatStrength:this.beatStrength,beatAge:this.beatAge,dropEnv:this.dropEnv,buildTension:this.buildTension,calm:this.calm,section:this.section}}},g=`#version 300 es
void main() {
  vec2 pos;
  if (gl_VertexID == 0)      pos = vec2(-1.0, -1.0);
  else if (gl_VertexID == 1) pos = vec2(3.0, -1.0);
  else                       pos = vec2(-1.0, 3.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}
`,_=`#version 300 es
precision highp float;

uniform vec2      u_resolution;
uniform float     u_time;
uniform sampler2D u_spectrum;  // 1024x1 R8, bass -> treble
uniform float     u_bass;      // 0..1 smoothed band energies
uniform float     u_mid;
uniform float     u_treble;
uniform float     u_level;     // 0..1 overall RMS
uniform float     u_beatStrength;  // strength of the last beat (0..1)
uniform float     u_beatAge;       // seconds since last beat
uniform int       u_palette;
uniform float     u_dropEnv;       // drop impact envelope (0..1, decays fast)
uniform float     u_buildTension;  // build-up tension (0..1, charges slowly)
uniform float     u_calm;          // breakdown calm (0..1, high = quiet section)
uniform float     u_section;       // 0=groove, 1=build, 2=drop, 3=breakdown

out vec4 outColor;

const float PI  = 3.14159265359;
const float TAU = 6.28318530718;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

vec3 palette(float t) {
  vec3 a = vec3(0.5);
  vec3 b = vec3(0.5);
  vec3 c = vec3(1.0);
  vec3 d = vec3(0.00, 0.33, 0.67);
  if (u_palette == 1)      { c = vec3(1.0, 1.0, 1.0); d = vec3(0.00, 0.10, 0.20); }
  else if (u_palette == 2) { c = vec3(1.0, 0.7, 0.4); d = vec3(0.00, 0.15, 0.20); }
  else if (u_palette == 3) { c = vec3(1.0, 1.0, 0.5); d = vec3(0.80, 0.90, 0.30); }
  return a + b * cos(TAU * (c * t + d));
}

// Per-effect beat envelope: last beat's strength decaying at its own rate.
float beatEnv(float rate) {
  return u_beatStrength * exp(-u_beatAge * rate);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // beat zoom punch + build tension contraction
  float punch = beatEnv(9.0);
  float buildZoom = 1.0 - 0.08 * u_buildTension;  // subtle zoom-in during build
  vec2 p = uv * (1.0 - 0.10 * punch) * buildZoom;

  float r   = length(p);
  float ang = atan(p.x, p.y);   // 0 at top, +-PI at bottom
  float a01 = abs(ang) / PI;    // 0 top -> 1 bottom, mirrored

  // ---------- background plasma ----------
  vec2 q = p * 2.2;
  float rot = u_time * 0.04;
  float cs = cos(rot), sn = sin(rot);
  q = mat2(cs, -sn, sn, cs) * q;
  vec2 warp = vec2(
    fbm(q + vec2(0.0, u_time * 0.10)),
    fbm(q + vec2(5.2, 1.3) - vec2(u_time * 0.08, 0.0))
  );
  float n = fbm(q + 1.2 * warp + u_treble * 0.5);

  vec3 col = palette(n * 1.4 + u_time * 0.015) * (0.05 + 0.20 * u_level + 0.10 * u_mid);
  col *= 0.15 + 0.85 * (1.0 - smoothstep(0.2, 2.0, r));

  // ---------- radial spectrum bars (ring layout) ----------
  float segs   = 48.0;
  float segIdx = min(floor(a01 * segs), segs - 1.0);
  float segF   = fract(a01 * segs);
  float binNorm = 1.0 - (segIdx + 0.5) / segs;   // log-freq texture: bass bottom, treble top
  float spec = texture(u_spectrum, vec2(binNorm, 0.5)).r;

  float kick = beatEnv(7.0);
  float inner  = 0.30;
  float barLen = inner + 0.04 + 0.52 * spec + 0.045 * kick;
  float d = r - barLen;
  float radial = (1.0 - smoothstep(-0.012, 0.03, d)) * smoothstep(inner - 0.03, inner + 0.02, r);
  float dc = abs(segF - 0.5) * 2.0;
  float lateral = 1.0 - smoothstep(0.60, 0.88, dc);
  float bars = radial * lateral;

  vec3 barCol = palette(0.15 + spec * 0.7 + u_time * 0.02);
  col += bars * barCol * (0.5 + 0.9 * spec + 0.8 * kick);

  // glow trailing the bars
  col += 0.12 * spec * exp(-max(d, 0.0) * 4.0) * lateral * smoothstep(inner - 0.05, inner + 0.05, r) * palette(0.5 + spec);

  // thin ring at the bar base
  float ringLine = exp(-abs(r - inner) * 80.0);
  col += ringLine * palette(0.55 + u_time * 0.03) * (0.20 + 0.40 * u_level + 0.50 * beatEnv(10.0));

  // ---------- center core ----------
  float coreBeat = beatEnv(8.0);
  float core = exp(-r * (13.0 - 5.5 * u_bass - 3.5 * coreBeat));
  col += core * (0.08 + 0.38 * u_bass + 0.25 * coreBeat) * (palette(0.6 + u_time * 0.05) * 0.6 + vec3(0.22));

  // ---------- beat shockwave (fast bright + slow wide) ----------
  float w1 = exp(-abs(r - u_beatAge * 2.4) * 30.0) * exp(-u_beatAge * 4.0);
  float w2 = exp(-abs(r - u_beatAge * 1.3) * 14.0) * exp(-u_beatAge * 2.2);
  col += (w1 * 0.55 + w2 * 0.30) * u_beatStrength * vec3(0.65, 0.80, 1.0);

  // ---------- drop impact shockwave ----------
  float dropWave = exp(-r * 3.0) * u_dropEnv;
  col += dropWave * vec3(1.0, 0.95, 0.9) * 0.8;

  // ---------- post ----------
  col *= 1.0 + 0.30 * beatEnv(13.0);                            // beat flash
  col *= 1.0 + 0.60 * u_dropEnv;                                // drop flash
  col *= 1.0 - 0.40 * u_calm;                                   // breakdown dim
  col *= 1.0 - 0.50 * smoothstep(0.50, 1.60, r);               // vignette
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.025;  // grain
  col = col / (1.0 + 0.55 * col);                              // soft tonemap
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  outColor = vec4(col, 1.0);
}
`,v=[`u_resolution`,`u_time`,`u_spectrum`,`u_bass`,`u_mid`,`u_treble`,`u_level`,`u_beatStrength`,`u_beatAge`,`u_palette`,`u_dropEnv`,`u_buildTension`,`u_calm`,`u_section`],t=class{constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1});if(!t)throw Error(`WebGL2 is not supported by this browser`);this.gl=t,this.program=this._buildProgram(g,_),t.useProgram(this.program),this.vao=t.createVertexArray(),t.bindVertexArray(this.vao),this.uniforms={};for(let e of v)this.uniforms[e]=t.getUniformLocation(this.program,e);this.bins=1024,this.spectrumTex=t.createTexture(),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.spectrumTex),t.texImage2D(t.TEXTURE_2D,0,t.R8,this.bins,1,0,t.RED,t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.uniform1i(this.uniforms.u_spectrum,0)}_buildProgram(e,t){let n=this.gl,r=(e,t)=>{let r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS)){let e=n.getShaderInfoLog(r),i=t.split(`
`).map((e,t)=>`${t+1}: ${e}`).join(`
`);throw Error(`Shader compile failed:
${e}
${i}`)}return r},i=n.createProgram();if(n.attachShader(i,r(n.VERTEX_SHADER,e)),n.attachShader(i,r(n.FRAGMENT_SHADER,t)),n.linkProgram(i),!n.getProgramParameter(i,n.LINK_STATUS))throw Error(`Program link failed: `+n.getProgramInfoLog(i));return i}resize(){let e=Math.min(window.devicePixelRatio||1,2),t=Math.round(this.canvas.clientWidth*e),n=Math.round(this.canvas.clientHeight*e);(this.canvas.width!==t||this.canvas.height!==n)&&(this.canvas.width=t,this.canvas.height=n)}render(e,t,n){let r=this.gl;this.resize(),r.viewport(0,0,this.canvas.width,this.canvas.height),r.useProgram(this.program),r.bindVertexArray(this.vao),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.spectrumTex),r.texSubImage2D(r.TEXTURE_2D,0,0,0,this.bins,1,r.RED,r.UNSIGNED_BYTE,e.spectrum);let i=this.uniforms;r.uniform2f(i.u_resolution,this.canvas.width,this.canvas.height),r.uniform1f(i.u_time,t),r.uniform1f(i.u_bass,e.bass),r.uniform1f(i.u_mid,e.mid),r.uniform1f(i.u_treble,e.treble),r.uniform1f(i.u_level,e.level),r.uniform1f(i.u_beatStrength,e.beatStrength),r.uniform1f(i.u_beatAge,e.beatAge),r.uniform1i(i.u_palette,n),r.uniform1f(i.u_dropEnv,e.dropEnv),r.uniform1f(i.u_buildTension,e.buildTension),r.uniform1f(i.u_calm,e.calm),r.uniform1f(i.u_section,{groove:0,build:1,drop:2,breakdown:3}[e.section]||0),r.drawArrays(r.TRIANGLES,0,3)}},b=new URL(`test_track-CFOgWxm-.wav`,import.meta.url).href,x=new t(document.getElementById(`glcanvas`)),S=new e;window.__sounding={audio:S,renderer:x};var C=document.getElementById(`play`),w=document.getElementById(`seek`),T=document.getElementById(`time`),E=document.getElementById(`vol`),D=document.getElementById(`loop`),n=document.getElementById(`palette`),k=document.getElementById(`demo`),r=document.getElementById(`file`),j=document.getElementById(`file-input`),M=document.getElementById(`system`),N=document.getElementById(`mic`),P=document.getElementById(`beat`),F=document.getElementById(`section`),I=document.getElementById(`fs`),L=document.getElementById(`hint`),R=document.getElementById(`drop-overlay`),z=document.getElementById(`controls`),ne=4,B=0;function V(e){if(!isFinite(e)||e<0)return`0:00`;let t=Math.floor(e/60),n=Math.floor(e%60);return`${t}:${String(n).padStart(2,`0`)}`}async function H(e){let t=await e.arrayBuffer();await S.loadArrayBuffer(t),L.hidden=!0}r.addEventListener(`click`,()=>j.click()),j.addEventListener(`change`,()=>{j.files[0]&&H(j.files[0])}),k.addEventListener(`click`,async()=>{k.disabled=!0,k.textContent=`…`;try{let e=await fetch(b);if(!e.ok)throw Error(`HTTP ${e.status}`);await S.loadArrayBuffer(await e.arrayBuffer()),L.hidden=!0}catch(e){console.error(`demo track failed to load:`,e),k.textContent=`demo ✗`}finally{k.disabled=!1,k.textContent===`…`&&(k.textContent=`demo`)}}),M.addEventListener(`click`,async()=>{if(S.systemActive)S.stopSystemAudio();else try{let e=await S.findSystemDevice();if(!e){alert(`System audio loopback not found.

Run tools/system_audio.sh first, then try again.`);return}await S.startSystemAudio(e.deviceId),L.hidden=!0}catch(e){console.error(`system audio capture failed:`,e),alert(`Could not capture system audio: `+e.message)}}),N.addEventListener(`click`,async()=>{if(S.micActive)S.stopMic();else try{await S.startMic(),L.hidden=!0}catch(e){console.error(`microphone capture failed:`,e),alert(`Could not access microphone: `+e.message)}});var U=[{label:`beat off`,k:null},{label:`beat lo`,k:3},{label:`beat med`,k:2.2},{label:`beat hi`,k:1.4}],W=2;function G(){let e=U[W];S.setSensitivity(e.k),P.textContent=e.label}P.addEventListener(`click`,()=>{W=(W+1)%U.length,G()}),G();var K=0;window.addEventListener(`dragenter`,e=>{e.preventDefault(),K++,R.classList.add(`active`)}),window.addEventListener(`dragover`,e=>e.preventDefault()),window.addEventListener(`dragleave`,()=>{--K<=0&&(K=0,R.classList.remove(`active`))}),window.addEventListener(`drop`,e=>{e.preventDefault(),K=0,R.classList.remove(`active`);let t=e.dataTransfer.files[0];t&&H(t)}),C.addEventListener(`click`,()=>S.toggle()),D.addEventListener(`click`,()=>{S.setLoop(!S.loop),D.classList.toggle(`active`,S.loop)}),E.addEventListener(`input`,()=>S.setVolume(parseFloat(E.value)));var q=!1;function J(){B=(B+1)%ne}function Y(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}w.addEventListener(`pointerdown`,()=>{q=!0}),window.addEventListener(`pointerup`,()=>{q=!1}),w.addEventListener(`input`,()=>{S.duration&&S.seek(parseFloat(w.value))}),n.addEventListener(`click`,J),I.addEventListener(`click`,Y),window.addEventListener(`keydown`,e=>{e.target instanceof HTMLButtonElement||e.target instanceof HTMLInputElement||(e.code===`Space`?(e.preventDefault(),S.toggle()):e.key===`f`?Y():e.key===`p`?J():e.key===`b`&&(W=(W+1)%U.length,G()))});var X;function Z(){z.classList.remove(`idle`),clearTimeout(X),X=setTimeout(()=>z.classList.add(`idle`),3e3)}window.addEventListener(`mousemove`,Z),window.addEventListener(`keydown`,Z),Z();var Q=performance.now()/1e3;function $(){let e=performance.now()/1e3,t=Math.min(.05,e-Q);Q=e;let n=S.update(t);if(x.render(n,e,B),C.textContent=S.playing?`⏸`:`⏵`,M.classList.toggle(`active`,S.systemActive),N.classList.toggle(`active`,S.micActive),S.duration>0){Math.abs(parseFloat(w.max)-S.duration)>.5&&(w.max=S.duration),q||(w.value=S.currentTime);let e=S.tempo===null?``:` · ${Math.round(60/S.tempo)}`;T.textContent=`${V(S.currentTime)} / ${V(S.duration)}${e}`}F.textContent=S.section,requestAnimationFrame($)}requestAnimationFrame($);