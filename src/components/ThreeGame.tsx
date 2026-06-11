import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Car, CareerMatch } from "../types";
import { Play, RotateCcw, AlertTriangle, FastForward, CloudRain, Sun, Moon, Volume2, VolumeX } from "lucide-react";
import { GlobalAudio } from "../utils/audio";

interface ThreeGameProps {
  selectedCar: Car;
  activeMatch: CareerMatch;
  xp: number;
  coins: number;
  addRewards: (earnedXP: number, earnedCoins: number, earnedDiamonds: number) => void;
  incrementDriftStats: (driftPoints: number) => void;
}

export default function ThreeGame({
  selectedCar,
  activeMatch,
  addRewards,
  incrementDriftStats
}: ThreeGameProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // States
  const [gameState, setGameState] = useState<"ready" | "countdown" | "racing" | "finished">("ready");
  const [countdown, setCountdown] = useState<number>(3);
  const [speed, setSpeed] = useState<number>(0);
  const [driftPoints, setDriftPoints] = useState<number>(0);
  const [driftMultiplier, setDriftMultiplier] = useState<number>(1);
  const [nitroAmount, setNitroAmount] = useState<number>(100);
  const [isBoosting, setIsBoosting] = useState<boolean>(false);
  const [lap, setLap] = useState<number>(1);
  const [position, setPosition] = useState<number>(4); // Out of 4
  const [raceTime, setRaceTime] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [weatherType, setWeatherType] = useState<"Sunny" | "Rainy" | "Night">("Sunny");

  // Physics refs
  const physicsRef = useRef({
    x: 0,
    z: 0,
    heading: 0,
    velocity: 0,
    driftAngle: 0,
    isSliding: false,
    trackProgress: 0, // 0 to 1
    totalDriftPointsThisRace: 0,
    collisionAlert: false,
    nitroActive: false
  });

  // Track path spline mathematically (Closed track loop)
  // We'll create 60 spline points for a complex urban race track
  const trackNodesRef = useRef<THREE.Vector3[]>([]);
  
  // Three.js instances refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const carMeshRef = useRef<THREE.Group | null>(null);
  
  // Opponent AI cars refs
  const aiCarsRef = useRef<Array<{
    mesh: THREE.Group;
    progress: number;
    speed: number;
    color: string;
    carName: string;
    wheelMeshes: THREE.Mesh[];
  }>>([]);

  // Particle systems refs
  const rainSystemRef = useRef<THREE.Points | null>(null);
  const smokeParticlesRef = useRef<THREE.Points | null>(null);
  const smokeGeometryRef = useRef<THREE.BufferGeometry | null>(null);
  const smokeCount = 100;
  const smokeDataRef = useRef<Array<{ pos: THREE.Vector3; life: number; size: number }>>([]);

  // Audio Context synth refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const engineOscRef = useRef<OscillatorNode | null>(null);
  const engineGainRef = useRef<GainNode | null>(null);
  const screechNoiseRef = useRef<AudioWorkletNode | ScriptProcessorNode | null>(null);
  const screechGainRef = useRef<GainNode | null>(null);
  
  // Timing refs
  const animationFrameId = useRef<number | null>(null);
  const timerIntervalId = useRef<any>(null);

  // Keyboard controls
  const keysRef = useRef<{
    w: boolean;
    s: boolean;
    a: boolean;
    d: boolean;
    space: boolean;
    shift: boolean;
  }>({
    w: false,
    s: false,
    a: false,
    d: false,
    space: false,
    shift: false
  });

  // Initialize weather when activeMatch changes
  useEffect(() => {
    if (activeMatch.weather === "Yomg'irli") {
      setWeatherType("Rainy");
    } else if (activeMatch.weather === "Kechki" || activeMatch.weather === "Tungi Yomg'ir") {
      setWeatherType("Night");
    } else {
      setWeatherType("Sunny");
    }
  }, [activeMatch]);

  // Audio Synthesizer Engine
  const startAudioSynth = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // 1. Engine sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(60, ctx.currentTime);
      
      // Filter for deep rumble
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(250, ctx.currentTime);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(0);

      engineOscRef.current = osc;
      engineGainRef.current = gain;

      // 2. Screech sound generator (Noise)
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const screechFilter = ctx.createBiquadFilter();
      screechFilter.type = "bandpass";
      screechFilter.frequency.setValueAtTime(1200, ctx.currentTime);
      screechFilter.Q.setValueAtTime(2.0, ctx.currentTime);

      const screechGain = ctx.createGain();
      screechGain.gain.setValueAtTime(0, ctx.currentTime);

      whiteNoise.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(ctx.destination);
      whiteNoise.start(0);

      screechGainRef.current = screechGain;
    } catch (e) {
      console.warn("Web Audio not allowed or initiated before interaction.", e);
    }
  };

  const updateAudioSynth = (currentSpeed: number, accelerated: boolean, sliding: boolean, boosting: boolean) => {
    // Lazy initialize Global Audio Engine on user start key triggers
    if (soundEnabled) {
      GlobalAudio.init();
      GlobalAudio.setEnabled(true);
      GlobalAudio.setCarSynth(currentSpeed, accelerated, sliding, boosting);
    } else {
      GlobalAudio.setEnabled(false);
    }

    if (!audioCtxRef.current) return;
    
    // Fallback internal oscillator pitch shifts
    if (engineOscRef.current) {
      const baseFreq = 50;
      const speedPct = currentSpeed / 300;
      const t = accelerated ? 0.3 : 0.0;
      const targetFreq = baseFreq + speedPct * 200 + (t * 80) + (boosting ? 80 : 0);
      engineOscRef.current.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.currentTime, 0.1);
    }

    // Fallback internal volume scaling
    if (engineGainRef.current) {
      const targetVol = soundEnabled ? (0.05 + (accelerated ? 0.08 : 0.02) + (boosting ? 0.05 : 0)) : 0;
      engineGainRef.current.gain.setTargetAtTime(targetVol, audioCtxRef.current.currentTime, 0.15);
    }

    // Fallback internal Tire Screech volume
    if (screechGainRef.current) {
      const targetVol = (sliding && currentSpeed > 40 && soundEnabled) ? 0.07 : 0;
      screechGainRef.current.gain.setTargetAtTime(targetVol, audioCtxRef.current.currentTime, 0.08);
    }
  };

  const stopAudioSynth = () => {
    try {
      if (engineOscRef.current) engineOscRef.current.stop();
      if (audioCtxRef.current) audioCtxRef.current.close();
    } catch(e){}
    engineOscRef.current = null;
    audioCtxRef.current = null;
  };

  // Keyboard Event registration
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") keysRef.current.w = true;
      if (k === "s" || e.key === "ArrowDown") keysRef.current.s = true;
      if (k === "a" || e.key === "ArrowLeft") keysRef.current.a = true;
      if (k === "d" || e.key === "ArrowRight") keysRef.current.d = true;
      if (e.key === " ") keysRef.current.space = true;
      if (e.key === "Shift") keysRef.current.shift = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") keysRef.current.w = false;
      if (k === "s" || e.key === "ArrowDown") keysRef.current.s = false;
      if (k === "a" || e.key === "ArrowLeft") keysRef.current.a = false;
      if (k === "d" || e.key === "ArrowRight") keysRef.current.d = false;
      if (e.key === " ") keysRef.current.space = false;
      if (e.key === "Shift") keysRef.current.shift = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Set up 3D Spline coordinates for the circuit
  const generateTrackSpline = () => {
    const nodes: THREE.Vector3[] = [];
    const count = 75;
    const radiusX = 140;
    const radiusZ = 95;

    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2;
      // Add natural curves, straightaways and twists
      const x = radiusX * Math.cos(theta) + Math.sin(3 * theta) * 22 + Math.cos(5 * theta) * 5;
      const z = radiusZ * Math.sin(theta) + Math.cos(2 * theta) * 18 + Math.sin(4 * theta) * 4;
      
      // Track elevated hill sequences
      const y = Math.sin(theta * 3) * 6 + Math.cos(theta) * 2;

      nodes.push(new THREE.Vector3(x, y, z));
    }
    trackNodesRef.current = nodes;
  };

  // Helper: Get point on track close to path progress (0.0 to 1.0)
  const getTrackPointAt = (t: number): THREE.Vector3 => {
    const nodes = trackNodesRef.current;
    if (nodes.length === 0) return new THREE.Vector3(0, 0, 0);
    
    // Handle wrap around
    let progress = t % 1.0;
    if (progress < 0) progress += 1.0;

    const indexReal = progress * nodes.length;
    const indexLow = Math.floor(indexReal) % nodes.length;
    const indexHigh = (indexLow + 1) % nodes.length;
    const fraction = indexReal - Math.floor(indexReal);

    const point = new THREE.Vector3();
    point.lerpVectors(nodes[indexLow], nodes[indexHigh], fraction);
    return point;
  };

  // Helper: Get track tangent heading angle
  const getTrackHeadingAt = (t: number): number => {
    const p1 = getTrackPointAt(t);
    const p2 = getTrackPointAt(t + 0.005);
    const diff = new THREE.Vector3().subVectors(p2, p1);
    return Math.atan2(diff.x, diff.z);
  };

  // Setup Three.js Engine
  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Build Spline
    generateTrackSpline();

    // 2. Initialize Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Apply background colors depending on Day/Night/Weather state
    let skyColor = 0x070b19; // Night Mode default
    let fogColor = 0x05070f;
    if (weatherType === "Sunny") {
      skyColor = 0x1e3a8a; // Bright Blue Sky
      fogColor = 0xbfdbfe;
    } else if (weatherType === "Rainy") {
      skyColor = 0x475569; // Slate Gray Rain Sky
      fogColor = 0x334155;
    }
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(fogColor, 0.0035);

    // 3. Initialize Camera
    const camera = new THREE.PerspectiveCamera(
      55,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    cameraRef.current = camera;

    // 4. Initialize Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Clear out old container children
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 5. Lighting Configures
    const ambientLight = new THREE.AmbientLight(0xffffff, weatherType === "Sunny" ? 0.7 : weatherType === "Rainy" ? 0.35 : 0.15);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff8eb, weatherType === "Sunny" ? 1.5 : 0.4);
    sunLight.position.set(100, 200, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    // Night/Sunset Street neon glows (ambient additions)
    if (weatherType === "Night" || weatherType === "Rainy") {
      const cityGlow = new THREE.DirectionalLight(0x4f46e5, 0.3);
      cityGlow.position.set(-100, 80, -50);
      scene.add(cityGlow);
    }

    // 6. Racetrack 3D Geometry
    const roadWidth = 13;
    const trackPoints = trackNodesRef.current;
    
    // Construct continuous tarmac strip using Extrude or custom triangulation
    // To make it 100% stable and fast, we build it from segments
    const trackGroup = new THREE.Group();
    scene.add(trackGroup);

    const roadMaterial = new THREE.MeshStandardMaterial({
      color: weatherType === "Rainy" ? 0x181a20 : 0x22252a,
      roughness: weatherType === "Rainy" ? 0.08 : 0.65,
      metalness: 0.1,
      bumpScale: 0.05
    });

    const curbMaterialRed = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
    const curbMaterialWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const yellowLineMaterial = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    for (let i = 0; i < trackPoints.length; i++) {
      const p1 = trackPoints[i];
      const p2 = trackPoints[(i + 1) % trackPoints.length];

      // Tangent vector
      const forward = new THREE.Vector3().subVectors(p2, p1).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(forward, up).normalize();

      // Road segment mesh
      const segmentGeom = new THREE.PlaneGeometry(roadWidth, p1.distanceTo(p2));
      const segmentMesh = new THREE.Mesh(segmentGeom, roadMaterial);
      
      // Position at average midpoint
      const midpoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      segmentMesh.position.copy(midpoint);

      // Rotate to match direction
      segmentMesh.lookAt(new THREE.Vector3().addVectors(midpoint, up));
      
      // Rotate perpendicular flat
      segmentMesh.rotation.x = Math.PI / 2;
      
      const angle = Math.atan2(forward.x, forward.z);
      segmentMesh.rotation.z = -angle;

      segmentMesh.receiveShadow = true;
      trackGroup.add(segmentMesh);

      // Add Red/White Curbs on left and right borders of the tarmac
      const curbWidth = 0.8;
      const curbHeight = 0.15;
      const curbGeom = new THREE.BoxGeometry(curbWidth, curbHeight, p1.distanceTo(p2));
      const mat = (i % 2 === 0) ? curbMaterialRed : curbMaterialWhite;

      // Left Curb
      const curbL = new THREE.Mesh(curbGeom, mat);
      curbL.position.copy(midpoint).add(right.clone().multiplyScalar(-roadWidth/2 - curbWidth/2));
      curbL.rotation.y = angle;
      curbL.castShadow = true;
      trackGroup.add(curbL);

      // Right Curb
      const curbR = new THREE.Mesh(curbGeom, mat);
      curbR.position.copy(midpoint).add(right.clone().multiplyScalar(roadWidth/2 + curbWidth/2));
      curbR.rotation.y = angle;
      curbR.castShadow = true;
      trackGroup.add(curbR);

      // Add central dashed Yellow dividing line
      if (i % 3 === 0) {
        const lineGeom = new THREE.PlaneGeometry(0.2, 2);
        const lineMesh = new THREE.Mesh(lineGeom, yellowLineMaterial);
        lineMesh.position.copy(midpoint).add(new THREE.Vector3(0, 0.02, 0));
        lineMesh.rotation.x = -Math.PI / 2;
        lineMesh.rotation.z = -angle;
        trackGroup.add(lineMesh);
      }
    }

    // 7. Render City Skyscrapers, Obstacles & Ambient Neon Arches in the outer scene
    const cityGroup = new THREE.Group();
    scene.add(cityGroup);

    // Add neon light arches over specific segments of the track for visual aesthetic
    for (let s = 10; s < trackPoints.length; s += 18) {
      const p = trackPoints[s];
      const heading = getTrackHeadingAt(s / trackPoints.length);
      const rightVec = new THREE.Vector3(Math.cos(heading), 0, -Math.sin(heading)).normalize();

      // Arc columns
      const columnGeom = new THREE.CylinderGeometry(0.3, 0.3, 16, 8);
      const columnMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.8, roughness: 0.2 });
      
      const colL = new THREE.Mesh(columnGeom, columnMat);
      colL.position.copy(p).add(rightVec.clone().multiplyScalar(-roadWidth/2 - 1)).add(new THREE.Vector3(0, 8, 0));
      cityGroup.add(colL);

      const colR = new THREE.Mesh(columnGeom, columnMat);
      colR.position.copy(p).add(rightVec.clone().multiplyScalar(roadWidth/2 + 1)).add(new THREE.Vector3(0, 8, 0));
      cityGroup.add(colR);

      // Neon horizontal bar glowing
      const barGeom = new THREE.BoxGeometry(roadWidth + 3, 0.6, 0.6);
      const neonColors = [0xec4899, 0x06b6d4, 0x10b981, 0xa855f7];
      const selectedNeon = neonColors[Math.floor(Math.random() * neonColors.length)];
      const barMat = new THREE.MeshBasicMaterial({ color: selectedNeon });
      const bar = new THREE.Mesh(barGeom, barMat);
      bar.position.copy(p).add(new THREE.Vector3(0, 16, 0));
      bar.rotation.y = heading + Math.PI / 2;
      cityGroup.add(bar);
    }

    // Render 50 simple ambient buildings surrounding the skyline
    for (let c = 0; c < 60; c++) {
      const angle = (c / 60) * Math.PI * 2;
      const dist = 180 + Math.random() * 95;
      const bX = Math.cos(angle) * dist + (Math.random() * 30 - 15);
      const bZ = Math.sin(angle) * dist + (Math.random() * 30 - 15);

      // High skyscrapers height
      const height = 40 + Math.random() * 120;
      const width = 18 + Math.random() * 18;
      const buildGeom = new THREE.BoxGeometry(width, height, width);
      
      // Dark Neon themed buildings
      const neonColors = [0x312e81, 0x111827, 0x0f172a, 0x110c22];
      const buildMat = new THREE.MeshStandardMaterial({
        color: neonColors[Math.floor(Math.random() * neonColors.length)],
        roughness: 0.4,
        metalness: 0.9
      });

      const building = new THREE.Mesh(buildGeom, buildMat);
      building.position.set(bX, height / 2 - 5, bZ);
      building.castShadow = true;
      building.receiveShadow = true;
      cityGroup.add(building);

      // Add a small neon emissive window pattern to building facades
      if (Math.random() > 0.4) {
        const windowColor = [0xef4444, 0x3b82f6, 0x06b6d4, 0x10b981, 0xfacc15][Math.floor(Math.random() * 5)];
        const windowGeom = new THREE.BoxGeometry(width + 0.2, height * 0.7, 1);
        const windowMat = new THREE.MeshBasicMaterial({ color: windowColor });
        const windows = new THREE.Mesh(windowGeom, windowMat);
        windows.position.set(bX, height / 2 - 5, bZ + (width / 2) * (Math.random() > 0.5 ? 1 : -1));
        windows.scale.set(0.9, 0.8, 0.3);
        cityGroup.add(windows);
      }
    }

    // 8. Generate Procedural player Car
    const playerGroup = new THREE.Group();
    scene.add(playerGroup);
    carMeshRef.current = playerGroup;

    // Body (Scaling height of SUVs vs sleek sports cars to make them feel authentic!)
    const hScale = (selectedCar.height || 1.25) / 1.25;
    const isSUV = (selectedCar.height || 1.25) > 1.5;
    
    const bodyH = 0.65 * hScale;
    const cabinH = 0.45 * hScale;
    
    const carColor = new THREE.Color(selectedCar.color);
    // For boxy G-wagen style, let's keep cabin slightly wider/blockier
    const cabinW = isSUV ? selectedCar.width * 0.92 : selectedCar.width * 0.85;
    const cabinL = isSUV ? selectedCar.length * 0.65 : selectedCar.length * 0.5;

    const bodyGeometry = new THREE.BoxGeometry(selectedCar.width, bodyH, selectedCar.length);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: carColor,
      roughness: 0.1,
      metalness: 0.8
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.4;
    bodyMesh.castShadow = true;
    playerGroup.add(bodyMesh);

    // Compact Cabin
    const cabinGeom = new THREE.BoxGeometry(cabinW, cabinH, cabinL);
    const cabinMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.1,
      metalness: 0.95
    });
    const cabinMesh = new THREE.Mesh(cabinGeom, cabinMat);
    // Position vertically sit on body mesh top surface
    const cabinY = 0.4 + (bodyH / 2) + (cabinH / 2) - 0.07;
    cabinMesh.position.set(0, cabinY, -0.15);
    cabinMesh.castShadow = true;
    playerGroup.add(cabinMesh);

    // Front Windshield lights / Glowing glass visual
    const shieldGeom = new THREE.PlaneGeometry(selectedCar.width * 0.75, 0.35 * hScale);
    const shieldMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide });
    const shieldMesh = new THREE.Mesh(shieldGeom, shieldMat);
    shieldMesh.position.set(0, cabinY - 0.05, selectedCar.length * 0.25 + 0.01);
    shieldMesh.rotation.x = isSUV ? -Math.PI / 6 : -Math.PI / 4; // SUV has more upright windshield
    playerGroup.add(shieldMesh);

    // Spoiler wings
    if (selectedCar.bodyParts?.spoiler) {
      const spoilerColorMat = new THREE.MeshStandardMaterial({ color: selectedCar.spoilerColor || "#000", roughness: 0.2 });
      
      // Dual legs
      const legGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6);
      const legL = new THREE.Mesh(legGeom, spoilerColorMat);
      legL.position.set(-selectedCar.width * 0.35, 0.8, -selectedCar.length * 0.45);
      playerGroup.add(legL);

      const legR = legL.clone();
      legR.position.x = selectedCar.width * 0.35;
      playerGroup.add(legR);

      // Top wing plate
      const plateGeom = new THREE.BoxGeometry(selectedCar.width * 1.05, 0.07, 0.38);
      const wingPlate = new THREE.Mesh(plateGeom, spoilerColorMat);
      wingPlate.position.set(0, 1.0, -selectedCar.length * 0.45);
      playerGroup.add(wingPlate);
    }

    // 4 Wheels
    const tireGeom = new THREE.CylinderGeometry(0.4, 0.4, 0.35, 12);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 });
    const wheelPositions = [
      { x: -selectedCar.width * 0.52, z: selectedCar.length * 0.28 }, // FL
      { x: selectedCar.width * 0.52, z: selectedCar.length * 0.28 },  // FR
      { x: -selectedCar.width * 0.52, z: -selectedCar.length * 0.28 }, // RL
      { x: selectedCar.width * 0.52, z: -selectedCar.length * 0.28 }   // RR
    ];

    const wheelMeshes: THREE.Mesh[] = [];
    wheelPositions.forEach((pos, idx) => {
      const wheel = new THREE.Mesh(tireGeom, tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(pos.x, 0.4, pos.z);
      wheel.castShadow = true;
      playerGroup.add(wheel);
      wheelMeshes.push(wheel);
    });

    // Dual tail exhaust flame meshes that scale with Nitrous usage
    const flameGeom = new THREE.CylinderGeometry(0, 0.18, 1.2, 8);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0 }); // Hide initially
    
    const flameL = new THREE.Mesh(flameGeom, flameMat);
    flameL.rotation.x = -Math.PI / 2;
    flameL.position.set(-0.4, 0.3, -selectedCar.length * 0.51);
    playerGroup.add(flameL);

    const flameR = flameL.clone();
    flameR.position.x = 0.4;
    playerGroup.add(flameR);

    // Car Headlights glow Spotlight
    const headlightSpotL = new THREE.SpotLight(0xfffacc, 10, 45, Math.PI / 5, 0.5, 1);
    headlightSpotL.position.set(-0.6, 0.35, selectedCar.length/2);
    const headTargetL = new THREE.Object3D();
    headTargetL.position.set(-0.6, 0.2, selectedCar.length/2 + 20);
    playerGroup.add(headlightSpotL);
    playerGroup.add(headTargetL);
    headlightSpotL.target = headTargetL;

    const headlightSpotR = headlightSpotL.clone();
    headlightSpotR.position.x = 0.6;
    const headTargetR = new THREE.Object3D();
    headTargetR.position.set(0.6, 0.2, selectedCar.length/2 + 20);
    playerGroup.add(headlightSpotR);
    playerGroup.add(headTargetR);
    headlightSpotR.target = headTargetR;

    // Set headlight visibility on/off depending on weather (Night maps)
    const isNight = weatherType === "Night";
    headlightSpotL.visible = isNight;
    headlightSpotR.visible = isNight;

    // Set player starting physics coordinates
    const startingPoint = getTrackPointAt(0);
    physicsRef.current.x = startingPoint.x;
    physicsRef.current.z = startingPoint.z;
    physicsRef.current.heading = getTrackHeadingAt(0);
    playerGroup.position.copy(startingPoint);

    // 9. Opponent AI Cars (3 competitor cars)
    const aiColors = ["#ec4899", "#10b981", "#eab308"];
    const aiNames = ["Shadow Racer", "Cyber Phantom", "Void Striker"];
    aiCarsRef.current = [];

    for (let a = 0; a < 3; a++) {
      const aiGroup = new THREE.Group();
      scene.add(aiGroup);

      // AI procedural chassis
      const aiColorObj = new THREE.Color(aiColors[a]);
      const aiBodyGeom = new THREE.BoxGeometry(1.82, 0.62, 4.4);
      const aiBodyMat = new THREE.MeshStandardMaterial({ color: aiColorObj, roughness: 0.12, metalness: 0.85 });
      const aiBodyMesh = new THREE.Mesh(aiBodyGeom, aiBodyMat);
      aiBodyMesh.position.y = 0.4;
      aiBodyMesh.castShadow = true;
      aiGroup.add(aiBodyMesh);

      // AI Cockpit
      const aiCockpitGeom = new THREE.BoxGeometry(1.5, 0.44, 2.2);
      const aiCockpitMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.1 });
      const aiCockpitMesh = new THREE.Mesh(aiCockpitGeom, aiCockpitMat);
      aiCockpitMesh.position.set(0, 0.86, -0.2);
      aiCockpitMesh.castShadow = true;
      aiGroup.add(aiCockpitMesh);

      // AI wheels array
      const aiWheelMeshes: THREE.Mesh[] = [];
      const aiWheelPos = [
        { x: -0.96, z: 1.2 }, { x: 0.96, z: 1.2 },
        { x: -0.96, z: -1.2 }, { x: 0.96, z: -1.2 }
      ];
      aiWheelPos.forEach((wPos) => {
        const whM = new THREE.Mesh(tireGeom, tireMat);
        whM.rotation.z = Math.PI / 2;
        whM.position.set(wPos.x, 0.4, wPos.z);
        aiGroup.add(whM);
        aiWheelMeshes.push(whM);
      });

      // Starting positions slightly staggered behind player
      const aiStartingProgress = 0.992 - (a * 0.004);
      const startP = getTrackPointAt(aiStartingProgress);
      aiGroup.position.copy(startP);
      aiGroup.rotation.y = getTrackHeadingAt(aiStartingProgress);

      aiCarsRef.current.push({
        mesh: aiGroup,
        progress: aiStartingProgress,
        speed: (0.13 + Math.random() * 0.03) * activeMatch.aiSpeed, // AI speed scaling
        color: aiColors[a],
        carName: aiNames[a],
        wheelMeshes: aiWheelMeshes
      });
    }

    // 10. Atmospheric Weather Particle systems
    if (weatherType === "Rainy") {
      const rainCount = 4000;
      const rainGeometry = new THREE.BufferGeometry();
      const rainPositions = new Float32Array(rainCount * 3);

      for (let r = 0; r < rainCount * 3; r += 3) {
        rainPositions[r] = Math.random() * 320 - 160;
        rainPositions[r + 1] = Math.random() * 80;
        rainPositions[r + 2] = Math.random() * 320 - 160;
      }

      rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
      const rainMaterial = new THREE.PointsMaterial({
        color: 0x94a3b8,
        size: 0.12,
        transparent: true,
        opacity: 0.65
      });

      const rainParticles = new THREE.Points(rainGeometry, rainMaterial);
      scene.add(rainParticles);
      rainSystemRef.current = rainParticles;
    }

    // 11. Drift Exhaust Smoke simulation
    const sGeometry = new THREE.BufferGeometry();
    const sPositions = new Float32Array(smokeCount * 3);
    for (let sm = 0; sm < smokeCount * 3; sm++) {
      sPositions[sm] = 0;
    }
    sGeometry.setAttribute("position", new THREE.BufferAttribute(sPositions, 3));
    const sMaterial = new THREE.PointsMaterial({
      color: 0xdddddd,
      size: 0.45,
      transparent: true,
      opacity: 0.35
    });
    const smokePoints = new THREE.Points(sGeometry, sMaterial);
    scene.add(smokePoints);
    smokeParticlesRef.current = smokePoints;
    smokeGeometryRef.current = sGeometry;

    // Reset list state
    smokeDataRef.current = [];
    for (let sd = 0; sd < smokeCount; sd++) {
      smokeDataRef.current.push({
        pos: new THREE.Vector3(0, -99, 0),
        life: 0,
        size: 0.4
      });
    }

    // 12. Handle viewport resize
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      stopAudioSynth();
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, [selectedCar, activeMatch, weatherType]);

  // Main Loop logic (Physics, AI, camera update, particle animations)
  useEffect(() => {
    let lastTime = performance.now();

    const updatePhysicsLoop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (!sceneRef.current || !cameraRef.current || !rendererRef.current || !carMeshRef.current) {
        animationFrameId.current = requestAnimationFrame(updatePhysicsLoop);
        return;
      }

      // 1. Weather and environment animations (Rain droplets)
      if (rainSystemRef.current) {
        const positions = rainSystemRef.current.geometry.attributes.position.array as Float32Array;
        for (let ri = 1; ri < positions.length; ri += 3) {
          positions[ri] -= 42 * dt; // Fall downward rapidly
          if (positions[ri] < 0) {
            positions[ri] = 70; // Reset height
          }
        }
        rainSystemRef.current.geometry.attributes.position.needsUpdate = true;
      }

      // Drift Smoke particles emitter
      if (smokeParticlesRef.current && smokeGeometryRef.current) {
        const sPositions = smokeGeometryRef.current.attributes.position.array as Float32Array;
        
        // Spawn fresh smoke when drifting
        const isCurrentlyDrifting = physicsRef.current.isSliding && Math.abs(physicsRef.current.velocity) > 12;
        if (isCurrentlyDrifting) {
          const spawnIndex = Math.floor(Math.random() * smokeCount);
          smokeDataRef.current[spawnIndex] = {
            pos: new THREE.Vector3(
              physicsRef.current.x + (Math.random() * 0.4 - 0.2),
              0.2,
              physicsRef.current.z + (Math.random() * 0.4 - 0.2)
            ),
            life: 1.0,
            size: 0.3 + Math.random() * 0.4
          };
        }

        // Animate particles
        for (let sd = 0; sd < smokeCount; sd++) {
          const sObj = smokeDataRef.current[sd];
          if (sObj.life > 0) {
            sObj.life -= dt * 2.2;
            sObj.pos.y += dt * 0.5; // Rise sekin
            sPositions[sd * 3] = sObj.pos.x;
            sPositions[sd * 3 + 1] = sObj.pos.y;
            sPositions[sd * 3 + 2] = sObj.pos.z;
          } else {
            sPositions[sd * 3 + 1] = -99; // hide
          }
        }
        smokeGeometryRef.current.attributes.position.needsUpdate = true;
      }

      // 2. Playable Game State Physics Integration
      if (gameState === "racing") {
        const p = physicsRef.current;
        const carStats = selectedCar.stats;

        // Tune dynamic parameters according to Upgrades (Stats level multiplier boosts)
        const engineLvl = selectedCar.upgrades.engine;
        const tiresLvl = selectedCar.upgrades.handling;
        const driftLvl = selectedCar.upgrades.turbo;
        const boostLvl = selectedCar.upgrades.nitro;

        const maxSp = (carStats.speed * 18) + (engineLvl * 10); // Ultimate Speed scale in km/h 
        const handlingRate = (carStats.handling * 0.35) + (tiresLvl * 0.1);
        const gripFactor = 0.94 + (tiresLvl * 0.015); // Upgraded tyres hold asphalt tight
        const driftSlideCoeff = 0.35 - (driftLvl * 0.04); // slide slickness
        
        // Input modifiers
        const accelerated = keysRef.current.w;
        const braked = keysRef.current.s;
        const turningLeft = keysRef.current.a;
        const turningRight = keysRef.current.d;
        const handbrake = keysRef.current.space;
        const wantsBoost = keysRef.current.shift;

        // Nitro Booster Activation
        let boostMultiplier = 1.0;
        if (wantsBoost && nitroAmount > 5) {
          physicsRef.current.nitroActive = true;
          setNitroAmount((n) => Math.max(0, n - dt * 40));
          boostMultiplier = 1.6 + (boostLvl * 0.12);
          setIsBoosting(true);
          
          // Exhaust fire feedback visual effect scale-up
          if (carMeshRef.current) {
            carMeshRef.current.children.forEach((child) => {
              if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial && (child.material.color.getHex() === 0x06b6d4 || child.material.color.getHex() === 0x06b6d4)) {
                child.material.opacity = 1.0;
                child.scale.set(1.1, 1 + Math.sin(now * 0.08) * 0.4, 1.1);
              }
            });
          }
        } else {
          physicsRef.current.nitroActive = false;
          setIsBoosting(false);
          // Recover nitro slowly
          if (nitroAmount < 100) {
            setNitroAmount((n) => Math.min(100, n + dt * 6));
          }
          // Turn off flamer meshes opacity smoothly
          if (carMeshRef.current) {
            carMeshRef.current.children.forEach((child) => {
              if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial && (child.material.color.getHex() === 0x06b6d4)) {
                child.material.opacity = 0;
              }
            });
          }
        }

        // Apply Forces (Friction + Drive acceleration)
        let traction = gripFactor;
        if (handbrake && Math.abs(p.velocity) > 20) {
          p.isSliding = true;
          traction = driftSlideCoeff; // Reduce sideways friction dramatically to initiate high-drift
        } else {
          p.isSliding = false;
        }

        // Steer angle delta rotation
        if (turningLeft) {
          const steerMult = p.isSliding ? 1.6 : 1.0;
          p.heading += handlingRate * steerMult * dt * (p.velocity < 40 ? p.velocity / 40 : 1);
        }
        if (turningRight) {
          const steerMult = p.isSliding ? 1.6 : 1.0;
          p.heading -= handlingRate * steerMult * dt * (p.velocity < 40 ? p.velocity / 40 : 1);
        }

        // Throttle / Brake
        if (accelerated) {
          const accelRate = 42 * boostMultiplier;
          p.velocity += accelRate * dt;
        } else if (braked) {
          p.velocity -= 75 * dt;
        } else {
          // Rolling resistance
          p.velocity -= 15 * dt;
        }

        // Weather slippery modifier
        if (weatherType === "Rainy") {
          p.velocity -= 4 * dt; // slightly more resistance
          traction *= 0.82; // Rainy road slide coefficient
        }

        // Clamp speed limit bounds
        const absoluteMaxKMH = maxSp * boostMultiplier;
        const maxVelocityMPS = absoluteMaxKMH / 3.6;
        const minVelocityMPS = -35 / 3.6; // Reverse speed cap
        p.velocity = Math.max(minVelocityMPS, Math.min(maxVelocityMPS, p.velocity));

        // Slide drift side angle delta
        if (p.isSliding) {
          const slideHeading = turningLeft ? 0.35 : turningRight ? -0.35 : 0;
          p.driftAngle = THREE.MathUtils.lerp(p.driftAngle, slideHeading, 0.1);
          
          // Allocate real drift score
          const rewardFactor = Math.floor(Math.abs(p.velocity) * 0.12 * driftMultiplier);
          if (rewardFactor > 0) {
            setDriftPoints((prev) => prev + rewardFactor);
            p.totalDriftPointsThisRace += rewardFactor;
            // Elevate multiplier on extreme drift streaks
            setDriftMultiplier((dm) => Math.min(6, dm + 0.005));
          }
        } else {
          p.driftAngle = THREE.MathUtils.lerp(p.driftAngle, 0, 0.18);
          // Slowly decay multiplier when straight
          setDriftMultiplier((dm) => Math.max(1, dm - dt * 2));
        }

        // Velocity forward vector with drift-slide offsets
        const effectiveHeading = p.heading + p.driftAngle;
        const fwdX = Math.sin(effectiveHeading);
        const fwdZ = Math.cos(effectiveHeading);

        p.x += fwdX * p.velocity * dt;
        p.z += fwdZ * p.velocity * dt;

        // Match Elevation spline surface heights dynamically
        const currentTrackingPct = p.trackProgress;
        const trackPt = getTrackPointAt(currentTrackingPct);
        
        // Find closest point to track for bounds collision checking
        let closestDist = 9999;
        let bestProgress = 0;
        
        // Sample track intervals near progress
        for (let check = -5; check <= 5; check++) {
          const testProg = (currentTrackingPct + check * 0.005 + 1.0) % 1.0;
          const testPt = getTrackPointAt(testProg);
          const distance = testPt.distanceTo(new THREE.Vector3(p.x, testPt.y, p.z));
          if (distance < closestDist) {
            closestDist = distance;
            bestProgress = testProg;
          }
        }

        // Update exact track progress
        p.trackProgress = bestProgress;

        // If player goes off track boundaries visual warning alert & penalty
        if (closestDist > 9.0) { // Off Track borders! (grass lands)
          p.velocity -= 55 * dt; // Extreme friction slowdown
          p.collisionAlert = true;
        } else {
          p.collisionAlert = false;
        }

        // Keep car glued onto spline Y coordinate
        const currentSurfaceHeight = getTrackPointAt(bestProgress).y;
        
        // Update player car position/rotation meshes
        carMeshRef.current.position.set(p.x, currentSurfaceHeight, p.z);
        carMeshRef.current.rotation.y = p.heading;
        carMeshRef.current.rotation.z = -p.driftAngle * 0.8; // body lean

        // Wheel visual spinning and steering left/right
        const forwardSpeedFactor = p.velocity * dt * 2.5;
        carMeshRef.current.children.forEach((child, idx) => {
          if (child instanceof THREE.Mesh && child.geometry instanceof THREE.CylinderGeometry) {
            // Spin all tyres
            child.rotation.x += forwardSpeedFactor;

            // Turn Front wheels FL (index 0) and FR (index 1) to match steering input
            if (idx === 3 || idx === 4) { // Based on render creation list indices
              const targetTurn = turningLeft ? 0.45 : turningRight ? -0.45 : 0;
              child.rotation.y = THREE.MathUtils.lerp(child.rotation.y, targetTurn, 0.2);
            }
          }
        });

        // Speed state readout
        const formattedSpeed = Math.floor(Math.abs(p.velocity) * 3.6);
        setSpeed(formattedSpeed);

        // Lap Tracker checking (when progress loops past finish line at 0.0 / 1.0 boundary)
        const currentProg = p.trackProgress;
        // Simple logic: if progress jumps from 0.95+ to <0.05 player completed a lap
        const prevProg = useRefProgress.current;
        if (prevProg > 0.93 && currentProg < 0.07) {
          if (lap < activeMatch.laps) {
            setLap((l) => l + 1);
          } else {
            // Race Completed!
            setGameState("finished");
            stopAudioSynth();
            const isWin = position === 1;
            
            // payout coins & diamonds & xp
            const rewardCoins = isWin ? activeMatch.reward : Math.floor(activeMatch.reward * 0.38);
            const rewardXP = isWin ? 500 : 150;
            const rewardDiamonds = isWin ? activeMatch.diamondReward : Math.max(1, Math.floor(activeMatch.diamondReward * 0.3));
            
            addRewards(rewardXP, rewardCoins, rewardDiamonds);
            incrementDriftStats(Math.floor(p.totalDriftPointsThisRace));

            // Trigger Global Web Audio victory & defeat fanfares!
            if (isWin) {
              GlobalAudio.playVictoryTheme();
            } else {
              GlobalAudio.playDefeatTheme();
            }
          }
        }
        useRefProgress.current = currentProg;

        // 3. Move 3 opponent AI cars
        const playerProgress = p.trackProgress;
        let activePos = 1;

        aiCarsRef.current.forEach((ai) => {
          // Progress AI sekin along spline loop
          ai.progress += ai.speed * dt * 0.05; // speed pacing factor
          if (ai.progress >= 1.0) ai.progress -= 1.0;

          const aiPt = getTrackPointAt(ai.progress);
          const aiHeading = getTrackHeadingAt(ai.progress);

          // Update AI meshes positions
          ai.mesh.position.copy(aiPt);
          ai.mesh.rotation.y = aiHeading;

          // Spin AI wheels
          ai.wheelMeshes.forEach((w) => {
            w.rotation.x += 18 * dt;
          });

          // Determine relative standing (AI in front or behind player)
          // Since progress is fractional circular, normalize distances
          let pDiff = playerProgress - ai.progress;
          if (pDiff < -0.5) pDiff += 1.0;
          if (pDiff > 0.5) pDiff -= 1.0;

          if (pDiff < 0) {
            activePos++; // AI progress is further ahead of player
          }
        });
        setPosition(activePos);
      }

      // 4. Smooth Camera following tracking (orbit rig behind player car)
      const playerPos = carMeshRef.current.position;
      const playerHeading = physicsRef.current.heading;

      // Distance parameters
      const camHeight = 4.2;
      const camOffsetDistance = 11.0;

      // Calculate desired lag camera coordinates behind player
      const idealCamX = playerPos.x - Math.sin(playerHeading) * camOffsetDistance;
      const idealCamZ = playerPos.z - Math.cos(playerHeading) * camOffsetDistance;
      const idealCamY = playerPos.y + camHeight;

      cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, idealCamX, 0.18);
      cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, idealCamY, 0.18);
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, idealCamZ, 0.18);

      cameraRef.current.lookAt(new THREE.Vector3(playerPos.x, playerPos.y + 1.1, playerPos.z));

      // Audio engine frequency pitch update
      updateAudioSynth(speed, keysRef.current.w, physicsRef.current.isSliding, physicsRef.current.nitroActive);

      // Render the frame viewport
      rendererRef.current.render(sceneRef.current, cameraRef.current);
      animationFrameId.current = requestAnimationFrame(updatePhysicsLoop);
    };

    animationFrameId.current = requestAnimationFrame(updatePhysicsLoop);
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [gameState, selectedCar, activeMatch, soundEnabled, weatherType, speed, driftMultiplier]);

  // Track progress reference backer
  const useRefProgress = useRef<number>(0);

  // Countdown timer trigger
  const runCountdownSequence = () => {
    setCountdown(3);
    setGameState("countdown");
    startAudioSynth();

    let count = 3;
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(interval);
        setGameState("racing");
        
        // Start live stopwatch race timer
        setRaceTime(0);
        timerIntervalId.current = setInterval(() => {
          setRaceTime((t) => t + 1);
        }, 1000);
      }
    }, 1000);
  };

  // Terminate running game
  const resetGameScene = () => {
    if (timerIntervalId.current) clearInterval(timerIntervalId.current);
    stopAudioSynth();
    setGameState("ready");
    setSpeed(0);
    setDriftPoints(0);
    setDriftMultiplier(1);
    setNitroAmount(100);
    setLap(1);
    setPosition(4);
    setRaceTime(0);

    physicsRef.current = {
      x: 0,
      z: 0,
      heading: 0,
      velocity: 0,
      driftAngle: 0,
      isSliding: false,
      trackProgress: 0,
      totalDriftPointsThisRace: 0,
      collisionAlert: false,
      nitroActive: false
    };
    useRefProgress.current = 0;
  };

  useEffect(() => {
    return () => {
      if (timerIntervalId.current) clearInterval(timerIntervalId.current);
    };
  }, []);

  return (
    <div className="relative w-full h-[580px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* 3D WebGL Canvas Layer */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" id="racer_stage" />

      {/* Speedometer and HUD Overlays */}
      {gameState === "racing" && (
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
          {/* Top HUD bar */}
          <div className="flex justify-between items-start">
            {/* Race Stats Dashboard (Glassmorphic) */}
            <div className="bg-slate-900/85 backdrop-blur-md rounded-xl p-4 border border-slate-700/50 shadow-lg text-white font-mono flex items-center space-x-6">
              <div>
                <span className="text-slate-400 text-xs block uppercase">Davra</span>
                <span className="text-2xl font-bold text-cyan-400">{lap} / {activeMatch.laps}</span>
              </div>
              <div className="border-l border-slate-700 h-8" />
              <div>
                <span className="text-slate-400 text-xs block uppercase">O'rin</span>
                <span className="text-2xl font-bold text-yellow-500">{position} / 4</span>
              </div>
              <div className="border-l border-slate-700 h-8" />
              <div>
                <span className="text-slate-400 text-xs block uppercase">Vaqt</span>
                <span className="text-2xl font-semibold text-emerald-400">
                  {Math.floor(raceTime / 60)}:{(raceTime % 60).toString().padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Environmental / Weather Widgets & Volume controller */}
            <div className="flex space-x-2 pointer-events-auto">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="bg-slate-900/85 hover:bg-slate-800 p-2.5 rounded-lg border border-slate-700 text-white transition-colors"
                title="Tovushni o'chirib-yoqish"
                id="btn_sound_toggle"
              >
                {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>

              <div className="bg-slate-900/85 rounded-lg border border-slate-700 text-white font-mono p-2 flex space-x-2 text-xs">
                <button
                  onClick={() => setWeatherType("Sunny")}
                  className={`p-1.5 rounded flex items-center gap-1 transition ${weatherType === "Sunny" ? "bg-amber-500/35 border-amber-500 border text-amber-300" : "hover:bg-slate-800"}`}
                  id="btn_weather_sunny"
                >
                  <Sun size={13} /> Quyosh
                </button>
                <button
                  onClick={() => setWeatherType("Rainy")}
                  className={`p-1.5 rounded flex items-center gap-1 transition ${weatherType === "Rainy" ? "bg-cyan-500/35 border-cyan-500 border text-cyan-300" : "hover:bg-slate-800"}`}
                  id="btn_weather_rain"
                >
                  <CloudRain size={13} /> Yomg'ir
                </button>
                <button
                  onClick={() => setWeatherType("Night")}
                  className={`p-1.5 rounded flex items-center gap-1 transition ${weatherType === "Night" ? "bg-indigo-500/35 border-indigo-500 border text-indigo-300" : "hover:bg-slate-800"}`}
                  id="btn_weather_night"
                >
                  <Moon size={13} /> Tun
                </button>
              </div>
            </div>
          </div>

          {/* Center Alert Messages (Drift Scores or Off-Track alert) */}
          <div className="self-center flex flex-col items-center">
            {physicsRef.current.collisionAlert && (
              <div className="bg-rose-600/90 text-white px-4 py-2 rounded-lg border border-rose-400 font-bold font-mono tracking-wider animate-bounce flex items-center gap-2 mb-4" id="alert_off_track">
                <AlertTriangle size={18} /> TRASSADAN TASHQARIDA! (SEKINLASHUV)
              </div>
            )}

            {driftPoints > 0 && (
              <div className="text-center font-mono animate-scale" id="drift_overlay_multiplier">
                <span className="text-yellow-400 text-sm font-semibold tracking-wide uppercase block">Drifting Bonus</span>
                <span className="text-4xl font-extrabold text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{driftPoints} pts</span>
                <span className="ml-2 inline-block px-2 py-0.5 bg-yellow-500 text-slate-950 font-bold text-xs rounded-full">x{driftMultiplier.toFixed(1)}</span>
              </div>
            )}
          </div>

          {/* Bottom Speedometer panel */}
          <div className="flex justify-between items-end">
            {/* Quick keys reference guide for Desktop */}
            <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80 text-[11px] text-slate-400 font-mono flex flex-col space-y-1">
              <span className="text-slate-300 font-medium">BOSHQARUV:</span>
              <span>W, A, S, D / Yo'nalish tugmalari</span>
              <span>[SPACE] : Qo'l tormozi (Drift)</span>
              <span>[L.SHIFT] : Nitro Boost!</span>
            </div>

            {/* Speeds, Gears & RPM (Neon Glow Sports Dial) */}
            <div className="bg-slate-900/95 backdrop-blur-md rounded-2xl p-5 border border-cyan-800/60 shadow-[0_0_20px_rgba(6,182,212,0.15)] text-white w-52 flex flex-col space-y-2">
              <div className="flex justify-between items-baseline font-mono">
                <span className="text-3xl font-extrabold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">{speed}</span>
                <span className="text-cyan-400 font-bold text-xs">KM / SOAT</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Gear {speed > 160 ? 5 : speed > 110 ? 4 : speed > 60 ? 3 : speed > 20 ? 2 : speed > 0 ? 1 : "R"}</span>
              </div>

              {/* Pseudo RPM line graph */}
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-600 h-full transition-all duration-75"
                  style={{ width: `${Math.min(100, Math.max(15, (speed % 60) * 1.6 + 25))}%` }}
                />
              </div>

              {/* Nitro booster level cylinder line */}
              <div className="flex flex-col space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-cyan-400">
                  <span>NITRO BOOST</span>
                  <span>{Math.floor(nitroAmount)}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full border border-slate-800 p-0.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-75 ${isBoosting ? "bg-gradient-to-r from-sky-400 to-indigo-500 animate-pulse shadow-[0_0_10px_rgba(6,182,212,0.6)]" : "bg-gradient-to-r from-cyan-500 to-cyan-400"}`}
                    style={{ width: `${nitroAmount}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Screen 1: Start Ready / Game Settings Selection Menu */}
      {gameState === "ready" && (
        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-center items-center text-center p-8 z-10">
          <div className="max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col items-center">
            
            {/* Visual racing theme cover */}
            <div className="w-20 h-20 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20 mb-4 animate-pulse">
              <FastForward className="text-white w-10 h-10" />
            </div>

            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-blue-400 font-sans tracking-tight uppercase">
              Turbo Legends
            </h1>
            <p className="text-slate-400 text-xs mt-1.5 font-mono mb-4">
              3D WebGL Realistik Poyga Simulyatori
            </p>

            <div className="w-full border-t border-slate-800 py-4 font-mono text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Mashina:</span>
                <span className="text-indigo-400 font-bold">{selectedCar.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Turnir:</span>
                <span className="text-amber-400 font-bold">{activeMatch.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Difficulty:</span>
                <span className="text-rose-400 font-bold capitalize">{activeMatch.difficulty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ob-havo / Sikli:</span>
                <span className="text-cyan-400 font-medium">{activeMatch.weather}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Raqiblar:</span>
                <span className="text-slate-300 font-semibold">3 (Sun'iy intellekt)</span>
              </div>
            </div>

            <button
              onClick={runCountdownSequence}
              className="bg-indigo-600 hover:bg-indigo-500 cursor-pointer text-white w-full py-3.5 font-bold rounded-xl shadow-lg shadow-indigo-600/35 transition flex items-center justify-center gap-2"
              id="btn_start_race"
            >
              <Play size={20} fill="white" /> POYGANI BOSHLASH
            </button>
          </div>
        </div>
      )}

      {/* Screen 2: Real-time Live countdown Overlay */}
      {gameState === "countdown" && (
        <div className="absolute inset-0 bg-slate-950/80 flex flex-col justify-center items-center text-center z-10 animate-fade-in text-white font-mono">
          <span className="text-[120px] font-extrabold text-indigo-400 drop-shadow-[0_4px_24px_rgba(99,102,241,0.5)] animate-ping" id="countdown_timer_text">
            {countdown}
          </span>
          <span className="text-slate-400 text-sm tracking-widest uppercase">TAYYOR TURING...</span>
        </div>
      )}

      {/* Screen 3: Post-race completion and awards screen */}
      {gameState === "finished" && (
        <div className="absolute inset-0 bg-slate-950/90 flex flex-col justify-center items-center text-center p-8 z-20">
          <div className="max-w-md bg-slate-900 border border-slate-700/60 rounded-2xl p-6 shadow-2xl flex flex-col items-center">
            
            <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 tracking-wider font-sans uppercase animate-bounce" id="race_finish_title">
              {position === 1 ? "G'ALABA QOZONDINGIZ!" : "MARRAGA YETIB KELDINGIZ!"}
            </h2>
            <p className="text-slate-400 text-xs font-mono mt-1 mb-6">Turbo Legends Pro Championship Match</p>

            {/* Stat summaries metrics */}
            <div className="grid grid-cols-2 gap-4 w-full mb-6 text-left font-mono">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block">EGALLANGAN O'RIN</span>
                <span className="text-2xl font-bold text-yellow-500">{position}-O'RIN</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block">SARFLANGAN VAQT</span>
                <span className="text-2xl font-bold text-cyan-400">{Math.floor(raceTime / 60)}:{(raceTime % 60).toString().padStart(2, "0")}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block">MUKOFOT MULTI-XP</span>
                <span className="text-2xl font-extrabold text-indigo-400">+{position === 1 ? 500 : 150} XP</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block">YUTIB OLINGAN PUL</span>
                <span className="text-2xl font-extrabold text-emerald-400">+${position === 1 ? activeMatch.reward : Math.floor(activeMatch.reward * 0.35)}</span>
              </div>
            </div>

            <button
              onClick={resetGameScene}
              className="bg-emerald-600 hover:bg-emerald-500 cursor-pointer text-white font-bold w-full py-3.5 rounded-xl shadow-lg shadow-emerald-600/35 transition flex items-center justify-center gap-2"
              id="btn_back_to_garage"
            >
              <RotateCcw size={18} /> MASHINA GARAJIGA QAYTISH
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
