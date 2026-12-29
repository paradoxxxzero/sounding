(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var sn=class{constructor(){this._listeners=new Map}on(e,t){let n=this._listeners.get(e);return n||(n=new Set,this._listeners.set(e,n)),n.add(t),this}off(e,t){let n=this._listeners.get(e);return n&&n.delete(t),this}once(e,t){let n=r=>{this.off(e,n),t(r)};return this.on(e,n)}emit(e,t){let n=this._listeners.get(e);if(n)for(let e of n)e(t);return this}removeAllListeners(e){return e?this._listeners.delete(e):this._listeners.clear(),this}},cn=class{constructor({fftSize:e=2048,volume:t=.8}={}){this.fftSize=e,this.volume=t,this.ctx=null,this.gain=null,this.mute=null,this.analyser=null,this.analyserFast=null,this.freqData=null,this.freqDataFast=null,this.timeData=null,this.splitter=null,this.analyserL=null,this.analyserR=null,this.timeDataL=null,this.timeDataR=null}ensureContext(){this.ctx||(this.ctx=new(window.AudioContext||window.webkitAudioContext),this.gain=this.ctx.createGain(),this.gain.gain.value=this.volume,this.mute=this.ctx.createGain(),this.mute.gain.value=0,this.mute.connect(this.ctx.destination),this.analyser=this.ctx.createAnalyser(),this.analyser.fftSize=this.fftSize,this.analyser.smoothingTimeConstant=.78,this.analyser.minDecibels=-100,this.analyser.maxDecibels=0,this.analyser.connect(this.mute),this.analyserFast=this.ctx.createAnalyser(),this.analyserFast.fftSize=this.fftSize,this.analyserFast.smoothingTimeConstant=.25,this.analyserFast.connect(this.mute),this.gain.connect(this.ctx.destination),this.gain.connect(this.analyser),this.gain.connect(this.analyserFast),this.freqData=new Uint8Array(this.analyser.frequencyBinCount),this.freqDataFast=new Uint8Array(this.analyserFast.frequencyBinCount),this.timeData=new Uint8Array(this.fftSize),this.splitter=this.ctx.createChannelSplitter(2),this.gain.connect(this.splitter),this.analyserL=this.ctx.createAnalyser(),this.analyserL.fftSize=this.fftSize,this.analyserR=this.ctx.createAnalyser(),this.analyserR.fftSize=this.fftSize,this.splitter.connect(this.analyserL,0),this.splitter.connect(this.analyserR,1),this.analyserL.connect(this.mute),this.analyserR.connect(this.mute),this.timeDataL=new Uint8Array(this.fftSize),this.timeDataR=new Uint8Array(this.fftSize)),this.ctx.state===`suspended`&&this.ctx.resume()}setVolume(e){this.volume=e,this.gain&&this.gain.gain.setTargetAtTime(e,this.ctx.currentTime,.02)}get sampleRate(){return this.ctx?this.ctx.sampleRate:48e3}get binCount(){return this.fftSize/2}},di=1/14,aa=1/8,i=1/6,a=1.4,o=class{constructor(e){this.fftSize=e,this.spectrum=new Uint8Array(e/2),this.rawRender=new Uint8Array(e/2),this.rawSpectrum=new Uint8Array(e/2),this.prevSpectrum=new Uint8Array(e/2),this.fluxWeights=null,this.spectrumFade=0,this.sub=0,this.bass=0,this.mid=0,this.treble=0,this.level=0}computeFluxWeights(e){let t=this.fftSize/2,n=Math.min(16e3,e*.45)/30;this.fluxWeights=new Float32Array(t);for(let e=0;e<t;e++){let r=30*n**+((e+.5)/t);this.fluxWeights[e]=1/(1+(r/550)**2)}}bandAvg(e,t,n,r){let i=Math.max(1,Math.floor(t/r)),a=Math.min(e.length-1,Math.ceil(n/r)),o=0;for(let t=i;t<=a;t++)o+=e[t];return o/((a-i+1)*255)}resampleLog(e,t,n){let r=t.length,i=n/this.fftSize,a=Math.min(16e3,n*.45)/30,o=e.length;for(let n=0;n<r;n++){let s=30*a**+(n/r),c=30*a**+((n+1)/r),l=Math.max(0,Math.min(o-1,Math.floor(s/i))),u=Math.max(l+1,Math.min(o,Math.ceil(c/i))),d=0;for(let t=l;t<u;t++)d+=e[t];t[n]=d/(u-l)}}process({freqData:e,timeData:t,freqDataFast:n,sampleRate:r,dt:o}){let s=r/this.fftSize,c=this.bandAvg(e,20,60,s),l=this.bandAvg(e,20,250,s),u=this.bandAvg(e,250,2e3,s),d=this.bandAvg(e,2e3,1e4,s),f=0;for(let e=0;e<t.length;e++){let n=(t[e]-128)/128;f+=n*n}let p=Math.min(1,Math.sqrt(f/t.length)*a),m=1-Math.exp(-o/di);this.sub+=(c-this.sub)*m,this.bass+=(l-this.bass)*m,this.mid+=(u-this.mid)*m,this.treble+=(d-this.treble)*m,this.level+=(p-this.level)*(1-Math.exp(-o/aa)),this.spectrumFade+=(1-this.spectrumFade)*(1-Math.exp(-o/i)),this.resampleLog(e,this.rawRender,r);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]=this.rawRender[e]*this.spectrumFade;this.resampleLog(n,this.rawSpectrum,r);let h=0;for(let e=0;e<this.rawSpectrum.length;e++){let t=this.rawSpectrum[e]-this.prevSpectrum[e];t>0&&(h+=this.fluxWeights[e]*t)}return h/=this.rawSpectrum.length*255,this.prevSpectrum.set(this.rawSpectrum),{spectrum:this.spectrum,sub:this.sub,bass:this.bass,mid:this.mid,treble:this.treble,level:this.level,flux:h}}decayIdle(e){let t=Math.exp(-e*3);this.sub*=t,this.bass*=t,this.mid*=t,this.treble*=t,this.level*=t,this.spectrumFade*=Math.exp(-e*2);for(let e=0;e<this.spectrum.length;e++)this.spectrum[e]*=this.spectrumFade;this.prevSpectrum.fill(0)}reset(){this.spectrumFade=0,this.sub=this.bass=this.mid=this.treble=this.level=0,this.prevSpectrum.fill(0),this.spectrum.fill(0)}},s=.3,c=.75,l=.015,u=Math.round(.45/l),d=.35,f=.1,p=.05,m=.3,h=90,g=24,_=64,v=class{constructor(e=2.2){this.sensitivityK=e,this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10,this.fluxHist=[],this.onsetTimes=[],this.beatTimes=[],this.ioiHist=new Float32Array(u),this._ioiSmooth=new Float32Array(u),this._foldedIOIs=[],this.tempo=null,this.tempoConf=0,this.gridNext=null}setSensitivity(e){this.sensitivityK=e}process({flux:e,level:t,now:n,dt:r}){let i=!1,a=0,o=!1;if(this.fluxHist.push(e),this.fluxHist.length>h&&this.fluxHist.shift(),this.sensitivityK!==null&&n-this.lastBeatAt>m){let t=this.fluxHist.length,r=Array.from(this.fluxHist).sort((e,t)=>e-t)[t>>1],o=1.4826*Array.from(this.fluxHist,e=>Math.abs(e-r)).sort((e,t)=>e-t)[t>>1]+.002,s=r+this.sensitivityK*o+.003;if(t>=20&&e>s&&e>.01){this.lastBeatAt=n;let t=Math.max(0,(e-s)/(s+.01));if(this.beatStrength=Math.min(1,.3+.7*t),this.beatAge=0,this.beatCount++,this.beatTimes.push(n),this.beatTimes.length>_&&this.beatTimes.shift(),this.onsetTimes.push(n),this.onsetTimes.length>g&&this.onsetTimes.shift(),this.updateTempo(),this.gridNext!==null){let e=Math.round((n-this.gridNext)/this.tempo),t=this.gridNext+e*this.tempo;Math.abs(n-t)<f&&(this.gridNext=t+this.tempo)}i=!0,a=this.beatStrength}}return this.gridNext!==null&&this.tempoConf>=d&&t>.04&&(n-this.gridNext>2*this.tempo?this.gridNext=n+this.tempo:n>=this.gridNext&&(n-this.lastBeatAt>m&&(this.lastBeatAt=this.gridNext,this.beatStrength=.25+.35*this.tempoConf,this.beatAge=0,this.beatCount++,this.beatTimes.push(this.gridNext),this.beatTimes.length>_&&this.beatTimes.shift(),i=!0,a=this.beatStrength,o=!0),this.gridNext+=this.tempo)),this.gridNext!==null&&this.onsetTimes.length&&n-this.onsetTimes[this.onsetTimes.length-1]>4&&(this.gridNext=null,this.tempoConf=0),{beatFired:i,strength:a,ghost:o}}phase(e){if(this.gridNext===null||this.tempo===null)return null;let t=1-(this.gridNext-e)/this.tempo;return t<0?0:t>1?1:t}updateTempo(){let e=this.onsetTimes;if(this.tempoConf=0,e.length<6){this.gridNext=null;return}let t=this.ioiHist;t.fill(0);let n=this._foldedIOIs;n.length=0;let r=0;for(let i=1;i<e.length;i++){let a=e[i]-e[i-1];for(;a>c;)a/=2;for(;a<s;)a*=2;let o=Math.floor((a-s)/l);o>=0&&o<u&&(t[o]++,r++,n.push(a))}if(r<5){this.gridNext=null;return}let i=this._ioiSmooth,a=0,o=-1;for(let e=0;e<u;e++){let n=e=>e<0||e>=u?0:t[e];i[e]=n(e-2)+2*n(e-1)+3*n(e)+2*n(e+1)+n(e+2),i[e]>o&&(o=i[e],a=e)}if(this.tempoConf=o/(3*r),this.tempoConf<d){this.gridNext=null;return}let f=s+(a+.5)*l,m=0,h=0;for(let e of n)Math.abs(e-f)<=p&&(m+=e,h++);let g=h>=3?m/h:f,_=this.tempo===null||Math.abs(g-this.tempo)/this.tempo>.12;_&&(this.tempo=g),(_||this.gridNext===null)&&(this.gridNext=e[e.length-1]+this.tempo)}decayIdle(e){this.beatStrength*=Math.exp(-e*4),this.fluxHist.length=0}resetGrid(){this.onsetTimes.length=0,this.beatTimes.length=0,this.ioiHist.fill(0),this.tempo=null,this.tempoConf=0,this.gridNext=null,this.fluxHist.length=0}reset(){this.resetGrid(),this.beatStrength=0,this.beatAge=10,this.beatCount=0,this.lastBeatAt=-10}},y=1.5,b=12,x=8,S=.02,C=.045,w=-.06,T=.07,E=4,D=3,O=.9,k=.4,A=.7,j=.45,ee=.15,te=-.002,ne=.5,re=3.5,ie=.3,ae=.7,oe=class{constructor(){this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}process({level:e,now:t,dt:n}){this.sectionTime+=n,this.eShort+=(e-this.eShort)*(1-Math.exp(-n/y)),this.eSlow+=(e-this.eSlow)*(1-Math.exp(-n/b));let r=this.eShort-this.eSlow,i=n>0?(r-this.prevGap)/n:0;this.gapRate+=(i-this.gapRate)*(1-Math.exp(-n/ne)),this.gapRateSlow+=(i-this.gapRateSlow)*(1-Math.exp(-n/re)),this.prevGap=r,this.dropEnv*=Math.exp(-n/O),this.dropHold>0&&(this.dropHold-=n);let a=!1,o=this.section;if(this.sectionTime>x){if(this.eShort>T&&this.gapRate>S&&t-this.lastDropAt>E&&(this.lastDropAt=t,this.dropEnv=1,this.dropHold=D,this.buildTension=0,this.calm=0,a=!0),this.dropHold>0)this.section=`drop`;else if(r<w)this.section=`breakdown`,this.calm=Math.min(1,this.calm+n*ie),this.buildTension=Math.max(0,this.buildTension-n*A);else if(this.eShort>T){let e=t-this.lastDropAt>E,i=r>C&&this.gapRateSlow>te&&e;this.buildTension=i?Math.min(1,this.buildTension+n*k):Math.max(0,this.buildTension-n*A),this.section=this.buildTension>(this.section===`build`?ee:j)?`build`:`groove`,this.calm=Math.max(0,this.calm-n*ae)}else this.section=`groove`,this.buildTension=Math.max(0,this.buildTension-n*A),this.calm=Math.max(0,this.calm-n*ae)}else this.section=`groove`;return{sectionChanged:this.section!==o,from:o,to:this.section,dropFired:a,gap:r}}reset(){this.eShort=0,this.eSlow=0,this.prevGap=0,this.gapRate=0,this.gapRateSlow=0,this.sectionTime=0,this.dropEnv=0,this.dropHold=0,this.buildTension=0,this.calm=0,this.lastDropAt=-10,this.section=`groove`}},se=.3,ce=.5,le=.4,ue=.4,de=.4,et=.3,tt=1.2,nt=2.8,rt=25,M=8,it=.6,N=30,at=.02,ot=class{constructor(){this.brightness=0,this.dynamics=0,this.activity=0,this.tonality=0,this.rolloff=0,this.percussiveness=0,this._mag=null,this._magLut=null,this._lutMin=null,this._lutMax=null}process({freqData:e,timeData:t,flux:n,sampleRate:r,fftSize:i,minDecibels:a,maxDecibels:o,dt:s}){let c=r/i,l=0,u=0;for(let t=1;t<e.length;t++){let n=e[t];n>0&&(l+=t*c*n,u+=n)}let d=0;if(u>0){let e=Math.min(16e3,r*.45),t=Math.max(30,Math.min(e,l/u));d=Math.log(t/30)/Math.log(e/30)}this.brightness+=(d-this.brightness)*(1-Math.exp(-s/se));let f=0,p=0;for(let e=0;e<t.length;e++){let n=Math.abs((t[e]-128)/128);n>f&&(f=n),p+=n*n}let m=Math.sqrt(p/t.length),h=m>1e-4?f/m:0,g=Math.max(0,Math.min(1,(h-tt)/nt));this.dynamics+=(g-this.dynamics)*(1-Math.exp(-s/ce));let _=Math.max(0,Math.min(1,n*rt));if(this.activity+=(_-this.activity)*(1-Math.exp(-s/le)),this._lutMin!==a||this._lutMax!==o){this._lutMin=a,this._lutMax=o,this._magLut=new Float32Array(256);let e=(o-a)/255;for(let t=0;t<256;t++)this._magLut[t]=10**((a+t*e)/20)}let v=this._magLut,y=this._mag&&this._mag.length===e.length?this._mag:this._mag=new Float32Array(e.length),b=m<=1e-4,x=0,S=0;for(let t=1;t<e.length;t++){let n=v[e[t]];y[t]=n,x+=n,n>S&&(S=n)}let C=0,w=0,T=0,E=S*at;for(let t=1;t<e.length;t++){let e=y[t];e>E&&(C+=Math.log(e),w+=e,T++)}let D=0;if(!b&&T>1&&w>0){let e=Math.exp(C/T)/(w/T);D=Math.max(0,Math.min(1,1-e))}this.tonality+=(D-this.tonality)*(1-Math.exp(-s/ue));let O=0;if(!b&&x>0){let t=.85*x,n=0,i=N;for(let r=1;r<e.length;r++)if((n+=y[r])>=t){i=r*c;break}let a=Math.min(16e3,r*.45);i=Math.max(N,Math.min(a,i)),O=Math.log(i/N)/Math.log(a/N)}this.rolloff+=(O-this.rolloff)*(1-Math.exp(-s/de));let k=0,A=Math.floor(t.length/M);if(A>0){let e=0,n=0;for(let r=0;r<M;r++){let i=0,a=r*A;for(let e=a;e<a+A;e++){let n=(t[e]-128)/128;i+=n*n}let o=Math.sqrt(i/A);e+=o,n+=o*o}let r=e/M;if(r>1e-4){let e=Math.max(0,n/M-r*r),t=Math.sqrt(e)/r;k=Math.min(1,t/it)}}this.percussiveness+=(k-this.percussiveness)*(1-Math.exp(-s/et))}decayIdle(e){let t=Math.exp(-e*3);this.brightness*=t,this.dynamics*=t,this.activity*=t,this.tonality*=t,this.rolloff*=t,this.percussiveness*=t}reset(){this.brightness=0,this.dynamics=0,this.activity=0,this.tonality=0,this.rolloff=0,this.percussiveness=0}},st=.4,ct=.25,lt=.08,ut=2.5,dt=1e-9,en=class{constructor(){this.width=0,this.panorama=.5,this.levelL=0,this.levelR=0}process({timeDataL:e,timeDataR:t,dt:n}){let r=e.length,i=0,a=0;for(let n=0;n<r;n++)i+=e[n],a+=t[n];let o=i/r,s=a/r,c=0,l=0,u=0;for(let n=0;n<r;n++){let r=(e[n]-o)/128,i=(t[n]-s)/128;c+=r*r,l+=i*i,u+=r*i}c/=r,l/=r,u/=r;let d=1-u/(Math.sqrt(c*l)+dt);d<0?d=0:d>1&&(d=1);let f=.5+.5*((l-c)/(l+c+dt));f<0?f=0:f>1&&(f=1),this.width+=(d-this.width)*(1-Math.exp(-n/st)),this.panorama+=(f-this.panorama)*(1-Math.exp(-n/ct));let p=Math.min(1,Math.sqrt(c)*ut),m=Math.min(1,Math.sqrt(l)*ut),h=1-Math.exp(-n/lt);this.levelL+=(p-this.levelL)*h,this.levelR+=(m-this.levelR)*h}decayIdle(e){let t=Math.exp(-e*3);this.width*=t,this.panorama=.5+(this.panorama-.5)*t,this.levelL*=t,this.levelR*=t}reset(){this.width=0,this.panorama=.5,this.levelL=0,this.levelR=0}},tn=class{constructor(e,{onEnded:t}={}){this.graph=e,this.onEnded=t,this.buffer=null,this.source=null,this.playing=!1,this.loop=!1,this.offset=0,this.startedAt=0}async loadArrayBuffer(e){this.graph.ensureContext();let t=await this.graph.ctx.decodeAudioData(e);this.stopSource(),this.buffer=t,this.offset=0,this.play()}async loadUrl(e){this.graph.ensureContext();let t=await fetch(e);if(!t.ok)throw Error(`HTTP ${t.status}`);return this.loadArrayBuffer(await t.arrayBuffer())}play(){if(!this.buffer)return;this.graph.ensureContext(),this.stopSource();let e=this.graph.ctx,t=e.createBufferSource();t.buffer=this.buffer,t.loop=this.loop,t.connect(this.graph.gain),t.onended=()=>{this.source===t&&!this.loop&&(this.playing=!1,this.offset=0,this.source=null,this.onEnded&&this.onEnded())};let n=Math.min(this.offset,this.buffer.duration);t.start(0,n),this.source=t,this.startedAt=e.currentTime-n,this.playing=!0}pause(){this.playing&&=(this.offset=this.currentTime,this.stopSource(),!1)}stopSource(){if(this.source){this.source.onended=null;try{this.source.stop()}catch{}this.source.disconnect(),this.source=null}}toggle(){this.playing?this.pause():this.play()}seek(e){this.buffer&&(e=Math.max(0,Math.min(e,this.buffer.duration-.01)),this.playing?(this.offset=e,this.play()):this.offset=e)}setLoop(e){this.loop=e,this.source&&(this.source.loop=e)}get currentTime(){let e=this.graph.ctx;return e?this.playing?e.currentTime-this.startedAt:this.offset:0}get duration(){return this.buffer?this.buffer.duration:0}},nn={echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1},rn=class{constructor(e){this.graph=e,this.systemActive=!1,this.systemStream=null,this.systemSource=null,this.micActive=!1,this.micStream=null,this.micSource=null}async findSystemDevice(){let e=e=>e.find(e=>e.kind===`audioinput`&&/loopback/i.test(e.label)),t=await navigator.mediaDevices.enumerateDevices(),n=e(t);if(!n&&t.some(e=>e.kind===`audioinput`&&e.label===``)){try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(e=>e.stop())}catch{return null}t=await navigator.mediaDevices.enumerateDevices(),n=e(t)}return n||null}async startSystemAudio(e){this.graph.ensureContext();let t=await navigator.mediaDevices.getUserMedia({audio:{...e?{deviceId:{exact:e}}:{},...nn}});return this.systemStream=t,this.systemSource=this.graph.ctx.createMediaStreamSource(t),this.systemSource.connect(this.graph.analyser),this.systemSource.connect(this.graph.analyserFast),this.systemActive=!0,t}stopSystemAudio(){this.systemSource&&=(this.systemSource.disconnect(),null),this.systemStream&&=(this.systemStream.getTracks().forEach(e=>e.stop()),null),this.systemActive=!1}async startMic(){this.graph.ensureContext();let e=await navigator.mediaDevices.getUserMedia({audio:{...nn}});return this.micStream=e,this.micSource=this.graph.ctx.createMediaStreamSource(e),this.micSource.connect(this.graph.analyser),this.micSource.connect(this.graph.analyserFast),this.micActive=!0,e}stopMic(){this.micSource&&=(this.micSource.disconnect(),null),this.micStream&&=(this.micStream.getTracks().forEach(e=>e.stop()),null),this.micActive=!1}};function an(e){return{spectrum:e.spectrum,sub:e.sub,bass:e.bass,mid:e.mid,treble:e.treble,level:e.level,brightness:e.brightness,dynamics:e.dynamics,activity:e.activity,tonality:e.tonality,rolloff:e.rolloff,percussiveness:e.percussiveness,stereoWidth:e.stereoWidth,panorama:e.panorama,levelL:e.levelL,levelR:e.levelR,beatStrength:e.beatStrength,beatAge:e.beatAge,tempo:e.tempo,bpm:e.tempo!==null&&e.tempo!==void 0?60/e.tempo:null,tempoConf:e.tempoConf,beatPhase:e.beatPhase,section:e.section,dropEnv:e.dropEnv,buildTension:e.buildTension,calm:e.calm}}var on={off:null,lo:3,med:2.2,hi:1.4},e=class extends sn{constructor(e={}){super();let{sensitivity:t=`med`,volume:n=.8,loop:r=!1,fftSize:i=2048}=e;this.graph=new cn({fftSize:i,volume:n}),this.playback=new tn(this.graph,{onEnded:()=>this._onEnded()}),this.capture=new rn(this.graph),this.spectrum=new o(i),this.rhythm=new v(this._resolveSens(t)),this.sections=new oe,this.atmosphere=new ot,this.stereo=new en,this.playback.loop=r,this._externalNodes=[],this._lastPerf=0,this._clockStarted=!1,this._weightsReady=!1}_resolveSens(e){return typeof e==`number`?e:on[e]??on.med}get context(){return this.graph.ctx}get gainNode(){return this.graph.gain}get fftSize(){return this.graph.fftSize}_ensureWeights(){!this._weightsReady&&this.graph.ctx&&(this.spectrum.computeFluxWeights(this.graph.sampleRate),this._weightsReady=!0)}_onEnded(){this.resetAnalysis(),this.emit(`ended`,{time:this.graph.ctx?this.graph.ctx.currentTime:0})}async loadArrayBuffer(e){await this.playback.loadArrayBuffer(e),this.resetAnalysis()}async loadUrl(e){await this.playback.loadUrl(e),this.resetAnalysis()}async startMic(){return this.capture.startMic()}stopMic(){this.capture.stopMic()}async findSystemDevice(){return this.capture.findSystemDevice()}async startSystemAudio(e){return this.capture.startSystemAudio(e)}stopSystemAudio(){this.capture.stopSystemAudio()}connect(e){this.graph.ensureContext(),e.connect(this.graph.analyser),e.connect(this.graph.analyserFast),this._externalNodes.push(e)}disconnect(e){let t=this._externalNodes.indexOf(e);t>=0&&this._externalNodes.splice(t,1),e.disconnect()}play(){this.playback.play()}pause(){this.playback.pause()}toggle(){this.playback.toggle()}seek(e){this.playback.seek(e),this.resetAnalysis()}setVolume(e){this.graph.setVolume(e)}setLoop(e){this.playback.setLoop(e)}setSensitivity(e){this.rhythm.setSensitivity(typeof e==`number`||e===null?e:this._resolveSens(e))}get playing(){return this.playback.playing}get loop(){return this.playback.loop}get volume(){return this.graph.volume}get buffer(){return this.playback.buffer}get currentTime(){return this.playback.currentTime}get duration(){return this.playback.duration}get systemActive(){return this.capture.systemActive}get micActive(){return this.capture.micActive}get tempo(){return this.rhythm.tempo}get bpm(){return this.rhythm.tempo===null?null:60/this.rhythm.tempo}get tempoConf(){return this.rhythm.tempoConf}get beatPhase(){return this.rhythm.phase(this._now())}get beatStrength(){return this.rhythm.beatStrength}get beatAge(){return this.rhythm.beatAge}get sensitivityK(){return this.rhythm.sensitivityK}get section(){return this.sections.section}get dropEnv(){return this.sections.dropEnv}get buildTension(){return this.sections.buildTension}get calm(){return this.sections.calm}get eShort(){return this.sections.eShort}get eSlow(){return this.sections.eSlow}get gap(){return this.sections.eShort-this.sections.eSlow}get gapRate(){return this.sections.gapRate}get gapRateSlow(){return this.sections.gapRateSlow}get level(){return this.spectrum.level}get sub(){return this.spectrum.sub}get bass(){return this.spectrum.bass}get mid(){return this.spectrum.mid}get treble(){return this.spectrum.treble}get stereoWidth(){return this.stereo.width}get panorama(){return this.stereo.panorama}get levelL(){return this.stereo.levelL}get levelR(){return this.stereo.levelR}_now(){return this.graph.ctx?this.graph.ctx.currentTime:0}resetAnalysis(){this.rhythm.resetGrid(),this.sections.reset()}reset(){this.resetAnalysis(),this.rhythm.reset(),this.spectrum.reset(),this.atmosphere.reset(),this.stereo.reset()}update(e){let t=this.graph.ctx;if(!t)return function(e){return an({spectrum:e,sub:0,bass:0,mid:0,treble:0,level:0,brightness:0,dynamics:0,activity:0,tonality:0,rolloff:0,percussiveness:0,stereoWidth:0,panorama:.5,levelL:0,levelR:0,beatStrength:0,beatAge:10,tempo:null,tempoConf:0,beatPhase:null,section:`groove`,dropEnv:0,buildTension:0,calm:0})}(this.spectrum.spectrum);let n=t.currentTime,r=performance.now()/1e3,i;this._clockStarted?(i=r-this._lastPerf,this._lastPerf=r):(this._clockStarted=!0,this._lastPerf=r,i=0),i>0||(i=0),i>.1&&(i=.1);let a=this.playback.playing||this.capture.systemActive||this.capture.micActive||this._externalNodes.length>0;if(this._ensureWeights(),a){let e=this.graph;e.analyser.getByteFrequencyData(e.freqData),e.analyser.getByteTimeDomainData(e.timeData),e.analyserFast.getByteFrequencyData(e.freqDataFast),e.analyserL.getByteTimeDomainData(e.timeDataL),e.analyserR.getByteTimeDomainData(e.timeDataR);let t=this.spectrum.process({freqData:e.freqData,timeData:e.timeData,freqDataFast:e.freqDataFast,sampleRate:e.sampleRate,dt:i}),r=this.rhythm.process({flux:t.flux,level:t.level,now:n,dt:i});r.beatFired&&this.emit(`beat`,{strength:r.strength,time:n,ghost:r.ghost});let a=this.sections.process({level:t.level,now:n,dt:i});return a.dropFired&&this.emit(`drop`,{time:n}),a.sectionChanged&&this.emit(`section`,{from:a.from,to:a.to,time:n}),this.atmosphere.process({freqData:e.freqData,timeData:e.timeData,flux:t.flux,sampleRate:e.sampleRate,fftSize:e.fftSize,minDecibels:e.analyser.minDecibels,maxDecibels:e.analyser.maxDecibels,dt:i}),this.stereo.process({timeDataL:e.timeDataL,timeDataR:e.timeDataR,dt:i}),this.rhythm.beatAge=Math.min(this.rhythm.beatAge+i,10),an({spectrum:t.spectrum,sub:t.sub,bass:t.bass,mid:t.mid,treble:t.treble,level:t.level,brightness:this.atmosphere.brightness,dynamics:this.atmosphere.dynamics,activity:this.atmosphere.activity,tonality:this.atmosphere.tonality,rolloff:this.atmosphere.rolloff,percussiveness:this.atmosphere.percussiveness,stereoWidth:this.stereo.width,panorama:this.stereo.panorama,levelL:this.stereo.levelL,levelR:this.stereo.levelR,beatStrength:this.rhythm.beatStrength,beatAge:this.rhythm.beatAge,tempo:this.rhythm.tempo,tempoConf:this.rhythm.tempoConf,beatPhase:this.rhythm.phase(n),section:this.sections.section,dropEnv:this.sections.dropEnv,buildTension:this.sections.buildTension,calm:this.sections.calm})}return this.spectrum.decayIdle(i),this.rhythm.decayIdle(i),this.rhythm.resetGrid(),this.sections.reset(),this.atmosphere.decayIdle(i),this.stereo.decayIdle(i),this.rhythm.beatAge=Math.min(this.rhythm.beatAge+i,10),an({spectrum:this.spectrum.spectrum,sub:this.spectrum.sub,bass:this.spectrum.bass,mid:this.spectrum.mid,treble:this.spectrum.treble,level:this.spectrum.level,brightness:this.atmosphere.brightness,dynamics:this.atmosphere.dynamics,activity:this.atmosphere.activity,tonality:this.atmosphere.tonality,rolloff:this.atmosphere.rolloff,percussiveness:this.atmosphere.percussiveness,stereoWidth:this.stereo.width,panorama:this.stereo.panorama,levelL:this.stereo.levelL,levelR:this.stereo.levelR,beatStrength:this.rhythm.beatStrength,beatAge:this.rhythm.beatAge,tempo:this.rhythm.tempo,tempoConf:this.rhythm.tempoConf,beatPhase:null,section:this.sections.section,dropEnv:this.sections.dropEnv,buildTension:this.sections.buildTension,calm:this.sections.calm})}},P=`#version 300 es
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
uniform float     u_tempo;         // BPM of the detected grid (0 = none)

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
`,ln=[t+`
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
  // Motion trails: render each star at 3 time offsets (current + 2 previous)
  // with decreasing intensity, creating a trail as the star drifts.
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
      // trail: 3 samples at decreasing time offsets
      for (int trail = 0; trail < 3; trail++) {
        float ft = float(trail);
        float timeOffset = u_time - ft * 0.15;  // previous positions
        vec2 pos = vec2(h1, h2);
        // slow drift, unique per star; wide stereo → stars wander further apart,
        // and loud/busy music makes the whole field wander more
        float drift = 0.18 + 0.12 * u_stereoWidth + 0.20 * u_level + 0.12 * u_activity;
        pos += drift * vec2(sin(timeOffset * (0.2 + 0.3 * h1) + h2 * TAU),
                           cos(timeOffset * (0.2 + 0.3 * h2) + h1 * TAU));
        float dist = length(cf - vec2(float(ox), float(oy)) - pos);
        // twinkle — bright, percussive material makes the stars shimmer faster
        float tw = 0.5 + 0.5 * sin(timeOffset * (1.5 + 3.0 * h1 + 4.5 * u_treble + 3.0 * u_percussiveness) + h2 * TAU);
        // stars swell with the low end and flare on each beat
        float size = (0.05 + 0.09 * h1) * (1.0 + 0.55 * u_bass + 0.50 * beatEnv(7.0) + 0.35 * u_sub);
        float p = exp(-dist * dist / (size * size)) * tw;
        // audio reactivity: brightness follows level, groove, beats and the sub thump
        p *= (0.25 + 0.9 * u_level + 0.7 * groove + 0.6 * beatEnv(6.0) + 0.4 * u_sub);
        // trail fade: each previous position is dimmer
        float trailFade = 1.0 / (1.0 + 2.0 * ft);
        particles += p * palette(h1 * 0.8 + timeOffset * 0.02) * trailFade;
      }
    }
  }
  col += particles * 0.85;

  // ---------- nebula clouds: soft fbm layers that bloom in calm sections ----------
  float nebula = fbm(uv * 0.8 + vec2(u_time * 0.02, u_time * 0.015));
  nebula = smoothstep(0.3, 0.7, nebula);
  // calm → more nebula; loud → less (nebula is for ambient moments)
  float nebulaIntensity = nebula * (0.3 + 0.7 * u_calm) * (0.5 + 0.5 * u_level);
  col += nebulaIntensity * palette(0.6 + u_time * 0.01) * 0.15;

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

  // Beat ripple: a shockwave expands from the form's centre on each beat,
  // rippling the field and halo outward like a struck bell.
  float ripple = exp(-abs(r0 - u_beatAge * 1.6) * 14.0) * exp(-u_beatAge * 3.0) * u_beatStrength;
  col += ripple * palette(0.6 + u_time * 0.03) * 0.45;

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
  // with vertical ray structure; the music drives their motion — loudness
  // rocks the sway, beats make them flare upward, treble quickens the rays.
  // Volumetric depth: three parallax layers at different distances, each with
  // its own sway offset, creating a sense of depth as the camera drifts.
  float sway = (0.12 + 0.30 * u_level) * hasGrid * sin(phase * TAU);
  vec3 aurora = vec3(0.0);
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float depth = 0.6 + 0.4 * fl;  // 0.6, 1.0, 1.4 — near, mid, far
    float parallax = 0.08 * fl * sin(u_time * 0.05 + fl * 2.0);  // gentle drift
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      // wavering base of the curtain; wide stereo stretches the curtains wider,
      // and the sub thump makes the base undulate deeper
      float baseWave = fbm(vec2(uv.x * (1.2 + 0.3 * fi) * (1.0 - 0.25 * u_stereoWidth) + t * (0.4 + 0.2 * fi) + sway + fi * 7.3 + parallax, fi * 3.1));
      float baseY = -0.15 + 0.4 * baseWave * (1.0 + 0.5 * u_sub);
      float h = uv.y - baseY;                        // height above the base
      // the curtains reach higher when the music is loud and flare on each beat
      float reach = 1.3 * (1.0 + 0.40 * u_level + 0.35 * beatEnv(7.0) + 0.20 * u_bass);
      // (1 - smoothstep) instead of a reversed-edge smoothstep: edge0 > edge1 is
      // undefined behavior per the GLSL ES spec, even though desktop GL tolerates it
      float rise = (1.0 - smoothstep(0.0, reach, h)) * smoothstep(-0.35, 0.05, h);
      // vertical ray structure — bright, busy material makes the rays shimmer faster
      float rays = fbm(vec2(uv.x * (5.0 + 1.5 * fi) + t * 1.5 + sway * 2.0 + parallax * 1.5, u_time * (0.05 + 0.20 * u_treble + 0.12 * u_activity) + fi * 11.0));
      float rayMask = smoothstep(0.3, 0.8, rays);
      float intensity = rise * (0.35 + 0.65 * rayMask);
      // color: shifted by the brightness descriptor (warm ↔ cool)
      vec3 vc = palette(0.3 + 0.15 * fi + baseWave * 0.3 + u_time * 0.008);
      vc = mix(vc, mix(vec3(0.25, 0.9, 0.55), vec3(0.55, 0.35, 0.95), u_brightness), 0.55);
      // depth attenuation: far layers are dimmer and slightly bluer
      float depthFade = 1.0 / (1.0 + 0.3 * fl);
      vc = mix(vc, vec3(0.4, 0.5, 0.8), 0.15 * fl);
      aurora += intensity * vc * (0.22 + 0.45 * u_level + 0.2 * u_sub + 0.25 * groove) * (1.0 - 0.25 * fi) * depthFade;
    }
  }
  col += aurora;

  // Beat sparkles: bright points that flash along the curtains on each beat,
  // like ice crystals catching the light. Position follows the curtain base.
  float sparklePhase = u_beatAge * 3.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    vec2 sparkPos = vec2(hash(vec2(fi, 10.0)) * 2.0 - 1.0, -0.1 + 0.3 * hash(vec2(fi, 11.0)));
    sparkPos.x += 0.1 * sin(u_time * 0.3 + fi);
    float dd = length(uv - sparkPos);
    float sparkle = exp(-dd * dd * 200.0) * exp(-u_beatAge * 4.0) * u_beatStrength;
    col += sparkle * vec3(1.0, 0.95, 0.8) * 0.6;
  }

  // Beat ripple: a gust of light travels along the curtains on each beat —
  // the aurora's native axis is along the curtain, so the strike runs the
  // length of the band like a wind gust, brighter where the curtains rise.
  float gust = exp(-abs(uv.x - (u_beatAge * 1.8 - 0.9)) * 5.0)
             * exp(-u_beatAge * 2.4) * u_beatStrength;
  col += gust * aurora * 0.9;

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

  // streaks stretched along the tunnel (depth) axis. The angular coordinate is
  // sampled on a circle (cos/sin) so the pattern is seamless around the full
  // 360° — atan2's branch cut along the -x axis would otherwise tear the
  // streaks into a visible seam. Depth slides the sample point so the streaks
  // stretch along the tunnel.
  vec2 circ = vec2(cos(a), sin(a));
  float n1 = noise(circ * 6.0 + vec2(0.0, q.y * 0.8));
  float n2 = noise(circ * 13.0 + 50.0 + vec2(0.0, q.y * 1.6));
  float streak = smoothstep(0.55, 0.95, n1 * 0.7 + n2 * 0.3);

  // spectrum mapped around the circumference tints the walls; mirrored with a
  // triangle wave so the mapping is seamless where the angle wraps — the two
  // ends meet at the same value instead of bass meeting treble at the seam
  float specT = 1.0 - abs(1.0 - 2.0 * fract((a + PI) / TAU));
  float specBin = texture(u_spectrum, vec2(specT, 0.5)).r;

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

  // Beat ripple: a ring of light expands from the sun on each beat — the sun
  // is the scene's light source, so the strike radiates outward through sky
  // and grid alike, like a shockwave off the horizon.
  float sunRipple = length(uv - vec2(0.0, horizon + 0.28));
  float ripple = exp(-abs(sunRipple - u_beatAge * 1.5) * 10.0)
               * exp(-u_beatAge * 3.0) * u_beatStrength;
  col += ripple * vec3(1.0, 0.45, 0.65) * 0.5;

  // Horizon haze: atmospheric fog that thickens near the horizon line,
  // tinted by the sun's color and responding to level/rolloff
  float hazeDist = abs(uv.y - horizon);
  float haze = exp(-hazeDist * 8.0) * (0.3 + 0.4 * u_level + 0.2 * u_rolloff);
  col += haze * vec3(0.8, 0.3, 0.5) * 0.25;

  // Scanline overlay: subtle horizontal lines for CRT/retro feel, animated
  // slowly and modulated by brightness (brighter → more visible)
  float scanline = sin(gl_FragCoord.y * 3.14159 * 0.5 + u_time * 2.0) * 0.5 + 0.5;
  scanline = mix(0.95, 1.0, scanline * (0.3 + 0.7 * u_brightness));
  col *= scanline;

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

  // Beat ripple: the strike ripples through the escape-time colouring — a
  // wavefront of shifted iteration counts sweeps out from the centre, so the
  // palette bands ripple like struck water.
  float rippleR = length(uv);
  float ripple = exp(-abs(rippleR - u_beatAge * 1.6) * 6.0)
               * exp(-u_beatAge * 2.5) * u_beatStrength;

  vec3 col;
  if (iter >= 64.0) {
    col = palette(u_time * 0.02) * 0.12; // inside the set: dark tint
  } else {
    float sm = iter - log2(log2(dot(zz, zz))) + 4.0; // smooth iteration count
    sm += ripple * 3.0; // the wavefront shifts the colour bands as it passes
    col = palette(sm * 0.16 + u_time * 0.02 + u_brightness * 0.5);
    col *= 0.5 + 0.6 * u_level + 0.3 * groove;
    col *= smoothstep(0.5, 8.0, sm); // darken the fast-escape far field
  }
  col += ripple * palette(0.5 + u_time * 0.03) * 0.25;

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

  // Beat ripple: a wavefront travels through the gooey field, pushing the
  // surface outward as it passes — the liquid physically ripples like struck
  // water, and the rim (surface tension) flares where the front crosses.
  float rippleR = length(uv);
  float ripple = exp(-abs(rippleR - u_beatAge * 1.4) * 8.0)
               * exp(-u_beatAge * 3.0) * u_beatStrength;
  field *= 1.0 + ripple * 0.4;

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

  // Beat ripple: a tear runs down the screen on each beat — a band of rows
  // where displacement and RGB separation spike as the wavefront passes,
  // like a signal glitch sweeping through the picture.
  float tear = exp(-abs(uv.y - (1.0 - u_beatAge * 2.2)) * 6.0)
             * exp(-u_beatAge * 2.5) * u_beatStrength;

  // block displacement: shift random rows horizontally; sub drives the
  // displacement amount, panorama biases it toward the pan side
  float row = floor((uv.y + 1.0) * 14.0);
  float rowHash = hash(vec2(row, floor(t * 10.0)));
  float shift = (rowHash - 0.5) * 0.5 * glitch * step(0.55, rowHash) * (1.0 + 0.6 * u_sub)
              + panBias(0.08) * glitch
              + tear * (rowHash - 0.5) * 0.7;   // the tear band displaces harder
  vec2 guv = vec2(uv.x + shift, uv.y);

  // base: spectrum bands, sampled per channel for RGB separation; wide stereo
  // spreads the channels further apart
  float sep = 0.006 + 0.025 * glitch + 0.012 * u_stereoWidth + tear * 0.02;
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
`,t+`
void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  uv.x -= panBias(0.08);  // panorama leans the plate

  // plate coordinates; figure scale grows with rolloff (bright → larger figures)
  // and the sub thump (deep → big slow figures)
  vec2 p = uv * (1.0 + 0.45 * u_rolloff + 0.25 * u_sub);

  // which mode shapes ring: sample the log spectrum at bass / mid / treble
  float sB = texture(u_spectrum, vec2(0.06, 0.5)).r;
  float sM = texture(u_spectrum, vec2(0.30, 0.5)).r;
  float sT = texture(u_spectrum, vec2(0.72, 0.5)).r;

  // mode numbers: sub anchors the large (low-order) figures, treble the fine
  // dense ones; band energy nudges the partners so figures re-form as it moves
  float nA = 2.0 + floor(u_sub * 3.0);
  float mA = nA + 1.0 + floor(sB * 2.0);
  float nB = nA + 2.0 + floor(sM * 3.0);
  float mB = nB + 1.0;
  float nC = nB + 3.0 + floor(sT * 4.0);
  float mC = nC + 2.0;

  // square-plate Chladni mode shapes (degenerate pair, minus sign)
  float figA = sin(nA * PI * p.x) * sin(mA * PI * p.y) - sin(mA * PI * p.x) * sin(nA * PI * p.y);
  float figB = sin(nB * PI * p.x) * sin(mB * PI * p.y) - sin(mB * PI * p.x) * sin(nB * PI * p.y);
  float figC = sin(nC * PI * p.x) * sin(mC * PI * p.y) - sin(mC * PI * p.x) * sin(nC * PI * p.y);

  // blend the figures by band energy (fundamental always rings a little, so
  // silence still shows a simple figure instead of sand everywhere)
  float wA = 0.30 + sB, wB = 0.10 + sM, wC = 0.05 + sT;
  float pattern = (figA * wA + figB * wB + figC * wC) / (wA + wB + wC);

  // Beat ripple: striking the plate rings it — a wavefront wobbles the nodal
  // lines outward as it passes, so the sand rearranges in a travelling ripple.
  float rippleR = length(p);
  float ripple = exp(-abs(rippleR - u_beatAge * 1.5) * 7.0)
               * exp(-u_beatAge * 2.8) * u_beatStrength;
  pattern += ripple * 0.25 * sin(rippleR * 14.0 - u_beatAge * 25.0);

  // sand collects on the nodal lines (|pattern| → 0). Tonality: tonal → crisp
  // closed figures; noisy → a scattered, fuzzy band.
  float eps = mix(0.22, 0.05, u_tonality);

  // percussive transients kick the sand loose into a new arrangement
  float kick = beatEnv(9.0) * (0.35 + 0.65 * u_percussiveness);
  vec2 gcell = floor(p * 70.0);
  float grain = hash(gcell);
  float jitter = kick * (hash(gcell + floor(u_time * 6.0)) - 0.5) * 0.6;
  float sandField = abs(pattern + jitter);

  float nodal = 1.0 - smoothstep(eps * 0.4, eps, sandField);
  float sand = nodal * (0.35 + 0.65 * grain);
  sand *= 0.45 + 0.9 * u_level + 0.35 * groove;   // more energy → more sand

  // dark plate with a faint sheen; sand is warm bright grains tinted by palette
  vec3 col = vec3(0.030, 0.030, 0.038);
  col += 0.015 * (0.5 + 0.5 * sin(p.x * 2.0) * sin(p.y * 2.0));
  vec3 sandCol = mix(vec3(0.92, 0.86, 0.74), palette(0.5 + u_time * 0.02), 0.30 + 0.35 * u_brightness);
  col += sand * sandCol * (0.85 + 0.5 * u_level);

  // square plate edge: dark surround + a subtle rim light on the border
  vec2 ap = abs(uv);
  float squareDist = max(ap.x, ap.y);
  float plateMask = 1.0 - smoothstep(0.98, 1.02, squareDist);
  float rim = exp(-abs(squareDist - 1.0) * 40.0);
  col *= plateMask;
  col += rim * palette(0.6 + u_time * 0.03) * 0.10 * (0.4 + 0.6 * u_level);

  // post
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + (0.20 + 0.15 * u_percussiveness) * beatEnv(12.0) + 0.4 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.35 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.015);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,t+`
float hash3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash3(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash3(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
             mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
}
float fbm3(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise3(p);
    p = p * 1.55 + 11.5;
    a *= 0.42; // faster octave rolloff: the finest octave makes the steepest
               // spikes, which is what the ray-march tunnels through
  }
  return v;
}

float sdSphere(vec3 p, float r) { return length(p) - r; }
float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}
float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// the morphing form: sphere ↔ crystal (tonal) ↔ torus (drops), displaced by
// bass/sub breathing + treble spikes
float map(vec3 p) {
  p.xz *= rot2(u_time * 0.10 + u_mid * 0.5);
  float d = sdSphere(p, 1.0);
  d = mix(d, sdOctahedron(p, 1.30), u_tonality * 0.65);
  d = mix(d, sdTorus(p, vec2(0.90, 0.35)), u_dropEnv * 0.42);
  // Displacement steepness is bounded on purpose: the ray-march steps by
  // d * step (adaptive, ~0.30), and map()'s gradient is ~1 + amp*2*freq*|grad fbm|.
  // Keeping amp/freq (and the fbm octave spacing) in these ranges holds the
  // overshoot under ~1 so the march doesn't tunnel through thin spikes — the
  // dark cracks this replaces. Raising these further brings the cracks back.
  float amp = 0.06 + 0.15 * (u_bass * 0.5 + u_sub * 0.5) + 0.06 * beatEnv(6.0) + 0.04 * u_dropEnv;
  float freq = 1.5 + 1.6 * u_treble + 0.5 * u_activity;
  d -= amp * (fbm3(p * freq + u_time * 0.4) - 0.5) * 2.0;
  // Beat ripple: the strike rings the form — a wave runs over the surface,
  // brightening on each beat and decaying between. Two things keep it from
  // glitching: the phase runs on continuous time (u_time), not beatAge, so the
  // pattern doesn't strobe when the beat counter resets every strike; and it's
  // kept low-frequency/gentle so it doesn't add a steep gradient that breaks
  // the ray-march distance bound (the fbm displacement already pushes it).
  d -= 0.012 * u_beatStrength * exp(-u_beatAge * 4.5)
     * sin(length(p) * 4.0 - u_time * 6.0);
  return d;
}

