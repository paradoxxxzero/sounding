(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var rn=class{constructor(){this._listeners=new Map}on(e,t){let n=this._listeners.get(e);return n||(n=new Set,this._listeners.set(e,n)),n.add(t),this}off(e,t){let n=this._listeners.get(e);return n&&n.delete(t),this}once(e,t){let n=r=>{this.off(e,n),t(r)};return this.on(e,n)}emit(e,t){let n=this._listeners.get(e);if(n)for(let e of n)e(t);return this}removeAllListeners(e){return e?this._listeners.delete(e):this._listeners.clear(),this}},on=class{constructor({fftSize:e=2048,volume:t=.8}={}){this.fftSize=e,this.volume=t,this.ctx=null,this.gain=null,this.mute=null,this.analyser=null,this.analyserFast=null,this.freqData=null,this.freqDataFast=null,this.timeData=null}ensureContext(){this.ctx||(this.ctx=new(window.AudioContext||window.webkitAudioContext),this.gain=this.ctx.createGain(),this.gain.gain.value=this.volume,this.mute=this.ctx.createGain(),this.mute.gain.value=0,this.mute.connect(this.ctx.destination),this.analyser=this.ctx.createAnalyser(),this.analyser.fftSize=this.fftSize,this.analyser.smoothingTimeConstant=.78,this.analyser.minDecibels=-100,this.analyser.maxDecibels=0,this.analyser.connect(this.mute),this.analyserFast=this.ctx.createAnalyser(),this.analyserFast.fftSize=this.fftSize,this.analyserFast.smoothingTimeConstant=.25,this.analyserFast.connect(this.mute),this.gain.connect(this.ctx.destination),this.gain.connect(this.analyser),this.gain.connect(this.analyserFast),this.freqData=new Uint8Array(this.analyser.frequencyBinCount),this.freqDataFast=new Uint8Array(this.analyserFast.frequencyBinCount),this.timeData=new Uint8Array(this.fftSize)),this.ctx.state===`suspended`&&this.ctx.resume()}setVolume(e){this.volume=e,this.gain&&this.gain.gain.setTargetAtTime(e,this.ctx.currentTime,.02)}get sampleRate(){return this.ctx?this.ctx.sampleRate:48e3}get binCount(){return this.fftSize/2}},un=1/14,tr=1/8,i=1/6,a=1.4,o=class{constructor(e){this.fftSize=e,this.spectrum=new Uint8Array(e/2),this.rawRender=new Uint8Array(e/2),this.rawSpectrum=new Uint8Array(e/2),this.prevSpectrum=new Uint8Array(e/2),this.fluxWeights=null,this.spectrumFade=0,this.bass=0,this.mid=0,this.treble=0,this.level=0}computeFluxWeights(e){let t=this.fftSize/2,n=Math.min(16e3,e*.45)/30;this.fluxWeights=new Float32Array(t);for(let e=0;e<t;e++){let r=30*n**+((e+.5)/t);this.fluxWeights[e]=1/(1+(r/550)**2)}}bandAvg(e,t,n,r){let i=Math.max(1,Math.floor(t/r)),a=Math.min(e.length-1,Math.ceil(n/r)),o=0;for(let t=i;t<=a;t++)o+=e[t];return o/((a-i+1)*255)}resampleLog(e,t,n){let r=t.length,i=n/this.fftSize,a=Math.min(16e3,n*.45)/30,o=e.length;for(let n=0;n<r;n++){let s=30*a**+(n/r),c=30*a**+((n+1)/r),l=Math.max(0,Math.min(o-1,Math.floor(s/i))),u=Math.max(l+1,Math.min(o,Math.ceil(c/i))),d=0;for(let t=l;t<u;t++)d+=e[t];t[n]=d/(u-l)}}process({freqData:e,timeData:t,freqDataFast:n,sampleRate:r,dt:o}){let s=r/this.fftSize,c=this.bandAvg(e,20,250,s),l=this.bandAvg(e,250,2e3,s),u=this.bandAvg(e,2e3,1e4,s),d=0;for(let e=0;e<t.length;e++){let n=(t[e]-128)/128;d+=n*n}let f=Math.min(1,Math.sqrt(d/t.length)*a),p=1-Math.exp(-o/un);this.bass+=(c-this.bass)*p,this.mid+=(l-this.mid)*p,this.treble+=(u-this.treble)*p,this.level+=(f-this.level)*(1-Math.exp(-o/tr)),this.spectrumFade+=(1-this.spectrumFade)*(1-Math.exp(-o/i)),this.resampleLog(e,this.rawRender,r);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]=this.rawRender[e]*this.spectrumFade;this.resampleLog(n,this.rawSpectrum,r);let m=0;for(let e=0;e<this.rawSpectrum.length;e++){let t=this.rawSpectrum[e]-this.prevSpectrum[e];t>0&&(m+=this.fluxWeights[e]*t)}return m/=this.rawSpectrum.length*255,this.prevSpectrum.set(this.rawSpectrum),{spectrum:this.spectrum,bass:this.bass,mid:this.mid,treble:this.treble,level:this.level,flux:m}}decayIdle(e){let t=Math.exp(-e*3);this.bass*=t,this.mid*=t,this.treble*=t,this.level*=t,this.spectrumFade*=Math.exp(-e*2);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]*=this.spectrumFade;this.prevSpectrum.fill(0)}reset(){this.spectrumFade=0,this.bass=this.mid=this.treble=this.level=0,this.prevSpectrum.fill(0),this.spectrum.fill(0)}},s=.3,c=.75,l=.015,u=Math.round(.45/l),d=.35,f=.1,p=.05,m=.3,h=90,g=24,_=64,ee=class{constructor(e=2.2){this.sensitivityK=e,this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10,this.fluxHist=[],this.onsetTimes=[],this.beatTimes=[],this.ioiHist=new Float32Array(u),this._ioiSmooth=new Float32Array(u),this._foldedIOIs=[],this.tempo=null,this.tempoConf=0,this.gridNext=null}setSensitivity(e){this.sensitivityK=e}process({flux:e,level:t,now:n,dt:r}){let i=!1,a=0,o=!1;if(this.fluxHist.push(e),this.fluxHist.length>h&&this.fluxHist.shift(),this.sensitivityK!==null&&n-this.lastBeatAt>m){let t=this.fluxHist.length,r=Array.from(this.fluxHist).sort((e,t)=>e-t)[t>>1],o=1.4826*Array.from(this.fluxHist,e=>Math.abs(e-r)).sort((e,t)=>e-t)[t>>1]+.002,s=r+this.sensitivityK*o+.003;if(t>=20&&e>s&&e>.01){this.lastBeatAt=n;let t=Math.max(0,(e-s)/(s+.01));if(this.beatStrength=Math.min(1,.3+.7*t),this.beatAge=0,this.beatCount++,this.beatTimes.push(n),this.beatTimes.length>_&&this.beatTimes.shift(),this.onsetTimes.push(n),this.onsetTimes.length>g&&this.onsetTimes.shift(),this.updateTempo(),this.gridNext!==null){let e=Math.round((n-this.gridNext)/this.tempo),t=this.gridNext+e*this.tempo;Math.abs(n-t)<f&&(this.gridNext=t+this.tempo)}i=!0,a=this.beatStrength}}return this.gridNext!==null&&this.tempoConf>=d&&t>.04&&(n-this.gridNext>2*this.tempo?this.gridNext=n+this.tempo:n>=this.gridNext&&(n-this.lastBeatAt>m&&(this.lastBeatAt=this.gridNext,this.beatStrength=.25+.35*this.tempoConf,this.beatAge=0,this.beatCount++,this.beatTimes.push(this.gridNext),this.beatTimes.length>_&&this.beatTimes.shift(),i=!0,a=this.beatStrength,o=!0),this.gridNext+=this.tempo)),this.gridNext!==null&&this.onsetTimes.length&&n-this.onsetTimes[this.onsetTimes.length-1]>4&&(this.gridNext=null,this.tempoConf=0),{beatFired:i,strength:a,ghost:o}}phase(e){if(this.gridNext===null||this.tempo===null)return null;let t=1-(this.gridNext-e)/this.tempo;return t<0?0:t>1?1:t}updateTempo(){let e=this.onsetTimes;if(this.tempoConf=0,e.length<6){this.gridNext=null;return}let t=this.ioiHist;t.fill(0);let n=this._foldedIOIs;n.length=0;let r=0;for(let i=1;i<e.length;i++){let a=e[i]-e[i-1];for(;a>c;)a/=2;for(;a<s;)a*=2;let o=Math.floor((a-s)/l);o>=0&&o<u&&(t[o]++,r++,n.push(a))}if(r<5){this.gridNext=null;return}let i=this._ioiSmooth,a=0,o=-1;for(let e=0;e<u;e++){let n=e=>e<0||e>=u?0:t[e];i[e]=n(e-2)+2*n(e-1)+3*n(e)+2*n(e+1)+n(e+2),i[e]>o&&(o=i[e],a=e)}if(this.tempoConf=o/(3*r),this.tempoConf<d){this.gridNext=null;return}let f=s+(a+.5)*l,m=0,h=0;for(let e of n)Math.abs(e-f)<=p&&(m+=e,h++);let g=h>=3?m/h:f,_=this.tempo===null||Math.abs(g-this.tempo)/this.tempo>.12;_&&(this.tempo=g),(_||this.gridNext===null)&&(this.gridNext=e[e.length-1]+this.tempo)}decayIdle(e){this.beatStrength*=Math.exp(-e*4),this.fluxHist.length=0}resetGrid(){this.onsetTimes.length=0,this.beatTimes.length=0,this.ioiHist.fill(0),this.tempo=null,this.tempoConf=0,this.gridNext=null,this.fluxHist.length=0}reset(){this.resetGrid(),this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10}},te=1.5,ne=12,re=8,ie=.02,ae=.045,oe=-.06,v=.07,y=4,se=3,ce=.9,le=.4,b=.7,ue=.45,de=.15,et=-.002,tt=.5,nt=3.5,rt=.3,it=.7,at=class{constructor(){this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}process({level:e,now:t,dt:n}){this.sectionTime+=n,this.eShort+=(e-this.eShort)*(1-Math.exp(-n/te)),this.eSlow+=(e-this.eSlow)*(1-Math.exp(-n/ne));let r=this.eShort-this.eSlow,i=n>0?(r-this.prevGap)/n:0;this.gapRate+=(i-this.gapRate)*(1-Math.exp(-n/tt)),this.gapRateSlow+=(i-this.gapRateSlow)*(1-Math.exp(-n/nt)),this.prevGap=r,this.dropEnv*=Math.exp(-n/ce),this.dropHold>0&&(this.dropHold-=n);let a=!1,o=this.section;if(this.sectionTime>re){if(this.eShort>v&&this.gapRate>ie&&t-this.lastDropAt>y&&(this.lastDropAt=t,this.dropEnv=1,this.dropHold=se,this.buildTension=0,this.calm=0,a=!0),this.dropHold>0)this.section=`drop`;else if(r<oe)this.section=`breakdown`,this.calm=Math.min(1,this.calm+n*rt),this.buildTension=Math.max(0,this.buildTension-n*b);else if(this.eShort>v){let e=t-this.lastDropAt>y,i=r>ae&&this.gapRateSlow>et&&e;this.buildTension=i?Math.min(1,this.buildTension+n*le):Math.max(0,this.buildTension-n*b),this.section=this.buildTension>(this.section===`build`?de:ue)?`build`:`groove`,this.calm=Math.max(0,this.calm-n*it)}else this.section=`groove`,this.buildTension=Math.max(0,this.buildTension-n*b),this.calm=Math.max(0,this.calm-n*it)}else this.section=`groove`;return{sectionChanged:this.section!==o,from:o,to:this.section,dropFired:a,gap:r}}reset(){this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}},ot=.3,st=.5,ct=.4,lt=1.2,ut=2.8,dt=25,en=class{constructor(){this.brightness=0,this.dynamics=0,this.activity=0}process({freqData:e,timeData:t,flux:n,sampleRate:r,fftSize:i,dt:a}){let o=r/i,s=0,c=0;for(let t=1;t<e.length;t++){let n=e[t];n>0&&(s+=t*o*n,c+=n)}let l=0;if(c>0){let e=Math.min(16e3,r*.45),t=Math.max(30,Math.min(e,s/c));l=Math.log(t/30)/Math.log(e/30)}this.brightness+=(l-this.brightness)*(1-Math.exp(-a/ot));let u=0,d=0;for(let e=0;e<t.length;e++){let n=Math.abs((t[e]-128)/128);n>u&&(u=n),d+=n*n}let f=Math.sqrt(d/t.length),p=f>1e-4?u/f:0,m=Math.max(0,Math.min(1,(p-lt)/ut));this.dynamics+=(m-this.dynamics)*(1-Math.exp(-a/st));let h=Math.max(0,Math.min(1,n*dt));this.activity+=(h-this.activity)*(1-Math.exp(-a/ct))}decayIdle(e){let t=Math.exp(-e*3);this.brightness*=t,this.dynamics*=t,this.activity*=t}reset(){this.brightness=0,this.dynamics=0,this.activity=0}},tn=class{constructor(e,{onEnded:t}={}){this.graph=e,this.onEnded=t,this.buffer=null,this.source=null,this.playing=!1,this.loop=!1,this.offset=0,this.startedAt=0}async loadArrayBuffer(e){this.graph.ensureContext();let t=await this.graph.ctx.decodeAudioData(e);this.stopSource(),this.buffer=t,this.offset=0,this.play()}async loadUrl(e){this.graph.ensureContext();let t=await fetch(e);if(!t.ok)throw Error(`HTTP ${t.status}`);return this.loadArrayBuffer(await t.arrayBuffer())}play(){if(!this.buffer)return;this.graph.ensureContext(),this.stopSource();let e=this.graph.ctx,t=e.createBufferSource();t.buffer=this.buffer,t.loop=this.loop,t.connect(this.graph.gain),t.onended=()=>{this.source===t&&!this.loop&&(this.playing=!1,this.offset=0,this.source=null,this.onEnded&&this.onEnded())};let n=Math.min(this.offset,this.buffer.duration);t.start(0,n),this.source=t,this.startedAt=e.currentTime-n,this.playing=!0}pause(){this.playing&&=(this.offset=this.currentTime,this.stopSource(),!1)}stopSource(){if(this.source){this.source.onended=null;try{this.source.stop()}catch{}this.source.disconnect(),this.source=null}}toggle(){this.playing?this.pause():this.play()}seek(e){this.buffer&&(e=Math.max(0,Math.min(e,this.buffer.duration-.01)),this.playing?(this.offset=e,this.play()):this.offset=e)}setLoop(e){this.loop=e,this.source&&(this.source.loop=e)}get currentTime(){let e=this.graph.ctx;return e?this.playing?e.currentTime-this.startedAt:this.offset:0}get duration(){return this.buffer?this.buffer.duration:0}},x={echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1},nn=class{constructor(e){this.graph=e,this.systemActive=!1,this.systemStream=null,this.systemSource=null,this.micActive=!1,this.micStream=null,this.micSource=null}async findSystemDevice(){let e=e=>e.find(e=>e.kind===`audioinput`&&/loopback/i.test(e.label)),t=await navigator.mediaDevices.enumerateDevices(),n=e(t);if(!n&&t.some(e=>e.kind===`audioinput`&&e.label===``)){try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(e=>e.stop())}catch{return null}t=await navigator.mediaDevices.enumerateDevices(),n=e(t)}return n||null}async startSystemAudio(e){this.graph.ensureContext();let t=await navigator.mediaDevices.getUserMedia({audio:{...e?{deviceId:{exact:e}}:{},...x}});return this.systemStream=t,this.systemSource=this.graph.ctx.createMediaStreamSource(t),this.systemSource.connect(this.graph.analyser),this.systemSource.connect(this.graph.analyserFast),this.systemActive=!0,t}stopSystemAudio(){this.systemSource&&=(this.systemSource.disconnect(),null),this.systemStream&&=(this.systemStream.getTracks().forEach(e=>e.stop()),null),this.systemActive=!1}async startMic(){this.graph.ensureContext();let e=await navigator.mediaDevices.getUserMedia({audio:{...x}});return this.micStream=e,this.micSource=this.graph.ctx.createMediaStreamSource(e),this.micSource.connect(this.graph.analyser),this.micSource.connect(this.graph.analyserFast),this.micActive=!0,e}stopMic(){this.micSource&&=(this.micSource.disconnect(),null),this.micStream&&=(this.micStream.getTracks().forEach(e=>e.stop()),null),this.micActive=!1}};function S(e){return{spectrum:e.spectrum,bass:e.bass,mid:e.mid,treble:e.treble,level:e.level,brightness:e.brightness,dynamics:e.dynamics,activity:e.activity,beatStrength:e.beatStrength,beatAge:e.beatAge,tempo:e.tempo,bpm:e.tempo!==null&&e.tempo!==void 0?60/e.tempo:null,tempoConf:e.tempoConf,beatPhase:e.beatPhase,section:e.section,dropEnv:e.dropEnv,buildTension:e.buildTension,calm:e.calm}}var C={off:null,lo:3,med:2.2,hi:1.4},e=class extends rn{constructor(e={}){super();let{sensitivity:t=`med`,volume:n=.8,loop:r=!1,fftSize:i=2048}=e;this.graph=new on({fftSize:i,volume:n}),this.playback=new tn(this.graph,{onEnded:()=>this._onEnded()}),this.capture=new nn(this.graph),this.spectrum=new o(i),this.rhythm=new ee(this._resolveSens(t)),this.sections=new at,this.atmosphere=new en,this.playback.loop=r,this._externalNodes=[],this._lastPerf=0,this._clockStarted=!1,this._weightsReady=!1}_resolveSens(e){return typeof e==`number`?e:C[e]??C.med}get context(){return this.graph.ctx}get gainNode(){return this.graph.gain}get fftSize(){return this.graph.fftSize}_ensureWeights(){!this._weightsReady&&this.graph.ctx&&(this.spectrum.computeFluxWeights(this.graph.sampleRate),this._weightsReady=!0)}_onEnded(){this.resetAnalysis(),this.emit(`ended`,{time:this.graph.ctx?this.graph.ctx.currentTime:0})}async loadArrayBuffer(e){await this.playback.loadArrayBuffer(e),this.resetAnalysis()}async loadUrl(e){await this.playback.loadUrl(e),this.resetAnalysis()}async startMic(){return this.capture.startMic()}stopMic(){this.capture.stopMic()}async findSystemDevice(){return this.capture.findSystemDevice()}async startSystemAudio(e){return this.capture.startSystemAudio(e)}stopSystemAudio(){this.capture.stopSystemAudio()}connect(e){this.graph.ensureContext(),e.connect(this.graph.analyser),e.connect(this.graph.analyserFast),this._externalNodes.push(e)}disconnect(e){let t=this._externalNodes.indexOf(e);t>=0&&this._externalNodes.splice(t,1),e.disconnect()}play(){this.playback.play()}pause(){this.playback.pause()}toggle(){this.playback.toggle()}seek(e){this.playback.seek(e),this.resetAnalysis()}setVolume(e){this.graph.setVolume(e)}setLoop(e){this.playback.setLoop(e)}setSensitivity(e){this.rhythm.setSensitivity(typeof e==`number`||e===null?e:this._resolveSens(e))}get playing(){return this.playback.playing}get loop(){return this.playback.loop}get volume(){return this.graph.volume}get buffer(){return this.playback.buffer}get currentTime(){return this.playback.currentTime}get duration(){return this.playback.duration}get systemActive(){return this.capture.systemActive}get micActive(){return this.capture.micActive}get tempo(){return this.rhythm.tempo}get bpm(){return this.rhythm.tempo===null?null:60/this.rhythm.tempo}get tempoConf(){return this.rhythm.tempoConf}get beatPhase(){return this.rhythm.phase(this._now())}get beatStrength(){return this.rhythm.beatStrength}get beatAge(){return this.rhythm.beatAge}get sensitivityK(){return this.rhythm.sensitivityK}get section(){return this.sections.section}get dropEnv(){return this.sections.dropEnv}get buildTension(){return this.sections.buildTension}get calm(){return this.sections.calm}get eShort(){return this.sections.eShort}get eSlow(){return this.sections.eSlow}get gap(){return this.sections.eShort-this.sections.eSlow}get gapRate(){return this.sections.gapRate}get gapRateSlow(){return this.sections.gapRateSlow}get level(){return this.spectrum.level}get bass(){return this.spectrum.bass}get mid(){return this.spectrum.mid}get treble(){return this.spectrum.treble}_now(){return this.graph.ctx?this.graph.ctx.currentTime:0}resetAnalysis(){this.rhythm.resetGrid(),this.sections.reset()}reset(){this.resetAnalysis(),this.rhythm.reset(),this.spectrum.reset(),this.atmosphere.reset()}update(e){let t=this.graph.ctx;if(!t)return function(e){return S({spectrum:e,bass:0,mid:0,treble:0,level:0,brightness:0,dynamics:0,activity:0,beatStrength:0,beatAge:10,tempo:null,tempoConf:0,beatPhase:null,section:`groove`,dropEnv:0,buildTension:0,calm:0})}(this.spectrum.spectrum);let n=t.currentTime,r=performance.now()/1e3,i;this._clockStarted?(i=r-this._lastPerf,this._lastPerf=r):(this._clockStarted=!0,this._lastPerf=r,i=0),i>0||(i=0),i>.1&&(i=.1);let a=this.playback.playing||this.capture.systemActive||this.capture.micActive||this._externalNodes.length>0;if(this._ensureWeights(),a){let e=this.graph;e.analyser.getByteFrequencyData(e.freqData),e.analyser.getByteTimeDomainData(e.timeData),e.analyserFast.getByteFrequencyData(e.freqDataFast);let t=this.spectrum.process({freqData:e.freqData,timeData:e.timeData,freqDataFast:e.freqDataFast,sampleRate:e.sampleRate,dt:i}),r=this.rhythm.process({flux:t.flux,level:t.level,now:n,dt:i});r.beatFired&&this.emit(`beat`,{strength:r.strength,time:n,ghost:r.ghost});let a=this.sections.process({level:t.level,now:n,dt:i});return a.dropFired&&this.emit(`drop`,{time:n}),a.sectionChanged&&this.emit(`section`,{from:a.from,to:a.to,time:n}),this.atmosphere.process({freqData:e.freqData,timeData:e.timeData,flux:t.flux,sampleRate:e.sampleRate,fftSize:e.fftSize,dt:i}),this.rhythm.beatAge=Math.min(this.rhythm.beatAge+i,10),S({spectrum:t.spectrum,bass:t.bass,mid:t.mid,treble:t.treble,level:t.level,brightness:this.atmosphere.brightness,dynamics:this.atmosphere.dynamics,activity:this.atmosphere.activity,beatStrength:this.rhythm.beatStrength,beatAge:this.rhythm.beatAge,tempo:this.rhythm.tempo,tempoConf:this.rhythm.tempoConf,beatPhase:this.rhythm.phase(n),section:this.sections.section,dropEnv:this.sections.dropEnv,buildTension:this.sections.buildTension,calm:this.sections.calm})}return this.spectrum.decayIdle(i),this.rhythm.decayIdle(i),this.rhythm.resetGrid(),this.sections.reset(),this.atmosphere.decayIdle(i),this.rhythm.beatAge=Math.min(this.rhythm.beatAge+i,10),S({spectrum:this.spectrum.spectrum,bass:this.spectrum.bass,mid:this.spectrum.mid,treble:this.spectrum.treble,level:this.spectrum.level,brightness:this.atmosphere.brightness,dynamics:this.atmosphere.dynamics,activity:this.atmosphere.activity,beatStrength:this.rhythm.beatStrength,beatAge:this.rhythm.beatAge,tempo:this.rhythm.tempo,tempoConf:this.rhythm.tempoConf,beatPhase:null,section:this.sections.section,dropEnv:this.sections.dropEnv,buildTension:this.sections.buildTension,calm:this.sections.calm})}},an=`#version 300 es
void main() {
  vec2 pos;
  if (gl_VertexID == 0)      pos = vec2(-1.0, -1.0);
  else if (gl_VertexID == 1) pos = vec2(3.0, -1.0);
  else                       pos = vec2(-1.0, 3.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}
`,t=`#version 300 es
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
uniform float     u_brightness;    // 0..1 spectral centroid (dark ↔ bright)
uniform float     u_dynamics;      // 0..1 crest factor (flat ↔ punchy)
uniform float     u_activity;      // 0..1 onset density (calm ↔ busy)
uniform float     u_ghostPulse;    // decaying pulse from predicted (ghost) beats
uniform float     u_sectionFlash;  // flash at section transitions
uniform float     u_dropImpact;    // one-shot impact at the exact drop moment
uniform float     u_beatPhase;     // 0..1 phase within the beat, -1 = grid not locked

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

// Tempo-normalized groove: peaks at the beat, eases toward the next.
// phase/hasGrid/groove are shared by every mode.
float phase;
float hasGrid;
float groove;
void initPhase() {
  phase = max(u_beatPhase, 0.0);
  hasGrid = step(0.0, u_beatPhase);
  groove = hasGrid * (1.0 - phase) * (1.0 - phase);
}
`,sn=[t+`
void main() {
  initPhase();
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
  float rot = u_time * (0.04 + 0.02 * u_activity) + 0.06 * hasGrid * sin(phase * TAU);  // busy → faster drift; phase sway
  float cs = cos(rot), sn = sin(rot);
  q = mat2(cs, -sn, sn, cs) * q;
  float warpAmp = (0.9 + 0.7 * u_activity) * (1.0 + 0.35 * groove);  // busy → agitation, pumps with the beat
  vec2 warp = warpAmp * vec2(
    fbm(q + vec2(0.0, u_time * 0.10)),
    fbm(q + vec2(5.2, 1.3) - vec2(u_time * 0.08, 0.0))
  );
  float n = fbm(q + 1.2 * warp + u_treble * 0.5);

  float glow = 0.05 + 0.20 * u_level + 0.10 * u_mid + 0.06 * u_brightness;  // bright → airier glow
  vec3 col = palette(n * 1.4 + u_time * 0.015) * glow;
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
  col += bars * barCol * (0.5 + 0.9 * spec + 0.8 * kick) * (1.0 + 0.30 * groove);

  // glow trailing the bars
  col += 0.12 * spec * exp(-max(d, 0.0) * 4.0) * lateral * smoothstep(inner - 0.05, inner + 0.05, r) * palette(0.5 + spec);

  // thin ring at the bar base
  float ringLine = exp(-abs(r - inner) * 80.0);
  col += ringLine * palette(0.55 + u_time * 0.03) * (0.20 + 0.40 * u_level + 0.50 * beatEnv(10.0));

  // ---------- center core ----------
  float coreBeat = beatEnv(8.0);
  float core = exp(-r * (13.0 - 5.5 * u_bass - 3.5 * coreBeat));
  // bright music → whiter, hotter core
  col += core * (0.08 + 0.38 * u_bass + 0.25 * coreBeat + 0.10 * groove) * (palette(0.6 + u_time * 0.05) * 0.6 + vec3(0.22 + 0.18 * u_brightness));

  // ---------- beat shockwave (fast bright + slow wide) ----------
  float w1 = exp(-abs(r - u_beatAge * 2.4) * 30.0) * exp(-u_beatAge * 4.0);
  float w2 = exp(-abs(r - u_beatAge * 1.3) * 14.0) * exp(-u_beatAge * 2.2);
  col += (w1 * 0.55 + w2 * 0.30) * u_beatStrength * vec3(0.65, 0.80, 1.0);

  // ghost beat: faint cool expanding ring (predicted grid beat, no detected onset)
  float ghostRing = exp(-abs(r - 0.15 - (1.0 - u_ghostPulse) * 0.9) * 22.0) * u_ghostPulse;
  col += ghostRing * vec3(0.40, 0.60, 1.0) * 0.35;

  // ---------- drop impact shockwave ----------
  float dropWave = exp(-r * 3.0) * u_dropEnv;
  col += dropWave * vec3(1.0, 0.95, 0.9) * 0.8;

  // drop impact: crisp expanding ring at the exact drop moment (event-driven)
  float dropRing = exp(-abs(r - (1.0 - u_dropImpact) * 1.6) * 26.0) * u_dropImpact;
  col += dropRing * vec3(1.0, 0.92, 0.85) * 0.7;

  // ---------- post ----------
  // brightness → color temperature: dark = warm, bright = cool
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + (0.30 + 0.25 * u_dynamics) * beatEnv(13.0);    // beat flash (punchy → stronger)
  col *= 1.0 + 0.60 * u_dropEnv;                                // drop flash
  col *= 1.0 + 0.30 * u_sectionFlash;                           // section transition flash
  col *= 1.0 - 0.40 * u_calm;                                   // breakdown dim
  col *= 1.0 - 0.50 * smoothstep(0.50, 1.60, r);               // vignette
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * (0.025 + 0.02 * u_activity);  // grain (busy → more)
  float knee = mix(0.85, 0.40, u_dynamics);                     // punchy → more contrast
  col = col / (1.0 + knee * col);                                // soft tonemap
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // ---------- background plasma (dim, slow) ----------
  vec2 q = uv * 1.4;
  float n = fbm(q + vec2(u_time * 0.05, u_time * 0.02));
  vec3 col = palette(n * 1.2 + u_time * 0.01) * (0.03 + 0.10 * u_level + 0.05 * u_brightness);

  // ---------- spectrum → mirrored waveform ----------
  float sx = gl_FragCoord.x / u_resolution.x;         // 0..1 across the full width (bass → treble)
  float drift = 0.01 * sin(u_time * 0.4);             // gentle horizontal breathing
  float u0 = clamp(sx + drift, 0.0, 1.0);
  // 5-tap smoothing so the log-spectrum's steps don't read as blocky bands
  float spec = 0.0;
  for (int i = -2; i <= 2; i++) {
    spec += texture(u_spectrum, vec2(clamp(u0 + float(i) * 0.008, 0.0, 1.0), 0.5)).r;
  }
  spec /= 5.0;

  // amplitude pumps with level + the tempo-normalized groove
  float amp = spec * (0.26 + 0.14 * u_level + 0.10 * groove + 0.08 * beatEnv(7.0));
  float d = abs(uv.y) - amp;                          // distance outside the waveform
  float body = 1.0 - smoothstep(-0.004, 0.018, d);    // filled waveform
  float edge = exp(-abs(d) * 85.0);                   // bright rim

  vec3 waveCol = palette(0.2 + spec * 0.8 + u_time * 0.02);
  col += body * waveCol * (0.15 + 0.55 * spec);
  col += edge * waveCol * (0.5 + 0.9 * beatEnv(8.0));

  // reflection glow spilling outward
  col += 0.18 * spec * exp(-max(d, 0.0) * 5.0) * palette(0.5 + spec) * step(0.0, d);

  // center line
  float line = exp(-abs(uv.y) * 90.0);
  col += line * palette(0.6 + u_time * 0.03) * (0.12 + 0.30 * u_level + 0.30 * groove);

  // ---------- beat shockwave ----------
  float r = length(uv);
  float w1 = exp(-abs(r - u_beatAge * 2.2) * 26.0) * exp(-u_beatAge * 4.0);
  col += w1 * u_beatStrength * vec3(0.65, 0.80, 1.0) * 0.5;

  // drop impact ring
  float dropRing = exp(-abs(r - (1.0 - u_dropImpact) * 1.6) * 26.0) * u_dropImpact;
  col += dropRing * vec3(1.0, 0.92, 0.85) * 0.6;

  // ---------- post ----------
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + (0.25 + 0.20 * u_dynamics) * beatEnv(13.0);
  col *= 1.0 + 0.50 * u_dropEnv;
  col *= 1.0 + 0.30 * u_sectionFlash;
  col *= 1.0 - 0.40 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.6, 1.8, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * (0.02 + 0.02 * u_activity);
  float knee = mix(0.80, 0.40, u_dynamics);
  col = col / (1.0 + knee * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  float r = length(uv);

  // ---------- deep background ----------
  vec2 q = uv * 1.2;
  float n = fbm(q + vec2(0.0, u_time * 0.03));
  vec3 col = palette(n * 1.2 + u_time * 0.008) * (0.02 + 0.08 * u_level + 0.04 * u_brightness);

  // ---------- particle field: one drifting, twinkling star per cell ----------
  float density = 7.0;
  vec2 gv = uv * density;
  vec2 cell = floor(gv);
  vec2 cf = fract(gv);

  vec3 particles = vec3(0.0);
  for (int oy = -1; oy <= 1; oy++) {
    for (int ox = -1; ox <= 1; ox++) {
      vec2 nc = cell + vec2(float(ox), float(oy));
      float h1 = hash(nc);
      float h2 = hash(nc + 37.0);
      vec2 pos = vec2(h1, h2);
      // slow drift, unique per star
      pos += 0.18 * vec2(sin(u_time * (0.2 + 0.3 * h1) + h2 * TAU),
                         cos(u_time * (0.2 + 0.3 * h2) + h1 * TAU));
      float dist = length(cf - vec2(float(ox), float(oy)) - pos);
      // twinkle
      float tw = 0.5 + 0.5 * sin(u_time * (1.5 + 3.0 * h1) + h2 * TAU);
      float size = 0.05 + 0.09 * h1;
      float p = exp(-dist * dist / (size * size)) * tw;
      // audio reactivity: brightness follows level, groove and beats
      p *= (0.25 + 0.9 * u_level + 0.7 * groove + 0.6 * beatEnv(6.0));
      particles += p * palette(h1 * 0.8 + u_time * 0.02);
    }
  }
  col += particles * 0.85;

  // ---------- beat shockwave ----------
  float w1 = exp(-abs(r - u_beatAge * 2.0) * 24.0) * exp(-u_beatAge * 4.0);
  col += w1 * u_beatStrength * vec3(0.6, 0.75, 1.0) * 0.5;

  // drop impact ring
  float dropRing = exp(-abs(r - (1.0 - u_dropImpact) * 1.6) * 26.0) * u_dropImpact;
  col += dropRing * vec3(1.0, 0.92, 0.85) * 0.6;

  // ---------- post ----------
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + 0.25 * beatEnv(13.0);
  col *= 1.0 + 0.50 * u_dropEnv;
  col *= 1.0 + 0.30 * u_sectionFlash;
  col *= 1.0 - 0.40 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.5, 1.7, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.02;
  col = col / (1.0 + 0.55 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  outColor = vec4(col, 1.0);
}
`,t+`
float superformula(float theta, float m, float n1, float n2, float n3) {
  float t1 = pow(abs(cos(m * theta * 0.25)), n2);
  float t2 = pow(abs(sin(m * theta * 0.25)), n3);
  return pow(t1 + t2, -1.0 / n1);
}

void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  float r0 = length(uv);

  // minimal field: soft radial falloff so the form is the star
  vec3 col = palette(u_time * 0.01) * (0.03 + 0.06 * u_level);
  col *= 0.25 + 0.75 * (1.0 - smoothstep(0.3, 1.9, r0));

  // morphing superformula: bass rounds & swells, treble sharpens, mid sets folds.
  // m steps through multiples of 4 so the curve always closes cleanly (no seam).
  float m = 4.0 * (1.0 + floor(u_mid * 2.999));
  float n1 = 0.3 + 0.6 * u_bass;
  float n2 = 0.15 + 1.0 * (1.0 - u_treble);
  float rot = u_time * (0.05 + 0.10 * u_activity) + 0.4 * groove;
  float scale = (0.30 + 0.16 * u_bass + 0.06 * beatEnv(8.0)) * (1.0 + 0.20 * u_dropEnv);

  vec2 p = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * uv;
  float theta = atan(p.y, p.x);
  float rs = clamp(superformula(theta, m, n1, n2, n2), 0.05, 4.0) * scale;
  float d = length(p) - rs;

  float fill = 1.0 - smoothstep(-0.008, 0.015, d);
  float rim  = exp(-abs(d) * 70.0);
  float halo = exp(-max(d, 0.0) * 6.0) * 0.35;

  vec3 shapeCol = palette(theta / TAU + 0.15 + u_time * 0.02 + r0 * 0.3);
  col += fill * shapeCol * (0.35 + 0.5 * u_level + 0.3 * groove);
  col += rim * (palette(0.6 + u_time * 0.03) * 0.7 + vec3(0.35));
  col += halo * shapeCol * (0.25 + 0.4 * u_brightness);

  // post
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + 0.4 * beatEnv(12.0) + 0.6 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.4 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.6, 1.7, r0);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.02;
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  float t = u_time * 0.04; // slow

  // night-sky gradient
  vec3 col = mix(vec3(0.01, 0.02, 0.05), vec3(0.05, 0.02, 0.07), clamp(uv.y * 0.5 + 0.5, 0.0, 1.0));

  // drifting bokeh motes
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 pos = vec2(hash(vec2(fi, 1.0)), hash(vec2(fi, 2.0))) * 2.4 - 1.2;
    pos += 0.12 * vec2(sin(u_time * 0.2 + fi), cos(u_time * 0.15 + fi * 2.0));
    float dd = length(uv - pos);
    float mote = exp(-dd * dd * 50.0) * (0.3 + 0.3 * sin(u_time * 0.8 + fi * 3.0));
    col += max(mote, 0.0) * palette(fi * 0.12 + u_time * 0.01) * 0.25 * (0.5 + 0.5 * u_level);
  }

  // aurora curtains: wavy bands of light rising from a wavering base,
  // with vertical ray structure; swayed gently by the beat phase
  float sway = 0.12 * hasGrid * sin(phase * TAU);
  vec3 aurora = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    // wavering base of the curtain
    float baseWave = fbm(vec2(uv.x * (1.2 + 0.3 * fi) + t * (0.4 + 0.2 * fi) + sway + fi * 7.3, fi * 3.1));
    float baseY = -0.15 + 0.4 * baseWave;
    float h = uv.y - baseY;                        // height above the base
    // (1 - smoothstep) instead of a reversed-edge smoothstep: edge0 > edge1 is
    // undefined behavior per the GLSL ES spec, even though desktop GL tolerates it
    float rise = (1.0 - smoothstep(0.0, 1.3, h)) * smoothstep(-0.35, 0.05, h);
    // vertical ray structure
    float rays = fbm(vec2(uv.x * (5.0 + 1.5 * fi) + t * 1.5 + sway * 2.0, u_time * 0.05 + fi * 11.0));
    float rayMask = smoothstep(0.3, 0.8, rays);
    float intensity = rise * (0.35 + 0.65 * rayMask);
    // color: shifted by the brightness descriptor (warm ↔ cool)
    vec3 vc = palette(0.3 + 0.15 * fi + baseWave * 0.3 + u_time * 0.008);
    vc = mix(vc, mix(vec3(0.25, 0.9, 0.55), vec3(0.55, 0.35, 0.95), u_brightness), 0.55);
    aurora += intensity * vc * (0.22 + 0.4 * u_level) * (1.0 - 0.25 * fi);
  }
  col += aurora;

  // post: soft, hazy
  col *= 1.0 - 0.35 * smoothstep(0.5, 1.6, length(uv));
  col *= 1.0 + 0.15 * beatEnv(10.0) + 0.2 * u_dropEnv;
  col *= 1.0 - 0.3 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.012;
  col = col / (1.0 + 0.35 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.9));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  float r = length(uv) + 0.0001;
  float a = atan(uv.y, uv.x);

  // speed rides the energy; beats & drops surge it
  float speed = 0.8 + 2.5 * u_level + 2.0 * beatEnv(6.0) + 3.0 * u_dropEnv;
  float depth = log(r) * 1.5;
  vec2 q = vec2(a, depth - u_time * speed);

  // streaks stretched along the tunnel (depth) axis
  float n1 = noise(vec2(a * 6.0, q.y * 0.8));
  float n2 = noise(vec2(a * 13.0 + 50.0, q.y * 1.6));
  float streak = smoothstep(0.55, 0.95, n1 * 0.7 + n2 * 0.3);

  // spectrum mapped around the circumference tints the walls
  float specBin = texture(u_spectrum, vec2(a / TAU + 0.5, 0.5)).r;

  vec3 col = vec3(0.0);
  vec3 sc = palette(0.2 + specBin * 0.5 + u_time * 0.05);
  col += streak * sc * (0.4 + 0.8 * u_level + 0.5 * specBin) * smoothstep(0.02, 0.25, r);

  // far end of the tunnel glows
  col += exp(-r * 8.0) * palette(0.6 + u_time * 0.1) * (0.3 + 0.5 * u_level);

  // beat shockwave rings rushing outward
  float ring = exp(-abs(r - u_beatAge * 3.0) * 15.0) * exp(-u_beatAge * 3.0) * u_beatStrength;
  col += ring * vec3(0.7, 0.85, 1.0);

  // drop flash + punchy strobe
  col *= 1.0 + 0.8 * u_dropEnv + 0.5 * u_dropImpact;
  col *= 1.0 + 0.3 * u_dynamics * beatEnv(12.0);

  // post
  col *= 1.0 - 0.4 * smoothstep(0.6, 1.6, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.03;
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  float horizon = -0.15;
  vec3 col = vec3(0.0);

  if (uv.y > horizon) {
    // ---- sky ----
    float skyT = clamp((uv.y - horizon) / (1.3 - horizon), 0.0, 1.0);
    col = mix(vec3(0.35, 0.08, 0.30), vec3(0.03, 0.0, 0.12), skyT);

    // retro sun: swells with bass, slatted lower half
    vec2 sunPos = vec2(0.0, horizon + 0.28);
    vec2 sd = uv - sunPos;
    float sunR = 0.26 + 0.06 * u_bass + 0.03 * beatEnv(6.0);
    float sunDist = length(sd);
    float sun = 1.0 - smoothstep(sunR - 0.012, sunR + 0.012, sunDist);
    float slats = step(0.45, fract(sd.y * 26.0 - u_time * 0.6));
    float slatMask = sd.y < 0.0 ? slats : 1.0;
    vec3 sunCol = mix(vec3(1.0, 0.85, 0.25), vec3(1.0, 0.15, 0.45), clamp(sd.y / sunR * 0.5 + 0.5, 0.0, 1.0));
    col = mix(col, sunCol, sun * slatMask);
    col += exp(-sunDist * 3.5) * vec3(1.0, 0.35, 0.55) * 0.35 * (0.5 + 0.5 * u_level);
  } else {
    // ---- ground: perspective grid ----
    float py = horizon - uv.y;                 // >0 below horizon
    float depth = 0.12 / (py + 0.02);          // larger = farther
    float speed = 1.0 + 3.0 * u_level + 2.0 * beatEnv(7.0);
    vec2 g = vec2(uv.x * depth * 1.2, depth * 1.2 + u_time * speed);
    // distance to the nearest grid line in pixel units — fwidth keeps lines thin
    // at every depth (a fixed width in g-space blows up wide near the viewer)
    vec2 gd = abs(fract(g + 0.5) - 0.5) / fwidth(g);
    float gridLine = 1.0 - smoothstep(0.5, 2.0, min(gd.x, gd.y));
    float fade = exp(-depth * 0.12);
    vec3 gridCol = mix(vec3(0.0, 0.9, 1.0), vec3(1.0, 0.2, 0.8), clamp(depth * 0.1, 0.0, 1.0));
    col = gridCol * gridLine * fade * (0.5 + 0.6 * beatEnv(6.0) + 0.3 * u_level);
    // horizon glow
    col += exp(-py * 10.0) * vec3(1.0, 0.3, 0.6) * (0.4 + 0.3 * u_level);
  }

  // post
  col *= 1.0 + 0.3 * beatEnv(13.0) + 0.5 * u_dropEnv;
  col *= 1.0 - 0.35 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.02;
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // zoom pulses with bass + beats; rotation rides mid
  float scale = 1.3 * (1.0 + 0.25 * beatEnv(7.0) + 0.15 * u_bass);
  float ang = u_time * 0.05 + u_mid * 1.2;
  vec2 z = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (uv * scale);

  // Julia constant morphs slowly + with the music
  vec2 c = vec2(-0.72 + 0.15 * sin(u_time * 0.11) + 0.10 * u_brightness,
                 0.18 + 0.12 * cos(u_time * 0.13) + 0.10 * u_activity);

  float iter = 0.0;
  vec2 zz = z;
  for (int i = 0; i < 64; i++) {
    zz = vec2(zz.x * zz.x - zz.y * zz.y, 2.0 * zz.x * zz.y) + c;
    if (dot(zz, zz) > 16.0) break;
    iter += 1.0;
  }

  vec3 col;
  if (iter >= 64.0) {
    col = palette(u_time * 0.02) * 0.12; // inside the set: dark tint
  } else {
    float sm = iter - log2(log2(dot(zz, zz))) + 4.0; // smooth iteration count
    col = palette(sm * 0.16 + u_time * 0.02 + u_brightness * 0.5);
    col *= 0.5 + 0.6 * u_level + 0.3 * groove;
    col *= smoothstep(0.5, 8.0, sm); // darken the fast-escape far field
  }

  // spectrum shimmer
  col += texture(u_spectrum, vec2(clamp(uv.x * 0.5 + 0.5, 0.0, 1.0), 0.5)).r * 0.1 * palette(0.5 + u_time * 0.03);

  // post
  col *= 1.0 + 0.3 * beatEnv(12.0) + 0.5 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.35 * u_calm;
  col *= 1.0 - 0.55 * smoothstep(0.4, 1.5, length(uv));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.02;
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // orbiting gooey blobs; radii pulse with level + beats
  float field = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float orbit = 0.45 + 0.30 * hash(vec2(fi, 7.0));
    vec2 center = vec2(
      sin(u_time * (0.25 + 0.08 * fi) + fi * 2.4) * orbit,
      cos(u_time * (0.22 + 0.07 * fi) + fi * 1.7) * orbit
    );
    float radius = 0.13 + 0.08 * hash(vec2(fi, 3.0))
                 + 0.04 * sin(u_time * (0.8 + fi * 0.3) + fi)
                 + 0.06 * u_level + 0.05 * beatEnv(5.0) + 0.06 * u_dropEnv;
    float dd = length(uv - center);
    field += (radius * radius) / (dd * dd + 0.0005);
  }

  float surface = smoothstep(0.95, 1.18, field);
  float rim = exp(-abs(field - 1.0) * 3.0);

  // fill: log-compress the field so the blob interior doesn't band into
  // rainbow rings (the raw field spans ~1 at the surface to huge at the core)
  float flog = log(max(field, 0.0001));
  vec3 col = palette(0.32 + flog * 0.06 + u_time * 0.02) * surface * (0.4 + 0.5 * u_level + 0.3 * groove);
  col += rim * palette(0.55 + u_time * 0.03) * (0.3 + 0.4 * u_brightness);
  col += palette(u_time * 0.01) * 0.03 * (1.0 - surface); // background

  // post
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + 0.3 * beatEnv(12.0) + 0.5 * u_dropEnv;
  col *= 1.0 - 0.35 * u_calm;
  col *= 1.0 - 0.4 * smoothstep(0.6, 1.7, length(uv));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.02;
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // glitch intensity: beats, drops, activity
  float glitch = clamp(u_beatStrength * exp(-u_beatAge * 6.0) * 1.5 + u_dropEnv + u_dropImpact + 0.3 * u_activity, 0.0, 1.0);

  // stutter: quantize time when glitching hard
  float t = u_time;
  if (glitch > 0.5) t = floor(u_time * 8.0) / 8.0;

  // block displacement: shift random rows horizontally
  float row = floor((uv.y + 1.0) * 14.0);
  float rowHash = hash(vec2(row, floor(t * 10.0)));
  float shift = (rowHash - 0.5) * 0.5 * glitch * step(0.55, rowHash);
  vec2 guv = vec2(uv.x + shift, uv.y);

  // base: spectrum bands, sampled per channel for RGB separation
  float sep = 0.006 + 0.025 * glitch;
  vec2 buv = vec2(guv.x * 0.5 + 0.5, guv.y * 0.5 + 0.5);
  float rr = texture(u_spectrum, vec2(clamp(buv.x + sep, 0.0, 1.0), 0.5)).r;
  float gg = texture(u_spectrum, vec2(clamp(buv.x, 0.0, 1.0), 0.5)).r;
  float bb = texture(u_spectrum, vec2(clamp(buv.x - sep, 0.0, 1.0), 0.5)).r;
  vec3 col = vec3(rr, gg, bb);

  // tint + vertical energy shaping
  col *= palette(0.3 + rr * 0.5 + t * 0.05);
  col *= 0.4 + 0.8 * (1.0 - abs(guv.y) * 0.5);

  // scanlines
  col *= 0.85 + 0.15 * sin(guv.y * 120.0);

  // random block noise
  float blockHash = hash(floor(guv * 8.0) + floor(t * 12.0));
  col += step(0.96, blockHash) * glitch * palette(blockHash * 3.0) * 0.5;

  // post
  col *= 1.0 + 0.3 * beatEnv(13.0) + 0.4 * u_dropEnv;
  col *= 1.0 - 0.3 * u_calm;
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`],cn=[`u_resolution`,`u_time`,`u_spectrum`,`u_bass`,`u_mid`,`u_treble`,`u_level`,`u_beatStrength`,`u_beatAge`,`u_palette`,`u_dropEnv`,`u_buildTension`,`u_calm`,`u_section`,`u_brightness`,`u_dynamics`,`u_activity`,`u_ghostPulse`,`u_sectionFlash`,`u_dropImpact`,`u_beatPhase`],ln={groove:0,build:1,drop:2,breakdown:3},n=class{constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1});if(!t)throw Error(`WebGL2 is not supported by this browser`);this.gl=t,this._contextLost=!1,this._initGL(),this.resize(),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this._contextLost=!0}),e.addEventListener(`webglcontextrestored`,()=>{this._contextLost=!1,this._initGL(),this.resize()}),typeof ResizeObserver<`u`&&(this._ro=new ResizeObserver(()=>this.resize()),this._ro.observe(e)),window.addEventListener(`resize`,()=>this.resize())}_initGL(){let e=this.gl;this.programs=sn.map(e=>this._buildProgram(an,e)),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.uniforms=this.programs.map(t=>{let n={};for(let r of cn)n[r]=e.getUniformLocation(t,r);return n}),this.bins=0,this.spectrumTex=e.createTexture(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.spectrumTex),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);for(let t=0;t<this.programs.length;t++)e.useProgram(this.programs[t]),e.uniform1i(this.uniforms[t].u_spectrum,0)}_buildProgram(e,t){let n=this.gl,r=(e,t)=>{let r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS)){let e=n.getShaderInfoLog(r),i=t.split(`
`).map((e,t)=>`${t+1}: ${e}`).join(`
`);throw Error(`Shader compile failed:
${e}
${i}`)}return r},i=n.createProgram();if(n.attachShader(i,r(n.VERTEX_SHADER,e)),n.attachShader(i,r(n.FRAGMENT_SHADER,t)),n.linkProgram(i),!n.getProgramParameter(i,n.LINK_STATUS))throw Error(`Program link failed: `+n.getProgramInfoLog(i));return i}resize(){let e=Math.min(window.devicePixelRatio||1,2),t=Math.round(this.canvas.clientWidth*e),n=Math.round(this.canvas.clientHeight*e);(this.canvas.width!==t||this.canvas.height!==n)&&(this.canvas.width=t,this.canvas.height=n)}render(e,t,n,r,i){if(this._contextLost)return;let a=this.gl,o=Math.max(0,Math.min(i|0,this.programs.length-1));a.viewport(0,0,this.canvas.width,this.canvas.height),a.useProgram(this.programs[o]),a.bindVertexArray(this.vao);let s=e.spectrum;a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.spectrumTex),s.length!==this.bins&&(this.bins=s.length,a.texImage2D(a.TEXTURE_2D,0,a.R8,this.bins,1,0,a.RED,a.UNSIGNED_BYTE,null)),a.texSubImage2D(a.TEXTURE_2D,0,0,0,this.bins,1,a.RED,a.UNSIGNED_BYTE,s);let c=this.uniforms[o];a.uniform2f(c.u_resolution,this.canvas.width,this.canvas.height),a.uniform1f(c.u_time,t),a.uniform1f(c.u_bass,e.bass),a.uniform1f(c.u_mid,e.mid),a.uniform1f(c.u_treble,e.treble),a.uniform1f(c.u_level,e.level),a.uniform1f(c.u_beatStrength,e.beatStrength),a.uniform1f(c.u_beatAge,e.beatAge),a.uniform1i(c.u_palette,n),a.uniform1f(c.u_dropEnv,e.dropEnv),a.uniform1f(c.u_buildTension,e.buildTension),a.uniform1f(c.u_calm,e.calm),a.uniform1f(c.u_section,ln[e.section]||0),a.uniform1f(c.u_brightness,e.brightness),a.uniform1f(c.u_dynamics,e.dynamics),a.uniform1f(c.u_activity,e.activity),a.uniform1f(c.u_ghostPulse,r?r.ghostPulse:0),a.uniform1f(c.u_sectionFlash,r?r.sectionFlash:0),a.uniform1f(c.u_dropImpact,r?r.dropImpact:0),a.uniform1f(c.u_beatPhase,e.beatPhase!==null&&e.beatPhase!==void 0?e.beatPhase:-1),a.drawArrays(a.TRIANGLES,0,3)}},dn=new URL(`test_track-CFOgWxm-.wav`,import.meta.url).href,w=new n(document.getElementById(`glcanvas`)),T=new e;window.__sounding={audio:T,renderer:w};var E=document.getElementById(`play`),D=document.getElementById(`seek`),er=document.getElementById(`time`),O=document.getElementById(`vol`),k=document.getElementById(`loop`),r=document.getElementById(`palette`),A=document.getElementById(`mode`),j=document.getElementById(`demo`),nr=document.getElementById(`file`),M=document.getElementById(`file-input`),N=document.getElementById(`system`),P=document.getElementById(`mic`),F=document.getElementById(`beat`),rr=document.getElementById(`section`),ir=document.getElementById(`fs`),I=document.getElementById(`hint`),L=document.getElementById(`drop-overlay`),R=document.getElementById(`controls`),ar=4,z=0,B=[`ring`,`wave`,`stars`,`monolith`,`aurora`,`warp`,`synth`,`fractal`,`liquid`,`glitch`],V=0;function H(e){if(!isFinite(e)||e<0)return`0:00`;let t=Math.floor(e/60),n=Math.floor(e%60);return`${t}:${String(n).padStart(2,`0`)}`}async function U(e){try{let t=await e.arrayBuffer();await T.loadArrayBuffer(t),I.hidden=!0}catch(t){console.error(`audio load failed:`,t),I.hidden=!1,I.textContent=`couldn't load "${e.name}" — try another file`}}nr.addEventListener(`click`,()=>M.click()),M.addEventListener(`change`,()=>{M.files[0]&&U(M.files[0])}),j.addEventListener(`click`,async()=>{j.disabled=!0,j.textContent=`…`;try{let e=await fetch(dn);if(!e.ok)throw Error(`HTTP ${e.status}`);await T.loadArrayBuffer(await e.arrayBuffer()),I.hidden=!0}catch(e){console.error(`demo track failed to load:`,e),j.textContent=`demo ✗`}finally{j.disabled=!1,j.textContent===`…`&&(j.textContent=`demo`)}}),N.addEventListener(`click`,async()=>{if(T.systemActive)T.stopSystemAudio();else{N.disabled=!0;try{let e=await T.findSystemDevice();if(!e){alert(`System audio loopback not found.

Run tools/system_audio.sh first, then try again.`);return}await T.startSystemAudio(e.deviceId),I.hidden=!0}catch(e){console.error(`system audio capture failed:`,e),alert(`Could not capture system audio: `+e.message)}finally{N.disabled=!1}}}),P.addEventListener(`click`,async()=>{if(T.micActive)T.stopMic();else{P.disabled=!0;try{await T.startMic(),I.hidden=!0}catch(e){console.error(`microphone capture failed:`,e),alert(`Could not access microphone: `+e.message)}finally{P.disabled=!1}}});var W=[{label:`beat off`,k:null},{label:`beat lo`,k:3},{label:`beat med`,k:2.2},{label:`beat hi`,k:1.4}],G=2;function K(){let e=W[G];T.setSensitivity(e.k),F.textContent=e.label}F.addEventListener(`click`,()=>{G=(G+1)%W.length,K()}),K();var q={ghostPulse:0,sectionFlash:0,dropImpact:0};T.on(`beat`,({strength:e,ghost:t})=>{t&&(q.ghostPulse=Math.min(1,q.ghostPulse+.6*e))}),T.on(`section`,()=>{q.sectionFlash=1}),T.on(`drop`,()=>{q.dropImpact=1}),T.on(`ended`,()=>{I.hidden=!1,I.textContent=`track ended — drop a file or load the demo`});var J=0;window.addEventListener(`dragenter`,e=>{e.preventDefault(),J++,L.classList.add(`active`)}),window.addEventListener(`dragover`,e=>e.preventDefault()),window.addEventListener(`dragleave`,()=>{--J<=0&&(J=0,L.classList.remove(`active`))}),window.addEventListener(`drop`,e=>{e.preventDefault(),J=0,L.classList.remove(`active`);let t=e.dataTransfer.files[0];t&&U(t)}),E.addEventListener(`click`,()=>T.toggle()),k.addEventListener(`click`,()=>{T.setLoop(!T.loop),k.classList.toggle(`active`,T.loop)}),O.addEventListener(`input`,()=>T.setVolume(parseFloat(O.value)));var Y=!1;function X(){z=(z+1)%ar}function Z(){V=(V+1)%B.length,A.textContent=B[V]}function or(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}D.addEventListener(`pointerdown`,()=>{Y=!0}),window.addEventListener(`pointerup`,()=>{Y=!1}),D.addEventListener(`input`,()=>{T.duration&&T.seek(parseFloat(D.value))}),r.addEventListener(`click`,X),A.addEventListener(`click`,Z),ir.addEventListener(`click`,or),window.addEventListener(`keydown`,e=>{e.target instanceof HTMLButtonElement||e.target instanceof HTMLInputElement||(e.code===`Space`?(e.preventDefault(),T.toggle()):e.key===`f`?or():e.key===`p`?X():e.key===`m`?Z():e.key===`b`&&(G=(G+1)%W.length,K()))});var sr;function Q(){R.classList.remove(`idle`),clearTimeout(sr),sr=setTimeout(()=>R.classList.add(`idle`),3e3)}window.addEventListener(`mousemove`,Q),window.addEventListener(`keydown`,Q),Q();var cr=performance.now()/1e3;function $(){let e=performance.now()/1e3,t=Math.min(.05,e-cr);cr=e,q.ghostPulse*=Math.exp(-6*t),q.sectionFlash*=Math.exp(-3*t),q.dropImpact*=Math.exp(-4*t);let n=T.update(t);if(w.render(n,e,z,q,V),E.textContent=T.playing?`⏸`:`⏵`,N.classList.toggle(`active`,T.systemActive),P.classList.toggle(`active`,T.micActive),T.duration>0){Math.abs(parseFloat(D.max)-T.duration)>.5&&(D.max=T.duration),Y||(D.value=T.currentTime);let e=T.tempo===null?``:` · ${Math.round(60/T.tempo)}`;er.textContent=`${H(T.currentTime)} / ${H(T.duration)}${e}`}rr.textContent=T.section,requestAnimationFrame($)}requestAnimationFrame($);