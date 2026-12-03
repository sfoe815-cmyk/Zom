/**
 * Web Audio API procedural sound synthesizer for Aisle of the Dead
 * Completely self-contained, high quality, and zero external network dependencies!
 */

const AUDIO_SETTINGS_KEY = 'aotd_audio_settings_v1';

class SoundManager {
  private ctx: AudioContext | null = null;
  private sharedNoiseBuffer: AudioBuffer | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private softLimiter: WaveShaperNode | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private frenzyBarkGain: GainNode | null = null;
  private barkShaperCurve: Float32Array<ArrayBuffer> | null = null;
  private frenzySoloUntilMs: number = 0;
  private frenzyRestoreTimer: any = null;
  private dogBarkRawBuffer: ArrayBuffer | null = null;
  private dogBarkAudioBuffer: AudioBuffer | null = null;
  private dogBarkDecoding: boolean = false;
  private preloadedHtmlBark: HTMLAudioElement | null = null;
  private dogGrowlRawBuffer: ArrayBuffer | null = null;
  private dogGrowlAudioBuffer: AudioBuffer | null = null;
  private dogGrowlDecoding: boolean = false;
  private preloadedHtmlGrowl: HTMLAudioElement | null = null;
  private activeFrenzyBarkSource: AudioBufferSourceNode | null = null;
  private activeFrenzyHtmlAudio: HTMLAudioElement | null = null;
  private listenersBound: boolean = false;
  private lastSfxTime: Record<string, number> = {};
  private dogBossGrowlBuffer: AudioBuffer | null = null;

  public isMuted: boolean = false;
  public volume: number = 0.9; // Master volume (0.0 to 1.5 for extra loudness boost)
  public musicVolume: number = 0.8; // Music volume (0.0 to 1.5)
  public sfxVolume: number = 1.0; // SFX volume (0.0 to 1.5)
  private combatMusicTimer: any = null;
  public isCombatMusicPlaying: boolean = false;
  private combatMusicMasterGain: GainNode | null = null;
  private isBloodFlowLoopActive: boolean = false;
  private headshotRawBuffer: ArrayBuffer | null = null;
  private headshotAudioBuffer: AudioBuffer | null = null;
  private headshotDecoding: boolean = false;
  private headshotTrimStart: number = 0.0;
  private headshotTrimEnd: number = 0.60;
  private preloadedHtmlHeadshot: HTMLAudioElement | null = null;
  private armTearRawBuffer: ArrayBuffer | null = null;
  private armTearAudioBuffer: AudioBuffer | null = null;
  private armTearDecoding: boolean = false;
  private armTearTrimStart: number = 0.0;
  private armTearTrimEnd: number = 0.60;
  private preloadedHtmlArmTear: HTMLAudioElement | null = null;
  private bloodFlowStartRawBuffer: ArrayBuffer | null = null;
  private bloodFlowStartAudioBuffer: AudioBuffer | null = null;
  private bloodFlowStartDecoding: boolean = false;
  private bloodFlowStartTrimStart: number = 0.0;
  private bloodFlowStartTrimEnd: number = 3.30;
  private preloadedHtmlBloodFlowStart: HTMLAudioElement | null = null;
  private bloodFlowStartSource: AudioBufferSourceNode | null = null;
  private bloodFlowStartGain: GainNode | null = null;
  private bloodFlowLoopRawBuffer: ArrayBuffer | null = null;
  private bloodFlowLoopAudioBuffer: AudioBuffer | null = null;
  private bloodFlowLoopDecoding: boolean = false;
  private bloodFlowLoopTrimStart: number = 0.0;
  private bloodFlowLoopTrimEnd: number = 2.20;
  private preloadedHtmlBloodFlowLoop: HTMLAudioElement | null = null;
  private bloodFlowLoopSource: AudioBufferSourceNode | null = null;
  private bloodFlowLoopGain: GainNode | null = null;
  private activeBloodFlowHtmlAudio: HTMLAudioElement | null = null;
  private bloodFlowFallbackTimer: any = null;
  private pkcFireRawBuffer: ArrayBuffer | null = null;
  private pkcFireAudioBuffer: AudioBuffer | null = null;
  private pkcFireDecoding: boolean = false;
  private pkcFireTrimStart: number = 0.0;
  private pkcFireTrimEnd: number = 3.91;
  private preloadedHtmlPkcFire: HTMLAudioElement | null = null;
  private activePkcFireSource: AudioBufferSourceNode | null = null;
  private activePkcFireGain: GainNode | null = null;
  private activePkcFireHtml: HTMLAudioElement | null = null;
  private pkcFireStartedAtMs: number = 0;
  private pkcFireHeartbeatTimer: any = null;
  private pkcFireStopTimer: any = null;
  private pkcCasingsRawBuffer: ArrayBuffer | null = null;
  private pkcCasingsAudioBuffer: AudioBuffer | null = null;
  private pkcCasingsDecoding: boolean = false;
  private pkcCasingsTrimStart: number = 0.0;
  private pkcCasingsTrimEnd: number = 12.0;
  private preloadedHtmlPkcCasings: HTMLAudioElement | null = null;
  private activePkcCasingsSource: AudioBufferSourceNode | null = null;
  private activePkcCasingsGain: GainNode | null = null;
  private activePkcCasingsHtml: HTMLAudioElement | null = null;
  private pkcCasingsStopTimer: any = null;
  private pkcReloadRawBuffer: ArrayBuffer | null = null;
  private pkcReloadAudioBuffer: AudioBuffer | null = null;
  private pkcReloadDecoding: boolean = false;
  private pkcReloadTrimStart: number = 0.0;
  private pkcReloadTrimEnd: number = 4.60;
  private preloadedHtmlPkcReload: HTMLAudioElement | null = null;
  private activePkcReloadSource: AudioBufferSourceNode | null = null;
  private activePkcReloadHtml: HTMLAudioElement | null = null;
  private mp40RawBuffer: ArrayBuffer | null = null;
  private mp40AudioBuffer: AudioBuffer | null = null;
  private mp40Decoding: boolean = false;
  private mp40PadOffset: number = 0.025;
  private mp40ShotIdx: number = 0;
  private mp40ReloadRawBuffer: ArrayBuffer | null = null;
  private mp40ReloadAudioBuffer: AudioBuffer | null = null;
  private mp40ReloadDecoding: boolean = false;
  private mp40ReloadPadOffset: number = 0.025;
  private activeMp40ReloadSource: AudioBufferSourceNode | null = null;
  private activeMp40ReloadHtml: HTMLAudioElement | null = null;
  private nailGunRawBuffer: ArrayBuffer | null = null;
  private nailGunAudioBuffer: AudioBuffer | null = null;
  private nailGunDecoding: boolean = false;
  private nailGunPadOffset: number = 0.025;
  private preloadedHtmlNailGun: HTMLAudioElement | null = null;
  private shotgunFireRawBuffer: ArrayBuffer | null = null;
  private shotgunFireAudioBuffer: AudioBuffer | null = null;
  private shotgunFireDecoding: boolean = false;
  private shotgunFirePadOffset: number = 0.025;
  private preloadedHtmlShotgunFire: HTMLAudioElement | null = null;
  private shotgunShellRawBuffer: ArrayBuffer | null = null;
  private shotgunShellAudioBuffer: AudioBuffer | null = null;
  private shotgunShellDecoding: boolean = false;
  private shotgunShellPadOffset: number = 0.025;
  private preloadedHtmlShotgunShell: HTMLAudioElement | null = null;
  private activeShotgunShellTimers: number[] = [];
  private shotgunReloadRawBuffer: ArrayBuffer | null = null;
  private shotgunReloadAudioBuffer: AudioBuffer | null = null;
  private shotgunReloadDecoding: boolean = false;
  private shotgunReloadPadOffset: number = 0.025;
  private preloadedHtmlShotgunReload: HTMLAudioElement | null = null;
  private activeShotgunReloadSource: AudioBufferSourceNode | null = null;
    private activeShotgunReloadHtml: HTMLAudioElement | null = null;
  private awmFireRawBuffer: ArrayBuffer | null = null;
  private awmFireAudioBuffer: AudioBuffer | null = null;
  private awmFireDecoding: boolean = false;
  private awmFirePadOffset: number = 0.01;
  private preloadedHtmlAwmFire: HTMLAudioElement | null = null;
  private awmBoltRawBuffer: ArrayBuffer | null = null;
  private awmBoltAudioBuffer: AudioBuffer | null = null;
  private awmBoltDecoding: boolean = false;
  private awmBoltPadOffset: number = 0.01;
  private preloadedHtmlAwmBolt: HTMLAudioElement | null = null;
  private activeAwmBoltTimers: number[] = [];
  private activeAwmReloadTimers: number[] = [];
  private magnumFireRawBuffer: ArrayBuffer | null = null;
  private magnumFireAudioBuffer: AudioBuffer | null = null;
  private magnumFireDecoding: boolean = false;
  private magnumFirePadOffset: number = 0.005;
  private preloadedHtmlMagnumFire: HTMLAudioElement | null = null;
  private magnumCasingsRawBuffer: ArrayBuffer | null = null;
  private magnumCasingsAudioBuffer: AudioBuffer | null = null;
  private magnumCasingsDecoding: boolean = false;
  private magnumCasingsPadOffset: number = 0.005;
  private preloadedHtmlMagnumCasings: HTMLAudioElement | null = null;
  private activeMagnumCasingTimers: number[] = [];
  private flamethrowerRawBuffer: ArrayBuffer | null = null;
  private flamethrowerAudioBuffer: AudioBuffer | null = null;
  private flamethrowerDecoding: boolean = false;
  private preloadedHtmlFlamethrower: HTMLAudioElement | null = null;
  private flamethrowerLoopSource: AudioBufferSourceNode | null = null;
  private flamethrowerLoopGain: GainNode | null = null;
  private flamethrowerStopTimer: ReturnType<typeof setTimeout> | null = null;
  private workshopHammerRawBuffer: ArrayBuffer | null = null;
  private workshopHammerAudioBuffer: AudioBuffer | null = null;
  private workshopHammerDecoding: boolean = false;
  private workshopHammerPadOffset: number = 0.015;
  private preloadedHtmlWorkshopHammer: HTMLAudioElement | null = null;
  private zombieEatingRawBuffer: ArrayBuffer | null = null;
  private zombieEatingAudioBuffer: AudioBuffer | null = null;
  private zombieEatingDecoding: boolean = false;
  private zombieEatingSource: AudioBufferSourceNode | null = null;
  private zombieEatingGain: GainNode | null = null;
  private zombieEatingHtmlAudio: HTMLAudioElement | null = null;
  private isZombieEatingActive: boolean = false;
  private zombieHordeRawBuffer: ArrayBuffer | null = null;
  private zombieHordeAudioBuffer: AudioBuffer | null = null;
  private zombieHordeDecoding: boolean = false;
  private zombieHordeSource: AudioBufferSourceNode | null = null;
  private zombieHordeGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  public allowZombieHordeAmbient: boolean = false;
  private womanCryingRawBuffer: ArrayBuffer | null = null;
  private womanCryingAudioBuffer: AudioBuffer | null = null;
  private womanCryingDecoding: boolean = false;
  private preloadedHtmlWomanCrying: HTMLAudioElement | null = null;
  private womanCryingSource: AudioBufferSourceNode | null = null;
  private womanCryingGain: GainNode | null = null;
  private activeWomanCryingHtmlAudio: HTMLAudioElement | null = null;
  private isWomanCryingActive: boolean = false;
  private armoredStruggleRawBuffer: ArrayBuffer | null = null;
  private armoredStruggleAudioBuffer: AudioBuffer | null = null;
  private armoredStruggleDecoding: boolean = false;
  private preloadedHtmlArmoredStruggle: HTMLAudioElement | null = null;
  private activeArmoredStruggleHtmlAudio: HTMLAudioElement | null = null;
  private armoredStruggleSource: AudioBufferSourceNode | null = null;
  private armoredStruggleGain: GainNode | null = null;
  private armoredBloodPourRawBuffer: ArrayBuffer | null = null;
  private armoredBloodPourAudioBuffer: AudioBuffer | null = null;
  private armoredBloodPourDecoding: boolean = false;
  private preloadedHtmlArmoredBloodPour: HTMLAudioElement | null = null;
  private activeArmoredBloodPourHtmlAudio: HTMLAudioElement | null = null;
  private armoredBloodPourSource: AudioBufferSourceNode | null = null;
  private armoredBloodPourGain: GainNode | null = null;
  private armoredSqueezeScreamRawBuffer: ArrayBuffer | null = null;
  private armoredSqueezeScreamAudioBuffer: AudioBuffer | null = null;
  private armoredSqueezeScreamDecoding: boolean = false;
  private preloadedHtmlArmoredSqueezeScream: HTMLAudioElement | null = null;
  private activeArmoredSqueezeScreamHtmlAudio: HTMLAudioElement | null = null;
  private armoredSqueezeScreamSource: AudioBufferSourceNode | null = null;
  private armoredSqueezeScreamGain: GainNode | null = null;
  private finalBossLaughRawBuffer: ArrayBuffer | null = null;
  private finalBossLaughAudioBuffer: AudioBuffer | null = null;
  private finalBossLaughDecoding: boolean = false;
  private preloadedHtmlFinalBossLaugh: HTMLAudioElement | null = null;
  private activeFinalBossLaughHtmlAudio: HTMLAudioElement | null = null;
  private finalBossLaughSource: AudioBufferSourceNode | null = null;
  private finalBossLaughGain: GainNode | null = null;
  private finalBossTremorOsc1: OscillatorNode | null = null;
  private finalBossTremorOsc2: OscillatorNode | null = null;
  private finalBossTremorNoise: AudioBufferSourceNode | null = null;
  private finalBossTremorFilter: BiquadFilterNode | null = null;
  private finalBossTremorNoiseFilter: BiquadFilterNode | null = null;
  private finalBossTremorGain: GainNode | null = null;
  private finalBossTremorStopTimer: ReturnType<typeof setTimeout> | null = null;
  private muscularBossLaughRawBuffer: ArrayBuffer | null = null;
  private muscularBossLaughAudioBuffer: AudioBuffer | null = null;
  private muscularBossLaughDecoding: boolean = false;
  private preloadedHtmlMuscularBossLaugh: HTMLAudioElement | null = null;
  private activeMuscularBossLaughHtmlAudio: HTMLAudioElement | null = null;
  private muscularBossLaughSource: AudioBufferSourceNode | null = null;
  private muscularBossLaughGain: GainNode | null = null;
  private frenzyDuckTimer: any = null;
  private isFrenzyDucked: boolean = false;
  private chunkCleanupTimers: Set<ReturnType<typeof setTimeout>> = new Set();
  private neutralizerSprayBuffer: AudioBuffer | null = null;
  private abilityBaraqBuffer: AudioBuffer | null = null;
  private abilityShahdBuffer: AudioBuffer | null = null;
  private activeSfxVoices: number = 0;

  constructor() {
    this.loadSettings();
    this.preloadDogBarkAudio();
    this.preloadHeadshotAudio();
    this.preloadArmTearAudio();
    this.preloadBloodFlowStartAudio();
    this.preloadBloodFlowLoopAudio();
    this.preloadPkcAudio();
    this.preloadMp40Audio();
    this.preloadMp40ReloadAudio();
    this.preloadNailGunAudio();
    this.preloadShotgunAudio();
    this.preloadAwmAudio();
    this.preloadMagnumAudio();
    this.preloadFlamethrowerAudio();
    this.preloadWorkshopHammerAudio();
    this.preloadZombieEatingAudio();
    this.preloadZombieHordeAudio();
    this.preloadWomanCryingAudio();
    this.preloadArmoredStruggleAudio();
    this.preloadArmoredBloodPourAudio();
    this.preloadArmoredSqueezeScreamAudio();
    this.preloadFinalBossLaughAudio();
    this.preloadMuscularBossLaughAudio();
  }