vec3 calcNormal(vec3 p) {
  // epsilon large enough to average over the displacement's high-frequency
  // detail, so steep slopes don't produce noisy / cracked normals. Scaled up
  // from 0.004: the displacement amp grew steeper when the bass/sub/beat/drop
  // axes were added, and the old epsilon started showing crack lines along the
  // steep slopes.
  vec2 e = vec2(0.01, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

float softShadow(vec3 ro, vec3 rd) {
  // start a bit off the surface and use a soft penumbra with a floor, so the
  // displaced self-occlusion reads as gentle shading, not black acne
  float res = 1.0, t = 0.08;
  for (int i = 0; i < 12; i++) {
    float h = map(ro + rd * t);
    res = min(res, 6.0 * h / t);
    t += clamp(h, 0.04, 0.25);
    if (res < 0.02 || t > 3.0) break;
  }
  return clamp(res, 0.12, 1.0);
}

void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // camera orbits the form; panorama biases the orbit angle
  float orbitA = u_time * 0.18 + panBias(0.9);
  float orbitB = 0.35 + 0.15 * sin(u_time * 0.07);
  vec3 ro = 3.2 * vec3(cos(orbitA) * cos(orbitB), sin(orbitB), sin(orbitA) * cos(orbitB));
  vec3 ta = vec3(0.0);
  vec3 fw = normalize(ta - ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(fw * 1.8 + rt * uv.x + up * uv.y);

  // background: dark gradient with a faint palette tint
  vec3 col = mix(vec3(0.02, 0.02, 0.05), vec3(0.10, 0.05, 0.12), clamp(uv.y * 0.5 + 0.5, 0.0, 1.0));
  col += palette(u_time * 0.01) * 0.03 * (0.3 + 0.7 * u_level);

  // bounding-sphere cull: skip the march for rays that miss the form
  float bbR = 1.85;
  float b = dot(ro, rd);
  float c = dot(ro, ro) - bbR * bbR;
  float disc = b * b - c;
  if (disc > 0.0) {
    float t = max(-b - sqrt(disc), 0.0);
    float tMax = -b + sqrt(disc);
    // The fbm displacement makes |grad(map)| well above 1 (amp*2*freq*|grad fbm|),
    // so map() overestimates the true distance and an aggressive step tunnels
    // through thin features (the dark cracks this replaces). The step tightens
    // when the gradient is steepest — drops (amp boost + torus morph) and treble
    // (finer displacement) — so the overshoot stays under ~1 in every regime;
    // the iteration budget is raised to match the slower crawl.
    float step = 0.30 - 0.10 * u_dropEnv - 0.04 * u_treble;
    bool hit = false;
    for (int i = 0; i < 128; i++) {
      float d = map(ro + rd * t);
      if (d < 0.0018) { hit = true; break; }
      t += d * step;
      if (t > tMax) break;
    }
    if (hit) {
      vec3 pos = ro + rd * t;
      vec3 n = calcNormal(pos);
      vec3 lig = normalize(vec3(0.8, 0.9, 0.4));
      float dif = clamp(dot(n, lig), 0.0, 1.0);
      float sha = softShadow(pos + n * 0.02, lig);
      float amb = 0.5 + 0.5 * n.y;
      float fre = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
      vec3 hal = normalize(lig - rd);
      float spe = pow(clamp(dot(n, hal), 0.0, 1.0), 48.0) * dif;
      // fake environment reflection: sample the palette along the reflection
      // vector so the surface reads as polished liquid metal, not matte clay
      vec3 refl = reflect(rd, n);
      vec3 env = palette(0.5 + refl.y * 0.35 + u_time * 0.02);

      // material: liquid-metal palette, faceted when tonal, glowing with energy
      vec3 mat = palette(0.55 + pos.y * 0.2 + u_time * 0.03 + u_brightness * 0.3);
      mat = mix(mat, mat * mat * 1.6, u_tonality * 0.5);   // tonal → crisper facets
      // material variety: dynamics → sharper specular, percussiveness → rougher surface
      float specPower = mix(24.0, 96.0, u_dynamics);      // punchy → tight highlight
      float roughness = mix(0.3, 0.7, u_percussiveness);  // bursty → matte
      vec3 lin = vec3(0.0);
      lin += vec3(1.0, 0.95, 0.85) * 1.3 * dif * sha;                        // key
      lin += vec3(0.30, 0.40, 0.65) * 0.6 * amb;                             // cool ambient
      lin += vec3(0.5, 0.4, 0.6) * 0.35 * (0.5 - 0.5 * n.y);                 // fill from below
      lin += vec3(0.9, 0.6, 0.9) * 0.7 * fre * (0.4 + 0.6 * u_level);        // rim
      // subsurface scattering approximation: warm inner glow that bleeds through
      // thin edges (fresnel-weighted) and responds to bass/sub energy
      float sss = fre * (0.5 + 0.5 * u_sub) * (0.6 + 0.4 * u_bass);
      lin += vec3(1.0, 0.4, 0.2) * sss * 0.4;
      col = mat * lin;
      col = mix(col, env * (0.3 + 0.7 * lin), 0.35 * (0.3 + 0.7 * fre));     // metallic reflection
      col += vec3(1.0) * pow(clamp(dot(n, hal), 0.0, 1.0), specPower) * dif * (1.0 - roughness) * 1.2 * sha;  // hot specular
      // sub thump adds a deep inner glow
      col += mat * u_sub * 0.25;
    }
  }

  // post
  col *= mix(vec3(1.06, 0.94, 0.88), vec3(0.90, 0.96, 1.06), u_brightness);
  col *= 1.0 + (0.24 + 0.12 * u_percussiveness) * beatEnv(12.0) + 0.5 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.35 * u_calm;
  col *= 1.0 - 0.45 * smoothstep(0.6, 1.7, length(uv));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`],un=t+`
uniform sampler2D u_history;  // 64 cols (steps) x 32 rows (bands), R8
uniform float u_scroll;       // head position in steps (continuous)

void main() {
  initPhase();
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;  // 0..1, y=0 at bottom

  const float COLS = 64.0;
  const float ROWS = 32.0;

  // continuous grid position; columns scroll with the head (newest at right)
  float colCont = u_scroll - (1.0 - uv.x) * COLS;
  float rowCont = uv.y * ROWS;
  float row = floor(clamp(rowCont, 0.0, ROWS - 1.0));
  vec2 cellUv = fract(vec2(colCont, rowCont));

  // onset intensity for this cell (linear filtering → smooth flow between steps)
  float inten = texture(u_history, vec2(fract(colCont / COLS), (row + 0.5) / ROWS)).r;

  // cell shape: soft glow in the centre, thin borders between cells
  vec2 c = cellUv * 2.0 - 1.0;
  float border = smoothstep(0.82, 0.94, max(abs(c.x), abs(c.y)));
  float cellGlow = exp(-dot(c, c) * 1.6);

  // colour by band: bass warm → treble cool, drifting with time
  vec3 cellCol = palette(row / ROWS * 0.6 + 0.15 + u_time * 0.02);

  vec3 col = vec3(0.0);
  col += vec3(0.020, 0.025, 0.040) * (1.0 - border * 0.5);   // dark backdrop
  col += vec3(0.05, 0.07, 0.11) * border * 0.6;              // grid lines
  col += cellCol * inten * (cellGlow * 1.3 + 0.25);          // the lit cell

  // "now" playhead at the right edge, pulsing with the beat
  float playhead = exp(-abs(uv.x - 1.0) * 90.0);
  col += playhead * palette(0.6 + u_time * 0.03) * (0.25 + 0.5 * u_level + 0.5 * beatEnv(8.0));

  // Beat ripple: on each beat a wavefront of light sweeps left from the
  // playhead through the step sequence — the beat's shockwave travelling back
  // through the rhythm it just landed on. Tempo-locked: it crosses the grid in
  // about one beat, so ripples land one per beat (falls back to a fixed speed
  // when no grid is locked).
  float rippleSpeed = max(u_tempo / 60.0, 1.2);
  float rippleX = 1.0 - u_beatAge * rippleSpeed;
  float ripple = exp(-abs(uv.x - rippleX) * 22.0) * exp(-u_beatAge * 4.0) * u_beatStrength;
  col += palette(0.6 + u_time * 0.02) * ripple * 0.45;

  // post
  col *= 1.0 + 0.2 * beatEnv(10.0) + 0.3 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.3 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.015);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,dn=t+`
uniform sampler2D u_history;  // 1024 cols (time) x 256 rows (log freq), R8
uniform float u_scroll;       // head position in columns (continuous)

void main() {
  initPhase();
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;  // 0..1, y=0 at bottom

  const float COLS = 1024.0;        // ring width (2x the view)
  const float VIEW = 512.0;         // visible window: newest 512 columns
  const float COLS_PER_SEC = 64.0;  // must match the JS scroll rate

  // Time axis: newest column at the right edge, history scrolls left. The ring
  // is 2x the view, so the oldest visible column is never overwritten before
  // it scrolls off — the two edges are not ring-equivalent.
  float colCont = u_scroll - (1.0 - uv.x) * VIEW;
  float freqT = clamp(uv.y, 0.0, 1.0);  // 0 = 30 Hz (bottom) .. 1 = ~16 kHz (top)

  // Energy at this (time, frequency) point; linear filtering smooths both axes
  float e = texture(u_history, vec2(fract(colCont / COLS), freqT)).r;

  // Dynamics (crest factor) sets the contrast: punchy music gets a steeper
  // energy curve, flat music stays gentle.
  float inten = pow(e, 0.85 + 0.45 * u_dynamics);

  // Colour by frequency: a stable bass→treble hue sweep keeps the display
  // readable (the same register always lands in the same part of the palette),
  // with a slow drift so it never feels static.
  vec3 hue = palette(freqT * 0.6 + 0.15 + u_time * 0.01);
  vec3 col = hue * inten * 1.35;

  // Loud moments bloom white-hot — energy reads as heat, not just colour
  col += vec3(1.0, 0.96, 0.90) * pow(e, 3.0) * 0.45;

  // Rhythm grid: faint vertical lines at beat moments, scrolled with the
  // history (only while the tempo grid is locked). phase(t) = fract(phase -
  // secsAgo*tempo/60); the lines sit where that is ~0 and drift left at
  // exactly the history's scroll rate.
  float secsAgo = (1.0 - uv.x) * VIEW / COLS_PER_SEC;
  float beatPhaseThen = fract(phase - secsAgo * u_tempo / 60.0);
  float dBeat = min(beatPhaseThen, 1.0 - beatPhaseThen);
  col += vec3(0.75, 0.80, 0.95) * (1.0 - smoothstep(0.0, 0.025, dBeat)) * 0.07 * hasGrid;

  // Faint octave lines (30 Hz .. ~16 kHz spans ~9 octaves) for the frequency axis
  float oct = freqT * 9.06;
  float dOct = min(fract(oct), 1.0 - fract(oct));
  col += vec3(0.45, 0.55, 0.75) * (1.0 - smoothstep(0.0, 0.03, dOct)) * 0.035;

  // Dark room + section tint: groove neutral, build warms, drop electrifies,
  // breakdown deepens — structure reads even where the spectrum is quiet
  vec3 tint = vec3(0.0);
  tint += vec3(0.9, 0.45, 0.10) * clamp(1.0 - abs(u_section - 1.0), 0.0, 1.0);
  tint += vec3(0.10, 0.55, 0.95) * clamp(1.0 - abs(u_section - 2.0), 0.0, 1.0);
  tint += vec3(0.30, 0.30, 0.85) * clamp(1.0 - abs(u_section - 3.0), 0.0, 1.0);
  col += vec3(0.010, 0.012, 0.020) + tint * 0.030;

  // Sub swell: the bottom of the spectrogram breathes with the 20-60 Hz band
  col *= 1.0 + u_sub * (1.0 - smoothstep(0.0, 0.16, freqT)) * 0.7;

  // Airiness: bright (high-rolloff) material shimmers in the top octave
  col += hue * smoothstep(0.72, 1.0, freqT) * u_rolloff * e * 0.35;

  // "now" playhead at the right edge; percussiveness sharpens the beat flash
  float playhead = exp(-abs(uv.x - 1.0) * 110.0);
  col += palette(0.55 + u_time * 0.02) * playhead
       * (0.18 + 0.5 * u_level + 0.7 * beatEnv(mix(7.0, 15.0, u_percussiveness)));

  // Beat ripple: each beat sends a wavefront of light up through the harmonic
  // series — the strike's energy propagating from the bass toward the treble,
  // like an overtone excited by the hit. A fast bright front plus a slow soft
  // echo, both fading as they climb. (The time axis already carries the beat
  // via the scrolled rhythm grid, so the ripple reads along frequency.)
  float front = u_beatAge * 2.0;
  float rippleFast = exp(-abs(freqT - front) * 20.0) * exp(-u_beatAge * 1.5);
  float rippleEcho = exp(-abs(freqT - front * 0.5) * 8.0) * exp(-u_beatAge * 1.2);
  // predominantly white-hot (the spectrogram's "energy = heat" language) with
  // a subtle frequency tint, so the wavefront reads as a distinct band of beat
  // energy travelling through the harmonics rather than more of the local hue
  vec3 rippleCol = mix(vec3(1.0, 0.96, 0.90),
                       palette(0.5 + freqT * 0.35 + u_time * 0.02), 0.3);
  col += rippleCol * (rippleFast * 0.55 + rippleEcho * 0.32) * u_beatStrength;

  // Brightness (spectral centroid) sets overall exposure
  col *= 0.85 + 0.35 * u_brightness;

  // post
  col *= 1.0 + 0.15 * beatEnv(10.0) + 0.25 * u_dropEnv;
  col *= 1.0 + 0.5 * u_dropImpact + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.3 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.012);
  col = col / (1.0 + 0.45 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,er=t+`
uniform sampler2D u_prev;       // previous accumulation
uniform vec2 u_penA;            // previous pen position (uv space)
uniform vec2 u_penB;            // current pen position (uv space)
uniform float u_fade;           // phosphor decay multiplier (0..1)
uniform float u_tracePhase;     // palette phase for the trace colour
uniform float u_glowSize;       // trace thickness
uniform vec2 u_rippleCenter;    // pen position when the last beat fired

void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  vec3 prev = texture(u_prev, gl_FragCoord.xy / u_resolution).rgb;
  vec3 col = prev * u_fade;

  // distance from this pixel to the pen segment A→B
  vec2 pa = uv - u_penA;
  vec2 ba = u_penB - u_penA;
  float h = clamp(dot(pa, ba) / dot(ba, ba + 1e-9), 0.0, 1.0);
  float dist = length(pa - ba * h);

  float glow = exp(-dist * dist / (u_glowSize * u_glowSize));
  col += palette(u_tracePhase) * glow;

  // Beat ripple: a ring of phosphor light expands from the point where the pen
  // was when the beat struck — the trace "rings" like a bell. It fades with the
  // phosphor, so consecutive beats leave overlapping strike rings.
  float rippleR = length(uv - u_rippleCenter);
  float ring = exp(-abs(rippleR - u_beatAge * 1.4) * 16.0)
             * exp(-u_beatAge * 3.5) * u_beatStrength;
  col += palette(u_tracePhase + 0.12) * ring * 0.6;

  outColor = vec4(col, 1.0);
}
`,tr=t+`
uniform sampler2D u_state;   // RG: R = height, G = previous height
uniform vec2 u_simRes;
uniform float u_damping;
uniform vec3 u_strike;       // xy = position (uv 0..1), z = amplitude

void main() {
  vec2 uv = gl_FragCoord.xy / u_simRes;
  vec2 px = 1.0 / u_simRes;

  vec2 state = texture(u_state, uv).rg;
  float h = state.r;
  float hPrev = state.g;

  // 5-point Laplacian of the current height
  float hL = texture(u_state, uv + vec2(-px.x, 0.0)).r;
  float hR = texture(u_state, uv + vec2( px.x, 0.0)).r;
  float hU = texture(u_state, uv + vec2(0.0,  px.y)).r;
  float hD = texture(u_state, uv + vec2(0.0, -px.y)).r;
  float lap = hL + hR + hU + hD - 4.0 * h;

  // stable leapfrog wave propagation, then viscous damping
  float next = 2.0 * h - hPrev + 0.24 * lap;
  next *= u_damping;

  // aspect-corrected coords centred on the membrane (radius ~0.9)
  vec2 p = (uv - 0.5) * vec2(u_simRes.x / u_simRes.y, 1.0) * 2.0;
  float r = length(p);

  // narrow central swell driven by the sub thump. Kept small: a broad, strong
  // force would pump the whole head into a static dome instead of letting the
  // beat ripples read. This is a gentle deep bulge, not the main event.
  next += u_sub * 0.005 * exp(-r * r * 6.0);

  // beat / onset strike: a sharp impulse that radiates ripples (the main event).
  // The Gaussian is deliberately soft — a point-impulse excites wavelengths the
  // sim grid aliases into harsh striations; a wider bump gives smooth rings.
  vec2 sp = (u_strike.xy - 0.5) * vec2(u_simRes.x / u_simRes.y, 1.0) * 2.0;
  float sd = length(p - sp);
  next += u_strike.z * exp(-sd * sd * 45.0);

  // treble: fine shimmer near the rim
  float shimmer = hash(uv * u_simRes * 0.5 + floor(u_time * 20.0)) - 0.5;
  next += u_treble * 0.018 * shimmer * smoothstep(0.5, 0.9, r);

  // weak spring restoring force: a safety net that keeps the head from
  // drifting over minutes; the rim pin + damping do the real bounding
  next -= 0.003 * h;

  // fixed circular rim: pin the height to zero at/over the boundary
  next *= 1.0 - smoothstep(0.86, 0.94, r);

  outColor = vec4(next, h, 0.0, 1.0);
}
`,nr=t+`
uniform sampler2D u_state;
uniform vec2 u_simRes;

void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  vec2 simUv = gl_FragCoord.xy / u_resolution;
  float r = length(uv);

  vec2 px = 1.0 / u_simRes;
  float h = texture(u_state, simUv).r;
  float hL = texture(u_state, simUv + vec2(-px.x, 0.0)).r;
  float hR = texture(u_state, simUv + vec2( px.x, 0.0)).r;
  float hU = texture(u_state, simUv + vec2(0.0,  px.y)).r;
  float hD = texture(u_state, simUv + vec2(0.0, -px.y)).r;

  // relief normals from the height gradient (scaled so small ripples read)
  vec3 n = normalize(vec3((hL - hR) * 10.0, (hD - hU) * 10.0, 0.25));
  vec3 lig = normalize(vec3(0.5, 0.7, 0.6));
  float dif = clamp(dot(n, lig), 0.0, 1.0);
  float spe = pow(clamp(dot(reflect(-lig, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 24.0);

  float membrane = 1.0 - smoothstep(0.88, 0.92, r);
  // base tint shifts with height; crests glow, troughs darken. The glow uses a
  // soft knee so tall ripples bloom without blowing the whole head to white.
  float crest = max(h, 0.0) / (1.0 + 0.6 * max(h, 0.0));
  float trough = min(h, 0.0) / (1.0 + 0.6 * abs(min(h, 0.0)));
  vec3 base = palette(0.5 + h * 0.8 + u_time * 0.02) * 0.22;
  vec3 col = membrane * (base * (0.3 + 0.7 * dif) + vec3(1.0) * spe * (0.25 + 0.5 * u_level));
  col += membrane * crest * palette(0.55 + u_time * 0.03) * 1.6;   // crests
  col += membrane * trough * palette(0.75 + u_time * 0.03) * 0.8;   // troughs
  // rim highlight
  col += exp(-abs(r - 0.90) * 60.0) * palette(0.6 + u_time * 0.03) * (0.3 + 0.4 * u_level);

  // post
  col *= 1.0 + 0.2 * beatEnv(10.0) + 0.3 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.3 * u_calm;
  col *= 1.0 - 0.4 * smoothstep(0.7, 1.6, r);
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.015);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,rr=t+`
uniform sampler2D u_state;   // RG: R = U, G = V
uniform vec2 u_simRes;
uniform float u_f;           // feed rate
uniform float u_k;           // kill rate
uniform float u_seed;        // 1 = write the initial condition, 0 = simulate
uniform vec3 u_inject;       // xy = position (uv 0..1), z = activator amount

void main() {
  vec2 uv = gl_FragCoord.xy / u_simRes;
  vec2 px = 1.0 / u_simRes;

  if (u_seed > 0.5) {
    // initial condition: U = 1, V = a central blob + scattered organic seeds.
    // The seeds use smooth noise (not a grid) so they relax into round spots
    // instead of keeping square cell edges.
    float v = smoothstep(0.16, 0.0, length(uv - 0.5)) * 0.55;
    float n = noise(uv * 24.0 + 37.0) * 0.65 + noise(uv * 55.0 + 91.0) * 0.35;
    v += smoothstep(0.62, 0.78, n) * 0.5;
    outColor = vec4(1.0, clamp(v, 0.0, 1.0), 0.0, 1.0);
    return;
  }

  vec2 state = texture(u_state, uv).rg;
  float U = state.r;
  float V = state.g;

  float uL = texture(u_state, uv + vec2(-px.x, 0.0)).r;
  float uR = texture(u_state, uv + vec2( px.x, 0.0)).r;
  float uU = texture(u_state, uv + vec2(0.0,  px.y)).r;
  float uD = texture(u_state, uv + vec2(0.0, -px.y)).r;
  float vL = texture(u_state, uv + vec2(-px.x, 0.0)).g;
  float vR = texture(u_state, uv + vec2( px.x, 0.0)).g;
  float vU = texture(u_state, uv + vec2(0.0,  px.y)).g;
  float vD = texture(u_state, uv + vec2(0.0, -px.y)).g;
  float lapU = uL + uR + uU + uD - 4.0 * U;
  float lapV = vL + vR + vU + vD - 4.0 * V;

  float uvv = U * V * V;
  const float Du = 0.2097;
  const float Dv = 0.105;
  U += Du * lapU - uvv + u_f * (1.0 - U);
  V += Dv * lapV + uvv - (u_k + u_f) * V;

  // the music feeds the lawn with activator
  float d = length(uv - u_inject.xy);
  V += u_inject.z * exp(-d * d * 800.0);

  U = clamp(U, 0.0, 1.0);
  V = clamp(V, 0.0, 1.0);
  outColor = vec4(U, V, 0.0, 1.0);
}
`,ir=t+`
uniform sampler2D u_state;
uniform vec2 u_simRes;

void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  vec2 simUv = gl_FragCoord.xy / u_resolution;

  vec2 state = texture(u_state, simUv).rg;
  float V = state.g;

  vec2 px = 1.0 / u_simRes;
  float vL = texture(u_state, simUv + vec2(-px.x, 0.0)).g;
  float vR = texture(u_state, simUv + vec2( px.x, 0.0)).g;
  float vU = texture(u_state, simUv + vec2(0.0,  px.y)).g;
  float vD = texture(u_state, simUv + vec2(0.0, -px.y)).g;
  vec3 n = normalize(vec3((vL - vR) * 4.0, (vD - vU) * 4.0, 0.3));
  float dif = clamp(dot(n, normalize(vec3(0.4, 0.6, 0.7))), 0.0, 1.0);

  vec3 lawn = vec3(0.02, 0.03, 0.05);
  vec3 pattern = palette(V * 1.5 + u_time * 0.02 + u_brightness * 0.3);
  vec3 col = mix(lawn, pattern, smoothstep(0.05, 0.4, V));
  col *= 0.4 + 0.6 * dif;
  col += pattern * V * 0.3;

  // post
  col *= 1.0 + 0.2 * beatEnv(10.0) + 0.3 * u_dropEnv + 0.3 * u_sectionFlash;
  col *= 1.0 - 0.3 * u_calm;
  col *= 1.0 - 0.4 * smoothstep(0.7, 1.7, length(uv));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.015);
  col = col / (1.0 + 0.5 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,ar=t+`
uniform sampler2D u_accum;

void main() {
  initPhase();
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);
  vec2 texUv = gl_FragCoord.xy / u_resolution;

  vec3 col = texture(u_accum, texUv).rgb;

  // subtle bloom from four neighbours
  vec2 px = 2.0 / u_resolution;
  vec3 bloom = texture(u_accum, texUv + vec2( px.x, 0.0)).rgb
             + texture(u_accum, texUv + vec2(-px.x, 0.0)).rgb
             + texture(u_accum, texUv + vec2(0.0,  px.y)).rgb
             + texture(u_accum, texUv + vec2(0.0, -px.y)).rgb;
  col += bloom * 0.125;

  // dark room + vignette so the trace reads as glowing phosphor
  col += vec3(0.010, 0.012, 0.022) * (1.0 - 0.5 * smoothstep(0.5, 1.6, length(uv)));

  // post
  col *= 1.0 + 0.15 * beatEnv(10.0) + 0.2 * u_dropEnv;
  col *= 1.0 - 0.25 * u_calm;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.012);
  col = col / (1.0 + 0.4 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,or=t+`
uniform sampler2D u_prev;      // previous accumulation
uniform vec2 u_penA;           // previous brush position (aspect uv)
uniform vec2 u_penB;           // current brush position (aspect uv)
uniform float u_fade;          // paint-drying multiplier (0..1)
uniform float u_width;         // brush half-width (aspect uv)
uniform float u_pressure;      // stroke opacity
uniform float u_hueShift;      // slow palette drift
uniform float u_seed;          // bristle/edge noise seed
uniform float u_horizon;       // horizon line (aspect uv y)
uniform vec2 u_sun;            // light source (aspect uv)
uniform float u_sunIntensity;
uniform float u_roughness;     // percussiveness -> dry-brush edge
uniform float u_splatter;      // onset-flick speckle amount
uniform float u_washRate;      // per-frame underpainting mix (time-based)

void main() {
  initPhase();
  vec2 res = u_resolution;
  vec2 uv = gl_FragCoord.xy / res;
  vec2 aspectUv = (gl_FragCoord.xy * 2.0 - res) / min(res.x, res.y);

  vec3 prev = texture(u_prev, uv).rgb;
  vec3 col = prev * u_fade;

  // sun light (used by both the wash and the strokes)
  float distSun = length(aspectUv - u_sun);
  float nearSun = exp(-distSun * distSun / 0.09);

  // Underpainting wash: a faint mood-driven sky/ground gradient that
  // establishes the landscape structure; the brush strokes paint on top of
  // it, like an oil underpainting. The rate is time-based (u_washRate) so the
  // build-up is frame-rate independent; against the drying fade it settles at
  // ~33% — an atmospheric tint, not a colour field. The texture is static
  // (canvas grain, not shimmering paint).
  float washSky = smoothstep(u_horizon - 0.18, u_horizon + 0.18, aspectUv.y);
  vec3 washCol = mix(
    palette(0.06 + u_hueShift) * (0.16 + 0.22 * u_brightness) * (1.0 - 0.3 * u_sub),
    palette(0.52 + u_hueShift) * (0.30 + 0.40 * u_brightness),
    washSky);
  washCol = mix(washCol, vec3(0.85, 0.65, 0.45), nearSun * 0.35 * u_sunIntensity);
  // desaturate toward the local luminance so it reads as atmosphere
  washCol = mix(washCol, vec3(dot(washCol, vec3(0.33))), 0.35);
  float washTex = 0.75 + 0.25 * noise(aspectUv * 7.0 + 13.7);
  col = mix(col, washCol * washTex, u_washRate);

  // distance from this pixel to the brush segment A->B
  vec2 pa = aspectUv - u_penA;
  vec2 ba = u_penB - u_penA;
  float baLen = length(ba) + 1e-9;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  vec2 closest = pa - ba * h;
  float dist = length(closest);
  float along = dot(pa, ba / baLen);
  float perp = dot(pa, vec2(-ba.y, ba.x) / baLen);

  // bristle streaks: high frequency across the stroke, slow along it
  float bristle = noise(vec2(perp * 42.0, along * 2.5 + u_seed));
  bristle = 0.45 + 0.55 * bristle;
  // dry-brush rough edge: noise modulates the local width
  float edge = noise(aspectUv * 55.0 + u_seed * 1.7);
  float width = u_width * (0.75 + 0.5 * u_roughness * edge);
  float core = 1.0 - smoothstep(width * 0.45, width, dist);
  float coverage = core * bristle * u_pressure;

  // splatter: speckles hugging the stroke when an onset flicked the brush
  if (u_splatter > 0.01) {
    float sp = noise(aspectUv * 90.0 + u_seed * 3.1);
    float splat = smoothstep(0.72, 0.95, sp) * exp(-dist * 7.0) * u_splatter;
    coverage = max(coverage, splat);
  }

  // region: sky above the horizon, ground below
  float midY = (u_penA.y + u_penB.y) * 0.5;
  float sky = smoothstep(u_horizon - 0.06, u_horizon + 0.06, midY);

  // paint colour: two palette hue families, mood-driven value
  vec3 skyCol = palette(0.52 + u_hueShift) * (0.45 + 0.55 * u_brightness)
              + vec3(0.10, 0.12, 0.16) * u_rolloff * 0.6;
  vec3 groundCol = palette(0.06 + u_hueShift) * (0.28 + 0.40 * u_brightness)
                 * (1.0 - 0.35 * u_sub);
  vec3 paint = mix(groundCol, skyCol, sky);
  // tonality pulls the hue toward analogous; noisy material stays varied
  paint = mix(paint, palette(0.30 + u_hueShift), (1.0 - u_tonality) * 0.25);
  // dynamics = contrast between light and shadow strokes
  paint *= 0.65 + 0.7 * u_dynamics;

  // light: strokes near the sun paint bright warm glow
  paint = mix(paint, vec3(1.0, 0.88, 0.66) * (0.7 + 0.7 * u_brightness),
              nearSun * 0.85 * u_sunIntensity);

  col = mix(col, paint, clamp(coverage, 0.0, 1.0));
  // additive glow so the sun core blooms like wet light
  col += vec3(1.0, 0.85, 0.6) * nearSun * u_sunIntensity * coverage * 0.3;

  // Beat ripple: a soft ring of light expands from the sun on each beat — a
  // pulse from the scene's light source washing across the wet paint, then
  // drying into it. (distSun is the pixel's distance to the sun.)
  float sunRing = exp(-abs(distSun - u_beatAge * 1.5) * 16.0)
                * exp(-u_beatAge * 3.0) * u_beatStrength;
  col += vec3(1.0, 0.88, 0.66) * sunRing * 0.22;

  outColor = vec4(col, 1.0);
}
`,sr=t+`
uniform sampler2D u_accum;

void main() {
  initPhase();
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec3 col = texture(u_accum, uv).rgb;

  // soft bloom from four neighbours
  vec2 px = 2.0 / u_resolution;
  vec3 bloom = texture(u_accum, uv + vec2( px.x, 0.0)).rgb
             + texture(u_accum, uv + vec2(-px.x, 0.0)).rgb
             + texture(u_accum, uv + vec2(0.0,  px.y)).rgb
             + texture(u_accum, uv + vec2(0.0, -px.y)).rgb;
  col += bloom * 0.125 * (0.5 + 0.5 * u_brightness);

  // canvas / paper grain
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * grainAmt(0.02);

  // vignette
  vec2 v = uv * 2.0 - 1.0;
  col *= 1.0 - 0.18 * dot(v, v);

  // mood post
  col *= 0.9 + 0.35 * u_brightness;
  col *= 1.0 + 0.12 * beatEnv(10.0) + 0.2 * u_dropEnv;
  col *= 1.0 - 0.25 * u_calm;
  col = col / (1.0 + 0.4 * col);
  col = pow(max(col, vec3(0.0)), vec3(0.85));
  outColor = vec4(col, 1.0);
}
`,cr=`#version 300 es
precision highp float;

uniform vec2  u_resolution;
uniform sampler2D u_from;   // outgoing mode's frame
uniform sampler2D u_to;     // incoming mode's frame
uniform float u_mix;        // 0 = all from, 1 = all to
uniform float u_time;

out vec4 outColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float m = clamp(u_mix, 0.0, 1.0);
  // glitch intensity peaks mid-transition and eases at both ends
  float intensity = sin(3.14159265 * m);

  // horizontal block displacement — the outgoing signal "tears" on the way out
  float block = floor(uv.y * 28.0);
  float t = floor(u_time * 24.0);
  float shift = (hash(vec2(block, t)) - 0.5) * 0.14 * intensity;
  shift *= step(0.5, hash(vec2(block, t + 7.0)));   // only some blocks tear

  vec2 uvA = uv + vec2(shift, 0.0);
  vec2 uvB = uv - vec2(shift * 0.6, 0.0);

  // RGB separation, scaled by intensity
  float rgb = 0.007 * intensity;
  vec3 a = vec3(
    texture(u_from, uvA + vec2(rgb, 0.0)).r,
    texture(u_from, uvA).g,
    texture(u_from, uvA - vec2(rgb, 0.0)).b
  );
  vec3 b = vec3(
    texture(u_to, uvB + vec2(rgb, 0.0)).r,
    texture(u_to, uvB).g,
    texture(u_to, uvB - vec2(rgb, 0.0)).b
  );

  vec3 col = mix(a, b, m);

  // faint noise flicker while the signal is "changing channel"
  col += (hash(uv * u_resolution + fract(u_time) * 61.0) - 0.5) * 0.05 * intensity;

  outColor = vec4(col, 1.0);
}
`,lr=t+`
uniform sampler2D u_scene;
uniform float u_threshold;
uniform float u_softKnee;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec3 col = texture(u_scene, uv).rgb;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  // soft knee: smooth transition around the threshold
  float soft = lum - u_threshold + u_softKnee;
  soft = clamp(soft, 0.0, 2.0 * u_softKnee);
  soft = soft * soft / (4.0 * u_softKnee + 0.0001);
  float contribution = max(soft, lum - u_threshold) / max(lum, 0.0001);
  outColor = vec4(col * contribution, 1.0);
}
`,ur=t+`
uniform sampler2D u_input;
uniform vec2 u_direction;  // (1,0) for horizontal, (0,1) for vertical
uniform float u_radius;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 texel = u_direction / u_resolution;
  
  // 9-tap Gaussian kernel (approximation)
  float weights[5];
  weights[0] = 0.227027;
  weights[1] = 0.1945946;
  weights[2] = 0.1216216;
  weights[3] = 0.054054;
  weights[4] = 0.016216;
  
  vec3 result = texture(u_input, uv).rgb * weights[0];
  for (int i = 1; i < 5; i++) {
    vec2 offset = texel * float(i) * u_radius;
    result += texture(u_input, uv + offset).rgb * weights[i];
    result += texture(u_input, uv - offset).rgb * weights[i];
  }
  
  outColor = vec4(result, 1.0);
}
`,dr=t+`
uniform sampler2D u_scene;
uniform sampler2D u_bloom;
uniform float u_intensity;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec3 scene = texture(u_scene, uv).rgb;
  vec3 bloom = texture(u_bloom, uv).rgb;
  
  // additive bloom with intensity control
  vec3 col = scene + bloom * u_intensity;
  
  // subtle Reinhard tone-map to prevent blowout
  col = col / (1.0 + col * 0.15);
  
  // vignette: gentle darkening toward edges (smooth falloff from center)
  vec2 centered = uv * 2.0 - 1.0;
  float dist = length(centered);
  float vignette = 1.0 - dist * dist * 0.15; // subtle, not too dark
  col *= vignette;
  
  outColor = vec4(col, 1.0);
}
`,F=`u_resolution.u_time.u_spectrum.u_bass.u_mid.u_treble.u_level.u_beatStrength.u_beatAge.u_palette.u_dropEnv.u_buildTension.u_calm.u_section.u_brightness.u_dynamics.u_activity.u_sub.u_tonality.u_rolloff.u_percussiveness.u_stereoWidth.u_panorama.u_ghostPulse.u_sectionFlash.u_dropImpact.u_beatPhase.u_tempo`.split(`.`),ei={groove:0,build:1,drop:2,breakdown:3},ti=12,ni=13,ri=14,ii=15,ai=16,oi=17,I=64,L=32,R=1024,z=256,si=64,ci=3,li={intensity:.6,threshold:.7,softKnee:.2},ui={0:{intensity:.4,threshold:.75,softKnee:.15},1:{intensity:.35,threshold:.8,softKnee:.1},2:{intensity:.8,threshold:.6,softKnee:.25},3:{intensity:.5,threshold:.7,softKnee:.2},4:{intensity:.9,threshold:.55,softKnee:.3},5:{intensity:.7,threshold:.65,softKnee:.2},6:{intensity:1,threshold:.5,softKnee:.3},7:{intensity:.5,threshold:.7,softKnee:.2},8:{intensity:.6,threshold:.65,softKnee:.2},9:{intensity:.4,threshold:.75,softKnee:.15},10:{intensity:.5,threshold:.7,softKnee:.2},11:{intensity:.7,threshold:.6,softKnee:.25}},n=class{constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1});if(!t)throw Error(`WebGL2 is not supported by this browser`);this.gl=t,this._contextLost=!1,this._prevTime=0,this._target=null,this._transA=null,this._transB=null,this._transProg=null,this._transUniforms=null,this._bloomScene=null,this._bloomBright=null,this._bloomBlurA=null,this._bloomBlurB=null,this._bloomProg=null,this._bloomBrightProg=null,this._bloomBlurProg=null,this._bloomCompositeProg=null,this._bloomUniforms=null,this._bloomBrightUniforms=null,this._bloomBlurUniforms=null,this._bloomCompositeUniforms=null,this._initGL(),this.resize(),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this._contextLost=!0,this._adv=null,this._transA=this._transB=null,this._transProg=null}),e.addEventListener(`webglcontextrestored`,()=>{this._contextLost=!1,this._initGL(),this.resize()}),typeof ResizeObserver<`u`&&(this._ro=new ResizeObserver(()=>this.resize()),this._ro.observe(e)),window.addEventListener(`resize`,()=>this.resize())}_initGL(){let e=this.gl;e.getExtension(`EXT_color_buffer_float`),e.getExtension(`EXT_color_buffer_half_float`),this.programs=ln.map(e=>this._buildProgram(P,e)),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.uniforms=this.programs.map(t=>{let n={};for(let r of F)n[r]=e.getUniformLocation(t,r);return n}),this.bins=0,this.spectrumTex=e.createTexture(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.spectrumTex),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);for(let t=0;t<this.programs.length;t++)e.useProgram(this.programs[t]),e.uniform1i(this.uniforms[t].u_spectrum,0)}_buildProgram(e,t){let n=this.gl,r=(e,t)=>{let r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS)){let e=n.getShaderInfoLog(r),i=t.split(`
`).map((e,t)=>`${t+1}: ${e}`).join(`
`);throw Error(`Shader compile failed:
${e}
${i}`)}return r},i=n.createProgram();if(n.attachShader(i,r(n.VERTEX_SHADER,e)),n.attachShader(i,r(n.FRAGMENT_SHADER,t)),n.linkProgram(i),!n.getProgramParameter(i,n.LINK_STATUS))throw Error(`Program link failed: `+n.getProgramInfoLog(i));return i}_uniformMap(e,t){let n=this.gl,r={};for(let i of t)r[i]=n.getUniformLocation(e,i);return r}_createTarget(e,t,n=!1){let r=this.gl,i=r.createTexture();r.bindTexture(r.TEXTURE_2D,i),n?r.texImage2D(r.TEXTURE_2D,0,r.RGBA16F,e,t,0,r.RGBA,r.HALF_FLOAT,null):r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,e,t,0,r.RGBA,r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE);let a=r.createFramebuffer();return r.bindFramebuffer(r.FRAMEBUFFER,a),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,i,0),r.bindFramebuffer(r.FRAMEBUFFER,null),{fbo:a,tex:i,w:e,h:t}}_createPingPong(e,t,n=!1){let r={a:this._createTarget(e,t,n),b:this._createTarget(e,t,n),_read:`a`,get read(){return r._read===`a`?r.a:r.b},get write(){return r._read===`a`?r.b:r.a},swap(){r._read=r._read===`a`?`b`:`a`}};return r}_bindTarget(e){let t=this.gl;e?(t.bindFramebuffer(t.FRAMEBUFFER,e.fbo),t.viewport(0,0,e.w,e.h)):(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height))}_clearTarget(e){let t=this.gl;this._bindTarget(e),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT),this._bindTarget(null)}_simRes(e){let t=this.canvas.width,n=this.canvas.height,r=Math.min(1,e/Math.max(t,n));return{w:Math.max(2,Math.round(t*r)),h:Math.max(2,Math.round(n*r))}}_ensureSimPP(e,t,n=!1){let{w:r,h:i}=this._simRes(t),a=this._adv,o=a[e];return o&&o.a.w===r&&o.a.h===i||(o&&(this.gl.deleteFramebuffer(o.a.fbo),this.gl.deleteTexture(o.a.tex),this.gl.deleteFramebuffer(o.b.fbo),this.gl.deleteTexture(o.b.tex)),o=a[e]=this._createPingPong(r,i,n),this._clearTarget(o.a),this._clearTarget(o.b)),o}_initAdvanced(){if(this._adv)return;let e=this.gl,t=this._adv={onsetHistory:new Uint8Array(2048),onsetPrevSpectrum:null,onsetHead:0,onsetLastStep:0,onsetStepMax:new Float32Array(L),harmPP:null,harmPen:{t:0,x:0,y:0,px:0,py:0,ax:0,ay:0,p1:0,p2:0,p3:0,p4:0},harmRipple:{x:0,y:0},membPP:null,prevBeatAge:0,rdPP:null,rdSeeded:!1,rdInject:{x:.5,y:.5},specHistory:new Uint8Array(R*z),specHead:0,specLastCol:0,paintPP:null,painter:{t:0,x:0,y:0,px:0,py:0,tx:0,ty:0,flux:0,lastFlick:0,splatter:0,hueShift:0,seed:0},paintPrevSpec:null};t.onsetProg=this._buildProgram(P,un),t.onsetUniforms=this._uniformMap(t.onsetProg,[...F,`u_history`,`u_scroll`]),t.specProg=this._buildProgram(P,dn),t.specUniforms=this._uniformMap(t.specProg,[...F,`u_history`,`u_scroll`]),t.paintStampProg=this._buildProgram(P,or),t.paintStampUniforms=this._uniformMap(t.paintStampProg,[...F,`u_prev`,`u_penA`,`u_penB`,`u_fade`,`u_width`,`u_pressure`,`u_hueShift`,`u_seed`,`u_horizon`,`u_sun`,`u_sunIntensity`,`u_roughness`,`u_splatter`,`u_washRate`]),t.paintDisplayProg=this._buildProgram(P,sr),t.paintDisplayUniforms=this._uniformMap(t.paintDisplayProg,[...F,`u_accum`]),t.harmStampProg=this._buildProgram(P,er),t.harmStampUniforms=this._uniformMap(t.harmStampProg,[...F,`u_prev`,`u_penA`,`u_penB`,`u_fade`,`u_tracePhase`,`u_glowSize`,`u_rippleCenter`]),t.harmDisplayProg=this._buildProgram(P,ar),t.harmDisplayUniforms=this._uniformMap(t.harmDisplayProg,[...F,`u_accum`]),t.membSimProg=this._buildProgram(P,tr),t.membSimUniforms=this._uniformMap(t.membSimProg,[...F,`u_state`,`u_simRes`,`u_damping`,`u_strike`]),t.membDisplayProg=this._buildProgram(P,nr),t.membDisplayUniforms=this._uniformMap(t.membDisplayProg,[...F,`u_state`,`u_simRes`]),t.rdSimProg=this._buildProgram(P,rr),t.rdSimUniforms=this._uniformMap(t.rdSimProg,[...F,`u_state`,`u_simRes`,`u_f`,`u_k`,`u_seed`,`u_inject`]),t.rdDisplayProg=this._buildProgram(P,ir),t.rdDisplayUniforms=this._uniformMap(t.rdDisplayProg,[...F,`u_state`,`u_simRes`]),t.onsetTex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.onsetTex),e.texImage2D(e.TEXTURE_2D,0,e.R8,I,L,0,e.RED,e.UNSIGNED_BYTE,t.onsetHistory),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.pixelStorei(e.UNPACK_ALIGNMENT,1),t.specTex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.specTex),e.texImage2D(e.TEXTURE_2D,0,e.R8,R,z,0,e.RED,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}_setPreludeUniforms(e,t,n,r,i){let a=this.gl;a.uniform1f(e.u_time,n),a.uniform1f(e.u_bass,t.bass),a.uniform1f(e.u_mid,t.mid),a.uniform1f(e.u_treble,t.treble),a.uniform1f(e.u_level,t.level),a.uniform1f(e.u_beatStrength,t.beatStrength),a.uniform1f(e.u_beatAge,t.beatAge),a.uniform1i(e.u_palette,r),a.uniform1f(e.u_dropEnv,t.dropEnv),a.uniform1f(e.u_buildTension,t.buildTension),a.uniform1f(e.u_calm,t.calm),a.uniform1f(e.u_section,ei[t.section]||0),a.uniform1f(e.u_brightness,t.brightness),a.uniform1f(e.u_dynamics,t.dynamics),a.uniform1f(e.u_activity,t.activity),a.uniform1f(e.u_sub,t.sub),a.uniform1f(e.u_tonality,t.tonality),a.uniform1f(e.u_rolloff,t.rolloff),a.uniform1f(e.u_percussiveness,t.percussiveness),a.uniform1f(e.u_stereoWidth,t.stereoWidth),a.uniform1f(e.u_panorama,t.panorama),a.uniform1f(e.u_ghostPulse,i?i.ghostPulse:0),a.uniform1f(e.u_sectionFlash,i?i.sectionFlash:0),a.uniform1f(e.u_dropImpact,i?i.dropImpact:0),a.uniform1f(e.u_beatPhase,t.beatPhase!==null&&t.beatPhase!==void 0?t.beatPhase:-1),a.uniform1f(e.u_tempo,t.bpm||0)}resize(){let e=Math.min(window.devicePixelRatio||1,2),t=Math.round(this.canvas.clientWidth*e),n=Math.round(this.canvas.clientHeight*e);(this.canvas.width!==t||this.canvas.height!==n)&&(this.canvas.width=t,this.canvas.height=n)}render(e,t,n,r,i){if(this._contextLost)return;let a=this._computeDt(t);if(i>=12)this._renderDispatch(e,t,n,r,i,a);else{this._ensureBloomTargets();let o=this._target;this._target=this._bloomScene,this._renderDispatch(e,t,n,r,i,a),this._target=o;let s=ui[i]||li;this._applyBloom(this._bloomScene.tex,null,s.intensity,s.threshold,s.softKnee)}}renderTransition(e,t,n,r,i,a,o){if(this._contextLost)return;let s=this._computeDt(t);this._ensureTransitionTargets(),this._target=this._transA,this._renderDispatch(e,t,n,r,i,s),this._target=this._transB,this._renderDispatch(e,t,n,r,a,s),this._target=null;let c=this.gl;this._transProg||(this._transProg=this._buildProgram(P,cr),this._transUniforms=this._uniformMap(this._transProg,[`u_resolution`,`u_from`,`u_to`,`u_mix`,`u_time`])),this._bindTarget(null),c.useProgram(this._transProg),c.bindVertexArray(this.vao);let l=this._transUniforms;c.uniform2f(l.u_resolution,this.canvas.width,this.canvas.height),c.uniform1f(l.u_time,t),c.uniform1f(l.u_mix,o),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,this._transA.tex),c.uniform1i(l.u_from,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,this._transB.tex),c.uniform1i(l.u_to,1),c.drawArrays(c.TRIANGLES,0,3)}_computeDt(e){let t=this._prevTime>0?e-this._prevTime:.016;return(!(t>0)||t>.1)&&(t=.016),this._prevTime=e,t}_ensureTransitionTargets(){let e=this.canvas.width,t=this.canvas.height;this._transA&&this._transA.w===e&&this._transA.h===t||(this._transA&&(this.gl.deleteFramebuffer(this._transA.fbo),this.gl.deleteTexture(this._transA.tex),this.gl.deleteFramebuffer(this._transB.fbo),this.gl.deleteTexture(this._transB.tex)),this._transA=this._createTarget(e,t),this._transB=this._createTarget(e,t))}_ensureBloomTargets(){let e=this.gl,t=this.canvas.width,n=this.canvas.height,r=Math.max(2,t>>1),i=Math.max(2,n>>1);if(!(this._bloomScene&&this._bloomScene.w===t&&this._bloomScene.h===n)){for(let t of[this._bloomScene,this._bloomBright,this._bloomBlurA,this._bloomBlurB])t&&(e.deleteFramebuffer(t.fbo),e.deleteTexture(t.tex));this._bloomScene=this._createTarget(t,n),this._bloomBright=this._createTarget(r,i),this._bloomBlurA=this._createTarget(r,i),this._bloomBlurB=this._createTarget(r,i)}}_initBloomPrograms(){this._bloomProg||=(this._bloomBrightProg=this._buildProgram(P,lr),this._bloomBrightUniforms=this._uniformMap(this._bloomBrightProg,[`u_resolution`,`u_scene`,`u_threshold`,`u_softKnee`]),this._bloomBlurProg=this._buildProgram(P,ur),this._bloomBlurUniforms=this._uniformMap(this._bloomBlurProg,[`u_resolution`,`u_input`,`u_direction`,`u_radius`]),this._bloomCompositeProg=this._buildProgram(P,dr),this._bloomCompositeUniforms=this._uniformMap(this._bloomCompositeProg,[`u_resolution`,`u_scene`,`u_bloom`,`u_intensity`]),!0)}_applyBloom(e,t,n=.6,r=.7,i=.2){let a=this.gl;this._ensureBloomTargets(),this._initBloomPrograms();let o=this.canvas.width,s=this.canvas.height,c=this._bloomBright.w,l=this._bloomBright.h;this._bindTarget(this._bloomBright),a.useProgram(this._bloomBrightProg),a.bindVertexArray(this.vao),a.uniform2f(this._bloomBrightUniforms.u_resolution,c,l),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,e),a.uniform1i(this._bloomBrightUniforms.u_scene,0),a.uniform1f(this._bloomBrightUniforms.u_threshold,r),a.uniform1f(this._bloomBrightUniforms.u_softKnee,i),a.drawArrays(a.TRIANGLES,0,3);let u=this._bloomBright,d=this._bloomBlurA;for(let e=0;e<2;e++){let t=1+e*.5;this._bindTarget(d),a.useProgram(this._bloomBlurProg),a.bindVertexArray(this.vao),a.uniform2f(this._bloomBlurUniforms.u_resolution,c,l),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(this._bloomBlurUniforms.u_input,0),a.uniform2f(this._bloomBlurUniforms.u_direction,1,0),a.uniform1f(this._bloomBlurUniforms.u_radius,t),a.drawArrays(a.TRIANGLES,0,3),u=d,d=d===this._bloomBlurA?this._bloomBlurB:this._bloomBlurA,this._bindTarget(d),a.uniform2f(this._bloomBlurUniforms.u_direction,0,1),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.drawArrays(a.TRIANGLES,0,3),u=d,d=d===this._bloomBlurA?this._bloomBlurB:this._bloomBlurA}this._bindTarget(t),a.useProgram(this._bloomCompositeProg),a.bindVertexArray(this.vao),a.uniform2f(this._bloomCompositeUniforms.u_resolution,o,s),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,e),a.uniform1i(this._bloomCompositeUniforms.u_scene,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(this._bloomCompositeUniforms.u_bloom,1),a.uniform1f(this._bloomCompositeUniforms.u_intensity,n),a.drawArrays(a.TRIANGLES,0,3)}_renderDispatch(e,t,n,r,i,a){let o=this.gl;if(i===ti){this._renderOnsetRoll(e,t,n,r,a);return}if(i===ni){this._renderHarmonograph(e,t,n,r,a);return}if(i===ri){this._renderMembrane(e,t,n,r,a);return}if(i===ii){this._renderReaction(e,t,n,r,a);return}if(i===ai){this._renderSpectrogram(e,t,n,r,a);return}if(i===oi){this._renderPainter(e,t,n,r,a);return}let s=Math.max(0,Math.min(i|0,this.programs.length-1));this._bindTarget(this._target),o.useProgram(this.programs[s]),o.bindVertexArray(this.vao);let c=e.spectrum;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,this.spectrumTex),c.length!==this.bins&&(this.bins=c.length,o.texImage2D(o.TEXTURE_2D,0,o.R8,this.bins,1,0,o.RED,o.UNSIGNED_BYTE,null)),o.texSubImage2D(o.TEXTURE_2D,0,0,0,this.bins,1,o.RED,o.UNSIGNED_BYTE,c);let l=this.uniforms[s];o.uniform2f(l.u_resolution,this.canvas.width,this.canvas.height),o.uniform1f(l.u_time,t),o.uniform1f(l.u_bass,e.bass),o.uniform1f(l.u_mid,e.mid),o.uniform1f(l.u_treble,e.treble),o.uniform1f(l.u_level,e.level),o.uniform1f(l.u_beatStrength,e.beatStrength),o.uniform1f(l.u_beatAge,e.beatAge),o.uniform1i(l.u_palette,n),o.uniform1f(l.u_dropEnv,e.dropEnv),o.uniform1f(l.u_buildTension,e.buildTension),o.uniform1f(l.u_calm,e.calm),o.uniform1f(l.u_section,ei[e.section]||0),o.uniform1f(l.u_brightness,e.brightness),o.uniform1f(l.u_dynamics,e.dynamics),o.uniform1f(l.u_activity,e.activity),o.uniform1f(l.u_sub,e.sub),o.uniform1f(l.u_tonality,e.tonality),o.uniform1f(l.u_rolloff,e.rolloff),o.uniform1f(l.u_percussiveness,e.percussiveness),o.uniform1f(l.u_stereoWidth,e.stereoWidth),o.uniform1f(l.u_panorama,e.panorama),o.uniform1f(l.u_ghostPulse,r?r.ghostPulse:0),o.uniform1f(l.u_sectionFlash,r?r.sectionFlash:0),o.uniform1f(l.u_dropImpact,r?r.dropImpact:0),o.uniform1f(l.u_beatPhase,e.beatPhase!==null&&e.beatPhase!==void 0?e.beatPhase:-1),o.uniform1f(l.u_tempo,e.bpm||0),o.drawArrays(o.TRIANGLES,0,3)}_renderOnsetRoll(e,t,n,r,i){this._initAdvanced();let a=this.gl,o=this._adv,s=(e.tempo?60/e.tempo:120)/60*4;o.onsetHead+=i*s;let c=e.spectrum,l=c.length,u=Math.max(1,Math.floor(l/L)),d=o.onsetPrevSpectrum;d&&d.length===l||(d=o.onsetPrevSpectrum=new Uint8Array(l));let f=o.onsetStepMax;for(let e=0;e<L;e++){let t=0,n=e*u;for(let e=0;e<u;e++){let r=c[n+e]-d[n+e];r>t&&(t=r)}let r=t*2.2;r>f[e]&&(f[e]=r)}d.set(c);let p=Math.floor(o.onsetHead);if(p!==o.onsetLastStep){f.fill(0);let e=((p+1)%I+I)%I;for(let t=0;t<L;t++)o.onsetHistory[t*I+e]=0;o.onsetLastStep=p}let m=(p%I+I)%I;for(let e=0;e<L;e++)o.onsetHistory[e*I+m]=Math.min(255,f[e]);a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,o.onsetTex),a.texSubImage2D(a.TEXTURE_2D,0,0,0,I,L,a.RED,a.UNSIGNED_BYTE,o.onsetHistory),this._bindTarget(this._target),a.useProgram(o.onsetProg),a.bindVertexArray(this.vao);let h=o.onsetUniforms;a.uniform2f(h.u_resolution,this.canvas.width,this.canvas.height),this._setPreludeUniforms(h,e,t,n,r),a.uniform1i(h.u_history,0),a.uniform1f(h.u_scroll,o.onsetHead),a.drawArrays(a.TRIANGLES,0,3)}_renderSpectrogram(e,t,n,r,i){this._initAdvanced();let a=this.gl,o=this._adv;o.specHead+=i*si;let s=Math.floor(o.specHead),c=e.spectrum,l=o.specHistory;if(s!==o.specLastCol){for(let e=o.specLastCol+1;e<s;e++)this._specWriteColumn(l,e,c),this._specUploadColumn(o,e);let e=((s+1)%R+R)%R,t=e*z;for(let e=0;e<z;e++)l[t+e]=0;this._specUploadColumn(o,e),o.specLastCol=s}this._specWriteColumn(l,s,c),this._specUploadColumn(o,s),this._bindTarget(this._target),a.useProgram(o.specProg),a.bindVertexArray(this.vao);let u=o.specUniforms;a.uniform2f(u.u_resolution,this.canvas.width,this.canvas.height),this._setPreludeUniforms(u,e,t,n,r),a.uniform1i(u.u_history,0),a.uniform1f(u.u_scroll,o.specHead),a.drawArrays(a.TRIANGLES,0,3)}_specWriteColumn(e,t,n){let r=(t%R+R)%R*z,i=n.length;for(let t=0;t<z;t++){let a=Math.floor(t*i/z),o=Math.max(a+1,Math.floor((t+1)*i/z)),s=0;for(let e=a;e<o;e++)n[e]>s&&(s=n[e]);let c=1+.85*(t/255)**1.6;e[r+t]=Math.min(255,s*1.12*c)}}_specUploadColumn(e,t){let n=this.gl,r=(t%R+R)%R,i=r*z;n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,e.specTex),n.texSubImage2D(n.TEXTURE_2D,0,r,0,1,z,n.RED,n.UNSIGNED_BYTE,e.specHistory.subarray(i,i+z))}_renderPainter(e,t,n,r,i){this._initAdvanced();let a=this.gl,o=this._adv,s=this._ensureSimPP(`paintPP`,1600,!0),c=o.painter;c.t+=i;let l=c.t,u=this.canvas.width,d=this.canvas.height,f=Math.max(u,d)/Math.min(u,d),p=-.05+.08*Math.sin(l*.031)+.06*(e.bass-.5),m=(e.panorama-.5)*2,h=m*.3*f+.15*Math.sin(l*.021),g=p+.38,_=r?r.dropImpact:0,v=(.4+.6*e.brightness)*(1+1.5*_),y=e.beatStrength*Math.exp(-e.beatAge*5),b=e.spectrum,x=o.paintPrevSpec;x&&x.length===b.length||(x=o.paintPrevSpec=new Uint8Array(b.length));let S=0;for(let e=0;e<b.length;e+=8){let t=b[e]-x[e];t>0&&(S+=t)}if(S/=b.length/8*255,x.set(b),c.flux+=(S-c.flux)*(1-Math.exp(-i/.06)),c.flux>.06&&l-c.lastFlick>.18){let e=Math.random()*Math.PI*2;c.x+=Math.cos(e)*.2*c.flux,c.y+=Math.sin(e)*.2*c.flux,c.lastFlick=l,c.splatter=1}c.splatter*=Math.exp(-i*5);let C=.75+.25*e.stereoWidth,w=Math.sin(l*.8),T=Math.sin(l*.28+.5)*.65+Math.sin(l*.11)*.35,E=Math.sin(l*1.8)*.14*(.5+.5*e.activity);c.tx=f*C*w+m*.12*f,c.ty=p+.85*T+E;let D=r?r.sectionFlash:0,O=10+9*y+5*e.activity+3*D,k=1-Math.exp(-i*O);c.px=c.x,c.py=c.y,c.x+=(c.tx-c.x)*k,c.y+=(c.ty-c.y)*k;let A=e.calm;c.width=(.06+.05*e.dynamics)*(1+.9*y)*(.8+.5*e.activity)*(1-.5*A)*(1+.4*e.buildTension),c.pressure=(.45+.5*e.dynamics+.35*y)*(1-.4*A),c.hueShift+=i*(.003+.007*(1-e.tonality)),c.seed=(c.seed+i*7)%100,this._bindTarget(s.write),a.useProgram(o.paintStampProg),a.bindVertexArray(this.vao);let j=o.paintStampUniforms;a.uniform2f(j.u_resolution,s.read.w,s.read.h),this._setPreludeUniforms(j,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,s.read.tex),a.uniform1i(j.u_prev,0),a.uniform2f(j.u_penA,c.px,c.py),a.uniform2f(j.u_penB,c.x,c.y),a.uniform1f(j.u_fade,Math.exp(-i/40)),a.uniform1f(j.u_width,c.width),a.uniform1f(j.u_pressure,c.pressure),a.uniform1f(j.u_hueShift,c.hueShift),a.uniform1f(j.u_seed,c.seed),a.uniform1f(j.u_horizon,p),a.uniform2f(j.u_sun,h,g),a.uniform1f(j.u_sunIntensity,v),a.uniform1f(j.u_roughness,e.percussiveness),a.uniform1f(j.u_splatter,c.splatter),a.uniform1f(j.u_washRate,1-Math.exp(-i/80)),a.drawArrays(a.TRIANGLES,0,3),s.swap(),this._bindTarget(this._target),a.useProgram(o.paintDisplayProg),a.bindVertexArray(this.vao),j=o.paintDisplayUniforms,a.uniform2f(j.u_resolution,this.canvas.width,this.canvas.height),this._setPreludeUniforms(j,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,s.read.tex),a.uniform1i(j.u_accum,0),a.drawArrays(a.TRIANGLES,0,3)}_renderHarmonograph(e,t,n,r,i){this._initAdvanced();let a=this.gl,o=this._adv,s=this.canvas.width,c=this.canvas.height,l=Math.min(1,1280/Math.max(s,c)),u=Math.max(2,Math.round(s*l)),d=Math.max(2,Math.round(c*l));o.harmPP&&o.harmPP.a.w===u&&o.harmPP.a.h===d||(o.harmPP&&(a.deleteFramebuffer(o.harmPP.a.fbo),a.deleteTexture(o.harmPP.a.tex),a.deleteFramebuffer(o.harmPP.b.fbo),a.deleteTexture(o.harmPP.b.tex)),o.harmPP=this._createPingPong(u,d),this._clearTarget(o.harmPP.a),this._clearTarget(o.harmPP.b));let f=o.harmPen;f.t+=i;let p=1-Math.exp(-i/.12);f.ax+=(e.levelL-f.ax)*p,f.ay+=(e.levelR-f.ay)*p;let m=Math.PI*2,h=.4+.25*e.mid,g=.4*1.618+.25*e.treble,_=.4*1.012+.25*e.mid,v=.4*1.618*.99+.25*e.treble;f.p1+=m*h*i,f.p2+=m*g*i,f.p3+=m*_*i,f.p4+=m*v*i;let y=.3+.62*f.ax,b=.3+.62*f.ay;f.px=f.x,f.py=f.y,f.x=y*(Math.sin(f.p1)+.55*Math.sin(f.p2+.7)),f.y=b*(Math.sin(f.p3+1.1)+.55*Math.sin(f.p4));let x=e.beatStrength*Math.exp(-e.beatAge*6),S=e.beatAge<o.prevBeatAge;o.prevBeatAge=e.beatAge,S&&(o.harmRipple.x=f.x,o.harmRipple.y=f.y);let C=o.harmPP;this._bindTarget(C.write),a.useProgram(o.harmStampProg),a.bindVertexArray(this.vao);let w=o.harmStampUniforms;a.uniform2f(w.u_resolution,u,d),this._setPreludeUniforms(w,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,C.read.tex),a.uniform1i(w.u_prev,0),a.uniform2f(w.u_penA,f.px,f.py),a.uniform2f(w.u_penB,f.x,f.y),a.uniform1f(w.u_fade,Math.exp(-i/1.6)),a.uniform1f(w.u_tracePhase,t*.04+e.brightness*.3),a.uniform1f(w.u_glowSize,.011+.009*e.level+.014*x),a.uniform2f(w.u_rippleCenter,o.harmRipple.x,o.harmRipple.y),a.drawArrays(a.TRIANGLES,0,3),C.swap(),this._bindTarget(this._target),a.useProgram(o.harmDisplayProg),a.bindVertexArray(this.vao),w=o.harmDisplayUniforms,a.uniform2f(w.u_resolution,s,c),this._setPreludeUniforms(w,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,C.read.tex),a.uniform1i(w.u_accum,0),a.drawArrays(a.TRIANGLES,0,3)}_renderMembrane(e,t,n,r,i){this._initAdvanced();let a=this.gl,o=this._adv,s=this._ensureSimPP(`membPP`,960,!0),c=s.a.w,l=s.a.h,u=e.beatAge<o.prevBeatAge;o.prevBeatAge=e.beatAge;let d=u?e.beatStrength*.3:0,f=.5+(e.panorama-.5)*.3+.16*Math.sin(t*.31),p=.5+.16*Math.cos(t*.23),m=.99;e.section===`build`?m=.993:e.section===`drop`?m=.995:e.section===`breakdown`&&(m=.98);let h=m**(i*60);this._bindTarget(s.write),a.useProgram(o.membSimProg),a.bindVertexArray(this.vao);let g=o.membSimUniforms;a.uniform2f(g.u_simRes,c,l),this._setPreludeUniforms(g,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,s.read.tex),a.uniform1i(g.u_state,0),a.uniform1f(g.u_damping,h),a.uniform3f(g.u_strike,f,p,d),a.drawArrays(a.TRIANGLES,0,3),s.swap(),this._bindTarget(this._target),a.useProgram(o.membDisplayProg),a.bindVertexArray(this.vao),g=o.membDisplayUniforms,a.uniform2f(g.u_resolution,this.canvas.width,this.canvas.height),this._setPreludeUniforms(g,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,s.read.tex),a.uniform1i(g.u_state,0),a.uniform2f(g.u_simRes,c,l),a.drawArrays(a.TRIANGLES,0,3)}_renderReaction(e,t,n,r,i){this._initAdvanced();let a=this.gl,o=this._adv,{w:s,h:c}=this._simRes(720);o.rdPP&&o.rdPP.a.w===s&&o.rdPP.a.h===c||(o.rdSeeded=!1);let l=this._ensureSimPP(`rdPP`,720),u=.034+.004*e.sub,d=.059+.002*e.tonality,f=e.beatAge<o.prevBeatAge;o.prevBeatAge=e.beatAge;let p=.5+.3*Math.sin(t*.21),m=.5+.3*Math.cos(t*.17),h=f?e.beatStrength*(.25+.35*e.percussiveness):0,g=e.level*.06+h;for(let i=0;i<ci;i++){this._bindTarget(l.write),a.useProgram(o.rdSimProg),a.bindVertexArray(this.vao);let f=o.rdSimUniforms;a.uniform2f(f.u_simRes,s,c),this._setPreludeUniforms(f,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.read.tex),a.uniform1i(f.u_state,0),a.uniform1f(f.u_f,u),a.uniform1f(f.u_k,d),a.uniform1f(f.u_seed,+(!o.rdSeeded&&i===0)),a.uniform3f(f.u_inject,p,m,i===2?g:0),a.drawArrays(a.TRIANGLES,0,3),l.swap()}o.rdSeeded=!0,this._bindTarget(this._target),a.useProgram(o.rdDisplayProg),a.bindVertexArray(this.vao);let _=o.rdDisplayUniforms;a.uniform2f(_.u_resolution,this.canvas.width,this.canvas.height),this._setPreludeUniforms(_,e,t,n,r),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.read.tex),a.uniform1i(_.u_state,0),a.uniform2f(_.u_simRes,s,c),a.drawArrays(a.TRIANGLES,0,3)}},ea=new URL(`test_track-CFOgWxm-.wav`,import.meta.url).href,B=new n(document.getElementById(`glcanvas`)),V=new e;window.__sounding={audio:V,renderer:B};var ta=document.getElementById(`play`),H=document.getElementById(`seek`),na=document.getElementById(`time`),ra=document.getElementById(`vol`),ia=document.getElementById(`loop`),r=document.getElementById(`palette`),oa=document.getElementById(`mode`),sa=document.getElementById(`auto`),U=document.getElementById(`demo`),ca=document.getElementById(`file`),W=document.getElementById(`file-input`),G=document.getElementById(`system`),la=document.getElementById(`mic`),ua=document.getElementById(`beat`),da=document.getElementById(`section`),eo=document.getElementById(`fs`),K=document.getElementById(`hint`),to=document.getElementById(`drop-overlay`),no=document.getElementById(`controls`),ro=4,q=0,io=[`ring`,`wave`,`stars`,`monolith`,`aurora`,`warp`,`synth`,`fractal`,`liquid`,`glitch`,`cymatics`,`sculpture`,`onset roll`,`harmonograph`,`membrane`,`reaction`,`spectrogram`,`landscape`],J=0,Y=!1,X=0,Z=!1,ao=0,oo=0,so=0;function co(e){if(!isFinite(e)||e<0)return`0:00`;let t=Math.floor(e/60),n=Math.floor(e%60);return`${t}:${String(n).padStart(2,`0`)}`}async function lo(e){try{let t=await e.arrayBuffer();await V.loadArrayBuffer(t),K.hidden=!0}catch(t){console.error(`audio load failed:`,t),K.hidden=!1,K.textContent=`couldn't load "${e.name}" — try another file`}}ca.addEventListener(`click`,()=>W.click()),W.addEventListener(`change`,()=>{W.files[0]&&lo(W.files[0])}),U.addEventListener(`click`,async()=>{U.disabled=!0,U.textContent=`…`;try{let e=await fetch(ea);if(!e.ok)throw Error(`HTTP ${e.status}`);await V.loadArrayBuffer(await e.arrayBuffer()),K.hidden=!0}catch(e){console.error(`demo track failed to load:`,e),U.textContent=`demo ✗`}finally{U.disabled=!1,U.textContent===`…`&&(U.textContent=`demo`)}}),G.addEventListener(`click`,async()=>{if(V.systemActive)V.stopSystemAudio();else{G.disabled=!0;try{let e=await V.findSystemDevice();if(!e){alert(`System audio loopback not found.

Run tools/system_audio.sh first, then try again.`);return}await V.startSystemAudio(e.deviceId),K.hidden=!0}catch(e){console.error(`system audio capture failed:`,e),alert(`Could not capture system audio: `+e.message)}finally{G.disabled=!1}}}),la.addEventListener(`click`,async()=>{if(V.micActive)V.stopMic();else{la.disabled=!0;try{await V.startMic(),K.hidden=!0}catch(e){console.error(`microphone capture failed:`,e),alert(`Could not access microphone: `+e.message)}finally{la.disabled=!1}}});var uo=[{label:`beat off`,k:null},{label:`beat lo`,k:3},{label:`beat med`,k:2.2},{label:`beat hi`,k:1.4}],Q=2;function es(){let e=uo[Q];V.setSensitivity(e.k),ua.textContent=e.label}ua.addEventListener(`click`,()=>{Q=(Q+1)%uo.length,es()}),es();var $={ghostPulse:0,sectionFlash:0,dropImpact:0};V.on(`beat`,({strength:e,ghost:t})=>{t&&($.ghostPulse=Math.min(1,$.ghostPulse+.6*e))}),V.on(`section`,()=>{$.sectionFlash=1}),V.on(`drop`,()=>{$.dropImpact=1}),V.on(`ended`,()=>{K.hidden=!1,K.textContent=`track ended — drop a file or load the demo`});var ts=0;window.addEventListener(`dragenter`,e=>{e.preventDefault(),ts++,to.classList.add(`active`)}),window.addEventListener(`dragover`,e=>e.preventDefault()),window.addEventListener(`dragleave`,()=>{--ts<=0&&(ts=0,to.classList.remove(`active`))}),window.addEventListener(`drop`,e=>{e.preventDefault(),ts=0,to.classList.remove(`active`);let t=e.dataTransfer.files[0];t&&lo(t)}),ta.addEventListener(`click`,()=>V.toggle()),ia.addEventListener(`click`,()=>{V.setLoop(!V.loop),ia.classList.toggle(`active`,V.loop)}),ra.addEventListener(`input`,()=>V.setVolume(parseFloat(ra.value)));var ns=!1;function rs(){q=(q+1)%ro}function is(){J=(J+1)%io.length,oa.textContent=io[J],Z=!1,X=performance.now()/1e3}function as(){Y=!Y,sa.classList.toggle(`active`,Y),Y&&(X=performance.now()/1e3),Z=!1}function os(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}H.addEventListener(`pointerdown`,()=>{ns=!0}),window.addEventListener(`pointerup`,()=>{ns=!1}),H.addEventListener(`input`,()=>{V.duration&&V.seek(parseFloat(H.value))}),r.addEventListener(`click`,rs),oa.addEventListener(`click`,is),sa.addEventListener(`click`,as),eo.addEventListener(`click`,os),window.addEventListener(`keydown`,e=>{e.target instanceof HTMLButtonElement||e.target instanceof HTMLInputElement||(e.code===`Space`?(e.preventDefault(),V.toggle()):e.key===`f`?os():e.key===`p`?rs():e.key===`m`?is():e.key===`a`?as():e.key===`b`&&(Q=(Q+1)%uo.length,es()))});var ss;function cs(){no.classList.remove(`idle`),clearTimeout(ss),ss=setTimeout(()=>no.classList.add(`idle`),3e3)}window.addEventListener(`mousemove`,cs),window.addEventListener(`keydown`,cs),cs();var ls=performance.now()/1e3;function us(){let e=performance.now()/1e3,t=Math.min(.05,e-ls);ls=e,$.ghostPulse*=Math.exp(-6*t),$.sectionFlash*=Math.exp(-3*t),$.dropImpact*=Math.exp(-4*t);let n=V.update(t);if(Y&&!Z&&e-X>=10&&(oo=J,so=(J+1)%io.length,X=ao=e,Z=!0),Y&&Z){let t=(e-ao)/1.4;t>=1?(Z=!1,J=so,oa.textContent=io[J],B.render(n,e,q,$,J)):B.renderTransition(n,e,q,$,oo,so,t)}else B.render(n,e,q,$,J);if(ta.textContent=V.playing?`⏸`:`⏵`,G.classList.toggle(`active`,V.systemActive),la.classList.toggle(`active`,V.micActive),V.duration>0){Math.abs(parseFloat(H.max)-V.duration)>.5&&(H.max=V.duration),ns||(H.value=V.currentTime);let e=V.tempo===null?``:` · ${Math.round(60/V.tempo)}`;na.textContent=`${co(V.currentTime)} / ${co(V.duration)}${e}`}da.textContent=V.section,requestAnimationFrame(us)}requestAnimationFrame(us);