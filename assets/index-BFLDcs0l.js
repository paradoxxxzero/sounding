(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var rn=class{constructor(){this._listeners=new Map}on(e,t){let n=this._listeners.get(e);return n||(n=new Set,this._listeners.set(e,n)),n.add(t),this}off(e,t){let n=this._listeners.get(e);return n&&n.delete(t),this}once(e,t){let n=r=>{this.off(e,n),t(r)};return this.on(e,n)}emit(e,t){let n=this._listeners.get(e);if(n)for(let e of n)e(t);return this}removeAllListeners(e){return e?this._listeners.delete(e):this._listeners.clear(),this}},on=class{constructor({fftSize:e=2048,volume:t=.8}={}){this.fftSize=e,this.volume=t,this.ctx=null,this.gain=null,this.mute=null,this.analyser=null,this.analyserFast=null,this.freqData=null,this.freqDataFast=null,this.timeData=null,this.splitter=null,this.analyserL=null,this.analyserR=null,this.timeDataL=null,this.timeDataR=null}ensureContext(){this.ctx||(this.ctx=new(window.AudioContext||window.webkitAudioContext),this.gain=this.ctx.createGain(),this.gain.gain.value=this.volume,this.mute=this.ctx.createGain(),this.mute.gain.value=0,this.mute.connect(this.ctx.destination),this.analyser=this.ctx.createAnalyser(),this.analyser.fftSize=this.fftSize,this.analyser.smoothingTimeConstant=.78,this.analyser.minDecibels=-100,this.analyser.maxDecibels=0,this.analyser.connect(this.mute),this.analyserFast=this.ctx.createAnalyser(),this.analyserFast.fftSize=this.fftSize,this.analyserFast.smoothingTimeConstant=.25,this.analyserFast.connect(this.mute),this.gain.connect(this.ctx.destination),this.gain.connect(this.analyser),this.gain.connect(this.analyserFast),this.freqData=new Uint8Array(this.analyser.frequencyBinCount),this.freqDataFast=new Uint8Array(this.analyserFast.frequencyBinCount),this.timeData=new Uint8Array(this.fftSize),this.splitter=this.ctx.createChannelSplitter(2),this.gain.connect(this.splitter),this.analyserL=this.ctx.createAnalyser(),this.analyserL.fftSize=this.fftSize,this.analyserR=this.ctx.createAnalyser(),this.analyserR.fftSize=this.fftSize,this.splitter.connect(this.analyserL,0),this.splitter.connect(this.analyserR,1),this.analyserL.connect(this.mute),this.analyserR.connect(this.mute),this.timeDataL=new Uint8Array(this.fftSize),this.timeDataR=new Uint8Array(this.fftSize)),this.ctx.state===`suspended`&&this.ctx.resume()}setVolume(e){this.volume=e,this.gain&&this.gain.gain.setTargetAtTime(e,this.ctx.currentTime,.02)}get sampleRate(){return this.ctx?this.ctx.sampleRate:48e3}get binCount(){return this.fftSize/2}},un=1/14,ir=1/8,i=1/6,a=1.4,o=class{constructor(e){this.fftSize=e,this.spectrum=new Uint8Array(e/2),this.rawRender=new Uint8Array(e/2),this.rawSpectrum=new Uint8Array(e/2),this.prevSpectrum=new Uint8Array(e/2),this.fluxWeights=null,this.spectrumFade=0,this.sub=0,this.bass=0,this.mid=0,this.treble=0,this.level=0}computeFluxWeights(e){let t=this.fftSize/2,n=Math.min(16e3,e*.45)/30;this.fluxWeights=new Float32Array(t);for(let e=0;e<t;e++){let r=30*n**+((e+.5)/t);this.fluxWeights[e]=1/(1+(r/550)**2)}}bandAvg(e,t,n,r){let i=Math.max(1,Math.floor(t/r)),a=Math.min(e.length-1,Math.ceil(n/r)),o=0;for(let t=i;t<=a;t++)o+=e[t];return o/((a-i+1)*255)}resampleLog(e,t,n){let r=t.length,i=n/this.fftSize,a=Math.min(16e3,n*.45)/30,o=e.length;for(let n=0;n<r;n++){let s=30*a**+(n/r),c=30*a**+((n+1)/r),l=Math.max(0,Math.min(o-1,Math.floor(s/i))),u=Math.max(l+1,Math.min(o,Math.ceil(c/i))),d=0;for(let t=l;t<u;t++)d+=e[t];t[n]=d/(u-l)}}process({freqData:e,timeData:t,freqDataFast:n,sampleRate:r,dt:o}){let s=r/this.fftSize,c=this.bandAvg(e,20,60,s),l=this.bandAvg(e,20,250,s),u=this.bandAvg(e,250,2e3,s),d=this.bandAvg(e,2e3,1e4,s),f=0;for(let e=0;e<t.length;e++){let n=(t[e]-128)/128;f+=n*n}let p=Math.min(1,Math.sqrt(f/t.length)*a),m=1-Math.exp(-o/un);this.sub+=(c-this.sub)*m,this.bass+=(l-this.bass)*m,this.mid+=(u-this.mid)*m,this.treble+=(d-this.treble)*m,this.level+=(p-this.level)*(1-Math.exp(-o/ir)),this.spectrumFade+=(1-this.spectrumFade)*(1-Math.exp(-o/i)),this.resampleLog(e,this.rawRender,r);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]=this.rawRender[e]*this.spectrumFade;this.resampleLog(n,this.rawSpectrum,r);let h=0;for(let e=0;e<this.rawSpectrum.length;e++){let t=this.rawSpectrum[e]-this.prevSpectrum[e];t>0&&(h+=this.fluxWeights[e]*t)}return h/=this.rawSpectrum.length*255,this.prevSpectrum.set(this.rawSpectrum),{spectrum:this.spectrum,sub:this.sub,bass:this.bass,mid:this.mid,treble:this.treble,level:this.level,flux:h}}decayIdle(e){let t=Math.exp(-e*3);this.sub*=t,this.bass*=t,this.mid*=t,this.treble*=t,this.level*=t,this.spectrumFade*=Math.exp(-e*2);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]*=this.spectrumFade;this.prevSpectrum.fill(0)}reset(){this.spectrumFade=0,this.sub=this.bass=this.mid=this.treble=this.level=0,this.prevSpectrum.fill(0),this.spectrum.fill(0)}},s=.3,c=.75,l=.015,u=Math.round(.45/l),d=.35,f=.1,p=.05,m=.3,h=90,g=24,_=64,v=class{constructor(e=2.2){this.sensitivityK=e,this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10,this.fluxHist=[],this.onsetTimes=[],this.beatTimes=[],this.ioiHist=new Float32Array(u),this._ioiSmooth=new Float32Array(u),this._foldedIOIs=[],this.tempo=null,this.tempoConf=0,this.gridNext=null}setSensitivity(e){this.sensitivityK=e}process({flux:e,level:t,now:n,dt:r}){let i=!1,a=0,o=!1;if(this.fluxHist.push(e),this.fluxHist.length>h&&this.fluxHist.shift(),this.sensitivityK!==null&&n-this.lastBeatAt>m){let t=this.fluxHist.length,r=Array.from(this.fluxHist).sort((e,t)=>e-t)[t>>1],o=1.4826*Array.from(this.fluxHist,e=>Math.abs(e-r)).sort((e,t)=>e-t)[t>>1]+.002,s=r+this.sensitivityK*o+.003;if(t>=20&&e>s&&e>.01){this.lastBeatAt=n;let t=Math.max(0,(e-s)/(s+.01));if(this.beatStrength=Math.min(1,.3+.7*t),this.beatAge=0,this.beatCount++,this.beatTimes.push(n),this.beatTimes.length>_&&this.beatTimes.shift(),this.onsetTimes.push(n),this.onsetTimes.length>g&&this.onsetTimes.shift(),this.updateTempo(),this.gridNext!==null){let e=Math.round((n-this.gridNext)/this.tempo),t=this.gridNext+e*this.tempo;Math.abs(n-t)<f&&(this.gridNext=t+this.tempo)}i=!0,a=this.beatStrength}}return this.gridNext!==null&&this.tempoConf>=d&&t>.04&&(n-this.gridNext>2*this.tempo?this.gridNext=n+this.tempo:n>=this.gridNext&&(n-this.lastBeatAt>m&&(this.lastBeatAt=this.gridNext,this.beatStrength=.25+.35*this.tempoConf,this.beatAge=0,this.beatCount++,this.beatTimes.push(this.gridNext),this.beatTimes.length>_&&this.beatTimes.shift(),i=!0,a=this.beatStrength,o=!0),this.gridNext+=this.tempo)),this.gridNext!==null&&this.onsetTimes.length&&n-this.onsetTimes[this.onsetTimes.length-1]>4&&(this.gridNext=null,this.tempoConf=0),{beatFired:i,strength:a,ghost:o}}phase(e){if(this.gridNext===null||this.tempo===null)return null;let t=1-(this.gridNext-e)/this.tempo;return t<0?0:t>1?1:t}updateTempo(){let e=this.onsetTimes;if(this.tempoConf=0,e.length<6){this.gridNext=null;return}let t=this.ioiHist;t.fill(0);let n=this._foldedIOIs;n.length=0;let r=0;for(let i=1;i<e.length;i++){let a=e[i]-e[i-1];for(;a>c;)a/=2;for(;a<s;)a*=2;let o=Math.floor((a-s)/l);o>=0&&o<u&&(t[o]++,r++,n.push(a))}if(r<5){this.gridNext=null;return}let i=this._ioiSmooth,a=0,o=-1;for(let e=0;e<u;e++){let n=e=>e<0||e>=u?0:t[e];i[e]=n(e-2)+2*n(e-1)+3*n(e)+2*n(e+1)+n(e+2),i[e]>o&&(o=i[e],a=e)}if(this.tempoConf=o/(3*r),this.tempoConf<d){this.gridNext=null;return}let f=s+(a+.5)*l,m=0,h=0;for(let e of n)Math.abs(e-f)<=p&&(m+=e,h++);let g=h>=3?m/h:f,_=this.tempo===null||Math.abs(g-this.tempo)/this.tempo>.12;_&&(this.tempo=g),(_||this.gridNext===null)&&(this.gridNext=e[e.length-1]+this.tempo)}decayIdle(e){this.beatStrength*=Math.exp(-e*4),this.fluxHist.length=0}resetGrid(){this.onsetTimes.length=0,this.beatTimes.length=0,this.ioiHist.fill(0),this.tempo=null,this.tempoConf=0,this.gridNext=null,this.fluxHist.length=0}reset(){this.resetGrid(),this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10}},y=1.5,b=12,x=8,S=.02,C=.045,w=-.06,T=.07,E=4,D=3,O=.9,k=.4,A=.7,ee=.45,te=.15,ne=-.002,re=.5,ie=3.5,ae=.3,oe=.7,se=class{constructor(){this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}process({level:e,now:t,dt:n}){this.sectionTime+=n,this.eShort+=(e-this.eShort)*(1-Math.exp(-n/y)),this.eSlow+=(e-this.eSlow)*(1-Math.exp(-n/b));let r=this.eShort-this.eSlow,i=n>0?(r-this.prevGap)/n:0;this.gapRate+=(i-this.gapRate)*(1-Math.exp(-n/re)),this.gapRateSlow+=(i-this.gapRateSlow)*(1-Math.exp(-n/ie)),this.prevGap=r,this.dropEnv*=Math.exp(-n/O),this.dropHold>0&&(this.dropHold-=n);let a=!1,o=this.section;if(this.sectionTime>x){if(this.eShort>T&&this.gapRate>S&&t-this.lastDropAt>E&&(this.lastDropAt=t,this.dropEnv=1,this.dropHold=D,this.buildTension=0,this.calm=0,a=!0),this.dropHold>0)this.section=`drop`;else if(r<w)this.section=`breakdown`,this.calm=Math.min(1,this.calm+n*ae),this.buildTension=Math.max(0,this.buildTension-n*A);else if(this.eShort>T){let e=t-this.lastDropAt>E,i=r>C&&this.gapRateSlow>ne&&e;this.buildTension=i?Math.min(1,this.buildTension+n*k):Math.max(0,this.buildTension-n*A),this.section=this.buildTension>(this.section===`build`?te:ee)?`build`:`groove`,this.calm=Math.max(0,this.calm-n*oe)}else this.section=`groove`,this.buildTension=Math.max(0,this.buildTension-n*A),this.calm=Math.max(0,this.calm-n*oe)}else this.section=`groove`;return{sectionChanged:this.section!==o,from:o,to:this.section,dropFired:a,gap:r}}reset(){this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}},ce=.3,le=.5,ue=.4,de=.4,et=.4,tt=.3,nt=1.2,rt=2.8,it=25,j=8,at=.6,M=30,ot=.02,st=class{constructor(){this.brightness=0,this.dynamics=0,this.activity=0,this.tonality=0,this.rolloff=0,this.percussiveness=0,this._mag=null,this._magLut=null,this._lutMin=null,this._lutMax=null}process({freqData:e,timeData:t,flux:n,sampleRate:r,fftSize:i,minDecibels:a,maxDecibels:o,dt:s}){let c=r/i,l=0,u=0;for(let t=1;t<e.length;t++){let n=e[t];n>0&&(l+=t*c*n,u+=n)}let d=0;if(u>0){let e=Math.min(16e3,r*.45),t=Math.max(30,Math.min(e,l/u));d=Math.log(t/30)/Math.log(e/30)}this.brightness+=(d-this.brightness)*(1-Math.exp(-s/ce));let f=0,p=0;for(let e=0;e<t.length;e++){let n=Math.abs((t[e]-128)/128);n>f&&(f=n),p+=n*n}let m=Math.sqrt(p/t.length),h=m>1e-4?f/m:0,g=Math.max(0,Math.min(1,(h-nt)/rt));this.dynamics+=(g-this.dynamics)*(1-Math.exp(-s/le));let _=Math.max(0,Math.min(1,n*it));if(this.activity+=(_-this.activity)*(1-Math.exp(-s/ue)),this._lutMin!==a||this._lutMax!==o){this._lutMin=a,this._lutMax=o,this._magLut=new Float32Array(256);let e=(o-a)/255;for(let t=0;t<256;t++)this._magLut[t]=10**((a+t*e)/20)}let v=this._magLut,y=this._mag&&this._mag.length===e.length?this._mag:this._mag=new Float32Array(e.length),b=m<=1e-4,x=0,S=0;for(let t=1;t<e.length;t++){let n=v[e[t]];y[t]=n,x+=n,n>S&&(S=n)}let C=0,w=0,T=0,E=S*ot;for(let t=1;t<e.length;t++){let e=y[t];e>E&&(C+=Math.log(e),w+=e,T++)}let D=0;if(!b&&T>1&&w>0){let e=Math.exp(C/T)/(w/T);D=Math.max(0,Math.min(1,1-e))}this.tonality+=(D-this.tonality)*(1-Math.exp(-s/de));let O=0;if(!b&&x>0){let t=.85*x,n=0,i=M;for(let r=1;r<e.length;r++)if((n+=y[r])>=t){i=r*c;break}let a=Math.min(16e3,r*.45);i=Math.max(M,Math.min(a,i)),O=Math.log(i/M)/Math.log(a/M)}this.rolloff+=(O-this.rolloff)*(1-Math.exp(-s/et));let k=0,A=Math.floor(t.length/j);if(A>0){let e=0,n=0;for(let r=0;r<j;r++){let i=0,a=r*A;for(let e=a;e<a+A;e++){let n=(t[e]-128)/128;i+=n*n}let o=Math.sqrt(i/A);e+=o,n+=o*o}let r=e/j;if(r>1e-4){let e=Math.max(0,n/j-r*r),t=Math.sqrt(e)/r;k=Math.min(1,t/at)}}this.percussiveness+=(k-this.percussiveness)*(1-Math.exp(-s/tt))}decayIdle(e){let t=Math.exp(-e*3);this.brightness*=t,this.dynamics*=t,this.activity*=t,this.tonality*=t,this.rolloff*=t,this.percussiveness*=t}reset(){this.brightness=0,this.dynamics=0,this.activity=0,this.tonality=0,this.rolloff=0,this.percussiveness=0}},ct=.4,lt=.25,ut=1e-9,dt=class{constructor(){this.width=0,this.panorama=.5}process({timeDataL:e,timeDataR:t,dt:n}){let r=e.length,i=0,a=0;for(let n=0;n<r;n++)i+=e[n],a+=t[n];let o=i/r,s=a/r,c=0,l=0,u=0;for(let n=0;n<r;n++){let r=(e[n]-o)/128,i=(t[n]-s)/128;c+=r*r,l+=i*i,u+=r*i}c/=r,l/=r,u/=r;let d=1-u/(Math.sqrt(c*l)+ut);d<0?d=0:d>1&&(d=1);let f=.5+.5*((l-c)/(l+c+ut));f<0?f=0:f>1&&(f=1),this.width+=(d-this.width)*(1-Math.exp(-n/ct)),this.panorama+=(f-this.panorama)*(1-Math.exp(-n/lt))}decayIdle(e){let t=Math.exp(-e*3);this.width*=t,this.panorama=.5+(this.panorama-.5)*t}reset(){this.width=0,this.panorama=.5}},en=class{constructor(e,{onEnded:t}={}){this.graph=e,this.onEnded=t,this.buffer=null,this.source=null,this.playing=!1,this.loop=!1,this.offset=0,this.startedAt=0}async loadArrayBuffer(e){this.graph.ensureContext();let t=await this.graph.ctx.decodeAudioData(e);this.stopSource(),this.buffer=t,this.offset=0,this.play()}async loadUrl(e){this.graph.ensureContext();let t=await fetch(e);if(!t.ok)throw Error(`HTTP ${t.status}`);return this.loadArrayBuffer(await t.arrayBuffer())}play(){if(!this.buffer)return;this.graph.ensureContext(),this.stopSource();let e=this.graph.ctx,t=e.createBufferSource();t.buffer=this.buffer,t.loop=this.loop,t.connect(this.graph.gain),t.onended=()=>{this.source===t&&!this.loop&&(this.playing=!1,this.offset=0,this.source=null,this.onEnded&&this.onEnded())};let n=Math.min(this.offset,this.buffer.duration);t.start(0,n),this.source=t,this.startedAt=e.currentTime-n,this.playing=!0}pause(){this.playing&&=(this.offset=this.currentTime,this.stopSource(),!1)}stopSource(){if(this.source){this.source.onended=null;try{this.source.stop()}catch{}this.source.disconnect(),this.source=null}}toggle(){this.playing?this.pause():this.play()}seek(e){this.buffer&&(e=Math.max(0,Math.min(e,this.buffer.duration-.01)),this.playing?(this.offset=e,this.play()):this.offset=e)}setLoop(e){this.loop=e,this.source&&(this.source.loop=e)}get currentTime(){let e=this.graph.ctx;return e?this.playing?e.currentTime-this.startedAt:this.offset:0}get duration(){return this.buffer?this.buffer.duration:0}},tn={echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1},nn=class{constructor(e){this.graph=e,this.systemActive=!1,this.systemStream=null,this.systemSource=null,this.micActive=!1,this.micStream=null,this.micSource=null}async findSystemDevice(){let e=e=>e.find(e=>e.kind===`audioinput`&&/loopback/i.test(e.label)),t=await navigator.mediaDevices.enumerateDevices(),n=e(t);if(!n&&t.some(e=>e.kind===`audioinput`&&e.label===``)){try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(e=>e.stop())}catch{return null}t=await navigator.mediaDevices.enumerateDevices(),n=e(t)}return n||null}async startSystemAudio(e){this.graph.ensureContext();let t=await navigator.mediaDevices.getUserMedia({audio:{...e?{deviceId:{exact:e}}:{},...tn}});return this.systemStream=t,this.systemSource=this.graph.ctx.createMediaStreamSource(t),this.systemSource.connect(this.graph.analyser),this.systemSource.connect(this.graph.analyserFast),this.systemActive=!0,t}stopSystemAudio(){this.systemSource&&=(this.systemSource.disconnect(),null),this.systemStream&&=(this.systemStream.getTracks().forEach(e=>e.stop()),null),this.systemActive=!1}async startMic(){this.graph.ensureContext();let e=await navigator.mediaDevices.getUserMedia({audio:{...tn}});return this.micStream=e,this.micSource=this.graph.ctx.createMediaStreamSource(e),this.micSource.connect(this.graph.analyser),this.micSource.connect(this.graph.analyserFast),this.micActive=!0,e}stopMic(){this.micSource&&=(this.micSource.disconnect(),null),this.micStream&&=(this.micStream.getTracks().forEach(e=>e.stop()),null),this.micActive=!1}};function N(e){return{spectrum:e.spectrum,sub:e.sub,bass:e.bass,mid:e.mid,treble:e.treble,level:e.level,brightness:e.brightness,dynamics:e.dynamics,activity:e.activity,tonality:e.tonality,rolloff:e.rolloff,percussiveness:e.percussiveness,stereoWidth:e.stereoWidth,panorama:e.panorama,beatStrength:e.beatStrength,beatAge:e.beatAge,tempo:e.tempo,bpm:e.tempo!==null&&e.tempo!==void 0?60/e.tempo:null,tempoConf:e.tempoConf,beatPhase:e.beatPhase,section:e.section,dropEnv:e.dropEnv,buildTension:e.buildTension,calm:e.calm}}var P={off:null,lo:3,med:2.2,hi:1.4},e=class extends rn{constructor(e={}){super();let{sensitivity:t=`med`,volume:n=.8,loop:r=!1,fftSize:i=2048}=e;this.graph=new on({fftSize:i,volume:n}),this.playback=new en(this.graph,{onEnded:()=>this._onEnded()}),this.capture=new nn(this.graph),this.spectrum=new o(i),this.rhythm=new v(this._resolveSens(t)),this.sections=new se,this.atmosphere=new st,this.stereo=new dt,this.playback.loop=r,this._externalNodes=[],this._lastPerf=0,this._clockStarted=!1,this._weightsReady=!1}_resolveSens(e){return typeof e==`number`?e:P[e]??P.med}get context(){return this.graph.ctx}get gainNode(){return this.graph.gain}get fftSize(){return this.graph.fftSize}_ensureWeights(){!this._weightsReady&&this.graph.ctx&&(this.spectrum.computeFluxWeights(this.graph.sampleRate),this._weightsReady=!0)}_onEnded(){this.resetAnalysis(),this.emit(`ended`,{time:this.graph.ctx?this.graph.ctx.currentTime:0})}async loadArrayBuffer(e){await this.playback.loadArrayBuffer(e),this.resetAnalysis()}async loadUrl(e){await this.playback.loadUrl(e),this.resetAnalysis()}async startMic(){return this.capture.startMic()}stopMic(){this.capture.stopMic()}async findSystemDevice(){return this.capture.findSystemDevice()}async startSystemAudio(e){return this.capture.startSystemAudio(e)}stopSystemAudio(){this.capture.stopSystemAudio()}connect(e){this.graph.ensureContext(),e.connect(this.graph.analyser),e.connect(this.graph.analyserFast),this._externalNodes.push(e)}disconnect(e){let t=this._externalNodes.indexOf(e);t>=0&&this._externalNodes.splice(t,1),e.disconnect()}play(){this.playback.play()}pause(){this.playback.pause()}toggle(){this.playback.toggle()}seek(e){this.playback.seek(e),this.resetAnalysis()}setVolume(e){this.graph.setVolume(e)}setLoop(e){this.playback.setLoop(e)}setSensitivity(e){this.rhythm.setSensitivity(typeof e==`number`||e===null?e:this._resolveSens(e))}get playing(){return this.playback.playing}get loop(){return this.playback.loop}get volume(){return this.graph.volume}get buffer(){return this.playback.buffer}get currentTime(){return this.playback.currentTime}get duration(){return this.playback.duration}get systemActive(){return this.capture.systemActive}get micActive(){return this.capture.micActive}get tempo(){return this.rhythm.tempo}get bpm(){return this.rhythm.tempo===null?null:60/this.rhythm.tempo}get tempoConf(){return this.rhythm.tempoConf}get beatPhase(){return this.rhythm.phase(this._now())}get beatStrength(){return this.rhythm.beatStrength}get beatAge(){return this.rhythm.beatAge}get sensitivityK(){return this.rhythm.sensitivityK}get section(){return this.sections.section}get dropEnv(){return this.sections.dropEnv}get buildTension(){return this.sections.buildTension}get calm(){return this.sections.calm}get eShort(){return this.sections.eShort}get eSlow(){return this.sections.eSlow}get gap(){return this.sections.eShort-this.sections.eSlow}get gapRate(){return this.sections.gapRate}get gapRateSlow(){return this.sections.gapRateSlow}get level(){return this.spectrum.level}get sub(){return this.spectrum.sub}get bass(){return this.spectrum.bass}get mid(){return this.spectrum.mid}get treble(){return this.spectrum.treble}_now(){return this.graph.ctx?this.graph.ctx.currentTime:0}resetAnalysis(){this.rhythm.resetGrid(),this.sections.reset()}reset(){this.resetAnalysis(),this.rhythm.reset(),this.spectrum.reset(),this.atmosphere.reset(),this.stereo.reset()}update(e){let t=this.graph.ctx;if(!t)return function(e){return N({spectrum:e,sub:0,bass:0,mid:0,treble:0,level:0,brightness:0,dynamics:0,activity:0,tonality:0,rolloff:0,percussiveness:0,stereoWidth:0,panorama:.5,beatStrength:0,beatAge:10,tempo:null,tempoConf:0,beatPhase:null,section:`groove`,dropEnv:0,buildTension:0,calm:0})}(this.spectrum.spectrum);let n=t.currentTime,r=performance.now()/1e3,i;this._clockStarted?(i=r-this._lastPerf,this._lastPerf=r):(this._clockStarted=!0,this._lastPerf=r,i=0),i>0||(i=0),i>.1&&(i=.1);let a=this.playback.playing||this.capture.systemActive||this.capture.micActive||this._externalNodes.length>0;if(this._ensureWeights(),a){let e=this.graph;e.analyser.getByteFrequencyData(e.freqData),e.analyser.getByteTimeDomainData(e.timeData),e.analyserFast.getByteFrequencyData(e.freqDataFast),e.analyserL.getByteTimeDomainData(e.timeDataL),e.analyserR.getByteTimeDomainData(e.timeDataR);let t=this.spectrum.process({freqData:e.freqData,timeData:e.timeData,freqDataFast:e.freqDataFast,sampleRate:e.sampleRate,dt:i}),r=this.rhythm.process({flux:t.flux,level:t.level,now:n,dt:i});r.beatFired&&this.emit(`beat`,{strength:r.strength,time:n,ghost:r.ghost});let a=this.sections.process({level:t.level,now:n,dt:i});return a.dropFired&&this.emit(`drop`,{time:n}),a.sectionChanged&&this.emit(`section`,{from:a.from,to:a.to,time:n}),this.atmosphere.process({freqData:e.freqData,timeData:e.timeData,flux:t.flux,sampleRate:e.sampleRate,fftSize:e.fftSize,minDecibels:e.analyser.minDecibels,maxDecibels:e.analyser.maxDecibels,dt:i}),this.stereo.process({timeDataL:e.timeDataL,timeDataR:e.timeDataR,dt:i}),this.rhythm.beatAge=Math.min(this.rhythm.beatAge+i,10),N({spectrum:t.spectrum,sub:t.sub,bass:t.bass,mid:t.mid,treble:t.treble,level:t.level,brightness:this.atmosphere.brightness,dynamics:this.atmosphere.dynamics,activity:this.atmosphere.activity,tonality:this.atmosphere.tonality,rolloff:this.atmosphere.rolloff,percussiveness:this.atmosphere.percussiveness,stereoWidth:this.stereo.width,panorama:this.stereo.panorama,beatStrength:this.rhythm.beatStrength,beatAge:this.rhythm.beatAge,tempo:this.rhythm.tempo,tempoConf:this.rhythm.tempoConf,beatPhase:this.rhythm.phase(n),section:this.sections.section,dropEnv:this.sections.dropEnv,buildTension:this.sections.buildTension,calm:this.sections.calm})}return this.spectrum.decayIdle(i),this.rhythm.decayIdle(i),this.rhythm.resetGrid(),this.sections.reset(),this.atmosphere.decayIdle(i),this.stereo.decayIdle(i),this.rhythm.beatAge=Math.min(this.rhythm.beatAge+i,10),N({spectrum:this.spectrum.spectrum,sub:this.spectrum.sub,bass:this.spectrum.bass,mid:this.spectrum.mid,treble:this.spectrum.treble,level:this.spectrum.level,brightness:this.atmosphere.brightness,dynamics:this.atmosphere.dynamics,activity:this.atmosphere.activity,tonality:this.atmosphere.tonality,rolloff:this.atmosphere.rolloff,percussiveness:this.atmosphere.percussiveness,stereoWidth:this.stereo.width,panorama:this.stereo.panorama,beatStrength:this.rhythm.beatStrength,beatAge:this.rhythm.beatAge,tempo:this.rhythm.tempo,tempoConf:this.rhythm.tempoConf,beatPhase:null,section:this.sections.section,dropEnv:this.sections.dropEnv,buildTension:this.sections.buildTension,calm:this.sections.calm})}},an=`#version 300 es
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
uniform float     u_sub;           // 0..1 sub-bass energy, 20-60 Hz (deep thump)
uniform float     u_tonality;      // 0..1 spectral flatness inverted (noisy ↔ tonal)
uniform float     u_rolloff;       // 0..1 spectral rolloff, 85% energy (dark ↔ bright)
uniform float     u_percussiveness;// 0..1 envelope variability (smooth ↔ bursty)
uniform float     u_stereoWidth;   // 0..1 inter-channel decorrelation (mono ↔ wide)
uniform float     u_panorama;      // 0..1 L/R balance (left ↔ centre ↔ right)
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

// Signed horizontal bias from the panorama descriptor: -amt (hard left) ..
// +amt (hard right), 0 at centre. Modes shift their focal point by this so a
// panned mix visibly leans to that side.
float panBias(float amt) { return (u_panorama - 0.5) * 2.0 * amt; }

// Grain amplitude: a base amount scaled by how busy and how noisy (atonal)
// the material is — tonal music stays clean, noisy/busy music gets more grain.
float grainAmt(float base) {
  return base * (0.7 + 0.5 * u_activity + 0.9 * (1.0 - u_tonality));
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

  // beat zoom punch + build tension contraction; panorama leans the whole
  // composition toward the panned side
  float punch = beatEnv(9.0);
  float buildZoom = 1.0 - 0.08 * u_buildTension;  // subtle zoom-in during build
  vec2 p = (uv - vec2(panBias(0.12), 0.0)) * (1.0 - 0.10 * punch) * buildZoom;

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

  float glow = 0.05 + 0.20 * u_level + 0.10 * u_mid + 0.06 * u_brightness + 0.05 * u_rolloff;  // bright → airier glow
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
  // wide stereo → bars reach further out (more spatial spread)
  float barLen = inner + 0.04 + 0.52 * spec * (0.80 + 0.40 * u_stereoWidth) + 0.045 * kick;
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
  // sub-bass swells and softens the core beyond what the bass band covers
  float core = exp(-r * (13.0 - 5.5 * u_bass - 3.5 * coreBeat - 2.0 * u_sub));
  // bright music → whiter, hotter core
  col += core * (0.08 + 0.38 * u_bass + 0.25 * coreBeat + 0.10 * groove + 0.15 * u_sub) * (palette(0.6 + u_time * 0.05) * 0.6 + vec3(0.22 + 0.18 * u_brightness));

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
  col *= 1.0 + (0.30 + 0.25 * u_dynamics + 0.20 * u_percussiveness) * beatEnv(13.0);    // beat flash (punchy/bursty → stronger)
  col *= 1.0 + 0.60 * u_dropEnv;                                // drop flash
  col *= 1.0 + 0.30 * u_sectionFlash;                           // section transition flash
  col *= 1.0 - 0.40 * u_calm;                                   // breakdown dim
  col *= 1.0 - 0.50 * smoothstep(0.50, 1.60, r);               // vignette
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.025);  // grain (busy/noisy → more)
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
  vec3 col = palette(n * 1.2 + u_time * 0.01) * (0.03 + 0.10 * u_level + 0.05 * u_brightness + 0.04 * u_rolloff);

  // ---------- spectrum → mirrored waveform ----------
  float sx = gl_FragCoord.x / u_resolution.x;         // 0..1 across the full width (bass → treble)
  float drift = 0.01 * sin(u_time * 0.4);             // gentle horizontal breathing
  float u0 = clamp(sx + drift + panBias(0.05), 0.0, 1.0);  // panorama leans the spectrum
  // 5-tap smoothing so the log-spectrum's steps don't read as blocky bands
  float spec = 0.0;
  for (int i = -2; i <= 2; i++) {
    spec += texture(u_spectrum, vec2(clamp(u0 + float(i) * 0.008, 0.0, 1.0), 0.5)).r;
  }
  spec /= 5.0;

  // amplitude pumps with level + the tempo-normalized groove; sub swells it,
  // wide stereo spreads it taller
  float amp = spec * (0.26 + 0.14 * u_level + 0.10 * groove + 0.08 * beatEnv(7.0) + 0.08 * u_sub)
            * (0.85 + 0.30 * u_stereoWidth);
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
  col *= 1.0 + (0.25 + 0.20 * u_dynamics + 0.15 * u_percussiveness) * beatEnv(13.0);
  col *= 1.0 + 0.50 * u_dropEnv;
  col *= 1.0 + 0.30 * u_sectionFlash;
  col *= 1.0 - 0.40 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.6, 1.8, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
  float knee = mix(0.80, 0.40, u_dynamics);
  col = col / (1.0 + knee * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  uv.x -= panBias(0.10);  // panorama leans the whole star field toward the pan side
  float r = length(uv);

  // ---------- deep background ----------
  vec2 q = uv * 1.2;
  float n = fbm(q + vec2(0.0, u_time * 0.03));
  vec3 col = palette(n * 1.2 + u_time * 0.008) * (0.02 + 0.08 * u_level + 0.04 * u_brightness + 0.03 * u_rolloff);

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
      // slow drift, unique per star; wide stereo → stars wander further apart
      pos += (0.18 + 0.12 * u_stereoWidth) * vec2(sin(u_time * (0.2 + 0.3 * h1) + h2 * TAU),
                         cos(u_time * (0.2 + 0.3 * h2) + h1 * TAU));
      float dist = length(cf - vec2(float(ox), float(oy)) - pos);
      // twinkle
      float tw = 0.5 + 0.5 * sin(u_time * (1.5 + 3.0 * h1) + h2 * TAU);
      float size = 0.05 + 0.09 * h1;
      float p = exp(-dist * dist / (size * size)) * tw;
      // audio reactivity: brightness follows level, groove, beats and the sub thump
      p *= (0.25 + 0.9 * u_level + 0.7 * groove + 0.6 * beatEnv(6.0) + 0.4 * u_sub);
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
  col *= 1.0 + (0.18 + 0.14 * u_percussiveness) * beatEnv(13.0);
  col *= 1.0 + 0.50 * u_dropEnv;
  col *= 1.0 + 0.30 * u_sectionFlash;
  col *= 1.0 - 0.40 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.5, 1.7, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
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
  float scale = (0.30 + 0.16 * u_bass + 0.06 * beatEnv(8.0) + 0.10 * u_sub) * (1.0 + 0.20 * u_dropEnv);

  // panorama leans the form; the background field stays centred
  vec2 p = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * (uv - vec2(panBias(0.12), 0.0));
  float theta = atan(p.y, p.x);
  float rs = clamp(superformula(theta, m, n1, n2, n2), 0.05, 4.0) * scale;
  float d = length(p) - rs;

  float fill = 1.0 - smoothstep(-0.008, 0.015, d);
  float rim  = exp(-abs(d) * 70.0);
  // wide stereo → the halo spreads further from the form
  float halo = exp(-max(d, 0.0) * (6.0 - 2.5 * u_stereoWidth)) * 0.35;

  vec3 shapeCol = palette(theta / TAU + 0.15 + u_time * 0.02 + r0 * 0.3);
  col += fill * shapeCol * (0.35 + 0.5 * u_level + 0.3 * groove);
  col += rim * (palette(0.6 + u_time * 0.03) * 0.7 + vec3(0.35));
  col += halo * shapeCol * (0.25 + 0.4 * u_brightness + 0.15 * u_rolloff);

  // post
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + (0.30 + 0.20 * u_percussiveness) * beatEnv(12.0) + 0.6 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.4 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.6, 1.7, r0);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  uv.x -= panBias(0.10);  // panorama leans the curtains toward the pan side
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
    // wavering base of the curtain; wide stereo stretches the curtains wider
    float baseWave = fbm(vec2(uv.x * (1.2 + 0.3 * fi) * (1.0 - 0.25 * u_stereoWidth) + t * (0.4 + 0.2 * fi) + sway + fi * 7.3, fi * 3.1));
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
    aurora += intensity * vc * (0.22 + 0.4 * u_level + 0.2 * u_sub) * (1.0 - 0.25 * fi);
  }
  col += aurora;

  // post: soft, hazy
  col *= 1.0 - 0.35 * smoothstep(0.5, 1.6, length(uv));
  col *= 1.0 + (0.12 + 0.10 * u_percussiveness) * beatEnv(10.0) + 0.2 * u_dropEnv;
  col *= 1.0 - 0.3 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.012);
  col = col / (1.0 + 0.35 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.9));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  uv.x -= panBias(0.12);  // panorama shifts the vanishing point toward the pan side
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

  // far end of the tunnel glows; wide stereo spreads it, sub deepens it
  col += exp(-r * (8.0 - 3.0 * u_stereoWidth)) * palette(0.6 + u_time * 0.1) * (0.3 + 0.5 * u_level + 0.25 * u_sub);

  // beat shockwave rings rushing outward
  float ring = exp(-abs(r - u_beatAge * 3.0) * 15.0) * exp(-u_beatAge * 3.0) * u_beatStrength;
  col += ring * vec3(0.7, 0.85, 1.0);

  // drop flash + punchy strobe
  col *= 1.0 + 0.8 * u_dropEnv + 0.5 * u_dropImpact;
  col *= 1.0 + (0.3 * u_dynamics + 0.15 * u_percussiveness) * beatEnv(12.0);

  // post
  col *= 1.0 - 0.4 * smoothstep(0.6, 1.6, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.03);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  uv.x -= panBias(0.15);  // panorama slides the sun & grid toward the pan side
  float horizon = -0.15;
  vec3 col = vec3(0.0);

  if (uv.y > horizon) {
    // ---- sky ----
    float skyT = clamp((uv.y - horizon) / (1.3 - horizon), 0.0, 1.0);
    col = mix(vec3(0.35, 0.08, 0.30), vec3(0.03, 0.0, 0.12), skyT);

    // retro sun: swells with bass, slatted lower half
    vec2 sunPos = vec2(0.0, horizon + 0.28);
    vec2 sd = uv - sunPos;
    float sunR = 0.26 + 0.06 * u_bass + 0.03 * beatEnv(6.0) + 0.05 * u_sub;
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
    vec2 g = vec2(uv.x * depth * (1.2 - 0.3 * u_stereoWidth), depth * 1.2 + u_time * speed);
    // distance to the nearest grid line in pixel units — fwidth keeps lines thin
    // at every depth (a fixed width in g-space blows up wide near the viewer)
    vec2 gd = abs(fract(g + 0.5) - 0.5) / fwidth(g);
    float gridLine = 1.0 - smoothstep(0.5, 2.0, min(gd.x, gd.y));
    float fade = exp(-depth * 0.12);
    vec3 gridCol = mix(vec3(0.0, 0.9, 1.0), vec3(1.0, 0.2, 0.8), clamp(depth * 0.1, 0.0, 1.0));
    col = gridCol * gridLine * fade * (0.5 + 0.6 * beatEnv(6.0) + 0.3 * u_level);
    // horizon glow
    col += exp(-py * 10.0) * vec3(1.0, 0.3, 0.6) * (0.4 + 0.3 * u_level + 0.2 * u_rolloff);
  }

  // post
  col *= 1.0 + (0.24 + 0.12 * u_percussiveness) * beatEnv(13.0) + 0.5 * u_dropEnv;
  col *= 1.0 - 0.35 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // zoom pulses with bass + beats + the sub thump; wide stereo zooms out (more spread)
  float scale = 1.3 * (1.0 + 0.25 * beatEnv(7.0) + 0.15 * u_bass + 0.10 * u_sub)
              * (1.0 - 0.15 * u_stereoWidth);
  float ang = u_time * 0.05 + u_mid * 1.2;
  // panorama leans the fractal's centre
  vec2 z = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * ((uv - vec2(panBias(0.12), 0.0)) * scale);

  // Julia constant morphs slowly + with the music
  vec2 c = vec2(-0.72 + 0.15 * sin(u_time * 0.11) + 0.10 * u_brightness + 0.05 * u_rolloff,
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
  col *= 1.0 + (0.24 + 0.12 * u_percussiveness) * beatEnv(12.0) + 0.5 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.35 * u_calm;
  col *= 1.0 - 0.55 * smoothstep(0.4, 1.5, length(uv));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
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
    // wide stereo spreads the orbits; panorama leans the whole cluster
    float orbit = (0.45 + 0.30 * hash(vec2(fi, 7.0))) * (1.0 + 0.25 * u_stereoWidth);
    vec2 center = vec2(
      sin(u_time * (0.25 + 0.08 * fi) + fi * 2.4) * orbit + panBias(0.12),
      cos(u_time * (0.22 + 0.07 * fi) + fi * 1.7) * orbit
    );
    // sub swells the blobs beyond level/beats/drop
    float radius = 0.13 + 0.08 * hash(vec2(fi, 3.0))
                 + 0.04 * sin(u_time * (0.8 + fi * 0.3) + fi)
                 + 0.06 * u_level + 0.05 * beatEnv(5.0) + 0.06 * u_dropEnv + 0.06 * u_sub;
    float dd = length(uv - center);
    field += (radius * radius) / (dd * dd + 0.0005);
  }

  float surface = smoothstep(0.95, 1.18, field);
  float rim = exp(-abs(field - 1.0) * 3.0);

  // fill: log-compress the field so the blob interior doesn't band into
  // rainbow rings (the raw field spans ~1 at the surface to huge at the core)
  float flog = log(max(field, 0.0001));
  vec3 col = palette(0.32 + flog * 0.06 + u_time * 0.02) * surface * (0.4 + 0.5 * u_level + 0.3 * groove);
  col += rim * palette(0.55 + u_time * 0.03) * (0.3 + 0.4 * u_brightness + 0.15 * u_rolloff);
  col += palette(u_time * 0.01) * 0.03 * (1.0 - surface); // background

  // post
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + (0.24 + 0.12 * u_percussiveness) * beatEnv(12.0) + 0.5 * u_dropEnv;
  col *= 1.0 - 0.35 * u_calm;
  col *= 1.0 - 0.4 * smoothstep(0.6, 1.7, length(uv));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // glitch intensity: beats, drops, activity — plus noisy (atonal) and bursty
  // (percussive) material glitches harder, tonal/smooth material stays cleaner
  float glitch = clamp(u_beatStrength * exp(-u_beatAge * 6.0) * 1.5 + u_dropEnv + u_dropImpact
                       + 0.3 * u_activity + 0.25 * (1.0 - u_tonality) + 0.2 * u_percussiveness, 0.0, 1.0);

  // stutter: quantize time when glitching hard
  float t = u_time;
  if (glitch > 0.5) t = floor(u_time * 8.0) / 8.0;

  // block displacement: shift random rows horizontally; sub drives the
  // displacement amount, panorama biases it toward the pan side
  float row = floor((uv.y + 1.0) * 14.0);
  float rowHash = hash(vec2(row, floor(t * 10.0)));
  float shift = (rowHash - 0.5) * 0.5 * glitch * step(0.55, rowHash) * (1.0 + 0.6 * u_sub)
              + panBias(0.08) * glitch;
  vec2 guv = vec2(uv.x + shift, uv.y);

  // base: spectrum bands, sampled per channel for RGB separation; wide stereo
  // spreads the channels further apart
  float sep = 0.006 + 0.025 * glitch + 0.012 * u_stereoWidth;
  vec2 buv = vec2(guv.x * 0.5 + 0.5, guv.y * 0.5 + 0.5);
  float rr = texture(u_spectrum, vec2(clamp(buv.x + sep, 0.0, 1.0), 0.5)).r;
  float gg = texture(u_spectrum, vec2(clamp(buv.x, 0.0, 1.0), 0.5)).r;
  float bb = texture(u_spectrum, vec2(clamp(buv.x - sep, 0.0, 1.0), 0.5)).r;
  vec3 col = vec3(rr, gg, bb);

  // tint + vertical energy shaping; rolloff shifts the palette toward bright
  col *= palette(0.3 + rr * 0.5 + t * 0.05 + u_rolloff * 0.2);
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
`],cn=`u_resolution.u_time.u_spectrum.u_bass.u_mid.u_treble.u_level.u_beatStrength.u_beatAge.u_palette.u_dropEnv.u_buildTension.u_calm.u_section.u_brightness.u_dynamics.u_activity.u_sub.u_tonality.u_rolloff.u_percussiveness.u_stereoWidth.u_panorama.u_ghostPulse.u_sectionFlash.u_dropImpact.u_beatPhase`.split(`.`),ln={groove:0,build:1,drop:2,breakdown:3},n=class{constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1});if(!t)throw Error(`WebGL2 is not supported by this browser`);this.gl=t,this._contextLost=!1,this._initGL(),this.resize(),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this._contextLost=!0}),e.addEventListener(`webglcontextrestored`,()=>{this._contextLost=!1,this._initGL(),this.resize()}),typeof ResizeObserver<`u`&&(this._ro=new ResizeObserver(()=>this.resize()),this._ro.observe(e)),window.addEventListener(`resize`,()=>this.resize())}_initGL(){let e=this.gl;this.programs=sn.map(e=>this._buildProgram(an,e)),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.uniforms=this.programs.map(t=>{let n={};for(let r of cn)n[r]=e.getUniformLocation(t,r);return n}),this.bins=0,this.spectrumTex=e.createTexture(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.spectrumTex),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);for(let t=0;t<this.programs.length;t++)e.useProgram(this.programs[t]),e.uniform1i(this.uniforms[t].u_spectrum,0)}_buildProgram(e,t){let n=this.gl,r=(e,t)=>{let r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS)){let e=n.getShaderInfoLog(r),i=t.split(`
`).map((e,t)=>`${t+1}: ${e}`).join(`
`);throw Error(`Shader compile failed:
${e}
${i}`)}return r},i=n.createProgram();if(n.attachShader(i,r(n.VERTEX_SHADER,e)),n.attachShader(i,r(n.FRAGMENT_SHADER,t)),n.linkProgram(i),!n.getProgramParameter(i,n.LINK_STATUS))throw Error(`Program link failed: `+n.getProgramInfoLog(i));return i}resize(){let e=Math.min(window.devicePixelRatio||1,2),t=Math.round(this.canvas.clientWidth*e),n=Math.round(this.canvas.clientHeight*e);(this.canvas.width!==t||this.canvas.height!==n)&&(this.canvas.width=t,this.canvas.height=n)}render(e,t,n,r,i){if(this._contextLost)return;let a=this.gl,o=Math.max(0,Math.min(i|0,this.programs.length-1));a.viewport(0,0,this.canvas.width,this.canvas.height),a.useProgram(this.programs[o]),a.bindVertexArray(this.vao);let s=e.spectrum;a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.spectrumTex),s.length!==this.bins&&(this.bins=s.length,a.texImage2D(a.TEXTURE_2D,0,a.R8,this.bins,1,0,a.RED,a.UNSIGNED_BYTE,null)),a.texSubImage2D(a.TEXTURE_2D,0,0,0,this.bins,1,a.RED,a.UNSIGNED_BYTE,s);let c=this.uniforms[o];a.uniform2f(c.u_resolution,this.canvas.width,this.canvas.height),a.uniform1f(c.u_time,t),a.uniform1f(c.u_bass,e.bass),a.uniform1f(c.u_mid,e.mid),a.uniform1f(c.u_treble,e.treble),a.uniform1f(c.u_level,e.level),a.uniform1f(c.u_beatStrength,e.beatStrength),a.uniform1f(c.u_beatAge,e.beatAge),a.uniform1i(c.u_palette,n),a.uniform1f(c.u_dropEnv,e.dropEnv),a.uniform1f(c.u_buildTension,e.buildTension),a.uniform1f(c.u_calm,e.calm),a.uniform1f(c.u_section,ln[e.section]||0),a.uniform1f(c.u_brightness,e.brightness),a.uniform1f(c.u_dynamics,e.dynamics),a.uniform1f(c.u_activity,e.activity),a.uniform1f(c.u_sub,e.sub),a.uniform1f(c.u_tonality,e.tonality),a.uniform1f(c.u_rolloff,e.rolloff),a.uniform1f(c.u_percussiveness,e.percussiveness),a.uniform1f(c.u_stereoWidth,e.stereoWidth),a.uniform1f(c.u_panorama,e.panorama),a.uniform1f(c.u_ghostPulse,r?r.ghostPulse:0),a.uniform1f(c.u_sectionFlash,r?r.sectionFlash:0),a.uniform1f(c.u_dropImpact,r?r.dropImpact:0),a.uniform1f(c.u_beatPhase,e.beatPhase!==null&&e.beatPhase!==void 0?e.beatPhase:-1),a.drawArrays(a.TRIANGLES,0,3)}},dn=new URL(`test_track-CFOgWxm-.wav`,import.meta.url).href,F=new n(document.getElementById(`glcanvas`)),I=new e;window.__sounding={audio:I,renderer:F};var er=document.getElementById(`play`),L=document.getElementById(`seek`),tr=document.getElementById(`time`),nr=document.getElementById(`vol`),rr=document.getElementById(`loop`),r=document.getElementById(`palette`),ar=document.getElementById(`mode`),R=document.getElementById(`demo`),or=document.getElementById(`file`),z=document.getElementById(`file-input`),B=document.getElementById(`system`),V=document.getElementById(`mic`),sr=document.getElementById(`beat`),cr=document.getElementById(`section`),lr=document.getElementById(`fs`),H=document.getElementById(`hint`),U=document.getElementById(`drop-overlay`),ur=document.getElementById(`controls`),dr=4,W=0,ei=[`ring`,`wave`,`stars`,`monolith`,`aurora`,`warp`,`synth`,`fractal`,`liquid`,`glitch`],G=0;function ti(e){if(!isFinite(e)||e<0)return`0:00`;let t=Math.floor(e/60),n=Math.floor(e%60);return`${t}:${String(n).padStart(2,`0`)}`}async function ni(e){try{let t=await e.arrayBuffer();await I.loadArrayBuffer(t),H.hidden=!0}catch(t){console.error(`audio load failed:`,t),H.hidden=!1,H.textContent=`couldn't load "${e.name}" — try another file`}}or.addEventListener(`click`,()=>z.click()),z.addEventListener(`change`,()=>{z.files[0]&&ni(z.files[0])}),R.addEventListener(`click`,async()=>{R.disabled=!0,R.textContent=`…`;try{let e=await fetch(dn);if(!e.ok)throw Error(`HTTP ${e.status}`);await I.loadArrayBuffer(await e.arrayBuffer()),H.hidden=!0}catch(e){console.error(`demo track failed to load:`,e),R.textContent=`demo ✗`}finally{R.disabled=!1,R.textContent===`…`&&(R.textContent=`demo`)}}),B.addEventListener(`click`,async()=>{if(I.systemActive)I.stopSystemAudio();else{B.disabled=!0;try{let e=await I.findSystemDevice();if(!e){alert(`System audio loopback not found.

Run tools/system_audio.sh first, then try again.`);return}await I.startSystemAudio(e.deviceId),H.hidden=!0}catch(e){console.error(`system audio capture failed:`,e),alert(`Could not capture system audio: `+e.message)}finally{B.disabled=!1}}}),V.addEventListener(`click`,async()=>{if(I.micActive)I.stopMic();else{V.disabled=!0;try{await I.startMic(),H.hidden=!0}catch(e){console.error(`microphone capture failed:`,e),alert(`Could not access microphone: `+e.message)}finally{V.disabled=!1}}});var K=[{label:`beat off`,k:null},{label:`beat lo`,k:3},{label:`beat med`,k:2.2},{label:`beat hi`,k:1.4}],q=2;function J(){let e=K[q];I.setSensitivity(e.k),sr.textContent=e.label}sr.addEventListener(`click`,()=>{q=(q+1)%K.length,J()}),J();var Y={ghostPulse:0,sectionFlash:0,dropImpact:0};I.on(`beat`,({strength:e,ghost:t})=>{t&&(Y.ghostPulse=Math.min(1,Y.ghostPulse+.6*e))}),I.on(`section`,()=>{Y.sectionFlash=1}),I.on(`drop`,()=>{Y.dropImpact=1}),I.on(`ended`,()=>{H.hidden=!1,H.textContent=`track ended — drop a file or load the demo`});var X=0;window.addEventListener(`dragenter`,e=>{e.preventDefault(),X++,U.classList.add(`active`)}),window.addEventListener(`dragover`,e=>e.preventDefault()),window.addEventListener(`dragleave`,()=>{--X<=0&&(X=0,U.classList.remove(`active`))}),window.addEventListener(`drop`,e=>{e.preventDefault(),X=0,U.classList.remove(`active`);let t=e.dataTransfer.files[0];t&&ni(t)}),er.addEventListener(`click`,()=>I.toggle()),rr.addEventListener(`click`,()=>{I.setLoop(!I.loop),rr.classList.toggle(`active`,I.loop)}),nr.addEventListener(`input`,()=>I.setVolume(parseFloat(nr.value)));var Z=!1;function ri(){W=(W+1)%dr}function Q(){G=(G+1)%ei.length,ar.textContent=ei[G]}function ii(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}L.addEventListener(`pointerdown`,()=>{Z=!0}),window.addEventListener(`pointerup`,()=>{Z=!1}),L.addEventListener(`input`,()=>{I.duration&&I.seek(parseFloat(L.value))}),r.addEventListener(`click`,ri),ar.addEventListener(`click`,Q),lr.addEventListener(`click`,ii),window.addEventListener(`keydown`,e=>{e.target instanceof HTMLButtonElement||e.target instanceof HTMLInputElement||(e.code===`Space`?(e.preventDefault(),I.toggle()):e.key===`f`?ii():e.key===`p`?ri():e.key===`m`?Q():e.key===`b`&&(q=(q+1)%K.length,J()))});var ai;function $(){ur.classList.remove(`idle`),clearTimeout(ai),ai=setTimeout(()=>ur.classList.add(`idle`),3e3)}window.addEventListener(`mousemove`,$),window.addEventListener(`keydown`,$),$();var oi=performance.now()/1e3;function si(){let e=performance.now()/1e3,t=Math.min(.05,e-oi);oi=e,Y.ghostPulse*=Math.exp(-6*t),Y.sectionFlash*=Math.exp(-3*t),Y.dropImpact*=Math.exp(-4*t);let n=I.update(t);if(F.render(n,e,W,Y,G),er.textContent=I.playing?`⏸`:`⏵`,B.classList.toggle(`active`,I.systemActive),V.classList.toggle(`active`,I.micActive),I.duration>0){Math.abs(parseFloat(L.max)-I.duration)>.5&&(L.max=I.duration),Z||(L.value=I.currentTime);let e=I.tempo===null?``:` · ${Math.round(60/I.tempo)}`;tr.textContent=`${ti(I.currentTime)} / ${ti(I.duration)}${e}`}cr.textContent=I.section,requestAnimationFrame(si)}requestAnimationFrame(si);