  private preloadDogBarkAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlBark && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/frenzy_dogs_4s.mp3');
        el.preload = 'auto';
        this.preloadedHtmlBark = el;
      }
      if (!this.preloadedHtmlGrowl && typeof Audio !== 'undefined') {
        const growlEl = new Audio('/assets/audio/dog_boss_growl.mp3');
        growlEl.preload = 'auto';
        this.preloadedHtmlGrowl = growlEl;
      }
      if (!this.dogBarkRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/frenzy_dogs_4s.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.dogBarkRawBuffer = buf;
              this.decodeDogBarkBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.dogGrowlRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/dog_boss_growl.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.dogGrowlRawBuffer = buf;
              this.decodeDogGrowlBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeDogBarkBuffer() {
    if (!this.ctx || !this.dogBarkRawBuffer || this.dogBarkAudioBuffer || this.dogBarkDecoding) return;
    this.dogBarkDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.dogBarkRawBuffer.slice(0),
        (decoded) => {
          this.dogBarkAudioBuffer = decoded;
          this.dogBarkDecoding = false;
        },
        () => {
          this.dogBarkDecoding = false;
        }
      );
    } catch {
      this.dogBarkDecoding = false;
    }
  }

  private decodeDogGrowlBuffer() {
    if (!this.ctx || !this.dogGrowlRawBuffer || this.dogGrowlAudioBuffer || this.dogGrowlDecoding) return;
    this.dogGrowlDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.dogGrowlRawBuffer.slice(0),
        (decoded) => {
          this.dogGrowlAudioBuffer = decoded;
          this.dogGrowlDecoding = false;
        },
        () => {
          this.dogGrowlDecoding = false;
        }
      );
    } catch {
      this.dogGrowlDecoding = false;
    }
  }

  private preloadHeadshotAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlHeadshot && typeof Audio !== 'undefined') {
        const hsEl = new Audio('/assets/audio/headshot.mp3');
        hsEl.preload = 'auto';
        this.preloadedHtmlHeadshot = hsEl;
      }
      if (!this.headshotRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/headshot.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.headshotRawBuffer = buf;
              this.decodeHeadshotBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeHeadshotBuffer() {
    if (!this.ctx || !this.headshotRawBuffer || this.headshotAudioBuffer || this.headshotDecoding) return;
    this.headshotDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.headshotRawBuffer.slice(0),
        (decoded) => {
          this.headshotAudioBuffer = decoded;
          this.headshotDecoding = false;
          // Auto-trim leading/trailing silence so headshot kill SFX snaps instantaneously
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          let lastActive = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              const v = Math.abs(data[i]);
              if (v > 0.015) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              const v = Math.abs(data[i]);
              if (v > 0.008) {
                if (i > lastActive) lastActive = i;
                break;
              }
            }
          }
          if (firstActive < lastActive) {
            this.headshotTrimStart = Math.max(0, firstActive / sr - 0.012);
            this.headshotTrimEnd = Math.min(decoded.duration, lastActive / sr + 0.03);
          } else {
            this.headshotTrimStart = 0;
            this.headshotTrimEnd = decoded.duration;
          }
        },
        () => {
          this.headshotDecoding = false;
        }
      );
    } catch {
      this.headshotDecoding = false;
    }
  }

  private preloadArmTearAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlArmTear && typeof Audio !== 'undefined') {
        const tearEl = new Audio('/assets/audio/flesh_tear.mp3');
        tearEl.preload = 'auto';
        this.preloadedHtmlArmTear = tearEl;
      }
      if (!this.armTearRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/flesh_tear.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.armTearRawBuffer = buf;
              this.decodeArmTearBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeArmTearBuffer() {
    if (!this.ctx || !this.armTearRawBuffer || this.armTearAudioBuffer || this.armTearDecoding) return;
    this.armTearDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.armTearRawBuffer.slice(0),
        (decoded) => {
          this.armTearAudioBuffer = decoded;
          this.armTearDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          let lastActive = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.015) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              if (Math.abs(data[i]) > 0.008) {
                if (i > lastActive) lastActive = i;
                break;
              }
            }
          }
          if (firstActive < lastActive) {
            this.armTearTrimStart = Math.max(0, firstActive / sr - 0.012);
            this.armTearTrimEnd = Math.min(decoded.duration, lastActive / sr + 0.03);
          } else {
            this.armTearTrimStart = 0;
            this.armTearTrimEnd = decoded.duration;
          }
        },
        () => {
          this.armTearDecoding = false;
        }
      );
    } catch {
      this.armTearDecoding = false;
    }
  }

  private preloadBloodFlowStartAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlBloodFlowStart && typeof Audio !== 'undefined') {
        const bfEl = new Audio('/assets/audio/blood_start.mp3');
        bfEl.preload = 'auto';
        this.preloadedHtmlBloodFlowStart = bfEl;
      }
      if (!this.bloodFlowStartRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/blood_start.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.bloodFlowStartRawBuffer = buf;
              this.decodeBloodFlowStartBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeBloodFlowStartBuffer() {
    if (!this.ctx || !this.bloodFlowStartRawBuffer || this.bloodFlowStartAudioBuffer || this.bloodFlowStartDecoding) return;
    this.bloodFlowStartDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.bloodFlowStartRawBuffer.slice(0),
        (decoded) => {
          this.bloodFlowStartAudioBuffer = decoded;
          this.bloodFlowStartDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          let lastActive = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.012) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              if (Math.abs(data[i]) > 0.008) {
                if (i > lastActive) lastActive = i;
                break;
              }
            }
          }
          if (firstActive < lastActive) {
            this.bloodFlowStartTrimStart = Math.max(0, firstActive / sr - 0.012);
            this.bloodFlowStartTrimEnd = Math.min(decoded.duration, lastActive / sr + 0.03);
          } else {
            this.bloodFlowStartTrimStart = 0;
            this.bloodFlowStartTrimEnd = decoded.duration;
          }
        },
        () => {
          this.bloodFlowStartDecoding = false;
        }
      );
    } catch {
      this.bloodFlowStartDecoding = false;
    }
  }

  private preloadBloodFlowLoopAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlBloodFlowLoop && typeof Audio !== 'undefined') {
        const bgEl = new Audio('/assets/audio/blood_loop.mp3');
        bgEl.preload = 'auto';
        this.preloadedHtmlBloodFlowLoop = bgEl;
      }
      if (!this.bloodFlowLoopRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/blood_loop.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.bloodFlowLoopRawBuffer = buf;
              this.decodeBloodFlowLoopBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeBloodFlowLoopBuffer() {
    if (!this.ctx || !this.bloodFlowLoopRawBuffer || this.bloodFlowLoopAudioBuffer || this.bloodFlowLoopDecoding) return;
    this.bloodFlowLoopDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.bloodFlowLoopRawBuffer.slice(0),
        (decoded) => {
          this.bloodFlowLoopAudioBuffer = decoded;
          this.bloodFlowLoopDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          let lastActive = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.012) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              if (Math.abs(data[i]) > 0.008) {
                if (i > lastActive) lastActive = i;
                break;
              }
            }
          }
          if (firstActive < lastActive) {
            this.bloodFlowLoopTrimStart = Math.max(0, firstActive / sr - 0.012);
            this.bloodFlowLoopTrimEnd = Math.min(decoded.duration, lastActive / sr + 0.025);
          } else {
            this.bloodFlowLoopTrimStart = 0;
            this.bloodFlowLoopTrimEnd = decoded.duration;
          }
        },
        () => {
          this.bloodFlowLoopDecoding = false;
        }
      );
    } catch {
      this.bloodFlowLoopDecoding = false;
    }
  }

  private preloadPkcAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlPkcFire && typeof Audio !== 'undefined') {
        const fireEl = new Audio('/assets/audio/pkc_fire.mp3');
        fireEl.preload = 'auto';
        this.preloadedHtmlPkcFire = fireEl;
      }
      if (!this.preloadedHtmlPkcCasings && typeof Audio !== 'undefined') {
        const casingsEl = new Audio('/assets/audio/pkc_casings.mp3');
        casingsEl.preload = 'auto';
        this.preloadedHtmlPkcCasings = casingsEl;
      }
      if (!this.preloadedHtmlPkcReload && typeof Audio !== 'undefined') {
        const reloadEl = new Audio('/assets/audio/pkc_reload.mp3');
        reloadEl.preload = 'auto';
        this.preloadedHtmlPkcReload = reloadEl;
      }
      if (!this.pkcFireRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/pkc_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.pkcFireRawBuffer = buf;
              this.decodePkcFireBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.pkcCasingsRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/pkc_casings.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.pkcCasingsRawBuffer = buf;
              this.decodePkcCasingsBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.pkcReloadRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/pkc_reload.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.pkcReloadRawBuffer = buf;
              this.decodePkcReloadBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodePkcFireBuffer() {
    if (!this.ctx || !this.pkcFireRawBuffer || this.pkcFireAudioBuffer || this.pkcFireDecoding) return;
    this.pkcFireDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.pkcFireRawBuffer.slice(0),
        (decoded) => {
          this.pkcFireAudioBuffer = decoded;
          this.pkcFireDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstPunch = -1;
          let lastActive = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.08) {
                if (firstPunch === -1 || i < firstPunch) firstPunch = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              if (Math.abs(data[i]) > 0.04) {
                if (i > lastActive) lastActive = i;
                break;
              }
            }
          }
          if (firstPunch >= 0 && firstPunch < lastActive) {
            this.pkcFireTrimStart = Math.max(0, firstPunch / sr - 0.005);
            this.pkcFireTrimEnd = Math.min(decoded.duration, lastActive / sr);
          } else {
            this.pkcFireTrimStart = 0;
            this.pkcFireTrimEnd = decoded.duration;
          }
        },
        () => {
          this.pkcFireDecoding = false;
        }
      );
    } catch {
      this.pkcFireDecoding = false;
    }
  }

  private decodePkcCasingsBuffer() {
    if (!this.ctx || !this.pkcCasingsRawBuffer || this.pkcCasingsAudioBuffer || this.pkcCasingsDecoding) return;
    this.pkcCasingsDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.pkcCasingsRawBuffer.slice(0),
        (decoded) => {
          this.pkcCasingsAudioBuffer = decoded;
          this.pkcCasingsDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstClink = total;
          let lastClink = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.03) {
                if (i < firstClink) firstClink = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              if (Math.abs(data[i]) > 0.015) {
                if (i > lastClink) lastClink = i;
                break;
              }
            }
          }
          if (firstClink < lastClink) {
            this.pkcCasingsTrimStart = Math.max(0, firstClink / sr - 0.01);
            this.pkcCasingsTrimEnd = Math.min(decoded.duration, lastClink / sr + 0.03);
          } else {
            this.pkcCasingsTrimStart = 0;
            this.pkcCasingsTrimEnd = decoded.duration;
          }
        },
        () => {
          this.pkcCasingsDecoding = false;
        }
      );
    } catch {
      this.pkcCasingsDecoding = false;
    }
  }

  private decodePkcReloadBuffer() {
    if (!this.ctx || !this.pkcReloadRawBuffer || this.pkcReloadAudioBuffer || this.pkcReloadDecoding) return;
    this.pkcReloadDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.pkcReloadRawBuffer.slice(0),
        (decoded) => {
          this.pkcReloadAudioBuffer = decoded;
          this.pkcReloadDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          let lastActive = 0;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.015) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
            for (let i = total - 1; i >= 0; i--) {
              if (Math.abs(data[i]) > 0.01) {
                if (i > lastActive) lastActive = i;
                break;
              }
            }
          }
          if (firstActive < lastActive) {
            this.pkcReloadTrimStart = Math.max(0, firstActive / sr - 0.015);
            this.pkcReloadTrimEnd = Math.min(decoded.duration, lastActive / sr + 0.04);
          } else {
            this.pkcReloadTrimStart = 0;
            this.pkcReloadTrimEnd = decoded.duration;
          }
        },
        () => {
          this.pkcReloadDecoding = false;
        }
      );
    } catch {
      this.pkcReloadDecoding = false;
    }
  }

  private preloadMp40Audio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.mp40RawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/mp40_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.mp40RawBuffer = buf;
              this.decodeMp40Buffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeMp40Buffer() {
    if (!this.ctx || !this.mp40RawBuffer || this.mp40AudioBuffer || this.mp40Decoding) return;
    this.mp40Decoding = true;
    try {
      this.ctx.decodeAudioData(
        this.mp40RawBuffer.slice(0),
        (decoded) => {
          this.mp40AudioBuffer = decoded;
          this.mp40Decoding = false;
          // Compensate for MP3 encoder frame padding so Shot 1 triggers with zero delay
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.08) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.mp40PadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.002) : 0;
        },
        () => {
          this.mp40Decoding = false;
        }
      );
    } catch {
      this.mp40Decoding = false;
    }
  }

  private preloadMp40ReloadAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.mp40ReloadRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/mp40_reload.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.mp40ReloadRawBuffer = buf;
              this.decodeMp40ReloadBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeMp40ReloadBuffer() {
    if (!this.ctx || !this.mp40ReloadRawBuffer || this.mp40ReloadAudioBuffer || this.mp40ReloadDecoding) return;
    this.mp40ReloadDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.mp40ReloadRawBuffer.slice(0),
        (decoded) => {
          this.mp40ReloadAudioBuffer = decoded;
          this.mp40ReloadDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.025) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
          }
          this.mp40ReloadPadOffset = firstActive < total ? Math.max(0, firstActive / sr - 0.008) : 0;
        },
        () => {
          this.mp40ReloadDecoding = false;
        }
      );
    } catch {
      this.mp40ReloadDecoding = false;
    }
  }

  private preloadNailGunAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlNailGun && typeof Audio !== 'undefined') {
        const ngEl = new Audio('/assets/audio/nail_gun_fire.mp3');
        ngEl.preload = 'auto';
        this.preloadedHtmlNailGun = ngEl;
      }
      if (!this.nailGunRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/nail_gun_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.nailGunRawBuffer = buf;
              this.decodeNailGunBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeNailGunBuffer() {
    if (!this.ctx || !this.nailGunRawBuffer || this.nailGunAudioBuffer || this.nailGunDecoding) return;
    this.nailGunDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.nailGunRawBuffer.slice(0),
        (decoded) => {
          this.nailGunAudioBuffer = decoded;
          this.nailGunDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.04) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.nailGunPadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.002) : 0;
        },
        () => {
          this.nailGunDecoding = false;
        }
      );
    } catch {
      this.nailGunDecoding = false;
    }
  }

  private preloadShotgunAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (typeof Audio !== 'undefined') {
        if (!this.preloadedHtmlShotgunFire) {
          const el = new Audio('/assets/audio/shotgun_fire.mp3');
          el.preload = 'auto';
          this.preloadedHtmlShotgunFire = el;
        }
        if (!this.preloadedHtmlShotgunShell) {
          const sEl = new Audio('/assets/audio/shotgun_shell.mp3');
          sEl.preload = 'auto';
          this.preloadedHtmlShotgunShell = sEl;
        }
        if (!this.preloadedHtmlShotgunReload) {
          const rEl = new Audio('/assets/audio/shotgun_reload.mp3');
          rEl.preload = 'auto';
          this.preloadedHtmlShotgunReload = rEl;
        }
      }
      if (!this.shotgunFireRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/shotgun_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.shotgunFireRawBuffer = buf;
              this.decodeShotgunFireBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.shotgunShellRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/shotgun_shell.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.shotgunShellRawBuffer = buf;
              this.decodeShotgunShellBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.shotgunReloadRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/shotgun_reload.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.shotgunReloadRawBuffer = buf;
              this.decodeShotgunReloadBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeShotgunFireBuffer() {
    if (!this.ctx || !this.shotgunFireRawBuffer || this.shotgunFireAudioBuffer || this.shotgunFireDecoding) return;
    this.shotgunFireDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.shotgunFireRawBuffer.slice(0),
        (decoded) => {
          this.shotgunFireAudioBuffer = decoded;
          this.shotgunFireDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.05) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.shotgunFirePadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.002) : 0;
        },
        () => {
          this.shotgunFireDecoding = false;
        }
      );
    } catch {
      this.shotgunFireDecoding = false;
    }
  }

  private decodeShotgunShellBuffer() {
    if (!this.ctx || !this.shotgunShellRawBuffer || this.shotgunShellAudioBuffer || this.shotgunShellDecoding) return;
    this.shotgunShellDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.shotgunShellRawBuffer.slice(0),
        (decoded) => {
          this.shotgunShellAudioBuffer = decoded;
          this.shotgunShellDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstClink = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.03) {
                if (i < firstClink) firstClink = i;
                break;
              }
            }
          }
          this.shotgunShellPadOffset = firstClink < total ? Math.max(0, firstClink / sr - 0.003) : 0;
        },
        () => {
          this.shotgunShellDecoding = false;
        }
      );
    } catch {
      this.shotgunShellDecoding = false;
    }
  }

  private decodeShotgunReloadBuffer() {
    if (!this.ctx || !this.shotgunReloadRawBuffer || this.shotgunReloadAudioBuffer || this.shotgunReloadDecoding) return;
    this.shotgunReloadDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.shotgunReloadRawBuffer.slice(0),
        (decoded) => {
          this.shotgunReloadAudioBuffer = decoded;
          this.shotgunReloadDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstActive = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.025) {
                if (i < firstActive) firstActive = i;
                break;
              }
            }
          }
          this.shotgunReloadPadOffset = firstActive < total ? Math.max(0, firstActive / sr - 0.008) : 0;
        },
        () => {
          this.shotgunReloadDecoding = false;
        }
      );
    } catch {
      this.shotgunReloadDecoding = false;
    }
  }

  private preloadAwmAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (typeof Audio !== 'undefined') {
        if (!this.preloadedHtmlAwmFire) {
          const el = new Audio('/assets/audio/awm_fire.mp3');
          el.preload = 'auto';
          this.preloadedHtmlAwmFire = el;
        }
        if (!this.preloadedHtmlAwmBolt) {
          const bEl = new Audio('/assets/audio/awm_bolt.mp3');
          bEl.preload = 'auto';
          this.preloadedHtmlAwmBolt = bEl;
        }
      }
      if (!this.awmFireRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/awm_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.awmFireRawBuffer = buf;
              this.decodeAwmFireBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.awmBoltRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/awm_bolt.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.awmBoltRawBuffer = buf;
              this.decodeAwmBoltBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeAwmFireBuffer() {
    if (!this.ctx || !this.awmFireRawBuffer || this.awmFireAudioBuffer || this.awmFireDecoding) return;
    this.awmFireDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.awmFireRawBuffer.slice(0),
        (decoded) => {
          this.awmFireAudioBuffer = decoded;
          this.awmFireDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.04) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.awmFirePadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.002) : 0;
        },
        () => {
          this.awmFireDecoding = false;
        }
      );
    } catch {
      this.awmFireDecoding = false;
    }
  }

  private decodeAwmBoltBuffer() {
    if (!this.ctx || !this.awmBoltRawBuffer || this.awmBoltAudioBuffer || this.awmBoltDecoding) return;
    this.awmBoltDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.awmBoltRawBuffer.slice(0),
        (decoded) => {
          this.awmBoltAudioBuffer = decoded;
          this.awmBoltDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.025) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.awmBoltPadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.004) : 0;
        },
        () => {
          this.awmBoltDecoding = false;
        }
      );
    } catch {
      this.awmBoltDecoding = false;
    }
  }

  private preloadMagnumAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (typeof Audio !== 'undefined') {
        if (!this.preloadedHtmlMagnumFire) {
          const el = new Audio('/assets/audio/magnum_fire.mp3');
          el.preload = 'auto';
          this.preloadedHtmlMagnumFire = el;
        }
        if (!this.preloadedHtmlMagnumCasings) {
          const cEl = new Audio('/assets/audio/magnum_casings.mp3');
          cEl.preload = 'auto';
          this.preloadedHtmlMagnumCasings = cEl;
        }
      }
      if (!this.magnumFireRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/magnum_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.magnumFireRawBuffer = buf;
              this.decodeMagnumFireBuffer();
            }
          })
          .catch(() => {});
      }
      if (!this.magnumCasingsRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/magnum_casings.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.magnumCasingsRawBuffer = buf;
              this.decodeMagnumCasingsBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeMagnumFireBuffer() {
    if (!this.ctx || !this.magnumFireRawBuffer || this.magnumFireAudioBuffer || this.magnumFireDecoding) return;
    this.magnumFireDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.magnumFireRawBuffer.slice(0),
        (decoded) => {
          this.magnumFireAudioBuffer = decoded;
          this.magnumFireDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.035) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.magnumFirePadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.002) : 0;
        },
        () => {
          this.magnumFireDecoding = false;
        }
      );
    } catch {
      this.magnumFireDecoding = false;
    }
  }

  private decodeMagnumCasingsBuffer() {
    if (!this.ctx || !this.magnumCasingsRawBuffer || this.magnumCasingsAudioBuffer || this.magnumCasingsDecoding) return;
    this.magnumCasingsDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.magnumCasingsRawBuffer.slice(0),
        (decoded) => {
          this.magnumCasingsAudioBuffer = decoded;
          this.magnumCasingsDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.025) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.magnumCasingsPadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.003) : 0;
        },
        () => {
          this.magnumCasingsDecoding = false;
        }
      );
    } catch {
      this.magnumCasingsDecoding = false;
    }
  }

  private preloadFlamethrowerAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlFlamethrower && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/flamethrower_fire.mp3');
        el.preload = 'auto';
        el.loop = true;
        this.preloadedHtmlFlamethrower = el;
      }
      if (!this.flamethrowerRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/flamethrower_fire.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.flamethrowerRawBuffer = buf;
              this.decodeFlamethrowerBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeFlamethrowerBuffer() {
    if (!this.ctx || !this.flamethrowerRawBuffer || this.flamethrowerAudioBuffer || this.flamethrowerDecoding) return;
    this.flamethrowerDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.flamethrowerRawBuffer.slice(0),
        (decoded) => {
          this.flamethrowerAudioBuffer = decoded;
          this.flamethrowerDecoding = false;
        },
        () => {
          this.flamethrowerDecoding = false;
        }
      );
    } catch {
      this.flamethrowerDecoding = false;
    }
  }

  private preloadWorkshopHammerAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlWorkshopHammer && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/workshop_hammer.mp3');
        el.preload = 'auto';
        this.preloadedHtmlWorkshopHammer = el;
      }
      if (!this.workshopHammerRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/workshop_hammer.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.workshopHammerRawBuffer = buf;
              this.decodeWorkshopHammerBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeWorkshopHammerBuffer() {
    if (!this.ctx || !this.workshopHammerRawBuffer || this.workshopHammerAudioBuffer || this.workshopHammerDecoding) return;
    this.workshopHammerDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.workshopHammerRawBuffer.slice(0),
        (decoded) => {
          this.workshopHammerAudioBuffer = decoded;
          this.workshopHammerDecoding = false;
          const sr = decoded.sampleRate || 44100;
          const total = decoded.length;
          let firstAttack = total;
          for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
            const data = decoded.getChannelData(ch);
            for (let i = 0; i < total; i++) {
              if (Math.abs(data[i]) > 0.04) {
                if (i < firstAttack) firstAttack = i;
                break;
              }
            }
          }
          this.workshopHammerPadOffset = firstAttack < total ? Math.max(0, firstAttack / sr - 0.005) : 0;
        },
        () => {
          this.workshopHammerDecoding = false;
        }
      );
    } catch {
      this.workshopHammerDecoding = false;
    }
  }

  private preloadZombieEatingAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.zombieEatingRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/zombie_eating.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.zombieEatingRawBuffer = buf;
              this.decodeZombieEatingBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeZombieEatingBuffer() {
    if (!this.ctx || !this.zombieEatingRawBuffer || this.zombieEatingAudioBuffer || this.zombieEatingDecoding) return;
    this.zombieEatingDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.zombieEatingRawBuffer.slice(0),
        (decoded) => {
          this.zombieEatingAudioBuffer = decoded;
          this.zombieEatingDecoding = false;
          if (this.isZombieEatingActive && !this.isMuted && !this.zombieEatingSource) {
            this.startZombieEatingSound();
          }
        },
        () => {
          this.zombieEatingDecoding = false;
        }
      );
    } catch {
      this.zombieEatingDecoding = false;
    }
  }

  private preloadZombieHordeAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.zombieHordeRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/zombie_horde_ambient.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.zombieHordeRawBuffer = buf;
              this.decodeZombieHordeBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeZombieHordeBuffer() {
    if (!this.ctx || !this.zombieHordeRawBuffer || this.zombieHordeAudioBuffer || this.zombieHordeDecoding) return;
    this.zombieHordeDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.zombieHordeRawBuffer.slice(0),
        (decoded) => {
          this.zombieHordeAudioBuffer = decoded;
          this.zombieHordeDecoding = false;
          if (
            this.allowZombieHordeAmbient &&
            this.isCombatMusicPlaying &&
            !this.isMuted &&
            !this.zombieHordeSource
          ) {
            this.startZombieHordeAmbient();
          }
        },
        () => {
          this.zombieHordeDecoding = false;
        }
      );
    } catch {
      this.zombieHordeDecoding = false;
    }
  }

  private loadSettings() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const raw = window.localStorage.getItem(AUDIO_SETTINGS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.volume === 'number') this.volume = Math.max(0, Math.min(1.5, parsed.volume));
      if (typeof parsed.musicVolume === 'number') this.musicVolume = Math.max(0, Math.min(1.5, parsed.musicVolume));
      if (typeof parsed.sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1.5, parsed.sfxVolume));
      if (typeof parsed.isMuted === 'boolean') this.isMuted = parsed.isMuted;
    } catch {
      // Ignore storage read errors
    }
  }

  private saveSettings() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(
        AUDIO_SETTINGS_KEY,
        JSON.stringify({
          volume: this.volume,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
          isMuted: this.isMuted
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }

  private bindGlobalResumeListeners() {
    if (this.listenersBound || typeof window === 'undefined') return;
    this.listenersBound = true;
    const ensureActive = () => {
      if (this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', ensureActive, { passive: true });
    window.addEventListener('keydown', ensureActive, { passive: true });
    window.addEventListener('focus', ensureActive);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        ensureActive();
      }
    });
  }

  private setupRouting() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (!this.softLimiter) {
      this.softLimiter = this.ctx.createWaveShaper();
      const samples = 1024;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / (samples - 1) - 1;
        // Transparent below 0.70, smoothly saturates above to prevent hard digital DAC clipping
        curve[i] = Math.abs(x) <= 0.70 ? x : Math.sign(x) * (0.70 + 0.28 * Math.tanh((Math.abs(x) - 0.70) / 0.28));
      }
      this.softLimiter.curve = curve;
      this.softLimiter.oversample = 'none';
      this.softLimiter.connect(this.ctx.destination);
    }
    if (!this.compressor) {
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-10, t);
      this.compressor.knee.setValueAtTime(18, t);
      this.compressor.ratio.setValueAtTime(3.5, t);
      this.compressor.attack.setValueAtTime(0.006, t);
      this.compressor.release.setValueAtTime(0.16, t);
      this.compressor.connect(this.softLimiter);
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : Math.min(0.92, this.volume * 0.85), t);
      this.masterGain.connect(this.compressor);
    }
    if (!this.musicGain) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicVolume * 0.55, t);
      this.musicGain.connect(this.masterGain);
    }
    if (!this.ambientGain) {
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(Math.min(0.80, this.sfxVolume * 0.56), t);
      this.ambientGain.connect(this.masterGain);
    }
    if (!this.sfxGain) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(Math.min(0.95, this.sfxVolume * 0.68), t);
      this.sfxGain.connect(this.masterGain);
    }
    if (!this.frenzyBarkGain) {
      this.frenzyBarkGain = this.ctx.createGain();
      this.frenzyBarkGain.gain.setValueAtTime(Math.min(0.90, Math.max(0.52, this.sfxVolume * 0.66)), t);
      this.frenzyBarkGain.connect(this.masterGain);
    }
    if (!this.barkShaperCurve) {
      const samples = 256;
      const buf = new ArrayBuffer(samples * 4);
      const curve = new Float32Array(buf);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * 2.2);
      }
      this.barkShaperCurve = curve;
    }
  }

  public isFrenzySoloActive(): boolean {
    // Dogs must NEVER mute weapons, hits, or other game SFX! Keep gameplay audio active cleanly.
    return false;
  }

  private updateGainNodes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const musicDuck = this.isFrenzyDucked ? 0.42 : 1.0;
    const ambDuck = this.isFrenzyDucked ? 0.45 : 1.0;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : Math.min(0.92, this.volume * 0.85), t, 0.025);
    }
    if (this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(t);
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.55 * musicDuck, t, 0.03);
    }
    if (this.ambientGain) {
      this.ambientGain.gain.cancelScheduledValues(t);
      this.ambientGain.gain.setTargetAtTime(Math.min(0.80, this.sfxVolume * 0.56) * ambDuck, t, 0.03);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.cancelScheduledValues(t);
      this.sfxGain.gain.setTargetAtTime(Math.min(0.95, this.sfxVolume * 0.68), t, 0.02);
    }
    if (this.frenzyBarkGain) {
      this.frenzyBarkGain.gain.cancelScheduledValues(t);
      this.frenzyBarkGain.gain.setTargetAtTime(Math.min(0.90, Math.max(0.52, this.sfxVolume * 0.66)), t, 0.02);
    }
  }

  private getSfxOut(): AudioNode {
    this.setupRouting();
    return this.sfxGain || this.ctx!.destination;
  }

  private getMusicOut(): AudioNode {
    this.setupRouting();
    return this.musicGain || this.ctx!.destination;
  }

  private getAmbientOut(): AudioNode {
    this.setupRouting();
    return this.ambientGain || this.masterGain || this.ctx!.destination;
  }

  private getFrenzyBarkOut(): AudioNode {
    this.setupRouting();
    return this.frenzyBarkGain || this.masterGain || this.ctx!.destination;
  }

  private bindMusicAutoDisconnect(source: AudioScheduledSourceNode, ...nodes: AudioNode[]) {
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      try {
        source.disconnect();
      } catch {}
      for (let i = 0; i < nodes.length; i++) {
        try {
          nodes[i].disconnect();
        } catch {}
      }
    };
    source.onended = cleanup;
    setTimeout(cleanup, 2400);
  }

  private bindAutoDisconnect(source: AudioScheduledSourceNode, ...nodes: AudioNode[]) {
    this.activeSfxVoices++;
    let cleaned = false;
    const cleanup = () => {
      if (!cleaned) {
        cleaned = true;
        this.activeSfxVoices = Math.max(0, this.activeSfxVoices - 1);
      }
      try {
        source.disconnect();
      } catch {}
      for (let i = 0; i < nodes.length; i++) {
        try {
          nodes[i].disconnect();
        } catch {}
      }
    };
    source.onended = cleanup;
    // Fail-safe release if mobile browser ever suspends or drops onended
    setTimeout(cleanup, 2200);
  }

  private canPlaySfx(tag: string, minGapMs: number = 35, isHighPriority: boolean = false): boolean {
    const cap = isHighPriority ? 44 : 24;
    if (this.activeSfxVoices >= cap) return false;
    const now = performance.now();
    const prev = this.lastSfxTime[tag] || 0;
    if (now - prev < minGapMs) return false;
    this.lastSfxTime[tag] = now;
    return true;
  }

  private initCtx() {
    this.bindGlobalResumeListeners();
    if (this.ctx && (this.ctx.state as string) === 'closed') {
      this.ctx = null;
      this.compressor = null;
      this.softLimiter = null;
      this.masterGain = null;
      this.musicGain = null;
      this.ambientGain = null;
      this.sfxGain = null;
      this.frenzyBarkGain = null;
      this.sharedNoiseBuffer = null;
      this.neutralizerSprayBuffer = null;
      this.abilityBaraqBuffer = null;
      this.abilityShahdBuffer = null;
      this.activeSfxVoices = 0;
    }
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.ctx.onstatechange = () => {
          if (
            this.ctx &&
            this.ctx.state !== 'running' &&
            (this.ctx.state as string) !== 'closed' &&
            typeof document !== 'undefined' &&
            document.visibilityState === 'visible'
          ) {
            this.ctx.resume().catch(() => {});
          }
        };
        this.initNoiseBuffer();
        this.setupRouting();
      }
    }
    if (this.ctx && this.ctx.state !== 'running' && (this.ctx.state as string) !== 'closed') {
      this.ctx.resume().catch(() => {});
    }
    this.decodeDogBarkBuffer();
    this.decodeDogGrowlBuffer();
    this.decodeHeadshotBuffer();
    this.decodeArmTearBuffer();
    this.decodeBloodFlowStartBuffer();
    this.decodeBloodFlowLoopBuffer();
    this.decodePkcFireBuffer();
    this.decodePkcCasingsBuffer();
    this.decodePkcReloadBuffer();
    this.decodeMp40Buffer();
    this.decodeMp40ReloadBuffer();
    this.decodeNailGunBuffer();
    this.decodeShotgunFireBuffer();
    this.decodeShotgunShellBuffer();
    this.decodeShotgunReloadBuffer();
    this.decodeAwmFireBuffer();
    this.decodeAwmBoltBuffer();
    this.decodeMagnumFireBuffer();
    this.decodeMagnumCasingsBuffer();
    this.decodeFlamethrowerBuffer();
    this.decodeWorkshopHammerBuffer();
    this.decodeZombieEatingBuffer();
    this.decodeZombieHordeBuffer();
    this.decodeWomanCryingBuffer();
    this.decodeArmoredStruggleBuffer();
    this.decodeArmoredBloodPourBuffer();
    this.decodeArmoredSqueezeScreamBuffer();
    this.decodeFinalBossLaughBuffer();
    this.decodeMuscularBossLaughBuffer();
  }

  // Pre-calculate a reusable 1-second white noise buffer once to avoid main-thread lag spikes
  private initNoiseBuffer() {
    if (!this.ctx || this.sharedNoiseBuffer) return;
    try {
      const sampleRate = this.ctx.sampleRate || 44100;
      const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.sharedNoiseBuffer = buffer;
    } catch {
      // Audio buffer creation fallback
    }
  }

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.sharedNoiseBuffer && this.ctx) {
      this.initNoiseBuffer();
    }
    return this.sharedNoiseBuffer;
  }

  public resume() {
    this.initCtx();
    this.updateGainNodes();
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    this.saveSettings();
    this.updateGainNodes();
    if (muted) {
      this.stopCombatMusic();
      this.stopBloodFlowLoop();
      this.stopWomanBossCryingLoop();
      this.stopZombieEatingSound();
      this.stopZombieHordeAmbient();
      this.stopAllPkcAudio();
      this.stopAllShotgunAudio();
      this.stopAllAwmAudio();
      this.stopAllMagnumAudio();
      this.stopFlamethrower();
      this.stopArmoredStruggleSound();
      this.stopArmoredBloodPourSound();
      this.stopArmoredSqueezeScreamSound();
      this.stopFinalBossLaugh();
      this.stopFinalBossTremor();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1.5, vol));
    this.saveSettings();
    this.initCtx();
    this.updateGainNodes();
  }

  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1.5, vol));
    this.saveSettings();
    this.initCtx();
    this.updateGainNodes();
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1.5, vol));
    this.saveSettings();
    this.initCtx();
    this.updateGainNodes();
  }

  // Gunshot - Pistol (Realistic 9mm snap with mechanical slide)
  public playPistol() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('pistol', 45, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    
    // 1. Initial transient crack (highpass noise spike from shared buffer)
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const crackSource = this.ctx.createBufferSource();
      crackSource.buffer = noiseBuffer;

      const crackFilter = this.ctx.createBiquadFilter();
      crackFilter.type = 'highpass';
      crackFilter.frequency.setValueAtTime(3200, t);

      const crackGain = this.ctx.createGain();
      crackGain.gain.setValueAtTime(0.7, t);
      crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

      crackSource.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(this.getSfxOut());
      this.bindAutoDisconnect(crackSource, crackFilter, crackGain);
      crackSource.start(t);
      crackSource.stop(t + 0.04);
    }

    // 2. Body explosion punch
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.14);

    gain.gain.setValueAtTime(0.62, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.15);

    // 3. Low-end barrel punch
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, t);
    subOsc.frequency.exponentialRampToValueAtTime(28, t + 0.18);
    subGain.gain.setValueAtTime(0.50, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    subOsc.connect(subGain);
    subGain.connect(this.getSfxOut());
    this.bindAutoDisconnect(subOsc, subGain);
    subOsc.start(t);
    subOsc.stop(t + 0.19);
  }

  // Gunshot - Shotgun (CC0 Mossberg 500A blast + pump rack + synchronized empty hull drop onto concrete floor)
  public playShotgun() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('shotgun', 45, true)) return;
    this.initCtx();
    this.decodeShotgunFireBuffer();
    this.decodeShotgunShellBuffer();

    const rateJitter = 0.97 + Math.random() * 0.06;

    if (this.ctx && this.shotgunFireAudioBuffer) {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();

      // 1. Primary 12-gauge blast + pump rack
      const fireOffset = Math.max(0, Math.min(this.shotgunFirePadOffset, Math.max(0, this.shotgunFireAudioBuffer.duration - 0.1)));
      const fireDur = Math.max(0.2, this.shotgunFireAudioBuffer.duration - fireOffset);
      const fireSrc = this.ctx.createBufferSource();
      fireSrc.buffer = this.shotgunFireAudioBuffer;
      fireSrc.playbackRate.setValueAtTime(rateJitter, t);
      const fireGain = this.ctx.createGain();
      fireGain.gain.setValueAtTime(0.74, t);
      fireSrc.connect(fireGain);
      fireGain.connect(out);
      this.bindAutoDisconnect(fireSrc, fireGain);
      fireSrc.start(t, fireOffset, fireDur);

      // 2. Spent red shotgun shell hitting supermarket floor (~560ms after firing, synced with visual shell drop & pump)
      if (this.shotgunShellAudioBuffer) {
        const dropDelay = 0.56;
        const shOffset = Math.max(0, Math.min(this.shotgunShellPadOffset, Math.max(0, this.shotgunShellAudioBuffer.duration - 0.1)));
        const shDur = Math.max(0.2, this.shotgunShellAudioBuffer.duration - shOffset);
        const shSrc = this.ctx.createBufferSource();
        shSrc.buffer = this.shotgunShellAudioBuffer;
        shSrc.playbackRate.setValueAtTime(0.95 + Math.random() * 0.1, t + dropDelay);
        const shGain = this.ctx.createGain();
        shGain.gain.setValueAtTime(0.55, t + dropDelay);
        shSrc.connect(shGain);
        shGain.connect(out);
        this.bindAutoDisconnect(shSrc, shGain);
        shSrc.start(t + dropDelay, shOffset, shDur);
      } else if (this.preloadedHtmlShotgunShell) {
        const timerId = window.setTimeout(() => {
          this.activeShotgunShellTimers = this.activeShotgunShellTimers.filter(id => id !== timerId);
          if (this.isMuted || this.isFrenzySoloActive()) return;
          try {
            const clone = this.preloadedHtmlShotgunShell!.cloneNode(true) as HTMLAudioElement;
            clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.85));
            clone.currentTime = 0;
            clone.play().catch(() => {});
          } catch {}
        }, 560);
        this.activeShotgunShellTimers.push(timerId);
      }
      return;
    }

    // Immediate HTMLAudio fallback if buffers haven't finished decoding yet
    try {
      if (this.preloadedHtmlShotgunFire) {
        const clone = this.preloadedHtmlShotgunFire.cloneNode(true) as HTMLAudioElement;
        clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        clone.currentTime = 0;
        clone.play().catch(() => {});
      }
      if (this.preloadedHtmlShotgunShell) {
        const timerId = window.setTimeout(() => {
          this.activeShotgunShellTimers = this.activeShotgunShellTimers.filter(id => id !== timerId);
          if (this.isMuted || this.isFrenzySoloActive()) return;
          try {
            const sClone = this.preloadedHtmlShotgunShell!.cloneNode(true) as HTMLAudioElement;
            sClone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.85));
            sClone.currentTime = 0;
            sClone.play().catch(() => {});
          } catch {}
        }, 560);
        this.activeShotgunShellTimers.push(timerId);
      }
      if (this.preloadedHtmlShotgunFire) return;
    } catch {
      // Fall through to dry click fallback
    }
    this.playMechanicalClick();
  }

  public stopShotgunReloadAudio() {
    if (this.activeShotgunReloadSource) {
      try {
        this.activeShotgunReloadSource.stop();
        this.activeShotgunReloadSource.disconnect();
      } catch {}
      this.activeShotgunReloadSource = null;
    }
    if (this.activeShotgunReloadHtml) {
      try {
        this.activeShotgunReloadHtml.pause();
        this.activeShotgunReloadHtml.currentTime = 0;
      } catch {}
      this.activeShotgunReloadHtml = null;
    }
  }

  public stopAllShotgunAudio() {
    this.stopShotgunReloadAudio();
    if (this.activeShotgunShellTimers.length > 0) {
      this.activeShotgunShellTimers.forEach(id => clearTimeout(id));
      this.activeShotgunShellTimers = [];
    }
  }

  // Shotgun shell-loading & pump cocking reload SFX synced cleanly to reload bar duration
  public playShotgunReload(reloadDurationSec: number = 2.6) {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    this.stopShotgunReloadAudio();
    this.decodeShotgunReloadBuffer();

    const rate = Math.max(0.92, Math.min(1.42, 2.02 / Math.max(1.2, reloadDurationSec)));

    if (this.ctx && this.shotgunReloadAudioBuffer) {
      const t = this.ctx.currentTime;
      const offset = Math.max(0, Math.min(this.shotgunReloadPadOffset, Math.max(0, this.shotgunReloadAudioBuffer.duration - 0.2)));
      const dur = Math.max(0.3, this.shotgunReloadAudioBuffer.duration - offset);

      const src = this.ctx.createBufferSource();
      src.buffer = this.shotgunReloadAudioBuffer;
      src.playbackRate.setValueAtTime(rate, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1.25, t);
      src.connect(gain);
      gain.connect(this.getSfxOut());
      src.onended = () => {
        try { src.disconnect(); gain.disconnect(); } catch {}
        if (this.activeShotgunReloadSource === src) {
          this.activeShotgunReloadSource = null;
        }
      };
      this.activeShotgunReloadSource = src;
      src.start(t, offset, dur);
      return;
    }

    try {
      if (this.preloadedHtmlShotgunReload || typeof Audio !== 'undefined') {
        const el = this.preloadedHtmlShotgunReload
          ? (this.preloadedHtmlShotgunReload.cloneNode(true) as HTMLAudioElement)
          : new Audio('/assets/audio/shotgun_reload.mp3');
        el.playbackRate = rate;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        el.currentTime = 0;
        el.onended = () => {
          if (this.activeShotgunReloadHtml === el) {
            this.activeShotgunReloadHtml = null;
          }
        };
        this.activeShotgunReloadHtml = el;
        el.play().catch(() => {});
        return;
      }
    } catch {
      this.playReload();
    }
  }

  // Gunshot - AWM .338 Sniper Rifle (User-provided shot blast + crisp bolt-action chamber cycle)
  public playAwm() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('awm', 60, true)) return;
    this.initCtx();
    this.decodeAwmFireBuffer();
    this.decodeAwmBoltBuffer();

    const rateJitter = 0.985 + Math.random() * 0.03;

    if (this.ctx && this.awmFireAudioBuffer) {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();

      // 1. Primary .338 Lapua sniper report
      const fireOffset = Math.max(0, Math.min(this.awmFirePadOffset, Math.max(0, this.awmFireAudioBuffer.duration - 0.1)));
      const fireDur = Math.max(0.2, this.awmFireAudioBuffer.duration - fireOffset);
      const fireSrc = this.ctx.createBufferSource();
      fireSrc.buffer = this.awmFireAudioBuffer;
      fireSrc.playbackRate.setValueAtTime(rateJitter, t);
      const fireGain = this.ctx.createGain();
      fireGain.gain.setValueAtTime(0.84, t);
      fireSrc.connect(fireGain);
      fireGain.connect(out);
      this.bindAutoDisconnect(fireSrc, fireGain);
      fireSrc.start(t, fireOffset, fireDur);

      // 2. Crisp bolt-action rack & spent .338 casing eject cycle (~560ms after firing)
      if (this.awmBoltAudioBuffer) {
        const boltDelay = 0.56;
        const bOffset = Math.max(0, Math.min(this.awmBoltPadOffset, Math.max(0, this.awmBoltAudioBuffer.duration - 0.08)));
        const bDur = Math.max(0.15, this.awmBoltAudioBuffer.duration - bOffset);
        const bSrc = this.ctx.createBufferSource();
        bSrc.buffer = this.awmBoltAudioBuffer;
        bSrc.playbackRate.setValueAtTime(0.97 + Math.random() * 0.06, t + boltDelay);
        const bGain = this.ctx.createGain();
        bGain.gain.setValueAtTime(0.62, t + boltDelay);
        bSrc.connect(bGain);
        bGain.connect(out);
        this.bindAutoDisconnect(bSrc, bGain);
        bSrc.start(t + boltDelay, bOffset, bDur);
      } else if (this.preloadedHtmlAwmBolt) {
        const timerId = window.setTimeout(() => {
          this.activeAwmBoltTimers = this.activeAwmBoltTimers.filter(id => id !== timerId);
          if (this.isMuted || this.isFrenzySoloActive()) return;
          try {
            const clone = this.preloadedHtmlAwmBolt!.cloneNode(true) as HTMLAudioElement;
            clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.72));
            clone.currentTime = 0;
            clone.play().catch(() => {});
          } catch {}
        }, 560);
        this.activeAwmBoltTimers.push(timerId);
      }
      return;
    }

    // Immediate HTMLAudio fallback if buffers haven't finished decoding yet
    try {
      if (this.preloadedHtmlAwmFire) {
        const clone = this.preloadedHtmlAwmFire.cloneNode(true) as HTMLAudioElement;
        clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        clone.currentTime = 0;
        clone.play().catch(() => {});
      }
      if (this.preloadedHtmlAwmBolt) {
        const timerId = window.setTimeout(() => {
          this.activeAwmBoltTimers = this.activeAwmBoltTimers.filter(id => id !== timerId);
          if (this.isMuted || this.isFrenzySoloActive()) return;
          try {
            const bClone = this.preloadedHtmlAwmBolt!.cloneNode(true) as HTMLAudioElement;
            bClone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.72));
            bClone.currentTime = 0;
            bClone.play().catch(() => {});
          } catch {}
        }, 560);
        this.activeAwmBoltTimers.push(timerId);
      }
      if (this.preloadedHtmlAwmFire) return;
    } catch {}
    this.playRifle();
  }

  public stopAwmReloadAudio() {
    if (this.activeAwmReloadTimers.length > 0) {
      this.activeAwmReloadTimers.forEach(id => clearTimeout(id));
      this.activeAwmReloadTimers = [];
    }
  }

  public stopAllAwmAudio() {
    this.stopAwmReloadAudio();
    if (this.activeAwmBoltTimers.length > 0) {
      this.activeAwmBoltTimers.forEach(id => clearTimeout(id));
      this.activeAwmBoltTimers = [];
    }
  }

  // AWM 5-round box magazine insert & crisp final bolt chamber lock
  public playAwmReload(reloadDurationSec: number = 2.8) {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    this.stopAwmReloadAudio();
    this.playReload();
    const boltLockDelayMs = Math.max(400, Math.round((reloadDurationSec - 0.35) * 1000));
    const tId = window.setTimeout(() => {
      this.activeAwmReloadTimers = this.activeAwmReloadTimers.filter(id => id !== tId);
      if (this.isMuted || this.isFrenzySoloActive() || !this.ctx || !this.awmBoltAudioBuffer) return;
      const t = this.ctx.currentTime;
      const bOffset = Math.max(0, Math.min(this.awmBoltPadOffset, Math.max(0, this.awmBoltAudioBuffer.duration - 0.08)));
      const bDur = Math.max(0.15, this.awmBoltAudioBuffer.duration - bOffset);
      const src = this.ctx.createBufferSource();
      src.buffer = this.awmBoltAudioBuffer;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.68, t);
      src.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(src, gain);
      src.start(t, bOffset, bDur);
    }, boltLockDelayMs);
    this.activeAwmReloadTimers.push(tId);
  }

  // Gunshot - .357 Magnum Revolver (User-provided blast + spent brass shell drop onto floor)
  public playMagnum() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('magnum', 50, true)) return;
    this.initCtx();
    this.decodeMagnumFireBuffer();
    this.decodeMagnumCasingsBuffer();

    const rateJitter = 0.98 + Math.random() * 0.04;

    if (this.ctx && this.magnumFireAudioBuffer) {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();

      // 1. Primary Magnum gunshot crack
      const fireOffset = Math.max(0, Math.min(this.magnumFirePadOffset, Math.max(0, this.magnumFireAudioBuffer.duration - 0.1)));
      const fireDur = Math.max(0.2, this.magnumFireAudioBuffer.duration - fireOffset);
      const fireSrc = this.ctx.createBufferSource();
      fireSrc.buffer = this.magnumFireAudioBuffer;
      fireSrc.playbackRate.setValueAtTime(rateJitter, t);
      const fireGain = this.ctx.createGain();
      fireGain.gain.setValueAtTime(0.88, t);
      fireSrc.connect(fireGain);
      fireGain.connect(out);
      this.bindAutoDisconnect(fireSrc, fireGain);
      fireSrc.start(t, fireOffset, fireDur);

      // 2. Empty brass casing dropping onto supermarket tile floor (~360ms after firing)
      if (this.magnumCasingsAudioBuffer) {
        const dropDelay = 0.36;
        const cOffset = Math.max(0, Math.min(this.magnumCasingsPadOffset, Math.max(0, this.magnumCasingsAudioBuffer.duration - 0.08)));
        const cDur = Math.max(0.15, this.magnumCasingsAudioBuffer.duration - cOffset);
        const cSrc = this.ctx.createBufferSource();
        cSrc.buffer = this.magnumCasingsAudioBuffer;
        cSrc.playbackRate.setValueAtTime(0.96 + Math.random() * 0.08, t + dropDelay);
        const cGain = this.ctx.createGain();
        cGain.gain.setValueAtTime(0.65, t + dropDelay);
        cSrc.connect(cGain);
        cGain.connect(out);
        this.bindAutoDisconnect(cSrc, cGain);
        cSrc.start(t + dropDelay, cOffset, cDur);
      } else if (this.preloadedHtmlMagnumCasings) {
        const timerId = window.setTimeout(() => {
          this.activeMagnumCasingTimers = this.activeMagnumCasingTimers.filter(id => id !== timerId);
          if (this.isMuted || this.isFrenzySoloActive()) return;
          try {
            const clone = this.preloadedHtmlMagnumCasings!.cloneNode(true) as HTMLAudioElement;
            clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.72));
            clone.currentTime = 0;
            clone.play().catch(() => {});
          } catch {}
        }, 360);
        this.activeMagnumCasingTimers.push(timerId);
      }
      return;
    }

    // Immediate HTMLAudio fallback before WebAudio buffers finish decoding
    try {
      if (this.preloadedHtmlMagnumFire) {
        const clone = this.preloadedHtmlMagnumFire.cloneNode(true) as HTMLAudioElement;
        clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        clone.currentTime = 0;
        clone.play().catch(() => {});
      }
      if (this.preloadedHtmlMagnumCasings) {
        const timerId = window.setTimeout(() => {
          this.activeMagnumCasingTimers = this.activeMagnumCasingTimers.filter(id => id !== timerId);
          if (this.isMuted || this.isFrenzySoloActive()) return;
          try {
            const cClone = this.preloadedHtmlMagnumCasings!.cloneNode(true) as HTMLAudioElement;
            cClone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.72));
            cClone.currentTime = 0;
            cClone.play().catch(() => {});
          } catch {}
        }, 360);
        this.activeMagnumCasingTimers.push(timerId);
      }
      if (this.preloadedHtmlMagnumFire) return;
    } catch {}
    this.playPistol();
  }

  public stopAllMagnumAudio() {
    if (this.activeMagnumCasingTimers.length > 0) {
      this.activeMagnumCasingTimers.forEach(id => clearTimeout(id));
      this.activeMagnumCasingTimers = [];
    }
  }

  // Flamethrower continuous fire roar (single loopable bus held alive while firing, fades out cleanly on release)
  public playFlamethrower() {
    if (this.isMuted || this.isFrenzySoloActive()) {
      this.stopFlamethrower();
      return;
    }
    this.initCtx();
    this.decodeFlamethrowerBuffer();

    if (this.flamethrowerStopTimer) {
      clearTimeout(this.flamethrowerStopTimer);
      this.flamethrowerStopTimer = null;
    }

    if (this.ctx && this.flamethrowerAudioBuffer) {
      const t = this.ctx.currentTime;
      if (!this.flamethrowerLoopSource || !this.flamethrowerLoopGain) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.flamethrowerAudioBuffer;
        src.loop = true;
        const dur = this.flamethrowerAudioBuffer.duration || 2.0;
        src.loopStart = Math.min(0.32, dur * 0.2);
        src.loopEnd = Math.max(src.loopStart + 0.35, dur - 0.16);
        src.playbackRate.setValueAtTime(0.98 + Math.random() * 0.04, t);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.74, t + 0.05);

        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.onended = () => {
          try { src.disconnect(); } catch {}
          try { gain.disconnect(); } catch {}
          if (this.flamethrowerLoopSource === src) {
            this.flamethrowerLoopSource = null;
            this.flamethrowerLoopGain = null;
          }
        };
        src.start(t, 0.03);
        this.flamethrowerLoopSource = src;
        this.flamethrowerLoopGain = gain;
      } else {
        try {
          this.flamethrowerLoopGain.gain.cancelScheduledValues(t);
          this.flamethrowerLoopGain.gain.setTargetAtTime(0.74, t, 0.025);
        } catch {}
      }
    } else if (this.preloadedHtmlFlamethrower) {
      try {
        this.preloadedHtmlFlamethrower.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.78));
        if (this.preloadedHtmlFlamethrower.paused) {
          this.preloadedHtmlFlamethrower.currentTime = 0;
          this.preloadedHtmlFlamethrower.play().catch(() => {});
        }
      } catch {}
    }

    this.flamethrowerStopTimer = setTimeout(() => {
      this.flamethrowerStopTimer = null;
      this.stopFlamethrower();
    }, 210);
  }

  public stopFlamethrower() {
    if (this.flamethrowerStopTimer) {
      clearTimeout(this.flamethrowerStopTimer);
      this.flamethrowerStopTimer = null;
    }
    const src = this.flamethrowerLoopSource;
    const gain = this.flamethrowerLoopGain;
    this.flamethrowerLoopSource = null;
    this.flamethrowerLoopGain = null;
    if (src && gain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.11);
        setTimeout(() => {
          try { src.stop(); } catch {}
          try { src.disconnect(); } catch {}
          try { gain.disconnect(); } catch {}
        }, 125);
      } catch {
        try { src.stop(); } catch {}
        try { src.disconnect(); } catch {}
        try { gain.disconnect(); } catch {}
      }
    }
    if (this.preloadedHtmlFlamethrower) {
      try {
        this.preloadedHtmlFlamethrower.pause();
        this.preloadedHtmlFlamethrower.currentTime = 0;
      } catch {}
    }
  }

  // Gunshot - Rifle / M4A1 (Punchy 5.56 military crack and echo)
  public playRifle() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('rifle', 45)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;

    // Supersonic transient crack (reuses shared pre-allocated noise buffer)
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const crack = this.ctx.createBufferSource();
      crack.buffer = noiseBuffer;

      const crackFilter = this.ctx.createBiquadFilter();
      crackFilter.type = 'bandpass';
      crackFilter.frequency.setValueAtTime(2400, t);
      crackFilter.Q.setValueAtTime(2, t);

      const crackGain = this.ctx.createGain();
      crackGain.gain.setValueAtTime(0.8, t);
      crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      crack.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(this.getSfxOut());
      this.bindAutoDisconnect(crack, crackFilter, crackGain);
      crack.start(t);
      crack.stop(t + 0.065);
    }

    // Body explosion
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.16);

    gain.gain.setValueAtTime(0.62, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.17);

    // Sub thump
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, t);
    sub.frequency.exponentialRampToValueAtTime(32, t + 0.2);
    subGain.gain.setValueAtTime(0.55, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    sub.connect(subGain);
    subGain.connect(this.getSfxOut());
    this.bindAutoDisconnect(sub, subGain);
    sub.start(t);
    sub.stop(t + 0.21);
  }

  // Gunshot - Revolver .357 Magnum (Thunderous blast with heavy cylinder reverberation)
  public playRevolver() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('revolver', 55, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;

    // Heavy sub kick
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(210, t);
    sub.frequency.exponentialRampToValueAtTime(26, t + 0.32);
    subGain.gain.setValueAtTime(0.80, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    sub.connect(subGain);
    subGain.connect(this.getSfxOut());
    this.bindAutoDisconnect(sub, subGain);
    sub.start(t);
    sub.stop(t + 0.33);

    // Explosive magnum roar
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(280, t + 0.22);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.70, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.getSfxOut());
      this.bindAutoDisconnect(noise, filter, noiseGain);
      noise.start(t);
      noise.stop(t + 0.22);
    }

    // Metallic hammer tone
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.22);
    gain.gain.setValueAtTime(0.58, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.23);
  }

  // Gunshot - MP40 Submachine Gun (CC0 LightMachineGun1.wav synced per shot with natural reverb tail)
  public playUzi() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('uzi', 55, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    this.decodeMp40Buffer();
    if (this.mp40AudioBuffer) {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();
      const pad = this.mp40PadOffset;
      const shotOffsets = [0.0, 0.159, 0.333, 0.490, 0.659];
      const shotOffset = pad + shotOffsets[this.mp40ShotIdx % shotOffsets.length];
      this.mp40ShotIdx++;

      // 1. Crisp primary gunshot slice (rotated across 5 clean shots, fades out smoothly before next shot)
      const punchSrc = this.ctx.createBufferSource();
      punchSrc.buffer = this.mp40AudioBuffer;
      const punchGain = this.ctx.createGain();
      punchGain.gain.setValueAtTime(0.68, t);
      punchGain.gain.setValueAtTime(0.68, t + 0.11);
      punchGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      punchSrc.connect(punchGain);
      punchGain.connect(out);
      this.bindAutoDisconnect(punchSrc, punchGain);
      punchSrc.start(t, Math.min(shotOffset, Math.max(0, this.mp40AudioBuffer.duration - 0.16)), 0.155);

      // 2. Natural environment reverb tail from the final uncluttered shot (lets single taps ring out)
      const tailOffset = Math.min(pad + 1.720, Math.max(0, this.mp40AudioBuffer.duration - 0.2));
      const tailSrc = this.ctx.createBufferSource();
      tailSrc.buffer = this.mp40AudioBuffer;
      const tailGain = this.ctx.createGain();
      tailGain.gain.setValueAtTime(0.001, t);
      tailGain.gain.linearRampToValueAtTime(0.26, t + 0.045);
      tailGain.gain.setValueAtTime(0.26, t + 0.14);
      tailGain.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      tailSrc.connect(tailGain);
      tailGain.connect(out);
      this.bindAutoDisconnect(tailSrc, tailGain);
      tailSrc.start(t, tailOffset, Math.max(0.15, this.mp40AudioBuffer.duration - tailOffset));
      return;
    }

    const t = this.ctx.currentTime;

    // High velocity snap
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2600, t);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.55, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.getSfxOut());
      this.bindAutoDisconnect(noise, filter, noiseGain);
      noise.start(t);
      noise.stop(t + 0.05);
    }

    // Tight 9mm body pop
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(560, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.07);

    gain.gain.setValueAtTime(0.50, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.08);

    // Metallic bolt click
    const bolt = this.ctx.createOscillator();
    const boltGain = this.ctx.createGain();
    bolt.type = 'square';
    bolt.frequency.setValueAtTime(1200, t);
    bolt.frequency.exponentialRampToValueAtTime(400, t + 0.03);
    boltGain.gain.setValueAtTime(0.25, t);
    boltGain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    bolt.connect(boltGain);
    boltGain.connect(this.getSfxOut());
    this.bindAutoDisconnect(bolt, boltGain);
    bolt.start(t);
    bolt.stop(t + 0.04);
  }

  // Gunshot - .308 High Caliber Hunting Sniper Rifle (Huge punch, supersonic crack & long echo)
  public playSniper() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('sniper', 65, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;

    // Heavy low punch
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(18, t + 0.45);
    gain.gain.setValueAtTime(0.82, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.46);

    // Supersonic crack & boom (reuses pre-allocated shared noise buffer cleanly)
    const sharedNoise = this.getNoiseBuffer();
    if (sharedNoise) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = sharedNoise;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2100, t);
      filter.frequency.exponentialRampToValueAtTime(320, t + 0.36);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.70, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.getSfxOut());
      this.bindAutoDisconnect(noise, filter, noiseGain);

      noise.start(t);
      noise.stop(t + 0.36);
    }

    // Bolt action cycle after shot
    setTimeout(() => {
      this.playMechanicalClick();
    }, 350);
  }

  // Melee Weapon Swing (Knife / Spiked Bat)
  public playMeleeSwing() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.16);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  // Weapon Switch (Tactical holster unlatch & slide rack)
  public playWeaponSwitch() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    this.playClick(t, 850, 0.04);
    this.playClick(t + 0.08, 1200, 0.05);
  }
  // Continuous 100% authentic PKM gunfire stream + spent brass bullet casings ONLY for PKC
  public playPkc() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();

    if (this.pkcFireHeartbeatTimer) {
      clearTimeout(this.pkcFireHeartbeatTimer);
    }
    this.pkcFireHeartbeatTimer = setTimeout(() => {
      this.pkcFireHeartbeatTimer = null;
      this.stopPkcFire(false);
    }, 170);

    // Ensure empty bullet casings stream starts alongside PKC firing
    this.startPkcCasingsStream();

    // If PKM gunfire stream is already playing seamlessly, keep it running untouched!
    if (this.activePkcFireSource && this.activePkcFireGain && this.ctx) {
      if (this.pkcFireStopTimer) {
        clearTimeout(this.pkcFireStopTimer);
        this.pkcFireStopTimer = null;
      }
      const t = this.ctx.currentTime;
      this.activePkcFireGain.gain.cancelScheduledValues(t);
      this.activePkcFireGain.gain.setValueAtTime(0.58, t);
      return;
    }

    if (this.ctx && this.pkcFireAudioBuffer) {
      if (this.pkcFireStopTimer) {
        clearTimeout(this.pkcFireStopTimer);
        this.pkcFireStopTimer = null;
      }
      const t = this.ctx.currentTime;
      const loopStart = Math.max(0, Math.min(this.pkcFireTrimStart, Math.max(0, this.pkcFireAudioBuffer.duration - 0.5)));
      const loopEnd = Math.max(loopStart + 0.5, Math.min(this.pkcFireTrimEnd, this.pkcFireAudioBuffer.duration));

      const src = this.ctx.createBufferSource();
      src.buffer = this.pkcFireAudioBuffer;
      src.loop = true;
      src.loopStart = loopStart;
      src.loopEnd = loopEnd;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.58, t);

      src.connect(gain);
      gain.connect(this.getSfxOut());
      src.onended = () => {
        try { src.disconnect(); gain.disconnect(); } catch {}
        if (this.activePkcFireSource === src) {
          this.activePkcFireSource = null;
          this.activePkcFireGain = null;
        }
      };

      this.activePkcFireSource = src;
      this.activePkcFireGain = gain;
      this.pkcFireStartedAtMs = performance.now();
      src.start(t, loopStart);
      return;
    }

    // Immediate HTMLAudio fallback if buffer hasn't finished decoding yet
    this.decodePkcFireBuffer();
    if (!this.activePkcFireHtml && typeof Audio !== 'undefined') {
      try {
        const el = new Audio('/assets/audio/pkc_fire.mp3');
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.62));
        el.loop = true;
        el.currentTime = 0;
        el.play().catch(() => {});
        this.activePkcFireHtml = el;
        this.pkcFireStartedAtMs = performance.now();
      } catch {
        this.playRifle();
      }
    }
  }

  public stopPkcFire(immediate: boolean = false) {
    if (this.pkcFireHeartbeatTimer) {
      clearTimeout(this.pkcFireHeartbeatTimer);
      this.pkcFireHeartbeatTimer = null;
    }

    const elapsedMs = performance.now() - this.pkcFireStartedAtMs;
    const minShotHoldMs = immediate ? 0 : Math.max(0, 118 - elapsedMs);
    const fadeSec = immediate ? 0.045 : 0.14;

    if (this.activePkcFireHtml) {
      const htmlEl = this.activePkcFireHtml;
      this.activePkcFireHtml = null;
      const stopHtml = () => {
        try {
          htmlEl.pause();
          htmlEl.currentTime = 0;
        } catch {}
      };
      if (minShotHoldMs > 0) {
        setTimeout(stopHtml, minShotHoldMs + 60);
      } else {
        stopHtml();
      }
    }

    if (this.activePkcFireSource && this.activePkcFireGain && this.ctx) {
      const src = this.activePkcFireSource;
      const gain = this.activePkcFireGain;
      this.activePkcFireSource = null;
      this.activePkcFireGain = null;
      const t = this.ctx.currentTime;
      const fadeStart = t + minShotHoldMs / 1000;
      const fadeEnd = fadeStart + fadeSec;
      try {
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), t);
        if (minShotHoldMs > 0) {
          gain.gain.setValueAtTime(0.58, fadeStart);
        }
        gain.gain.exponentialRampToValueAtTime(0.0001, fadeEnd);
      } catch {}
      if (this.pkcFireStopTimer) {
        clearTimeout(this.pkcFireStopTimer);
      }
      this.pkcFireStopTimer = setTimeout(() => {
        this.pkcFireStopTimer = null;
        try {
          src.stop();
          src.disconnect();
          gain.disconnect();
        } catch {}
      }, Math.round((minShotHoldMs / 1000 + fadeSec + 0.03) * 1000));
    }

    // Keep spent brass casings clinking onto the stone floor briefly after ceasing fire
    this.stopPkcCasingsStream(immediate);
  }

  private startPkcCasingsStream() {
    if (this.isMuted || this.isFrenzySoloActive()) return;

    if (this.pkcCasingsStopTimer) {
      clearTimeout(this.pkcCasingsStopTimer);
      this.pkcCasingsStopTimer = null;
    }

    if (this.activePkcCasingsSource && this.activePkcCasingsGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.activePkcCasingsGain.gain.cancelScheduledValues(t);
      this.activePkcCasingsGain.gain.setTargetAtTime(0.36, t, 0.05);
      return;
    }

    if (this.ctx && this.pkcCasingsAudioBuffer) {
      const t = this.ctx.currentTime;
      const loopStart = Math.max(0, Math.min(this.pkcCasingsTrimStart, Math.max(0, this.pkcCasingsAudioBuffer.duration - 0.5)));
      const loopEnd = Math.max(loopStart + 0.5, Math.min(this.pkcCasingsTrimEnd, this.pkcCasingsAudioBuffer.duration));

      const src = this.ctx.createBufferSource();
      src.buffer = this.pkcCasingsAudioBuffer;
      src.loop = true;
      src.loopStart = loopStart;
      src.loopEnd = loopEnd;

      const gain = this.ctx.createGain();
      // Natural ~150ms delay until first ejected brass shell hits the stone floor
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.setValueAtTime(0.0001, t + 0.14);
      gain.gain.linearRampToValueAtTime(0.36, t + 0.24);

      src.connect(gain);
      gain.connect(this.getSfxOut());
      src.onended = () => {
        try { src.disconnect(); gain.disconnect(); } catch {}
        if (this.activePkcCasingsSource === src) {
          this.activePkcCasingsSource = null;
          this.activePkcCasingsGain = null;
        }
      };

      this.activePkcCasingsSource = src;
      this.activePkcCasingsGain = gain;
      src.start(t, loopStart);
      return;
    }

    this.decodePkcCasingsBuffer();
    if (!this.activePkcCasingsHtml && typeof Audio !== 'undefined') {
      try {
        const el = new Audio('/assets/audio/pkc_casings.mp3');
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.55));
        el.loop = true;
        el.currentTime = 0;
        el.play().catch(() => {});
        this.activePkcCasingsHtml = el;
      } catch {}
    }
  }

  private stopPkcCasingsStream(immediate: boolean = false) {
    if (this.pkcCasingsStopTimer) {
      clearTimeout(this.pkcCasingsStopTimer);
      this.pkcCasingsStopTimer = null;
    }

    if (this.activePkcCasingsHtml) {
      const htmlEl = this.activePkcCasingsHtml;
      this.activePkcCasingsHtml = null;
      const stopHtml = () => {
        try {
          htmlEl.pause();
          htmlEl.currentTime = 0;
        } catch {}
      };
      if (immediate) {
        stopHtml();
      } else {
        setTimeout(stopHtml, 700);
      }
    }

    if (this.activePkcCasingsSource && this.activePkcCasingsGain && this.ctx) {
      const src = this.activePkcCasingsSource;
      const gain = this.activePkcCasingsGain;
      this.activePkcCasingsSource = null;
      this.activePkcCasingsGain = null;
      const t = this.ctx.currentTime;
      const lingerSec = immediate ? 0 : 0.45;
      const fadeSec = immediate ? 0.04 : 0.35;
      try {
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), t);
        if (lingerSec > 0) {
          gain.gain.setValueAtTime(0.55, t + lingerSec);
        }
        gain.gain.exponentialRampToValueAtTime(0.0001, t + lingerSec + fadeSec);
      } catch {}
      this.pkcCasingsStopTimer = setTimeout(() => {
        this.pkcCasingsStopTimer = null;
        try {
          src.stop();
          src.disconnect();
          gain.disconnect();
        } catch {}
      }, Math.round((lingerSec + fadeSec + 0.04) * 1000));
    }
  }

  public stopAllPkcAudio() {
    this.stopPkcFire(true);
    this.stopPkcCasingsStream(true);
    this.stopPkcReloadAudio();
  }

  private stopPkcReloadAudio() {
    if (this.activePkcReloadSource) {
      try {
        this.activePkcReloadSource.stop();
        this.activePkcReloadSource.disconnect();
      } catch {}
      this.activePkcReloadSource = null;
    }
    if (this.activePkcReloadHtml) {
      try {
        this.activePkcReloadHtml.pause();
        this.activePkcReloadHtml.currentTime = 0;
      } catch {}
      this.activePkcReloadHtml = null;
    }
  }

  // Freesound Reload & Cock SFX (Stepper321) — plays ONLY when reloading PKC
  public playPkcReload() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    this.stopPkcReloadAudio();

    if (this.ctx && this.pkcReloadAudioBuffer) {
      const t = this.ctx.currentTime;
      const offset = Math.max(0, Math.min(this.pkcReloadTrimStart, Math.max(0, this.pkcReloadAudioBuffer.duration - 0.2)));
      const dur = Math.max(0.3, this.pkcReloadTrimEnd - offset);

      const src = this.ctx.createBufferSource();
      src.buffer = this.pkcReloadAudioBuffer;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1.2, t);
      src.connect(gain);
      gain.connect(this.getSfxOut());
      src.onended = () => {
        try { src.disconnect(); gain.disconnect(); } catch {}
        if (this.activePkcReloadSource === src) {
          this.activePkcReloadSource = null;
        }
      };
      this.activePkcReloadSource = src;
      src.start(t, offset, dur);
      return;
    }

    try {
      if (typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/pkc_reload.mp3');
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        el.currentTime = 0;
        el.onended = () => {
          if (this.activePkcReloadHtml === el) {
            this.activePkcReloadHtml = null;
          }
        };
        this.activePkcReloadHtml = el;
        el.play().catch(() => {});
        this.decodePkcReloadBuffer();
      }
    } catch {
      // Ignore playback errors
    }
  }

  public stopMp40ReloadAudio() {
    if (this.activeMp40ReloadSource) {
      try {
        this.activeMp40ReloadSource.stop();
        this.activeMp40ReloadSource.disconnect();
      } catch {}
      this.activeMp40ReloadSource = null;
    }
    if (this.activeMp40ReloadHtml) {
      try {
        this.activeMp40ReloadHtml.pause();
        this.activeMp40ReloadHtml.currentTime = 0;
      } catch {}
      this.activeMp40ReloadHtml = null;
    }
  }

  // CC0 Freesound Firearm Reloading 2 — plays ONLY when reloading MP40
  public playMp40Reload() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    this.stopMp40ReloadAudio();
    this.decodeMp40ReloadBuffer();

    if (this.ctx && this.mp40ReloadAudioBuffer) {
      const t = this.ctx.currentTime;
      const offset = Math.max(0, Math.min(this.mp40ReloadPadOffset, Math.max(0, this.mp40ReloadAudioBuffer.duration - 0.15)));
      const dur = Math.max(0.2, this.mp40ReloadAudioBuffer.duration - offset);

      const src = this.ctx.createBufferSource();
      src.buffer = this.mp40ReloadAudioBuffer;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1.25, t);
      src.connect(gain);
      gain.connect(this.getSfxOut());
      src.onended = () => {
        try { src.disconnect(); gain.disconnect(); } catch {}
        if (this.activeMp40ReloadSource === src) {
          this.activeMp40ReloadSource = null;
        }
      };
      this.activeMp40ReloadSource = src;
      src.start(t, offset, dur);
      return;
    }

    try {
      if (typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/mp40_reload.mp3');
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        el.currentTime = 0;
        el.onended = () => {
          if (this.activeMp40ReloadHtml === el) {
            this.activeMp40ReloadHtml = null;
          }
        };
        this.activeMp40ReloadHtml = el;
        el.play().catch(() => {});
      }
    } catch {
      this.playReload();
    }
  }

  // CC0 Freesound Nail Gun Shot ("Shooting brads with a nail gun" by leo153)
  public playNailGun() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('nail_gun', 45, true)) return;
    this.initCtx();
    this.decodeNailGunBuffer();

    if (this.ctx && this.nailGunAudioBuffer) {
      const t = this.ctx.currentTime;
      const offset = Math.max(0, Math.min(this.nailGunPadOffset, Math.max(0, this.nailGunAudioBuffer.duration - 0.08)));
      const dur = Math.max(0.08, this.nailGunAudioBuffer.duration - offset);

      const src = this.ctx.createBufferSource();
      src.buffer = this.nailGunAudioBuffer;
      src.playbackRate.setValueAtTime(0.97 + Math.random() * 0.06, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.68, t);
      src.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(src, gain);
      src.start(t, offset, dur);
      return;
    }

    try {
      if (this.preloadedHtmlNailGun) {
        const clone = this.preloadedHtmlNailGun.cloneNode(true) as HTMLAudioElement;
        clone.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.72));
        clone.currentTime = 0;
        clone.play().catch(() => {});
        return;
      }
    } catch {
      // Fallback to crisp click
    }
    this.playMechanicalClick();
  }

  public playReload() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // Click 1 (mag release)
    this.playClick(t, 600, 0.04);
    // Click 2 (mag insert)
    this.playClick(t + 0.2, 900, 0.05);
    // Click 3 (slide pull)
    this.playClick(t + 0.45, 1200, 0.06);
  }

  private playClick(time: number, freq: number, dur: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(time);
    osc.stop(time + dur + 0.01);
  }

  public playMechanicalClick() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playClick(this.ctx.currentTime, 750, 0.06);
  }

  public playAutomaticDoorOpen() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('auto_door', 750, true)) return;
    this.initCtx();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(105, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.32);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.38);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(520, t);
    osc2.frequency.linearRampToValueAtTime(780, t + 0.24);
    gain2.gain.setValueAtTime(0.10, t);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc2.connect(gain2);
    gain2.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc2, gain2);
    osc2.start(t);
    osc2.stop(t + 0.28);
  }

  // Dry Fire / Out of Ammo or Battery Click
  public playDryFire() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playClick(this.ctx.currentTime, 450, 0.04);
  }

  // Uploaded Real Headshot Kill Sound (plays ONLY when a zombie dies from a headshot)
  public playHeadshot() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('headshot', 55, true)) return;
    this.initCtx();

    if (this.ctx && this.headshotAudioBuffer) {
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.headshotAudioBuffer;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.72, t);
      src.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(src, gain);
      const offset = Math.max(0, Math.min(this.headshotTrimStart, Math.max(0, this.headshotAudioBuffer.duration - 0.05)));
      const dur = Math.max(0.08, this.headshotTrimEnd - offset);
      src.start(t, offset, dur);
      return;
    }

    // Immediate HTMLAudio fallback if buffer hasn't finished decoding yet
    try {
      if (typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/headshot.mp3');
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        el.currentTime = 0;
        el.play().catch(() => {});
        this.decodeHeadshotBuffer();
      }
    } catch {
      // Ignore playback errors
    }
  }

  // Zombie Body Hit
  public playZombieHit() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('zombie_hit', 75)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.08);
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  // Zombie Groan
  public playZombieGroan(pitch: number = 1.0) {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('zombie_groan', 280)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    const baseFreq = Math.max(40, Math.min(400, 95 * pitch));
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.linearRampToValueAtTime(baseFreq * 0.7, t + 0.35);
    osc.frequency.linearRampToValueAtTime(baseFreq * 0.85, t + 0.7);

    // Filter to make it throaty
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320 * pitch, t);
    filter.Q.setValueAtTime(2.6, t);

    gain.gain.setValueAtTime(0.04, t);
    gain.gain.linearRampToValueAtTime(0.15, t + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, filter, gain);

    osc.start(t);
    osc.stop(t + 0.78);
  }

  // Barricade Hit (Metal shopping cart smash)
  public playBarricadeHit() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('barricade_hit', 140)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // Metallic rattle
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(540, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.18);
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  // Explosion (Pipe bomb / propane)
  public playExplosion() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('explosion', 110, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, t);
      filter.frequency.exponentialRampToValueAtTime(40, t + 0.7);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.65, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.68);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(noise, filter, gain);

      noise.start(t);
      noise.stop(t + 0.7);
    }
  }

  // Molotov Fire Whoosh
  public playFire() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, t);
      filter.frequency.exponentialRampToValueAtTime(1200, t + 0.35);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(noise, filter, gain);

      noise.start(t);
      noise.stop(t + 0.4);
    }
  }

  // Crafting workbench sound
  public playCraftSound() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // Hammer tap 1
    this.playClick(t, 1100, 0.05);
    // Wrench turn
    this.playClick(t + 0.12, 850, 0.06);
    // Hammer tap 2
    this.playClick(t + 0.24, 1300, 0.08);
  }

  // Eat / Drink consumable sound
  public playEatDrinkSound() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.linearRampToValueAtTime(420, t + 0.15);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  // Heal / Medkit
  public playHealSound() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    [400, 520, 650].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.08);
      gain.gain.setValueAtTime(0.2, t + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.15);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(osc, gain);
      osc.start(t + idx * 0.08);
      osc.stop(t + idx * 0.08 + 0.16);
    });
  }

  // Cash Register Ding (Supermarket theme victory / day complete)
  public playCashRegister() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // Chime 1
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, t);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.52);

    // Chime 2
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2100, t + 0.08);
    gain2.gain.setValueAtTime(0.35, t + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    osc2.connect(gain2);
    gain2.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc2, gain2);
    osc2.start(t + 0.08);
    osc2.stop(t + 0.72);
  }

  // Spitter Zombie - Acid Spit Projectile Launch
  public playAcidSpit() {
    if (this.isMuted || !this.canPlaySfx('acid_spit', 180)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.20);

    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.21);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  // Acid Sizzle on Barricade (Melt)
  public playAcidSizzle() {
    if (this.isMuted || !this.canPlaySfx('acid_sizzle', 220)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const noiseBuffer = this.getNoiseBuffer();
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3000, t);
      filter.Q.setValueAtTime(2.5, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(noise, filter, gain);
      noise.start(t);
      noise.stop(t + 0.18);
    }
  }

  // Acid Projectile shot down in mid-air
  public playAcidDestroyed() {
    if (this.isMuted || !this.canPlaySfx('acid_destroyed', 100, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.12);

    gain.gain.setValueAtTime(0.26, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  // Incendiary Plasma Gun Continuous Hum & Beam Discharge
  public playPlasmaBeam() {
    if (this.isMuted || !this.canPlaySfx('plasma_beam', 55, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(860 + Math.random() * 70, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.08);

    gain.gain.setValueAtTime(0.26, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  private getAbilityBaraqBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.abilityBaraqBuffer && this.abilityBaraqBuffer.sampleRate === this.ctx.sampleRate) {
      return this.abilityBaraqBuffer;
    }
    try {
      const sr = this.ctx.sampleRate || 44100;
      const durationSec = 0.52;
      const total = Math.floor(sr * durationSec);
      const buf = this.ctx.createBuffer(1, total, sr);
      const data = buf.getChannelData(0);

      let seed = 0x41a2b9;
      let lp = 0;
      const lpAlpha = Math.min(1, (2 * Math.PI * 2600) / sr);
      const shotStarts = [0.0, 0.082, 0.164, 0.246, 0.328];
      const shotLen = Math.floor(sr * 0.11);

      for (let s = 0; s < shotStarts.length; s++) {
        const startIdx = Math.floor(shotStarts[s] * sr);
        const startFreq = 320 - s * 14;
        for (let j = 0; j < shotLen && startIdx + j < total; j++) {
          const lt = j / sr;
          const norm = j / shotLen;
          const env = Math.pow(1 - norm, 2.2) * Math.min(1, j / Math.max(1, sr * 0.003));
          const freq = startFreq * Math.pow(0.22, norm);
          const body = Math.sin(2 * Math.PI * freq * lt);
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const white = (seed / 0xffffffff) * 2 - 1;
          lp += lpAlpha * (white - lp);
          const crack = lp * Math.pow(1 - norm, 3.0);
          data[startIdx + j] += (body * 0.42 + crack * 0.34) * env;
        }
      }

      for (let i = 0; i < total; i++) {
        data[i] = Math.max(-0.58, Math.min(0.58, data[i]));
      }
      this.abilityBaraqBuffer = buf;
      return buf;
    } catch {
      return null;
    }
  }

  private getAbilityShahdBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.abilityShahdBuffer && this.abilityShahdBuffer.sampleRate === this.ctx.sampleRate) {
      return this.abilityShahdBuffer;
    }
    try {
      const sr = this.ctx.sampleRate || 44100;
      const durationSec = 0.46;
      const total = Math.floor(sr * durationSec);
      const buf = this.ctx.createBuffer(1, total, sr);
      const data = buf.getChannelData(0);

      let seed = 0x89f31d;
      let lp1 = 0;
      let lp2 = 0;
      const lpAlpha = Math.min(1, (2 * Math.PI * 1350) / sr);
      let phase = 0;

      for (let i = 0; i < total; i++) {
        const t = i / sr;
        let sample = 0;
        if (t < 0.16) {
          const n = t / 0.16;
          const freq = 320 + n * 520;
          phase += (2 * Math.PI * freq) / sr;
          const bowEnv = Math.sin(Math.PI * Math.min(1, n * 1.2)) * (1 - n * 0.6);
          sample += Math.sin(phase) * 0.32 * bowEnv;
        }
        if (t >= 0.09) {
          const fn = (t - 0.09) / (durationSec - 0.09);
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const white = (seed / 0xffffffff) * 2 - 1;
          lp1 += lpAlpha * (white - lp1);
          lp2 += lpAlpha * (lp1 - lp2);
          const fireEnv = Math.min(1, (t - 0.09) / 0.03) * Math.pow(1 - fn, 1.8);
          sample += lp2 * 0.48 * fireEnv;
        }
        data[i] = Math.max(-0.55, Math.min(0.55, sample));
      }
      this.abilityShahdBuffer = buf;
      return buf;
    } catch {
      return null;
    }
  }

  // Baraq Security Guard 5-Headshot Snipe Ultimate (Single pre-rendered buffer — zero distortion or voice buildup)
  public playAbilityBaraq() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('ability_baraq', 250, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const buf = this.getAbilityBaraqBuffer();
    if (!buf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.62, t);
    src.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(src, gain);
    src.start(t);
  }

  // Shahd Pharmacist Fire Arrow Ultimate (Single pre-rendered buffer — zero distortion or voice buildup)
  public playAbilityShahd() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('ability_shahd', 250, true)) return;
    this.initCtx();
    if (!this.ctx) return;

    const buf = this.getAbilityShahdBuffer();
    if (!buf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.60, t);
    src.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(src, gain);
    src.start(t);
  }

  // Lightweight survivor support weapon shot SFX (soft headroom so rapid bursts never clip)
  public playSurvivorShot(weaponId?: string | null) {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('survivor_shot', 165)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (weaponId === 'shotgun') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.13);
    } else if (weaponId === 'awm') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (weaponId === 'magnum') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.11);
      gain.gain.setValueAtTime(0.21, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.12);
    } else if (weaponId === 'pkc') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.085);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.095);
    } else if (weaponId === 'flamethrower') {
      const noiseBuf = this.getNoiseBuffer();
      if (noiseBuf) {
        const hiss = this.ctx.createBufferSource();
        hiss.buffer = noiseBuf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(420, t);
        filt.Q.setValueAtTime(1.1, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        hiss.connect(filt);
        filt.connect(gain);
        gain.connect(out);
        this.bindAutoDisconnect(hiss, gain);
        hiss.start(t);
        hiss.stop(t + 0.14);
      }
      try { osc.disconnect(); } catch {}
    } else if (weaponId === 'nail_gun') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.055);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.065);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.07);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  // Pre-Frenzy 2-Second Warning Rumble & Ominous Tension Swell
  public playFrenzyWarning() {
    if (this.isMuted || this.isFrenzySoloActive()) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // 1. Sub-bass earthquake rumble (45Hz modulated)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(45, t);
    subOsc.frequency.linearRampToValueAtTime(32, t + 1.8);

    const subFilter = this.ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(90, t);
    subFilter.frequency.linearRampToValueAtTime(140, t + 1.8);

    subGain.gain.setValueAtTime(0.01, t);
    subGain.gain.linearRampToValueAtTime(0.60, t + 1.2);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 2.0);

    subOsc.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.getSfxOut());
    this.bindAutoDisconnect(subOsc, subFilter, subGain);
    subOsc.start(t);
    subOsc.stop(t + 2.05);

    // 2. High tension dissonance / distant howling warning pulse
    const hornOsc = this.ctx.createOscillator();
    const hornGain = this.ctx.createGain();
    hornOsc.type = 'triangle';
    hornOsc.frequency.setValueAtTime(160, t);
    hornOsc.frequency.exponentialRampToValueAtTime(290, t + 1.8);
    hornGain.gain.setValueAtTime(0.01, t);
    hornGain.gain.linearRampToValueAtTime(0.32, t + 1.4);
    hornGain.gain.exponentialRampToValueAtTime(0.001, t + 2.0);

    hornOsc.connect(hornGain);
    hornGain.connect(this.getSfxOut());
    this.bindAutoDisconnect(hornOsc, hornGain);
    hornOsc.start(t);
    hornOsc.stop(t + 2.05);
  }

  // Main Continuous Combat Background Music across every night (Balanced below weapons/dogs/ambient)
  public startCombatMusic() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    if (this.allowZombieHordeAmbient) {
      this.startZombieHordeAmbient();
    } else {
      this.stopZombieHordeAmbient();
    }
    if (this.isCombatMusicPlaying) return;

    this.isCombatMusicPlaying = true;

    const playLoopChunk = () => {
      if (!this.isCombatMusicPlaying || !this.ctx || this.isMuted) {
        this.isCombatMusicPlaying = false;
        return;
      }

      if (this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
        this.combatMusicTimer = setTimeout(playLoopChunk, 250);
        return;
      }

      if (this.allowZombieHordeAmbient && !this.zombieHordeSource && this.zombieHordeAudioBuffer) {
        this.startZombieHordeAmbient();
      }

      const t = this.ctx.currentTime;
      const stepTime = 0.22; // ~136 BPM
      const stepsInLoop = 8; // 2 bars = ~1.76 seconds
      const loopDuration = stepsInLoop * stepTime;

      const chunkGain = this.ctx.createGain();
      chunkGain.gain.setValueAtTime(0.19, t);
      chunkGain.connect(this.getMusicOut());
      this.combatMusicMasterGain = chunkGain;

      // Schedule automatic disconnect right after chunk finishes so ZERO AudioNodes leak over 9+ nights!
      const cleanupTimer = setTimeout(() => {
        this.chunkCleanupTimers.delete(cleanupTimer);
        try {
          chunkGain.disconnect();
        } catch {}
      }, Math.round((loopDuration + 0.25) * 1000));
      this.chunkCleanupTimers.add(cleanupTimer);

      // Driving industrial bassline: 16th notes pattern in D minor (D2, F2, G2, A2)
      const baseFreqs = [73.42, 73.42, 87.31, 73.42, 98.0, 87.31, 110.0, 73.42];

      for (let step = 0; step < stepsInLoop; step++) {
        const noteTime = t + step * stepTime;
        const freq = baseFreqs[step % baseFreqs.length];

        // Punchy synth bass oscillator
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sawtooth';
        bassOsc.frequency.setValueAtTime(freq, noteTime);
        bassOsc.frequency.exponentialRampToValueAtTime(freq * 0.9, noteTime + stepTime * 0.8);

        const bassFilter = this.ctx.createBiquadFilter();
        bassFilter.type = 'lowpass';
        bassFilter.frequency.setValueAtTime(340, noteTime);
        bassFilter.frequency.exponentialRampToValueAtTime(140, noteTime + stepTime * 0.8);

        bassGain.gain.setValueAtTime(0.32, noteTime);
        bassGain.gain.exponentialRampToValueAtTime(0.01, noteTime + stepTime * 0.85);

        bassOsc.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(chunkGain);
        this.bindMusicAutoDisconnect(bassOsc, bassFilter, bassGain);

        bassOsc.start(noteTime);
        bassOsc.stop(noteTime + stepTime * 0.9);

        // Industrial kick drum every 2 steps
        if (step % 2 === 0) {
          const kickOsc = this.ctx.createOscillator();
          const kickGain = this.ctx.createGain();
          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(145, noteTime);
          kickOsc.frequency.exponentialRampToValueAtTime(35, noteTime + 0.12);

          kickGain.gain.setValueAtTime(0.50, noteTime);
          kickGain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.12);

          kickOsc.connect(kickGain);
          kickGain.connect(chunkGain);
          this.bindMusicAutoDisconnect(kickOsc, kickGain);
          kickOsc.start(noteTime);
          kickOsc.stop(noteTime + 0.13);
        }

        // Snappy metallic snare on off-beats
        if (step % 4 === 2) {
          const noiseBuf = this.getNoiseBuffer();
          if (noiseBuf) {
            const snareSource = this.ctx.createBufferSource();
            snareSource.buffer = noiseBuf;
            const snareFilter = this.ctx.createBiquadFilter();
            snareFilter.type = 'bandpass';
            snareFilter.frequency.setValueAtTime(1200, noteTime);
            snareFilter.Q.setValueAtTime(1.5, noteTime);

            const snareGain = this.ctx.createGain();
            snareGain.gain.setValueAtTime(0.24, noteTime);
            snareGain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.11);

            snareSource.connect(snareFilter);
            snareFilter.connect(snareGain);
            snareGain.connect(chunkGain);
            this.bindMusicAutoDisconnect(snareSource, snareFilter, snareGain);

            snareSource.start(noteTime);
            snareSource.stop(noteTime + 0.12);
          }
        }
      }

      // Schedule next seamless loop segment
      this.combatMusicTimer = setTimeout(playLoopChunk, (loopDuration - 0.05) * 1000);
    };

    playLoopChunk();
  }

  public setAllowZombieHordeAmbient(allow: boolean) {
    this.allowZombieHordeAmbient = allow;
    if (!allow) {
      this.stopZombieHordeAmbient();
    } else if (this.isCombatMusicPlaying && !this.isMuted && !this.zombieHordeSource) {
      this.startZombieHordeAmbient();
    }
  }

  public startZombieHordeAmbient() {
    if (this.isMuted || !this.allowZombieHordeAmbient) return;
    this.initCtx();
    if (!this.ctx) return;
    this.decodeZombieHordeBuffer();
    if (this.zombieHordeSource) return;

    if (this.zombieHordeAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.zombieHordeAudioBuffer;
        src.loop = true;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.25, t + 0.45);

        src.connect(g);
        g.connect(this.getAmbientOut());
        src.onended = () => {
          try { src.disconnect(); g.disconnect(); } catch {}
          if (this.zombieHordeSource === src) {
            this.zombieHordeSource = null;
            this.zombieHordeGain = null;
          }
        };
        this.zombieHordeSource = src;
        this.zombieHordeGain = g;
        src.start(t);
      } catch {}
    }
  }

  public stopZombieHordeAmbient() {
    if (this.zombieHordeGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.zombieHordeGain.gain.cancelScheduledValues(t);
        this.zombieHordeGain.gain.setTargetAtTime(0, t, 0.05);
      } catch {}
    }
    if (this.zombieHordeSource) {
      const src = this.zombieHordeSource;
      const g = this.zombieHordeGain;
      this.zombieHordeSource = null;
      this.zombieHordeGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
          g?.disconnect();
        } catch {}
      }, 150);
    }
  }

  // Starts the real 7-second "Zombies eating a corpse" loop when Normal or Fat Zombie eats the hero
  public startZombieEatingSound() {
    if (this.isZombieEatingActive) return;
    this.isZombieEatingActive = true;
    this.initCtx();
    if (this.isMuted) return;
    this.decodeZombieEatingBuffer();

    // Gently lower continuous blood flow loop beneath the 7s zombie eating track
    if (this.bloodFlowLoopGain && this.ctx) {
      try {
        this.bloodFlowLoopGain.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.08);
      } catch {}
    }

    if (this.ctx && this.zombieEatingAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.zombieEatingAudioBuffer;
        src.loop = true;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.90, t + 0.08);

        src.connect(g);
        g.connect(this.getSfxOut());
        src.onended = () => {
          try { src.disconnect(); g.disconnect(); } catch {}
          if (this.zombieEatingSource === src) {
            this.zombieEatingSource = null;
            this.zombieEatingGain = null;
          }
        };
        this.zombieEatingSource = src;
        this.zombieEatingGain = g;
        src.start(t);
        return;
      } catch {}
    }

    if (typeof Audio !== 'undefined' && !this.zombieEatingHtmlAudio) {
      try {
        const el = new Audio('/assets/audio/zombie_eating.mp3');
        el.loop = true;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.90));
        el.play().catch(() => {});
        this.zombieEatingHtmlAudio = el;
      } catch {}
    }
  }

  public stopZombieEatingSound() {
    this.isZombieEatingActive = false;
    if (this.zombieEatingHtmlAudio) {
      try {
        this.zombieEatingHtmlAudio.pause();
        this.zombieEatingHtmlAudio.currentTime = 0;
      } catch {}
      this.zombieEatingHtmlAudio = null;
    }
    if (this.zombieEatingGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.zombieEatingGain.gain.cancelScheduledValues(t);
        this.zombieEatingGain.gain.setTargetAtTime(0, t, 0.03);
      } catch {}
    }
    if (this.zombieEatingSource) {
      const src = this.zombieEatingSource;
      const g = this.zombieEatingGain;
      this.zombieEatingSource = null;
      this.zombieEatingGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
          g?.disconnect();
        } catch {}
      }, 120);
    }
  }

  // Stops combat background music & horde ambient cleanly
  public stopCombatMusic() {
    this.isCombatMusicPlaying = false;
    this.frenzySoloUntilMs = 0;
    this.isFrenzyDucked = false;
    if (this.frenzyDuckTimer) {
      clearTimeout(this.frenzyDuckTimer);
      this.frenzyDuckTimer = null;
    }
    if (this.frenzyRestoreTimer) {
      clearTimeout(this.frenzyRestoreTimer);
      this.frenzyRestoreTimer = null;
    }
    if (this.activeFrenzyBarkSource) {
      try {
        this.activeFrenzyBarkSource.stop();
        this.activeFrenzyBarkSource.disconnect();
      } catch {}
      this.activeFrenzyBarkSource = null;
    }
    if (this.activeFrenzyHtmlAudio) {
      try {
        this.activeFrenzyHtmlAudio.pause();
        this.activeFrenzyHtmlAudio.currentTime = 0;
      } catch {}
      this.activeFrenzyHtmlAudio = null;
    }
    if (this.combatMusicTimer) {
      clearTimeout(this.combatMusicTimer);
      this.combatMusicTimer = null;
    }
    if (this.combatMusicMasterGain && this.ctx) {
      try {
        const g = this.combatMusicMasterGain;
        const t = this.ctx.currentTime;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(0.001, g.gain.value), t);
        g.gain.linearRampToValueAtTime(0.001, t + 0.25);
        setTimeout(() => {
          try { g.disconnect(); } catch {}
        }, 300);
      } catch {}
      this.combatMusicMasterGain = null;
    }
    this.stopZombieHordeAmbient();
    this.stopZombieEatingSound();
    this.stopAllPkcAudio();
    this.stopMp40ReloadAudio();
    this.stopAllShotgunAudio();
    this.stopAllAwmAudio();
    this.stopAllMagnumAudio();
    this.stopFlamethrower();
    this.updateGainNodes();
  }

  // Real Recorded Guard Dog Bark Slice (from authentic dog_bark audio buffer)
  public playSavageDogBark(timeOffset: number = 0, pitchMod: number = 1.0, useSoloBus: boolean = false) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.dogBarkAudioBuffer) return;

    const t = this.ctx.currentTime + timeOffset;
    const out = useSoloBus ? this.getFrenzyBarkOut() : this.getSfxOut();
    const src = this.ctx.createBufferSource();
    src.buffer = this.dogBarkAudioBuffer;
    src.playbackRate.setValueAtTime(pitchMod, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.72, t);
    src.connect(g);
    g.connect(out);
    this.bindAutoDisconnect(src, g);
    src.start(t, 0, Math.min(0.55, this.dogBarkAudioBuffer.duration));
  }

  // Balanced Dog Pack Bark on Frenzy Start — ducks music gently while keeping ALL weapons & SFX 100% audible!
  public playTerrifyingFrenzyRoarAndBark() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
    this.setupRouting();
    this.decodeDogBarkBuffer();

    // Gently duck background music/ambient for 3.2s so dog pack barks cut through cleanly WITHOUT silencing weapons!
    this.frenzySoloUntilMs = 0;
    this.isFrenzyDucked = true;
    this.updateGainNodes();

    if (this.frenzyDuckTimer) {
      clearTimeout(this.frenzyDuckTimer);
    }
    this.frenzyDuckTimer = setTimeout(() => {
      this.frenzyDuckTimer = null;
      this.isFrenzyDucked = false;
      this.updateGainNodes();
    }, 3200);

    // Stop any previous frenzy bark clip cleanly
    if (this.activeFrenzyBarkSource) {
      try {
        this.activeFrenzyBarkSource.stop();
        this.activeFrenzyBarkSource.disconnect();
      } catch {}
      this.activeFrenzyBarkSource = null;
    }

    const t = this.ctx.currentTime;

    if (this.dogBarkAudioBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.dogBarkAudioBuffer;
      const boostGain = this.ctx.createGain();
      boostGain.gain.setValueAtTime(0.01, t);
      boostGain.gain.linearRampToValueAtTime(0.78, t + 0.04);
      boostGain.gain.setValueAtTime(0.78, t + 3.4);
      boostGain.gain.linearRampToValueAtTime(0.01, t + 3.95);
      src.connect(boostGain);
      boostGain.connect(this.getFrenzyBarkOut());
      src.start(t, 0, Math.min(4.0, this.dogBarkAudioBuffer.duration));
      this.activeFrenzyBarkSource = src;
      src.onended = () => {
        try { src.disconnect(); boostGain.disconnect(); } catch {}
        if (this.activeFrenzyBarkSource === src) {
          this.activeFrenzyBarkSource = null;
        }
      };
    } else if (this.preloadedHtmlBark && typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlBark;
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.72));
        el.play().catch(() => {});
        this.activeFrenzyHtmlAudio = el;
      } catch {}
    }
  }

  // Physically-modeled 1.15s low guttural Mastiff/Cerberus canine throat growl buffer (cached once, zero synth buzz)
  private getDogBossGrowlBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.dogBossGrowlBuffer && this.dogBossGrowlBuffer.sampleRate === this.ctx.sampleRate) {
      return this.dogBossGrowlBuffer;
    }

    const sr = this.ctx.sampleRate;
    const durationSec = 1.15;
    const totalSamples = Math.floor(sr * durationSec);
    const buf = this.ctx.createBuffer(1, totalSamples, sr);
    const out = buf.getChannelData(0);

    // Precompute 3 parallel biquad bandpass resonators mimicking a large dog's vocal tract:
    // F1: 132 Hz (deep chest boom), F2: 335 Hz (menacing throat snarl), F3: 760 Hz (teeth/snout air rasp)
    const makeBandpass = (fc: number, q: number) => {
      const w0 = (2 * Math.PI * fc) / sr;
      const alpha = Math.sin(w0) / (2 * q);
      const a0 = 1 + alpha;
      return {
        b0: alpha / a0,
        b1: 0,
        b2: -alpha / a0,
        a1: (-2 * Math.cos(w0)) / a0,
        a2: (1 - alpha) / a0,
        x1: 0, x2: 0, y1: 0, y2: 0
      };
    };
    const stepBiquad = (f: ReturnType<typeof makeBandpass>, x: number) => {
      const y = f.b0 * x + f.b1 * f.x1 + f.b2 * f.x2 - f.a1 * f.y1 - f.a2 * f.y2;
      f.x2 = f.x1; f.x1 = x;
      f.y2 = f.y1; f.y1 = y;
      return y;
    };

    const f1 = makeBandpass(132, 2.3);
    const f2 = makeBandpass(335, 2.7);
    const f3 = makeBandpass(760, 2.1);

    // One-pole lowpass at ~1350 Hz to keep sound warm, chesty, and organic (zero harsh high digital hiss)
    const lpAlpha = Math.min(1, (2 * Math.PI * 1350) / sr);
    let lpState = 0;

    // Deterministic LCG RNG for organic pulse-to-pulse jitter and turbulent air noise
    let seed = 0x51a9c3;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };

    let glottalPhase = 0;
    let pulseIndex = 0;
    let periodJitter = 1.0;
    let pulseAmp = 1.0;
    let noiseLP = 0;

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sr;
      const norm = t / durationSec;

      // Natural angry dog pitch contour: rises aggressively into snarl then drops low & menacing (44-70 Hz)
      let f0 = 56;
      if (norm < 0.25) {
        f0 = 54 + (norm / 0.25) * 15; // 54 -> 69 Hz
      } else if (norm < 0.60) {
        f0 = 69 - ((norm - 0.25) / 0.35) * 15; // 69 -> 54 Hz
      } else {
        f0 = 54 - ((norm - 0.60) / 0.40) * 11; // 54 -> 43 Hz
      }
      // Subtle low chest vibrato/quiver (~9 Hz)
      f0 += Math.sin(2 * Math.PI * 8.5 * t) * 2.2;

      const phaseInc = (f0 * periodJitter) / sr;
      glottalPhase += phaseInc;
      if (glottalPhase >= 1.0) {
        glottalPhase -= 1.0;
        pulseIndex++;
        // False vocal fold subharmonic rattle (alternating strong/weak pulses) + natural jitter
        const subRattle = pulseIndex % 2 === 0 ? 1.0 : 0.62;
        const triRattle = pulseIndex % 3 === 0 ? 1.12 : 0.92;
        periodJitter = 0.94 + (nextRand() * 0.06 + 0.06);
        pulseAmp = subRattle * triRattle * (0.88 + nextRand() * 0.14);
      }

      // Asymmetric Rosenberg-style glottal pulse (sharp closing impulse, rich natural chest harmonics)
      let glottal = 0;
      if (glottalPhase < 0.48) {
        const u = glottalPhase / 0.48;
        glottal = 3 * u * u - 2 * u * u * u;
      } else if (glottalPhase < 0.62) {
        const u = (glottalPhase - 0.48) / 0.14;
        glottal = Math.cos((u * Math.PI) / 2);
      }
      // Derivative-like edge + sub-glottal chest rumble
      const glottalExc = (glottal - 0.32) * pulseAmp;

      // Turbulent snarl breath noise modulated tightly by glottal opening (air rushing past bared teeth)
      const white = nextRand();
      noiseLP += 0.22 * (white - noiseLP);
      const airSnarl = noiseLP * (0.28 + 0.72 * Math.max(0, glottal)) * 0.55;

      const source = glottalExc + airSnarl;

      // Parallel canine vocal tract formants + gentle raw chest bleed
      const res =
        stepBiquad(f1, source) * 1.35 +
        stepBiquad(f2, source) * 0.95 +
        stepBiquad(f3, source) * 0.42 +
        source * 0.16;

      // Organic vocal fold saturation
      const sat = Math.tanh(res * 1.45);
      lpState += lpAlpha * (sat - lpState);

      // Muscular growl amplitude envelope (double swell + natural taper)
      let env = 1.0;
      if (t < 0.05) {
        env = t / 0.05;
      } else if (t > 0.78) {
        env = Math.max(0, 1 - (t - 0.78) / (durationSec - 0.78));
        env = env * env;
      }
      // Second snarl surge mid-growl (~0.42s)
      const swell = 0.78 + 0.28 * Math.sin(norm * Math.PI * 2.1);

      out[i] = Math.max(-0.98, Math.min(0.98, lpState * env * swell * 0.92));
    }

    this.dogBossGrowlBuffer = buf;
    return buf;
  }

  // Scheduled real recorded dog growl helper for solo frenzy bus or regular SFX bus
  private playDogGrowlAt(timeOffset: number = 0, useSoloBus: boolean = false, pitchRate: number = 1.0) {
    if (this.isMuted || !this.ctx) return;
    this.decodeDogGrowlBuffer();

    const growlBuf = this.dogGrowlAudioBuffer || this.getDogBossGrowlBuffer();
    if (growlBuf) {
      const t = this.ctx.currentTime + timeOffset;
      const out = useSoloBus ? this.getFrenzyBarkOut() : this.getSfxOut();

      const src = this.ctx.createBufferSource();
      src.buffer = growlBuf;
      src.playbackRate.setValueAtTime(pitchRate, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.78, t);

      src.connect(g);
      g.connect(out);
      this.bindAutoDisconnect(src, g);
      src.start(t);
      return;
    }

    if (this.preloadedHtmlGrowl && timeOffset === 0) {
      try {
        const el = this.preloadedHtmlGrowl;
        el.currentTime = 0;
        el.playbackRate = Math.max(0.5, Math.min(1.5, pitchRate));
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.78));
        el.play().catch(() => {});
      } catch {}
    }
  }

  // Intense 10-Second Synthesized Combat Frenzy Surge (Kept for compatibility)
  public playFrenzyMusic(durationSec: number = 10) {
    this.playTerrifyingFrenzyRoarAndBark();
  }

  // Aggressive Guttural Zombie Dog Snarl & Growl
  public playDogGrowl() {
    if (this.isMuted || !this.canPlaySfx('dog_growl', 550)) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playDogGrowlAt(0, false, 0.98 + Math.random() * 0.08);
  }

  // Deep Ferocious Night 6 Dog Boss Middle-Head Summon Growl (Real Recorded Dog Growl)
  public playDogBossGrowl() {
    if (this.isMuted || !this.canPlaySfx('dog_boss_growl', 1400)) return;
    this.initCtx();
    if (!this.ctx) return;
    // Slightly lowered playback rate (0.85-0.91) gives the real recorded dog growl extra Cerberus depth & weight
    this.playDogGrowlAt(0, false, 0.85 + Math.random() * 0.06);
  }

  // Heartbreaking Wounded / Pained Dog Whimper for Blind Dog Last-Standing Cinematic
  public playWoundedDogWhimper() {
    if (this.isMuted || !this.canPlaySfx('wounded_dog_whimper', 700)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();

    // Two trembling high-to-low crying whimpers
    const cries = [
      { start: 0, dur: 0.48, fStart: 620, fEnd: 340, peak: 0.30 },
      { start: 0.56, dur: 0.58, fStart: 540, fEnd: 270, peak: 0.25 }
    ];

    cries.forEach((c) => {
      if (!this.ctx) return;
      const st = t + c.start;

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.fStart, st);
      osc.frequency.exponentialRampToValueAtTime(c.fStart * 1.08, st + c.dur * 0.18);
      osc.frequency.exponentialRampToValueAtTime(c.fEnd, st + c.dur);

      // Vocal cord quiver (vibrato LFO)
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(7.5, st);
      lfoGain.gain.setValueAtTime(16, st);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(720, st);
      filter.Q.setValueAtTime(2.2, st);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(c.peak, st + 0.08);
      gain.gain.exponentialRampToValueAtTime(c.peak * 0.55, st + c.dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.001, st + c.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      this.bindAutoDisconnect(osc, lfo, lfoGain, filter, gain);

      osc.start(st);
      lfo.start(st);
      osc.stop(st + c.dur + 0.02);
      lfo.stop(st + c.dur + 0.02);
    });
  }

  // Snapping Vicious Zombie Dog Bite & Jaw Crunch
  public playDogBite() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('dog_bite', 135)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // Fast snap transient
    const noiseBuf = this.getNoiseBuffer();
    if (noiseBuf) {
      const snapSource = this.ctx.createBufferSource();
      snapSource.buffer = noiseBuf;
      const snapFilter = this.ctx.createBiquadFilter();
      snapFilter.type = 'highpass';
      snapFilter.frequency.setValueAtTime(1800, t);

      const snapGain = this.ctx.createGain();
      snapGain.gain.setValueAtTime(0.55, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      snapSource.connect(snapFilter);
      snapFilter.connect(snapGain);
      snapGain.connect(this.getSfxOut());
      this.bindAutoDisconnect(snapSource, snapFilter, snapGain);
      snapSource.start(t);
      snapSource.stop(t + 0.07);
    }

    // Jaw crunch body
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.1);
    gain.gain.setValueAtTime(0.48, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc.connect(gain);
    gain.connect(this.getSfxOut());
    this.bindAutoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  // First Boss (Glutton): Wet muscular tongue whip shooting out of stomach maw
  public playBossTongueLaunch() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('boss_tongue_launch', 300)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();
    const noiseBuf = this.getNoiseBuffer();

    // Wet muscular whip noise sweeping fast
    if (noiseBuf) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(320, t);
      bp.frequency.exponentialRampToValueAtTime(1450, t + 0.08);
      bp.frequency.exponentialRampToValueAtTime(480, t + 0.2);
      bp.Q.setValueAtTime(3.2, t);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.05, t);
      nGain.gain.linearRampToValueAtTime(0.55, t + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      nSrc.connect(bp);
      bp.connect(nGain);
      nGain.connect(out);
      this.bindAutoDisconnect(nSrc, bp, nGain);
      nSrc.start(t);
      nSrc.stop(t + 0.24);
    }

    // Elastic belly-maw snap
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(68, t + 0.16);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(650, t);

    gain.gain.setValueAtTime(0.38, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(out);
    this.bindAutoDisconnect(osc, lp, gain);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  // First Boss (Glutton): Heavy wet meaty slap & sticky wrap when latching onto a zombie
  public playBossTongueLatch() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('boss_tongue_latch', 250)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();
    const noiseBuf = this.getNoiseBuffer();

    // Heavy fleshy impact slap + sticky suction squelch
    if (noiseBuf) {
      const slap = this.ctx.createBufferSource();
      slap.buffer = noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620, t);
      bp.frequency.exponentialRampToValueAtTime(210, t + 0.09);
      bp.frequency.exponentialRampToValueAtTime(760, t + 0.16);
      bp.Q.setValueAtTime(4.2, t);

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.85, t);
      sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);

      slap.connect(bp);
      bp.connect(sGain);
      sGain.connect(out);
      this.bindAutoDisconnect(slap, bp, sGain);
      slap.start(t);
      slap.stop(t + 0.2);
    }

    // Wet thud body grab
    const thud = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(165, t);
    thud.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    tGain.gain.setValueAtTime(0.7, t);
    tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    thud.connect(tGain);
    tGain.connect(out);
    this.bindAutoDisconnect(thud, tGain);
    thud.start(t);
    thud.stop(t + 0.16);
  }

  // First Boss (Glutton): Multi-bite visceral chewing, bone crunching, and stomach swallow
  public playBossChewAndSwallow() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('boss_chew', 400)) return;
    this.initCtx();
    if (!this.ctx) return;

    const base = this.ctx.currentTime;
    const out = this.getSfxOut();
    const noiseBuf = this.getNoiseBuffer();

    // 4 rhythmic wet flesh & bone chewing bites synced to devouring jaw animation
    const biteOffsets = [0, 0.15, 0.30, 0.45];
    biteOffsets.forEach((off, idx) => {
      if (!this.ctx) return;
      const t = base + off;
      const intensity = idx === 0 ? 0.9 : 0.72 - idx * 0.06;

      // Wet squishy meat chew (resonant sweeping squelch)
      if (noiseBuf) {
        const chewSrc = this.ctx.createBufferSource();
        chewSrc.buffer = noiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(920 - idx * 60, t);
        bp.frequency.exponentialRampToValueAtTime(240, t + 0.11);
        bp.Q.setValueAtTime(3.0, t);

        const cGain = this.ctx.createGain();
        cGain.gain.setValueAtTime(intensity * 0.85, t);
        cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

        chewSrc.connect(bp);
        bp.connect(cGain);
        cGain.connect(out);
        this.bindAutoDisconnect(chewSrc, bp, cGain);
        chewSrc.start(t);
        chewSrc.stop(t + 0.14);

        // Crisp bone snap / cartilage crack on first & third bites
        if (idx === 0 || idx === 2) {
          const snapSrc = this.ctx.createBufferSource();
          snapSrc.buffer = noiseBuf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(1750, t + 0.01);

          const snGain = this.ctx.createGain();
          snGain.gain.setValueAtTime(0.55, t + 0.01);
          snGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

          snapSrc.connect(hp);
          hp.connect(snGain);
          snGain.connect(out);
          this.bindAutoDisconnect(snapSrc, hp, snGain);
          snapSrc.start(t + 0.01);
          snapSrc.stop(t + 0.07);
        }
      }

      // Deep stomach-jaw chomp thud
      const chompOsc = this.ctx.createOscillator();
      const chompGain = this.ctx.createGain();
      chompOsc.type = 'sawtooth';
      chompOsc.frequency.setValueAtTime(118 - idx * 6, t);
      chompOsc.frequency.exponentialRampToValueAtTime(46, t + 0.11);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, t);

      chompGain.gain.setValueAtTime(intensity * 0.65, t);
      chompGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      chompOsc.connect(lp);
      lp.connect(chompGain);
      chompGain.connect(out);
      this.bindAutoDisconnect(chompOsc, lp, chompGain);
      chompOsc.start(t);
      chompOsc.stop(t + 0.13);
    });

    // Final deep wet stomach gulp & swallow at t = 0.62s
    const gTime = base + 0.62;
    const gulpOsc = this.ctx.createOscillator();
    const gulpGain = this.ctx.createGain();
    gulpOsc.type = 'sine';
    gulpOsc.frequency.setValueAtTime(135, gTime);
    gulpOsc.frequency.exponentialRampToValueAtTime(52, gTime + 0.12);
    gulpOsc.frequency.exponentialRampToValueAtTime(92, gTime + 0.22);
    gulpGain.gain.setValueAtTime(0.05, gTime);
    gulpGain.gain.linearRampToValueAtTime(0.75, gTime + 0.05);
    gulpGain.gain.exponentialRampToValueAtTime(0.001, gTime + 0.25);

    gulpOsc.connect(gulpGain);
    gulpGain.connect(out);
    this.bindAutoDisconnect(gulpOsc, gulpGain);
    gulpOsc.start(gTime);
    gulpOsc.stop(gTime + 0.26);
  }

  // Rolling Thunderstorm Crack & Deep Sky Rumble (for heavy storm weather nights)
  public playThunder() {
    if (this.isMuted || this.isFrenzySoloActive() || !this.canPlaySfx('thunder', 2200)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();
    const noiseBuf = this.getNoiseBuffer();

    if (noiseBuf) {
      // 1. Sharp distant lightning crack
      const crack = this.ctx.createBufferSource();
      crack.buffer = noiseBuf;
      const crackBp = this.ctx.createBiquadFilter();
      crackBp.type = 'bandpass';
      crackBp.frequency.setValueAtTime(1450, t);
      crackBp.Q.setValueAtTime(1.1, t);

      const crackGain = this.ctx.createGain();
      crackGain.gain.setValueAtTime(0.32, t);
      crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      crack.connect(crackBp);
      crackBp.connect(crackGain);
      crackGain.connect(out);
      this.bindAutoDisconnect(crack, crackBp, crackGain);
      crack.start(t);
      crack.stop(t + 0.2);

      // 2. Deep rolling storm thunder echoing across the sky
      const rumble = this.ctx.createBufferSource();
      rumble.buffer = noiseBuf;
      rumble.loop = true;

      const rumbleLp = this.ctx.createBiquadFilter();
      rumbleLp.type = 'lowpass';
      rumbleLp.frequency.setValueAtTime(210, t + 0.05);
      rumbleLp.frequency.exponentialRampToValueAtTime(48, t + 1.85);

      const rumbleGain = this.ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.01, t);
      rumbleGain.gain.linearRampToValueAtTime(0.45, t + 0.14);
      rumbleGain.gain.linearRampToValueAtTime(0.24, t + 0.65);
      rumbleGain.gain.linearRampToValueAtTime(0.32, t + 0.92);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, t + 1.9);

      rumble.connect(rumbleLp);
      rumbleLp.connect(rumbleGain);
      rumbleGain.connect(out);
      this.bindAutoDisconnect(rumble, rumbleLp, rumbleGain);
      rumble.start(t + 0.04);
      rumble.stop(t + 1.95);
    }

    // 3. Low atmospheric thunder boom
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(56, t + 0.06);
    sub.frequency.exponentialRampToValueAtTime(26, t + 1.1);
    subGain.gain.setValueAtTime(0.01, t + 0.06);
    subGain.gain.linearRampToValueAtTime(0.28, t + 0.18);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
    sub.connect(subGain);
    subGain.connect(out);
    this.bindAutoDisconnect(sub, subGain);
    sub.start(t + 0.06);
    sub.stop(t + 1.2);
  }

  // Realistic agonizing human male scream (low male chest fundamental + formant vowel cascade + vocal rasp)
  public playPlayerScream() {
    if (this.isMuted || !this.canPlaySfx('player_scream', 450)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();
    const noiseBuf = this.getNoiseBuffer();

    // Soft asymmetric vocal-cord saturation waveshaper
    const shaper = this.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(2.4 * x + 0.35 * x * x);
    }
    shaper.curve = curve;

    // Male fundamental pitch: starts strained at 165Hz, spikes in agony to 245Hz, breaks down hoarsely to 125Hz
    const glottisMain = this.ctx.createOscillator();
    glottisMain.type = 'sawtooth';
    glottisMain.frequency.setValueAtTime(165, t);
    glottisMain.frequency.exponentialRampToValueAtTime(248, t + 0.11);
    glottisMain.frequency.linearRampToValueAtTime(218, t + 0.44);
    glottisMain.frequency.exponentialRampToValueAtTime(124, t + 1.02);

    // Sub-harmonic vocal cord strain (false-fold growl texture)
    const glottisSub = this.ctx.createOscillator();
    glottisSub.type = 'triangle';
    glottisSub.frequency.setValueAtTime(84, t);
    glottisSub.frequency.exponentialRampToValueAtTime(124, t + 0.11);
    glottisSub.frequency.linearRampToValueAtTime(109, t + 0.44);
    glottisSub.frequency.exponentialRampToValueAtTime(64, t + 1.02);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.48, t);

    // Pre-formant warm lowpass to remove digital sawtooth harshness
    const glottisLp = this.ctx.createBiquadFilter();
    glottisLp.type = 'lowpass';
    glottisLp.frequency.setValueAtTime(2600, t);

    // Organic jitter on pitch via band-limited noise (never robotic sine vibrato!)
    if (noiseBuf) {
      const jitterSrc = this.ctx.createBufferSource();
      jitterSrc.buffer = noiseBuf;
      jitterSrc.loop = true;
      const jitterLp = this.ctx.createBiquadFilter();
      jitterLp.type = 'lowpass';
      jitterLp.frequency.setValueAtTime(34, t);
      const jitterGain = this.ctx.createGain();
      jitterGain.gain.setValueAtTime(28, t);
      jitterSrc.connect(jitterLp);
      jitterLp.connect(jitterGain);
      jitterGain.connect(glottisMain.frequency);
      this.bindAutoDisconnect(jitterSrc, jitterLp, jitterGain);
      jitterSrc.start(t);
      jitterSrc.stop(t + 1.06);

      // Breath/throat turbulence routed THROUGH the vocal formants so air sounds vocal
      const breathSrc = this.ctx.createBufferSource();
      breathSrc.buffer = noiseBuf;
      breathSrc.loop = true;
      const breathBp = this.ctx.createBiquadFilter();
      breathBp.type = 'bandpass';
      breathBp.frequency.setValueAtTime(1350, t);
      breathBp.Q.setValueAtTime(0.9, t);
      const breathGain = this.ctx.createGain();
      breathGain.gain.setValueAtTime(0.42, t);
      breathSrc.connect(breathBp);
      breathBp.connect(breathGain);
      breathGain.connect(glottisLp);
      this.bindAutoDisconnect(breathSrc, breathBp, breathGain);
      breathSrc.start(t);
      breathSrc.stop(t + 1.06);
    }

    glottisMain.connect(shaper);
    glottisSub.connect(subGain);
    subGain.connect(shaper);
    shaper.connect(glottisLp);

    // Open-mouth human vowel formants (/ɑː/ -> /ɛː/: F1=740Hz, F2=1220Hz, F3=2450Hz)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(740, t);
    f1.frequency.linearRampToValueAtTime(640, t + 0.98);
    f1.Q.setValueAtTime(4.8, t);

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1240, t);
    f2.frequency.linearRampToValueAtTime(1060, t + 0.98);
    f2.Q.setValueAtTime(5.6, t);

    const f3 = this.ctx.createBiquadFilter();
    f3.type = 'bandpass';
    f3.frequency.setValueAtTime(2480, t);
    f3.Q.setValueAtTime(6.5, t);

    const f1Gain = this.ctx.createGain();
    f1Gain.gain.setValueAtTime(1.15, t);
    const f2Gain = this.ctx.createGain();
    f2Gain.gain.setValueAtTime(0.85, t);
    const f3Gain = this.ctx.createGain();
    f3Gain.gain.setValueAtTime(0.4, t);

    const mixGain = this.ctx.createGain();
    mixGain.gain.setValueAtTime(0.01, t);
    mixGain.gain.linearRampToValueAtTime(0.95, t + 0.045);
    mixGain.gain.setValueAtTime(0.86, t + 0.42);
    mixGain.gain.exponentialRampToValueAtTime(0.001, t + 1.04);

    glottisLp.connect(f1);
    glottisLp.connect(f2);
    glottisLp.connect(f3);
    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f3.connect(f3Gain);
    f1Gain.connect(mixGain);
    f2Gain.connect(mixGain);
    f3Gain.connect(mixGain);
    mixGain.connect(out);

    this.bindAutoDisconnect(glottisMain, shaper, glottisLp, f1, f2, f3, f1Gain, f2Gain, f3Gain, mixGain);
    this.bindAutoDisconnect(glottisSub, subGain);
    glottisMain.start(t);
    glottisSub.start(t);
    glottisMain.stop(t + 1.06);
    glottisSub.stop(t + 1.06);
  }

  // Authentic dry metallic firing-pin click when weapon jams or magazine is empty (zero tonal synth beeps)
  public playWeaponJamClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const out = this.getSfxOut();
    const noiseBuf = this.getNoiseBuffer();
    if (!noiseBuf) return;

    // 1. Crisp 5ms firing-pin transient
    const pinSrc = this.ctx.createBufferSource();
    pinSrc.buffer = noiseBuf;
    const pinHp = this.ctx.createBiquadFilter();
    pinHp.type = 'highpass';
    pinHp.frequency.setValueAtTime(3400, t);
    const pinGain = this.ctx.createGain();
    pinGain.gain.setValueAtTime(0.7, t);
    pinGain.gain.exponentialRampToValueAtTime(0.001, t + 0.011);
      pinSrc.connect(pinHp);
      pinHp.connect(pinGain);
      pinGain.connect(out);
      this.bindAutoDisconnect(pinSrc, pinHp, pinGain);
      pinSrc.start(t);
      pinSrc.stop(t + 0.014);

      // 2. Tiny steel chamber resonance ping
      const pingSrc = this.ctx.createBufferSource();
      pingSrc.buffer = noiseBuf;
      const pingBp = this.ctx.createBiquadFilter();
      pingBp.type = 'bandpass';
      pingBp.frequency.setValueAtTime(2950, t);
      pingBp.Q.setValueAtTime(11, t);
      const pingGain = this.ctx.createGain();
      pingGain.gain.setValueAtTime(0.50, t);
      pingGain.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
      pingSrc.connect(pingBp);
      pingBp.connect(pingGain);
      pingGain.connect(out);
      this.bindAutoDisconnect(pingSrc, pingBp, pingGain);
      pingSrc.start(t);
      pingSrc.stop(t + 0.022);

      // 3. Dry sear/trigger-stop knock 20ms later
      const searSrc = this.ctx.createBufferSource();
      searSrc.buffer = noiseBuf;
      const searBp = this.ctx.createBiquadFilter();
      searBp.type = 'bandpass';
      searBp.frequency.setValueAtTime(880, t + 0.02);
      searBp.Q.setValueAtTime(4.5, t + 0.02);
      const searGain = this.ctx.createGain();
      searGain.gain.setValueAtTime(0.34, t + 0.02);
      searGain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
      searSrc.connect(searBp);
      searBp.connect(searGain);
      searGain.connect(out);
      this.bindAutoDisconnect(searSrc, searBp, searGain);
      searSrc.start(t + 0.02);
      searSrc.stop(t + 0.042);
    }

    // Uploaded Classic Blood / Flesh Rip Sound when Fat Zombie tears off the player's arms
    public playFleshTear() {
      if (this.isMuted) return;
      this.initCtx();

      if (this.ctx && this.armTearAudioBuffer) {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.armTearAudioBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.05, t);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        this.bindAutoDisconnect(src, gain);
        const offset = Math.max(0, Math.min(this.armTearTrimStart, Math.max(0, this.armTearAudioBuffer.duration - 0.05)));
        const dur = Math.max(0.1, this.armTearTrimEnd - offset);
        src.start(t, offset, dur);
        return;
      }

    try {
      if (typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/flesh_tear.mp3');
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume));
        el.currentTime = 0;
        el.play().catch(() => {});
        this.decodeArmTearBuffer();
      }
    } catch {
      // Ignore playback errors
    }
  }

  // Original copyright-free opening blood-flow sound (/assets/audio/blood_start.mp3) when blood first flows,
  // seamlessly transitioning into the looping background blood-flow sound (/assets/audio/blood_loop.mp3)
  public startBloodFlowLoop() {
    if (this.isBloodFlowLoopActive) return;
    this.initCtx();
    this.isBloodFlowLoopActive = true;

    if (this.isMuted) return;

    let introDurationSec = 0;

    if (this.ctx && this.bloodFlowStartAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.bloodFlowStartAudioBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(880, t);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.28, t);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.getSfxOut());
        const offset = Math.max(0, Math.min(this.bloodFlowStartTrimStart, Math.max(0, this.bloodFlowStartAudioBuffer.duration - 0.1)));
        const dur = Math.max(0.25, this.bloodFlowStartTrimEnd - offset);
        src.start(t, offset, dur);
        src.onended = () => {
          try { src.disconnect(); lp.disconnect(); g.disconnect(); } catch {}
          if (this.bloodFlowStartSource === src) {
            this.bloodFlowStartSource = null;
            this.bloodFlowStartGain = null;
          }
        };
        this.bloodFlowStartSource = src;
        this.bloodFlowStartGain = g;
        introDurationSec = dur;
      } catch {
        // Fallback below if needed
      }
    }

    if (introDurationSec === 0 && typeof Audio !== 'undefined') {
      try {
        const introEl = new Audio('/assets/audio/blood_start.mp3');
        introEl.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.28));
        introEl.currentTime = 0;
        introEl.onended = () => {
          if (this.activeBloodFlowHtmlAudio === introEl && this.isBloodFlowLoopActive && !this.isMuted && !this.bloodFlowLoopSource) {
            const loopEl = new Audio('/assets/audio/blood_loop.mp3');
            loopEl.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.22));
            loopEl.loop = true;
            loopEl.currentTime = 0;
            loopEl.play().catch(() => {});
            this.activeBloodFlowHtmlAudio = loopEl;
          }
        };
        introEl.play().catch(() => {});
        this.activeBloodFlowHtmlAudio = introEl;
        this.decodeBloodFlowStartBuffer();
        this.decodeBloodFlowLoopBuffer();
        introDurationSec = 3.25;
      } catch {
        // Ignore playback errors
      }
    }

    if (this.ctx && this.bloodFlowLoopAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const loopStart = Math.max(0, Math.min(this.bloodFlowLoopTrimStart, Math.max(0, this.bloodFlowLoopAudioBuffer.duration - 0.1)));
        const loopEnd = Math.max(loopStart + 0.1, Math.min(this.bloodFlowLoopTrimEnd, this.bloodFlowLoopAudioBuffer.duration));
        const loopSrc = this.ctx.createBufferSource();
        loopSrc.buffer = this.bloodFlowLoopAudioBuffer;
        loopSrc.loop = true;
        loopSrc.loopStart = loopStart;
        loopSrc.loopEnd = loopEnd;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(840, t);

        const bgStartDelay = introDurationSec > 0.35 ? Math.max(0, introDurationSec - 0.15) : 0;
        const bgStartAt = t + bgStartDelay;
        const loopGain = this.ctx.createGain();
        loopGain.gain.setValueAtTime(0.0001, t);
        if (bgStartDelay > 0) {
          loopGain.gain.setValueAtTime(0.0001, bgStartAt);
        }
        loopGain.gain.linearRampToValueAtTime(this.isZombieEatingActive ? 0.16 : 0.24, bgStartAt + 0.16);

        loopSrc.connect(lp);
        lp.connect(loopGain);
        loopGain.connect(this.getSfxOut());
        loopSrc.start(bgStartAt, loopStart);

        this.bloodFlowLoopSource = loopSrc;
        this.bloodFlowLoopGain = loopGain;
        return;
      } catch {
        // Fallback below if needed
      }
    }

    if (typeof Audio !== 'undefined' && !this.activeBloodFlowHtmlAudio) {
      try {
        const delayMs = Math.max(0, Math.round((introDurationSec - 0.12) * 1000));
        this.bloodFlowFallbackTimer = setTimeout(() => {
          this.bloodFlowFallbackTimer = null;
          if (!this.isBloodFlowLoopActive || this.isMuted || this.bloodFlowLoopSource) return;
          const loopEl = new Audio('/assets/audio/blood_loop.mp3');
          loopEl.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.24));
          loopEl.loop = true;
          loopEl.currentTime = 0;
          loopEl.play().catch(() => {});
          this.activeBloodFlowHtmlAudio = loopEl;
          this.decodeBloodFlowLoopBuffer();
        }, delayMs);
      } catch {
        // Ignore playback errors
      }
    }
  }

  public stopBloodFlowLoop() {
    this.isBloodFlowLoopActive = false;
    if (this.bloodFlowFallbackTimer) {
      clearTimeout(this.bloodFlowFallbackTimer);
      this.bloodFlowFallbackTimer = null;
    }
    if (this.activeBloodFlowHtmlAudio) {
      try {
        this.activeBloodFlowHtmlAudio.onended = null;
        this.activeBloodFlowHtmlAudio.pause();
        this.activeBloodFlowHtmlAudio.currentTime = 0;
      } catch {}
      this.activeBloodFlowHtmlAudio = null;
    }
    if (this.bloodFlowStartGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.bloodFlowStartGain.gain.cancelScheduledValues(t);
        this.bloodFlowStartGain.gain.setTargetAtTime(0, t, 0.03);
      } catch {}
    }
    if (this.bloodFlowStartSource) {
      const startSrc = this.bloodFlowStartSource;
      this.bloodFlowStartSource = null;
      this.bloodFlowStartGain = null;
      setTimeout(() => {
        try {
          startSrc.stop();
          startSrc.disconnect();
        } catch {}
      }, 90);
    }
    if (this.bloodFlowLoopGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.bloodFlowLoopGain.gain.cancelScheduledValues(t);
        this.bloodFlowLoopGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    if (this.bloodFlowLoopSource) {
      const loopSrc = this.bloodFlowLoopSource;
      this.bloodFlowLoopSource = null;
      this.bloodFlowLoopGain = null;
      setTimeout(() => {
        try {
          loopSrc.stop();
          loopSrc.disconnect();
        } catch {}
      }, 120);
    }
  }

  public playPaperSlide() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const noiseBuf = this.getNoiseBuffer();
    if (!noiseBuf) return;
    try {
      const t = this.ctx.currentTime;
      const dur = 0.42;
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(2800, t + dur);
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(src, filter, gain);
      src.start(t);
      src.stop(t + dur);
    } catch {}
  }

  public playPaperPickup() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const noiseBuf = this.getNoiseBuffer();
    if (!noiseBuf) return;
    try {
      const t = this.ctx.currentTime;
      const dur = 0.22;
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2100, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(src, filter, gain);
      src.start(t);
      src.stop(t + dur);
    } catch {}
  }

  private getNeutralizerSprayBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.neutralizerSprayBuffer && this.neutralizerSprayBuffer.sampleRate === this.ctx.sampleRate) {
      return this.neutralizerSprayBuffer;
    }
    try {
      const sr = this.ctx.sampleRate || 44100;
      const durationSec = 0.28;
      const total = Math.floor(sr * durationSec);
      const buf = this.ctx.createBuffer(1, total, sr);
      const data = buf.getChannelData(0);

      // Gentle pre-filtered aerosol mist (soft warm hiss with zero harsh high-frequency white-noise spikes)
      let lp1 = 0;
      let lp2 = 0;
      let hpPrev = 0;
      let hpOut = 0;
      const lpAlpha = Math.min(1, (2 * Math.PI * 1950) / sr);
      const hpDecay = 0.92;
      let seed = 0x7c319f;

      for (let i = 0; i < total; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const white = (seed / 0xffffffff) * 2 - 1;
        lp1 += lpAlpha * (white - lp1);
        lp2 += lpAlpha * (lp1 - lp2);
        hpOut = hpDecay * (hpOut + lp2 - hpPrev);
        hpPrev = lp2;

        const norm = i / total;
        const attack = Math.min(1, i / Math.max(1, sr * 0.03));
        const decay = Math.pow(1 - norm, 1.8);
        data[i] = Math.max(-0.32, Math.min(0.32, hpOut * attack * decay * 0.65));
      }

      this.neutralizerSprayBuffer = buf;
      return buf;
    } catch {
      return null;
    }
  }

  public playNeutralizerSpray() {
    if (this.isMuted || !this.canPlaySfx('neutralizer_spray', 350, true)) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const sprayBuf = this.getNeutralizerSprayBuffer();
      if (!sprayBuf) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = sprayBuf;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.32, t);

      src.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(src, gain);
      src.start(t);
    } catch {}
  }

  public playWorkshopToolTick(pitchOffset: number = 0) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      const baseFreq = 680 + pitchOffset * 85;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.035);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      this.bindAutoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.075);
    } catch {}
  }

  public playWorkshopHammerHit(pitchJitter: number = 0) {
    if (this.isMuted) return;
    this.initCtx();
    if (this.ctx && this.workshopHammerAudioBuffer) {
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = this.workshopHammerAudioBuffer;
        src.playbackRate.setValueAtTime(0.96 + pitchJitter * 0.08, this.ctx.currentTime);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.90, this.ctx.currentTime);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        this.bindAutoDisconnect(src, gain);
        const offset = Math.min(Math.max(0, this.workshopHammerPadOffset), Math.max(0, src.buffer.duration - 0.05));
        src.start(this.ctx.currentTime, offset);
        return;
      } catch {}
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlWorkshopHammer
          ? (this.preloadedHtmlWorkshopHammer.cloneNode() as HTMLAudioElement)
          : new Audio('/assets/audio/workshop_hammer.mp3');
        el.volume = Math.min(1, this.volume * this.sfxVolume);
        el.play().catch(() => {});
        return;
      } catch {}
    }

    this.playWorkshopToolTick(Math.round(pitchJitter * 3));
  }

  private preloadWomanCryingAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlWomanCrying && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/woman_boss_crying.mp3');
        el.preload = 'auto';
        el.loop = true;
        this.preloadedHtmlWomanCrying = el;
      }
      if (!this.womanCryingRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/woman_boss_crying.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.womanCryingRawBuffer = buf;
              this.decodeWomanCryingBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeWomanCryingBuffer() {
    if (!this.ctx || !this.womanCryingRawBuffer || this.womanCryingAudioBuffer || this.womanCryingDecoding) return;
    this.womanCryingDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.womanCryingRawBuffer.slice(0),
        (decoded) => {
          this.womanCryingAudioBuffer = decoded;
          this.womanCryingDecoding = false;
        },
        () => {
          this.womanCryingDecoding = false;
        }
      );
    } catch {
      this.womanCryingDecoding = false;
    }
  }

  // Full 0s-to-end looping crying audio during Woman Boss dialogue cinematic
  public startWomanBossCryingLoop() {
    if (this.isWomanCryingActive) return;
    this.initCtx();
    this.isWomanCryingActive = true;
    if (this.isMuted) return;

    if (this.ctx && this.womanCryingAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.womanCryingAudioBuffer;
        src.loop = true;
        src.loopStart = 0;
        src.loopEnd = this.womanCryingAudioBuffer.duration;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.92, t + 0.12);

        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.start(t, 0);
        this.womanCryingSource = src;
        this.womanCryingGain = gain;
        return;
      } catch {
        // Fallback to HTMLAudioElement below
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlWomanCrying || new Audio('/assets/audio/woman_boss_crying.mp3');
        el.loop = true;
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.9));
        el.play().catch(() => {});
        this.activeWomanCryingHtmlAudio = el;
        this.decodeWomanCryingBuffer();
      } catch {
        // Ignore playback errors
      }
    }
  }

  public stopWomanBossCryingLoop() {
    this.isWomanCryingActive = false;
    if (this.activeWomanCryingHtmlAudio) {
      try {
        this.activeWomanCryingHtmlAudio.pause();
        this.activeWomanCryingHtmlAudio.currentTime = 0;
      } catch {}
      this.activeWomanCryingHtmlAudio = null;
    }
    if (this.womanCryingGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.womanCryingGain.gain.cancelScheduledValues(t);
        this.womanCryingGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    if (this.womanCryingSource) {
      const src = this.womanCryingSource;
      this.womanCryingSource = null;
      this.womanCryingGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }, 100);
    }
  }

  private preloadArmoredStruggleAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlArmoredStruggle && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/armored_struggle.mp3');
        el.preload = 'auto';
        this.preloadedHtmlArmoredStruggle = el;
      }
      if (!this.armoredStruggleRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/armored_struggle.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.armoredStruggleRawBuffer = buf;
              this.decodeArmoredStruggleBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeArmoredStruggleBuffer() {
    if (!this.ctx || !this.armoredStruggleRawBuffer || this.armoredStruggleAudioBuffer || this.armoredStruggleDecoding) return;
    this.armoredStruggleDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.armoredStruggleRawBuffer.slice(0),
        decoded => {
          this.armoredStruggleAudioBuffer = decoded;
          this.armoredStruggleDecoding = false;
        },
        () => {
          this.armoredStruggleDecoding = false;
        }
      );
    } catch {
      this.armoredStruggleDecoding = false;
    }
  }

  public playArmoredStruggleSound() {
    if (this.isMuted) return;
    this.initCtx();

    if (this.ctx && this.armoredStruggleAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.armoredStruggleAudioBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.18, t);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.start(t, 0);
        this.armoredStruggleSource = src;
        this.armoredStruggleGain = gain;
        return;
      } catch {
        // Fallback to HTMLAudioElement below
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlArmoredStruggle || new Audio('/assets/audio/armored_struggle.mp3');
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 1.0));
        el.play().catch(() => {});
        this.activeArmoredStruggleHtmlAudio = el;
        this.decodeArmoredStruggleBuffer();
      } catch {
        // Ignore playback errors
      }
    }
  }

  public stopArmoredStruggleSound() {
    if (this.activeArmoredStruggleHtmlAudio) {
      try {
        this.activeArmoredStruggleHtmlAudio.pause();
        this.activeArmoredStruggleHtmlAudio.currentTime = 0;
      } catch {}
      this.activeArmoredStruggleHtmlAudio = null;
    }
    if (this.armoredStruggleGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.armoredStruggleGain.gain.cancelScheduledValues(t);
        this.armoredStruggleGain.gain.setTargetAtTime(0, t, 0.05);
      } catch {}
    }
    if (this.armoredStruggleSource) {
      const src = this.armoredStruggleSource;
      this.armoredStruggleSource = null;
      this.armoredStruggleGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }, 100);
    }
  }

  private preloadArmoredBloodPourAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlArmoredBloodPour && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/armored_blood_pour.mp3');
        el.preload = 'auto';
        this.preloadedHtmlArmoredBloodPour = el;
      }
      if (!this.armoredBloodPourRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/armored_blood_pour.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.armoredBloodPourRawBuffer = buf;
              this.decodeArmoredBloodPourBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeArmoredBloodPourBuffer() {
    if (!this.ctx || !this.armoredBloodPourRawBuffer || this.armoredBloodPourAudioBuffer || this.armoredBloodPourDecoding) return;
    this.armoredBloodPourDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.armoredBloodPourRawBuffer.slice(0),
        decoded => {
          this.armoredBloodPourAudioBuffer = decoded;
          this.armoredBloodPourDecoding = false;
        },
        () => {
          this.armoredBloodPourDecoding = false;
        }
      );
    } catch {
      this.armoredBloodPourDecoding = false;
    }
  }

  public playArmoredBloodPourSound() {
    if (this.isMuted) return;
    this.stopArmoredBloodPourSound();
    this.initCtx();

    if (this.ctx && this.armoredBloodPourAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.armoredBloodPourAudioBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.22, t);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.start(t, 0);
        this.armoredBloodPourSource = src;
        this.armoredBloodPourGain = gain;
        src.onended = () => {
          if (this.armoredBloodPourSource === src) {
            this.armoredBloodPourSource = null;
            this.armoredBloodPourGain = null;
          }
          try {
            src.disconnect();
            gain.disconnect();
          } catch {}
        };
        return;
      } catch {
        // Fallback to HTMLAudioElement below
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlArmoredBloodPour || new Audio('/assets/audio/armored_blood_pour.mp3');
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 1.0));
        el.play().catch(() => {});
        this.activeArmoredBloodPourHtmlAudio = el;
        this.decodeArmoredBloodPourBuffer();
      } catch {
        // Ignore playback errors
      }
    }
  }

  public stopArmoredBloodPourSound() {
    if (this.activeArmoredBloodPourHtmlAudio) {
      try {
        this.activeArmoredBloodPourHtmlAudio.pause();
        this.activeArmoredBloodPourHtmlAudio.currentTime = 0;
      } catch {}
      this.activeArmoredBloodPourHtmlAudio = null;
    }
    if (this.armoredBloodPourGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.armoredBloodPourGain.gain.cancelScheduledValues(t);
        this.armoredBloodPourGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    if (this.armoredBloodPourSource) {
      const src = this.armoredBloodPourSource;
      this.armoredBloodPourSource = null;
      this.armoredBloodPourGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }, 90);
    }
  }

  private preloadArmoredSqueezeScreamAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlArmoredSqueezeScream && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/armored_squeeze_scream.mp3');
        el.preload = 'auto';
        this.preloadedHtmlArmoredSqueezeScream = el;
      }
      if (!this.armoredSqueezeScreamRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/armored_squeeze_scream.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.armoredSqueezeScreamRawBuffer = buf;
              this.decodeArmoredSqueezeScreamBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeArmoredSqueezeScreamBuffer() {
    if (!this.ctx || !this.armoredSqueezeScreamRawBuffer || this.armoredSqueezeScreamAudioBuffer || this.armoredSqueezeScreamDecoding) return;
    this.armoredSqueezeScreamDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.armoredSqueezeScreamRawBuffer.slice(0),
        decoded => {
          this.armoredSqueezeScreamAudioBuffer = decoded;
          this.armoredSqueezeScreamDecoding = false;
        },
        () => {
          this.armoredSqueezeScreamDecoding = false;
        }
      );
    } catch {
      this.armoredSqueezeScreamDecoding = false;
    }
  }

  public playArmoredSqueezeScreamSound() {
    if (this.isMuted) return;
    this.stopArmoredSqueezeScreamSound();
    this.initCtx();

    if (this.ctx && this.armoredSqueezeScreamAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.armoredSqueezeScreamAudioBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.08, t);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.start(t, 0);
        this.armoredSqueezeScreamSource = src;
        this.armoredSqueezeScreamGain = gain;
        src.onended = () => {
          if (this.armoredSqueezeScreamSource === src) {
            this.armoredSqueezeScreamSource = null;
            this.armoredSqueezeScreamGain = null;
          }
          try {
            src.disconnect();
            gain.disconnect();
          } catch {}
        };
        return;
      } catch {
        // Fallback to HTMLAudioElement below
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlArmoredSqueezeScream || new Audio('/assets/audio/armored_squeeze_scream.mp3');
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 0.92));
        el.play().catch(() => {});
        this.activeArmoredSqueezeScreamHtmlAudio = el;
        this.decodeArmoredSqueezeScreamBuffer();
      } catch {
        // Ignore playback errors
      }
    }
  }

  public stopArmoredSqueezeScreamSound() {
    if (this.activeArmoredSqueezeScreamHtmlAudio) {
      try {
        this.activeArmoredSqueezeScreamHtmlAudio.pause();
        this.activeArmoredSqueezeScreamHtmlAudio.currentTime = 0;
      } catch {}
      this.activeArmoredSqueezeScreamHtmlAudio = null;
    }
    if (this.armoredSqueezeScreamGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.armoredSqueezeScreamGain.gain.cancelScheduledValues(t);
        this.armoredSqueezeScreamGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    if (this.armoredSqueezeScreamSource) {
      const src = this.armoredSqueezeScreamSource;
      this.armoredSqueezeScreamSource = null;
      this.armoredSqueezeScreamGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }, 90);
    }
  }

  private preloadFinalBossLaughAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlFinalBossLaugh && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/final_boss_laugh.mp3');
        el.preload = 'auto';
        this.preloadedHtmlFinalBossLaugh = el;
      }
      if (!this.finalBossLaughRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/final_boss_laugh.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.finalBossLaughRawBuffer = buf;
              this.decodeFinalBossLaughBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeFinalBossLaughBuffer() {
    if (!this.ctx || !this.finalBossLaughRawBuffer || this.finalBossLaughAudioBuffer || this.finalBossLaughDecoding) return;
    this.finalBossLaughDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.finalBossLaughRawBuffer.slice(0),
        decoded => {
          this.finalBossLaughAudioBuffer = decoded;
          this.finalBossLaughDecoding = false;
        },
        () => {
          this.finalBossLaughDecoding = false;
        }
      );
    } catch {
      this.finalBossLaughDecoding = false;
    }
  }

  public playFinalBossLaugh() {
    if (this.isMuted) return;
    this.stopFinalBossLaugh();
    this.initCtx();

    if (this.ctx && this.finalBossLaughAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.finalBossLaughAudioBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.18, t);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.start(t, 0);
        this.finalBossLaughSource = src;
        this.finalBossLaughGain = gain;
        src.onended = () => {
          if (this.finalBossLaughSource === src) {
            this.finalBossLaughSource = null;
            this.finalBossLaughGain = null;
          }
          try {
            src.disconnect();
            gain.disconnect();
          } catch {}
        };
        return;
      } catch {
        // Fallback to HTMLAudioElement below
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlFinalBossLaugh || new Audio('/assets/audio/final_boss_laugh.mp3');
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 1.0));
        el.play().catch(() => {});
        this.activeFinalBossLaughHtmlAudio = el;
        this.decodeFinalBossLaughBuffer();
      } catch {
        // Ignore playback errors
      }
    }
  }

  public stopFinalBossLaugh() {
    if (this.activeFinalBossLaughHtmlAudio) {
      try {
        this.activeFinalBossLaughHtmlAudio.pause();
        this.activeFinalBossLaughHtmlAudio.currentTime = 0;
      } catch {}
      this.activeFinalBossLaughHtmlAudio = null;
    }
    if (this.finalBossLaughGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.finalBossLaughGain.gain.cancelScheduledValues(t);
        this.finalBossLaughGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    if (this.finalBossLaughSource) {
      const src = this.finalBossLaughSource;
      this.finalBossLaughSource = null;
      this.finalBossLaughGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }, 90);
    }
  }

  public stopFinalBossTremor() {
    if (this.finalBossTremorStopTimer) {
      clearTimeout(this.finalBossTremorStopTimer);
      this.finalBossTremorStopTimer = null;
    }
    if (this.finalBossTremorGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.finalBossTremorGain.gain.cancelScheduledValues(t);
        this.finalBossTremorGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    const osc1 = this.finalBossTremorOsc1;
    const osc2 = this.finalBossTremorOsc2;
    const noise = this.finalBossTremorNoise;
    const lp = this.finalBossTremorFilter;
    const nlp = this.finalBossTremorNoiseFilter;
    const gain = this.finalBossTremorGain;
    this.finalBossTremorOsc1 = null;
    this.finalBossTremorOsc2 = null;
    this.finalBossTremorNoise = null;
    this.finalBossTremorFilter = null;
    this.finalBossTremorNoiseFilter = null;
    this.finalBossTremorGain = null;
    if (osc1 || osc2 || noise) {
      setTimeout(() => {
        try { osc1?.stop(); osc1?.disconnect(); } catch {}
        try { osc2?.stop(); osc2?.disconnect(); } catch {}
        try { noise?.stop(); noise?.disconnect(); } catch {}
        try { lp?.disconnect(); } catch {}
        try { nlp?.disconnect(); } catch {}
        try { gain?.disconnect(); } catch {}
      }, 110);
    }
  }

  private createFinalBossTremorGraph(initialGain: number, initialOscCutoff: number, initialNoiseCutoff: number) {
    this.stopFinalBossTremor();
    if (this.isMuted) return null;
    this.initCtx();
    if (!this.ctx) return null;

    try {
      const t = this.ctx.currentTime;
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.001, t);
      master.gain.linearRampToValueAtTime(initialGain, t + 0.28);
      master.connect(this.getSfxOut());

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(44, t);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(29, t);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(initialOscCutoff, t);

      osc1.connect(lp);
      osc2.connect(lp);
      lp.connect(master);

      osc1.start(t);
      osc2.start(t);

      let noiseSrc: AudioBufferSourceNode | null = null;
      let nlp: BiquadFilterNode | null = null;
      const noiseBuf = this.getNoiseBuffer();
      if (noiseBuf) {
        noiseSrc = this.ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        noiseSrc.loop = true;

        nlp = this.ctx.createBiquadFilter();
        nlp.type = 'lowpass';
        nlp.frequency.setValueAtTime(initialNoiseCutoff, t);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.75, t);

        noiseSrc.connect(nlp);
        nlp.connect(nGain);
        nGain.connect(master);
        noiseSrc.start(t);
      }

      this.finalBossTremorOsc1 = osc1;
      this.finalBossTremorOsc2 = osc2;
      this.finalBossTremorNoise = noiseSrc;
      this.finalBossTremorFilter = lp;
      this.finalBossTremorNoiseFilter = nlp;
      this.finalBossTremorGain = master;
      return { t, master, osc1, osc2, lp, nlp };
    } catch {
      return null;
    }
  }

  /**
   * 5-second low-volume ground tremor while the Final Boss approaches towards the supermarket.
   */
  public startFinalBossApproachTremor() {
    const graph = this.createFinalBossTremorGraph(0.08, 95, 115);
    if (!graph || !this.ctx) return;
    try {
      const { t, master, lp, nlp } = graph;
      // Stay low/quiet ("بصوت ناصي") during the 5-second approach outside
      master.gain.setValueAtTime(0.08, t + 0.28);
      master.gain.linearRampToValueAtTime(0.14, t + 4.95);
      lp.frequency.linearRampToValueAtTime(125, t + 4.95);
      if (nlp) {
        nlp.frequency.linearRampToValueAtTime(145, t + 4.95);
      }
    } catch {}
  }

  /**
   * Rises to loud earthquake volume when the Final Boss enters the supermarket after the 5-second approach.
   */
  public boostFinalBossEntryTremor(holdLoudSec: number = 2.4) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    if (this.finalBossTremorStopTimer) {
      clearTimeout(this.finalBossTremorStopTimer);
      this.finalBossTremorStopTimer = null;
    }

    if (!this.finalBossTremorGain || !this.finalBossTremorFilter) {
      const graph = this.createFinalBossTremorGraph(0.78, 220, 260);
      if (!graph) return;
    }

    try {
      const t = this.ctx.currentTime;
      const gain = this.finalBossTremorGain!;
      const lp = this.finalBossTremorFilter!;
      const nlp = this.finalBossTremorNoiseFilter;
      const osc1 = this.finalBossTremorOsc1;
      const osc2 = this.finalBossTremorOsc2;

      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(Math.max(0.12, gain.gain.value), t);
      gain.gain.linearRampToValueAtTime(0.82, t + 0.25);
      gain.gain.setValueAtTime(0.82, t + holdLoudSec);
      gain.gain.exponentialRampToValueAtTime(0.001, t + holdLoudSec + 1.1);

      lp.frequency.cancelScheduledValues(t);
      lp.frequency.setValueAtTime(lp.frequency.value, t);
      lp.frequency.linearRampToValueAtTime(240, t + 0.25);
      lp.frequency.linearRampToValueAtTime(110, t + holdLoudSec + 1.1);

      if (nlp) {
        nlp.frequency.cancelScheduledValues(t);
        nlp.frequency.setValueAtTime(nlp.frequency.value, t);
        nlp.frequency.linearRampToValueAtTime(280, t + 0.25);
        nlp.frequency.linearRampToValueAtTime(120, t + holdLoudSec + 1.1);
      }
      if (osc1) {
        osc1.frequency.setValueAtTime(50, t + 0.2);
        osc1.frequency.linearRampToValueAtTime(34, t + holdLoudSec + 1.0);
      }
      if (osc2) {
        osc2.frequency.setValueAtTime(33, t + 0.2);
        osc2.frequency.linearRampToValueAtTime(23, t + holdLoudSec + 1.0);
      }

      const stopDelayMs = Math.round((holdLoudSec + 1.2) * 1000);
      this.finalBossTremorStopTimer = setTimeout(() => {
        this.stopFinalBossTremor();
      }, stopDelayMs);
    } catch {}
  }

  /**
   * Loud ground tremor when the Final Boss exits the supermarket; stays loud for 5s then fades away.
   */
  public playFinalBossExitTremor() {
    const graph = this.createFinalBossTremorGraph(0.78, 225, 270);
    if (!graph || !this.ctx) return;
    try {
      const { t, master, osc1, osc2, lp, nlp } = graph;
      // Stay loud ("يكون صوت الاهتزاز عالي") for 5 seconds
      master.gain.setValueAtTime(0.78, t + 0.28);
      master.gain.setValueAtTime(0.76, t + 5.0);
      // After 5 seconds ("وبعد 5 ثواني يبدا صوت يقل ويختفي"), smoothly decrease & fade out completely
      master.gain.linearRampToValueAtTime(0.24, t + 6.3);
      master.gain.exponentialRampToValueAtTime(0.001, t + 7.8);

      lp.frequency.setValueAtTime(225, t + 5.0);
      lp.frequency.linearRampToValueAtTime(85, t + 7.8);
      if (nlp) {
        nlp.frequency.setValueAtTime(270, t + 5.0);
        nlp.frequency.linearRampToValueAtTime(95, t + 7.8);
      }
      osc1.frequency.setValueAtTime(46, t + 5.0);
      osc1.frequency.linearRampToValueAtTime(30, t + 7.8);
      osc2.frequency.setValueAtTime(31, t + 5.0);
      osc2.frequency.linearRampToValueAtTime(21, t + 7.8);

      this.finalBossTremorStopTimer = setTimeout(() => {
        this.stopFinalBossTremor();
      }, 7950);
    } catch {}
  }

  public playGlueSplat() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['glue_splat'] || 0) < 90) return;
    this.lastSfxTime['glue_splat'] = now;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.16);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.22);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      osc.start(t);
      osc.stop(t + 0.23);

      if (this.sharedNoiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.sharedNoiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(900, t);
        bp.frequency.exponentialRampToValueAtTime(340, t + 0.18);
        bp.Q.value = 3.2;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.22, t);
        nGain.gain.exponentialRampToValueAtTime(0.005, t + 0.19);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.getSfxOut());
        src.start(t);
        src.stop(t + 0.2);
      }
    } catch {
      // Ignore WebAudio error
    }
  }

  public playDoorKnock() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['door_knock'] || 0) < 120) return;
    this.lastSfxTime['door_knock'] = now;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.14);
      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.18);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      osc.start(t);
      osc.stop(t + 0.19);

      if (this.sharedNoiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.sharedNoiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(520, t);
        bp.Q.value = 2.4;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.28, t);
        nGain.gain.exponentialRampToValueAtTime(0.004, t + 0.12);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.getSfxOut());
        src.start(t);
        src.stop(t + 0.13);
      }
    } catch {}
  }

  public playRpgLaunch() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();

      // 1. Punchy launcher tube pressure POP / ignition thump (audible on mobile & desktop)
      const popOsc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      popOsc.type = 'triangle';
      popOsc.frequency.setValueAtTime(280, t);
      popOsc.frequency.exponentialRampToValueAtTime(58, t + 0.22);
      popGain.gain.setValueAtTime(0.68, t);
      popGain.gain.exponentialRampToValueAtTime(0.006, t + 0.25);
      popOsc.connect(popGain);
      popGain.connect(out);
      this.bindAutoDisconnect(popOsc, popGain);
      popOsc.start(t);
      popOsc.stop(t + 0.26);

      // 2. Sub-bass chest punch
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(118, t);
      subOsc.frequency.exponentialRampToValueAtTime(38, t + 0.34);
      subGain.gain.setValueAtTime(0.62, t);
      subGain.gain.exponentialRampToValueAtTime(0.006, t + 0.36);
      subOsc.connect(subGain);
      subGain.connect(out);
      this.bindAutoDisconnect(subOsc, subGain);
      subOsc.start(t);
      subOsc.stop(t + 0.37);

      // 3. Distinctive PG-7 rocket propellant WHOOSH-ROAR tail
      const noiseBuf = this.getNoiseBuffer();
      if (noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(620, t);
        bp.frequency.exponentialRampToValueAtTime(1850, t + 0.14);
        bp.frequency.exponentialRampToValueAtTime(480, t + 0.62);
        bp.Q.value = 0.85;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.75, t);
        nGain.gain.linearRampToValueAtTime(0.56, t + 0.12);
        nGain.gain.exponentialRampToValueAtTime(0.005, t + 0.64);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(out);
        this.bindAutoDisconnect(src, bp, nGain);
        src.start(t);
        src.stop(t + 0.65);

        // Warm low-mid rocket thrust body
        const bodySrc = this.ctx.createBufferSource();
        bodySrc.buffer = noiseBuf;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1250, t);
        lp.frequency.exponentialRampToValueAtTime(280, t + 0.56);
        const bGain = this.ctx.createGain();
        bGain.gain.setValueAtTime(0.55, t);
        bGain.gain.exponentialRampToValueAtTime(0.005, t + 0.58);
        bodySrc.connect(lp);
        lp.connect(bGain);
        bGain.connect(out);
        this.bindAutoDisconnect(bodySrc, lp, bGain);
        bodySrc.start(t);
        bodySrc.stop(t + 0.6);
      }
    } catch {}
  }

  public playRpgReload() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();

      // Stage 1: Heavy metal latch click
      const latchOsc = this.ctx.createOscillator();
      const latchGain = this.ctx.createGain();
      latchOsc.type = 'triangle';
      latchOsc.frequency.setValueAtTime(1180, t);
      latchOsc.frequency.exponentialRampToValueAtTime(540, t + 0.05);
      latchGain.gain.setValueAtTime(0.42, t);
      latchGain.gain.exponentialRampToValueAtTime(0.005, t + 0.06);
      latchOsc.connect(latchGain);
      latchGain.connect(out);
      this.bindAutoDisconnect(latchOsc, latchGain);
      latchOsc.start(t);
      latchOsc.stop(t + 0.07);

      // Stage 2: Warhead sliding into RPG steel barrel (t+0.09..0.33)
      const tubeOsc = this.ctx.createOscillator();
      const tubeGain = this.ctx.createGain();
      tubeOsc.type = 'sawtooth';
      tubeOsc.frequency.setValueAtTime(185, t + 0.09);
      tubeOsc.frequency.linearRampToValueAtTime(320, t + 0.31);
      const tubeLp = this.ctx.createBiquadFilter();
      tubeLp.type = 'bandpass';
      tubeLp.frequency.setValueAtTime(640, t + 0.09);
      tubeLp.frequency.linearRampToValueAtTime(1250, t + 0.31);
      tubeLp.Q.value = 2.2;
      tubeGain.gain.setValueAtTime(0.01, t + 0.09);
      tubeGain.gain.linearRampToValueAtTime(0.32, t + 0.14);
      tubeGain.gain.exponentialRampToValueAtTime(0.006, t + 0.33);
      tubeOsc.connect(tubeLp);
      tubeLp.connect(tubeGain);
      tubeGain.connect(out);
      this.bindAutoDisconnect(tubeOsc, tubeLp, tubeGain);
      tubeOsc.start(t + 0.09);
      tubeOsc.stop(t + 0.34);

      const noiseBuf = this.getNoiseBuffer();
      if (noiseBuf) {
        const slideSrc = this.ctx.createBufferSource();
        slideSrc.buffer = noiseBuf;
        const sBp = this.ctx.createBiquadFilter();
        sBp.type = 'bandpass';
        sBp.frequency.setValueAtTime(1100, t + 0.09);
        sBp.frequency.linearRampToValueAtTime(1750, t + 0.30);
        sBp.Q.value = 3.0;
        const sGain = this.ctx.createGain();
        sGain.gain.setValueAtTime(0.28, t + 0.09);
        sGain.gain.exponentialRampToValueAtTime(0.005, t + 0.32);
        slideSrc.connect(sBp);
        sBp.connect(sGain);
        sGain.connect(out);
        this.bindAutoDisconnect(slideSrc, sBp, sGain);
        slideSrc.start(t + 0.09);
        slideSrc.stop(t + 0.33);
      }

      // Stage 3: Firm double locking snap (CLACK-THUNK!)
      const lockTimes = [t + 0.35, t + 0.43];
      lockTimes.forEach((lt, idx) => {
        if (!this.ctx) return;
        const lOsc = this.ctx.createOscillator();
        const lGain = this.ctx.createGain();
        lOsc.type = 'square';
        lOsc.frequency.setValueAtTime(idx === 0 ? 920 : 1380, lt);
        lOsc.frequency.exponentialRampToValueAtTime(idx === 0 ? 310 : 480, lt + 0.065);
        const lLp = this.ctx.createBiquadFilter();
        lLp.type = 'lowpass';
        lLp.frequency.setValueAtTime(2400, lt);
        lGain.gain.setValueAtTime(0.38, lt);
        lGain.gain.exponentialRampToValueAtTime(0.004, lt + 0.075);
        lOsc.connect(lLp);
        lLp.connect(lGain);
        lGain.connect(out);
        this.bindAutoDisconnect(lOsc, lLp, lGain);
        lOsc.start(lt);
        lOsc.stop(lt + 0.08);
      });

      const thumpOsc = this.ctx.createOscillator();
      const thumpGain = this.ctx.createGain();
      thumpOsc.type = 'sine';
      thumpOsc.frequency.setValueAtTime(175, t + 0.42);
      thumpOsc.frequency.exponentialRampToValueAtTime(62, t + 0.52);
      thumpGain.gain.setValueAtTime(0.45, t + 0.42);
      thumpGain.gain.exponentialRampToValueAtTime(0.005, t + 0.54);
      thumpOsc.connect(thumpGain);
      thumpGain.connect(out);
      this.bindAutoDisconnect(thumpOsc, thumpGain);
      thumpOsc.start(t + 0.42);
      thumpOsc.stop(t + 0.55);
    } catch {}
  }

  public playRpgCrateLoad() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();
      const woodOsc = this.ctx.createOscillator();
      const woodGain = this.ctx.createGain();
      woodOsc.type = 'triangle';
      woodOsc.frequency.setValueAtTime(175, t);
      woodOsc.frequency.exponentialRampToValueAtTime(68, t + 0.12);
      woodGain.gain.setValueAtTime(0.42, t);
      woodGain.gain.exponentialRampToValueAtTime(0.005, t + 0.14);
      woodOsc.connect(woodGain);
      woodGain.connect(out);
      this.bindAutoDisconnect(woodOsc, woodGain);
      woodOsc.start(t);
      woodOsc.stop(t + 0.15);

      const clinkOsc = this.ctx.createOscillator();
      const clinkGain = this.ctx.createGain();
      clinkOsc.type = 'triangle';
      clinkOsc.frequency.setValueAtTime(1180, t + 0.04);
      clinkOsc.frequency.exponentialRampToValueAtTime(760, t + 0.13);
      clinkGain.gain.setValueAtTime(0.28, t + 0.04);
      clinkGain.gain.exponentialRampToValueAtTime(0.004, t + 0.15);
      clinkOsc.connect(clinkGain);
      clinkGain.connect(out);
      this.bindAutoDisconnect(clinkOsc, clinkGain);
      clinkOsc.start(t + 0.04);
      clinkOsc.stop(t + 0.16);
    } catch {}
  }

  public playRpgExplosion() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const out = this.getSfxOut();

      // Heavy punchy warhead BOOM without harsh high-frequency fire static hiss
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(128, t);
      sub.frequency.exponentialRampToValueAtTime(28, t + 0.44);
      subGain.gain.setValueAtTime(0.85, t);
      subGain.gain.exponentialRampToValueAtTime(0.006, t + 0.48);
      sub.connect(subGain);
      subGain.connect(out);
      this.bindAutoDisconnect(sub, subGain);
      sub.start(t);
      sub.stop(t + 0.5);

      const slam = this.ctx.createOscillator();
      const slamGain = this.ctx.createGain();
      slam.type = 'triangle';
      slam.frequency.setValueAtTime(250, t);
      slam.frequency.exponentialRampToValueAtTime(48, t + 0.22);
      slamGain.gain.setValueAtTime(0.62, t);
      slamGain.gain.exponentialRampToValueAtTime(0.005, t + 0.24);
      slam.connect(slamGain);
      slamGain.connect(out);
      this.bindAutoDisconnect(slam, slamGain);
      slam.start(t);
      slam.stop(t + 0.25);

      const noiseBuf = this.getNoiseBuffer();
      if (noiseBuf) {
        const blast = this.ctx.createBufferSource();
        blast.buffer = noiseBuf;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(720, t);
        lp.frequency.exponentialRampToValueAtTime(75, t + 0.36);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.54, t);
        nGain.gain.exponentialRampToValueAtTime(0.004, t + 0.38);
        blast.connect(lp);
        lp.connect(nGain);
        nGain.connect(out);
        this.bindAutoDisconnect(blast, lp, nGain);
        blast.start(t);
        blast.stop(t + 0.4);
      }
    } catch {}
  }

  public playCrateKickSlide() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // Heavy boot thump on wooden crate
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      gain.gain.setValueAtTime(0.38, t);
      gain.gain.exponentialRampToValueAtTime(0.006, t + 0.16);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      osc.start(t);
      osc.stop(t + 0.17);

      // Floor scrape slide
      if (this.sharedNoiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.sharedNoiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(750, t + 0.04);
        bp.frequency.linearRampToValueAtTime(420, t + 0.55);
        bp.Q.value = 1.6;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.01, t);
        nGain.gain.linearRampToValueAtTime(0.22, t + 0.09);
        nGain.gain.exponentialRampToValueAtTime(0.005, t + 0.58);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.getSfxOut());
        src.start(t + 0.03);
        src.stop(t + 0.6);
      }
    } catch {}
  }

  public playArmorRicochet() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['armor_ricochet'] || 0) < 75) return;
    this.lastSfxTime['armor_ricochet'] = now;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 920 + Math.random() * 480;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, t + 0.08);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.004, t + 0.11);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      osc.start(t);
      osc.stop(t + 0.12);
    } catch {}
  }

  private preloadMuscularBossLaughAudio() {
    try {
      if (typeof window === 'undefined') return;
      if (!this.preloadedHtmlMuscularBossLaugh && typeof Audio !== 'undefined') {
        const el = new Audio('/assets/audio/muscular_boss_laugh.mp3');
        el.preload = 'auto';
        this.preloadedHtmlMuscularBossLaugh = el;
      }
      if (!this.muscularBossLaughRawBuffer && typeof fetch === 'function') {
        fetch('/assets/audio/muscular_boss_laugh.mp3')
          .then(res => (res.ok ? res.arrayBuffer() : null))
          .then(buf => {
            if (buf) {
              this.muscularBossLaughRawBuffer = buf;
              this.decodeMuscularBossLaughBuffer();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore preload errors
    }
  }

  private decodeMuscularBossLaughBuffer() {
    if (!this.ctx || !this.muscularBossLaughRawBuffer || this.muscularBossLaughAudioBuffer || this.muscularBossLaughDecoding) return;
    this.muscularBossLaughDecoding = true;
    try {
      this.ctx.decodeAudioData(
        this.muscularBossLaughRawBuffer.slice(0),
        decoded => {
          this.muscularBossLaughAudioBuffer = decoded;
          this.muscularBossLaughDecoding = false;
        },
        () => {
          this.muscularBossLaughDecoding = false;
        }
      );
    } catch {
      this.muscularBossLaughDecoding = false;
    }
  }

  public stopBossSinisterLaugh() {
    if (this.activeMuscularBossLaughHtmlAudio) {
      try {
        this.activeMuscularBossLaughHtmlAudio.pause();
        this.activeMuscularBossLaughHtmlAudio.currentTime = 0;
      } catch {}
      this.activeMuscularBossLaughHtmlAudio = null;
    }
    if (this.muscularBossLaughGain && this.ctx) {
      try {
        const t = this.ctx.currentTime;
        this.muscularBossLaughGain.gain.cancelScheduledValues(t);
        this.muscularBossLaughGain.gain.setTargetAtTime(0, t, 0.04);
      } catch {}
    }
    if (this.muscularBossLaughSource) {
      const src = this.muscularBossLaughSource;
      this.muscularBossLaughSource = null;
      this.muscularBossLaughGain = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }, 90);
    }
  }

  public playBossSinisterLaugh() {
    if (this.isMuted) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['boss_laugh'] || 0) < 900) return;
    this.lastSfxTime['boss_laugh'] = now;

    this.stopBossSinisterLaugh();
    this.initCtx();

    if (this.ctx && this.muscularBossLaughAudioBuffer) {
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.muscularBossLaughAudioBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.18, t);
        src.connect(gain);
        gain.connect(this.getSfxOut());
        src.start(t, 0);
        this.muscularBossLaughSource = src;
        this.muscularBossLaughGain = gain;
        src.onended = () => {
          if (this.muscularBossLaughSource === src) {
            this.muscularBossLaughSource = null;
            this.muscularBossLaughGain = null;
          }
          try {
            src.disconnect();
            gain.disconnect();
          } catch {}
        };
        return;
      } catch {
        // Fallback to HTMLAudioElement below
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const el = this.preloadedHtmlMuscularBossLaugh || new Audio('/assets/audio/muscular_boss_laugh.mp3');
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, this.volume * this.sfxVolume * 1.0));
        el.play().catch(() => {});
        this.activeMuscularBossLaughHtmlAudio = el;
        this.decodeMuscularBossLaughBuffer();
      } catch {}
    }
  }

  public playBossAgonizingScream(intensity: number = 1.0) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['boss_scream'] || 0) < 350) return;
    this.lastSfxTime['boss_scream'] = now;

    try {
      const t = this.ctx.currentTime;
      const dur = 1.25 * Math.max(0.65, intensity);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(165, t);
      osc1.frequency.exponentialRampToValueAtTime(290, t + 0.14);
      osc1.frequency.exponentialRampToValueAtTime(72, t + dur);

      osc2.type = 'square';
      osc2.frequency.setValueAtTime(84, t);
      osc2.frequency.exponentialRampToValueAtTime(138, t + 0.16);
      osc2.frequency.exponentialRampToValueAtTime(42, t + dur);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620, t);
      bp.frequency.exponentialRampToValueAtTime(980, t + 0.18);
      bp.frequency.exponentialRampToValueAtTime(240, t + dur);
      bp.Q.value = 1.5;

      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.46 * intensity, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.005, t + dur);

      osc1.connect(bp);
      osc2.connect(bp);
      bp.connect(gain);
      gain.connect(this.getSfxOut());

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + dur + 0.03);
      osc2.stop(t + dur + 0.03);

      const screamNoise = this.getNoiseBuffer();
      if (screamNoise) {
        const src = this.ctx.createBufferSource();
        src.buffer = screamNoise;
        const nLp = this.ctx.createBiquadFilter();
        nLp.type = 'lowpass';
        nLp.frequency.setValueAtTime(420, t);
        nLp.frequency.exponentialRampToValueAtTime(160, t + dur);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.10 * intensity, t);
        nGain.gain.exponentialRampToValueAtTime(0.003, t + dur);
        src.connect(nLp);
        nLp.connect(nGain);
        nGain.connect(this.getSfxOut());
        this.bindAutoDisconnect(src, nLp, nGain);
        src.start(t);
        src.stop(t + dur + 0.03);
      }
    } catch {}
  }

  public playEarthquakeRumble(durationSec: number = 1.6) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['quake_rumble'] || 0) < 600) return;
    this.lastSfxTime['quake_rumble'] = now;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(48, t);
      osc.frequency.linearRampToValueAtTime(34, t + durationSec);

      sub.type = 'sine';
      sub.frequency.setValueAtTime(32, t);
      sub.frequency.linearRampToValueAtTime(24, t + durationSec);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(140, t);

      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.45, t + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.005, t + durationSec);

      osc.connect(lp);
      sub.connect(lp);
      lp.connect(gain);
      gain.connect(this.getSfxOut());

      osc.start(t);
      sub.start(t);
      osc.stop(t + durationSec + 0.04);
      sub.stop(t + durationSec + 0.04);

      if (this.sharedNoiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.sharedNoiseBuffer;
        const nLp = this.ctx.createBiquadFilter();
        nLp.type = 'lowpass';
        nLp.frequency.setValueAtTime(190, t);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.01, t);
        nGain.gain.linearRampToValueAtTime(0.32, t + 0.15);
        nGain.gain.exponentialRampToValueAtTime(0.005, t + durationSec);
        src.connect(nLp);
        nLp.connect(nGain);
        nGain.connect(this.getSfxOut());
        src.start(t);
        src.stop(t + durationSec + 0.04);
      }
    } catch {}
  }

  public playHeavyPunch() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const now = performance.now();
    if (now - (this.lastSfxTime['heavy_punch'] || 0) < 90) return;
    this.lastSfxTime['heavy_punch'] = now;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      gain.gain.setValueAtTime(0.42, t);
      gain.gain.exponentialRampToValueAtTime(0.006, t + 0.16);
      osc.connect(gain);
      gain.connect(this.getSfxOut());
      osc.start(t);
      osc.stop(t + 0.17);
    } catch {}
  }

  // Synthesizes a realistic distant SUV ignition crank, catch, rev, and drive-away fadeout (Audio only, no visual car)
  public playCarStartAndDriveAway() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // 1. Ignition starter motor cranking (3 rapid starter chugs: 0.00s -> 0.66s)
      for (let i = 0; i < 3; i++) {
        const st = t + i * 0.21;
        const crankOsc = this.ctx.createOscillator();
        const crankWhine = this.ctx.createOscillator();
        const crankGain = this.ctx.createGain();
        crankOsc.type = 'sawtooth';
        crankOsc.frequency.setValueAtTime(68, st);
        crankOsc.frequency.linearRampToValueAtTime(92, st + 0.09);
        crankOsc.frequency.linearRampToValueAtTime(58, st + 0.17);
        crankWhine.type = 'triangle';
        crankWhine.frequency.setValueAtTime(360, st);
        crankWhine.frequency.linearRampToValueAtTime(460, st + 0.11);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(480, st);

        crankGain.gain.setValueAtTime(0.01, st);
        crankGain.gain.linearRampToValueAtTime(0.18, st + 0.05);
        crankGain.gain.exponentialRampToValueAtTime(0.015, st + 0.18);

        crankOsc.connect(lp);
        crankWhine.connect(lp);
        lp.connect(crankGain);
        crankGain.connect(this.getSfxOut());
        crankOsc.start(st);
        crankWhine.start(st);
        crankOsc.stop(st + 0.19);
        crankWhine.stop(st + 0.19);
      }

      // 2. Engine catch -> deep V8 idle -> throttle rev -> Doppler drive-away fade (0.62s -> 3.85s)
      const engStart = t + 0.62;
      const engEnd = t + 3.85;
      const mainOsc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const engFilter = this.ctx.createBiquadFilter();
      const engGain = this.ctx.createGain();

      mainOsc.type = 'sawtooth';
      subOsc.type = 'triangle';

      // RPM contour: catch flare -> idle -> rev up -> shift & speed off into distance
      mainOsc.frequency.setValueAtTime(86, engStart);
      mainOsc.frequency.exponentialRampToValueAtTime(54, engStart + 0.35);
      mainOsc.frequency.setValueAtTime(54, engStart + 0.55);
      mainOsc.frequency.exponentialRampToValueAtTime(128, engStart + 1.25);
      mainOsc.frequency.exponentialRampToValueAtTime(96, engStart + 1.55);
      mainOsc.frequency.exponentialRampToValueAtTime(138, engStart + 2.15);
      mainOsc.frequency.exponentialRampToValueAtTime(78, engEnd);

      subOsc.frequency.setValueAtTime(43, engStart);
      subOsc.frequency.exponentialRampToValueAtTime(27, engStart + 0.35);
      subOsc.frequency.setValueAtTime(27, engStart + 0.55);
      subOsc.frequency.exponentialRampToValueAtTime(64, engStart + 1.25);
      subOsc.frequency.exponentialRampToValueAtTime(48, engStart + 1.55);
      subOsc.frequency.exponentialRampToValueAtTime(69, engStart + 2.15);
      subOsc.frequency.exponentialRampToValueAtTime(39, engEnd);

      engFilter.type = 'lowpass';
      engFilter.frequency.setValueAtTime(340, engStart);
      engFilter.frequency.linearRampToValueAtTime(210, engStart + 0.45);
      engFilter.frequency.linearRampToValueAtTime(560, engStart + 1.25);
      engFilter.frequency.exponentialRampToValueAtTime(135, engEnd);

      engGain.gain.setValueAtTime(0.01, engStart);
      engGain.gain.linearRampToValueAtTime(0.28, engStart + 0.14);
      engGain.gain.setValueAtTime(0.22, engStart + 0.55);
      engGain.gain.linearRampToValueAtTime(0.30, engStart + 1.20);
      engGain.gain.exponentialRampToValueAtTime(0.002, engEnd);

      mainOsc.connect(engFilter);
      subOsc.connect(engFilter);
      engFilter.connect(engGain);
      engGain.connect(this.getSfxOut());

      mainOsc.start(engStart);
      subOsc.start(engStart);
      mainOsc.stop(engEnd + 0.05);
      subOsc.stop(engEnd + 0.05);

      // 3. Gravel/pavement tire roll hiss as SUV accelerates away
      const tireDur = 2.4;
      const tireStart = engStart + 0.65;
      const sr = this.ctx.sampleRate;
      const nBuf = this.ctx.createBuffer(1, Math.floor(sr * tireDur), sr);
      const nData = nBuf.getChannelData(0);
      for (let i = 0; i < nData.length; i++) {
        nData[i] = (Math.random() * 2 - 1) * 0.55;
      }
      const tireSrc = this.ctx.createBufferSource();
      tireSrc.buffer = nBuf;
      const tireBp = this.ctx.createBiquadFilter();
      tireBp.type = 'bandpass';
      tireBp.frequency.setValueAtTime(520, tireStart);
      tireBp.frequency.exponentialRampToValueAtTime(220, tireStart + tireDur);
      tireBp.Q.setValueAtTime(1.1, tireStart);
      const tireGain = this.ctx.createGain();
      tireGain.gain.setValueAtTime(0.005, tireStart);
      tireGain.gain.linearRampToValueAtTime(0.11, tireStart + 0.35);
      tireGain.gain.exponentialRampToValueAtTime(0.001, tireStart + tireDur);

      tireSrc.connect(tireBp);
      tireBp.connect(tireGain);
      tireGain.connect(this.getSfxOut());
      tireSrc.start(tireStart);
      tireSrc.stop(tireStart + tireDur + 0.05);
    } catch {}
  }
}

export const audio = new SoundManager();
