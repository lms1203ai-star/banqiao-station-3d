import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const STATION_DIMS = {
  length: 140,
  width: 64,
  b2TrackY: 0.0,
  b2PlatformY: 1.15,
  b1FloorY: 8.5
};

const TRACK_Z_MAP = {
  THSR: {
    '1B': -25.5,
    '1A': -21.5,
    '2A': -13.5,
    '2B': -9.5
  },
  TRA: {
    '1B': 9.5,
    '1A': 13.5,
    '2A': 21.5,
    '2B': 25.5
  }
};

export const FLOOR_MODES = ['SPLIT', 'CUTAWAY', 'B2_ONLY', 'B1_ONLY'];
export const FLOOR_MODE_LABELS = {
  SPLIT: '雙層剖面',
  CUTAWAY: '半透明透視',
  B2_ONLY: 'B2 雙鐵月台',
  B1_ONLY: 'B1 穿堂層'
};

function createTerrazzoTileMaps(baseHex = '#3b4659', lineHex = '#232c3d') {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = '#969696';
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 720; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 1.6 + 0.35;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = i % 2 === 0 ? '#b8b8b8' : '#747474';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  bCtx.strokeStyle = '#282828';
  bCtx.lineWidth = 3;

  for (let p = 0; p <= 256; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, 256);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, p);
    bCtx.lineTo(256, p);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createBallastMaps() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#1c2331';
  ctx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, 256, 256);

  const tones = ['#334155', '#475569', '#1e293b', '#64748b'];
  const bumpTones = ['#b0b0b0', '#d8d8d8', '#606060', '#f0f0f0'];

  for (let i = 0; i < 1500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 3.2;
    const h = 2.5;
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(x, y, w, h);

    bCtx.fillStyle = bumpTones[i % bumpTones.length];
    bCtx.fillRect(x, y, w, h);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(36, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(36, 1);

  return { map, bumpMap };
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(2, 6, 23, 0.72)');
  grad.addColorStop(0.65, 'rgba(2, 6, 23, 0.28)');
  grad.addColorStop(1.0, 'rgba(2, 6, 23, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CONTACT_SHADOW_TEX = createContactShadowTexture();

function addContactShadow(parent, x, y, z, widthX, depthZ) {
  const shadowMat = new THREE.MeshBasicMaterial({
    map: CONTACT_SHADOW_TEX,
    transparent: true,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(widthX, depthZ), shadowMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y + 0.008, z);
  parent.add(mesh);
}

function createStationSignTexture(titleZh, subEn, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 114, 512, 14);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleZh, 256, 52);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(subEn, 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTrackBadgeTexture(trackCode, dirText, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = accentHex;
  ctx.fillRect(10, 14, 96, 100);

  ctx.fillStyle = '#090d16';
  ctx.font = '900 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(trackCode, 58, 66);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(dirText, 122, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDynamicPIDSController(operator, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const renderTrains = (trains = []) => {
    ctx.fillStyle = '#060a13';
    ctx.fillRect(0, 0, 384, 128);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 384, 24);
    ctx.fillStyle = '#090d16';
    ctx.font = 'bold 14px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(operator === 'THSR' ? 'THSR 高鐵即時月台動態' : 'TRA 台鐵即時月台動態', 12, 12);

    const topTwo = trains.slice(0, 2);
    if (topTwo.length === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
      ctx.fillText('目前無進站列車 · 準點運行中', 14, 74);
    } else {
      topTwo.forEach((t, idx) => {
        const y = 50 + idx * 42;
        ctx.fillStyle = accentHex;
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`#${t.trainNo}`, 12, y);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
        ctx.fillText(`往${t.destination} (${t.track})`, 82, y);

        ctx.fillStyle = t.doorsOpen ? '#86efac' : '#fde047';
        ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(t.stateLabel, 372, y);
        ctx.textAlign = 'left';
      });
    }

    texture.needsUpdate = true;
  };

  renderTrains([]);
  return { texture, renderTrains };
}

function createMetroTransferSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = '#0056a4';
  ctx.fillRect(14, 24, 224, 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BL 板南線轉乘', 126, 52);
  ctx.font = '600 15px sans-serif';
  ctx.fillText('台北車站 / 頂埔', 126, 80);

  ctx.fillStyle = '#f4b400';
  ctx.fillRect(274, 24, 224, 80);
  ctx.fillStyle = '#090d16';
  ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
  ctx.fillText('Y 環狀線轉乘', 386, 52);
  ctx.font = '600 15px sans-serif';
  ctx.fillText('新埔民生 / 板新', 386, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorQueueDecalTexture(label, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = '#090d16';
  ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createConcourseBoardWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(12, 12, 488, 38);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
  ctx.fillText('板橋車站 BANQIAO  雙鐵即時乘車資訊', 24, 37);

  const rows = [
    { op: '高鐵', color: '#f97316', no: '0803', dest: '左營', track: '1A', st: '準點' },
    { op: '高鐵', color: '#f97316', no: '0802', dest: '南港', track: '2A', st: '進站中' },
    { op: '台鐵', color: '#38bdf8', no: '408',  dest: '臺東 (EMU3000)', track: '1A', st: '停靠中' },
    { op: '台鐵', color: '#38bdf8', no: '1157', dest: '苗栗 (EMU900)',  track: '2B', st: '準點' }
  ];

  rows.forEach((r, idx) => {
    const y = 76 + idx * 42;
    ctx.fillStyle = r.color;
    ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
    ctx.fillText(r.op, 24, y);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`${r.no}  往 ${r.dest}`, 82, y);
    ctx.fillStyle = '#fde047';
    ctx.fillText(`${r.track}月台 · ${r.st}`, 355, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class StationScene {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0b1120');
    this.scene.fog = new THREE.FogExp2('#0b1120', 0.0038);

    this.camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.2,
      400
    );
    this.camera.position.set(56, 32, 60);

    const isMobileOrTablet =
      window.matchMedia('(max-width: 1024px)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0;

    const maxDpr = isMobileOrTablet ? 1.5 : 2.0;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobileOrTablet,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = isMobileOrTablet
      ? THREE.BasicShadowMap
      : THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this._setupEnvironmentMap();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 155;
    this.controls.target.set(0, 3.5, 0);

    this.b2Group = new THREE.Group();
    this.b2CeilingGroup = new THREE.Group();
    this.b2CeilingGroup.visible = false;
    this.b1Group = new THREE.Group();
    this.trainsGroup = new THREE.Group();
    this.scene.add(this.b2Group, this.b2CeilingGroup, this.b1Group, this.trainsGroup);

    this.b1Materials = [];
    this.floorModeIndex = 0;

    this.thsrPlatformDoors = {
      '1B': [],
      '1A': [],
      '2A': [],
      '2B': []
    };
    this.platformDoorOpenState = { '1B': 0, '1A': 0, '2A': 0, '2B': 0 };

    this.thsrPidsControllers = [];
    this.traPidsControllers = [];
    this._lastPidsRenderTime = 0;

    this._setupLights();
    this._buildB2TracksAndPlatforms();
    this._buildB2CeilingAndLighting();
    this._buildB1Concourse();
    this._bindResize();
  }

  _setupEnvironmentMap() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#1e293b');

    const topLight = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshBasicMaterial({ color: '#f8fafc', side: THREE.DoubleSide })
    );
    topLight.rotation.x = Math.PI / 2;
    topLight.position.y = 12;
    envScene.add(topLight);

    const warmStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 8),
      new THREE.MeshBasicMaterial({ color: '#fb923c', side: THREE.DoubleSide })
    );
    warmStrip.position.set(0, 4, -18);
    envScene.add(warmStrip);

    const coolStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 8),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
    );
    coolStrip.position.set(0, 4, 18);
    envScene.add(coolStrip);

    const envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = envRT.texture;
    pmrem.dispose();
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight('#f1f5f9', '#1e293b', 1.35);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight('#fffbeb', 1.85);
    dirLight.position.set(45, 68, 38);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 180;
    const d = 75;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    this.scene.add(dirLight);

    [-36, 0, 36].forEach((xPos) => {
      const thsrLight = new THREE.PointLight('#fb923c', 18, 44);
      thsrLight.position.set(xPos, 5.4, -17.5);
      this.b2Group.add(thsrLight);

      const traLight = new THREE.PointLight('#38bdf8', 18, 44);
      traLight.position.set(xPos, 5.4, 17.5);
      this.b2Group.add(traLight);
    });
  }

  _buildB2TracksAndPlatforms() {
    const { length, width, b2TrackY, b2PlatformY } = STATION_DIMS;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(length + 24, 1.0, width + 8),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 })
    );
    slab.position.set(0, b2TrackY - 0.5, 0);
    slab.receiveShadow = true;
    this.b2Group.add(slab);

    const ballastMaps = createBallastMaps();
    const ballastMat = new THREE.MeshStandardMaterial({
      map: ballastMaps.map,
      bumpMap: ballastMaps.bumpMap,
      bumpScale: 0.05,
      roughness: 0.9
    });
    const ballastGeo = new THREE.BoxGeometry(length + 20, 0.14, 2.75);

    const railMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 });
    const sleeperMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.8 });
    const sleeperGeo = new THREE.BoxGeometry(0.36, 0.14, 2.2);
    const railGeo = new THREE.BoxGeometry(length + 20, 0.16, 0.08);
    const catenaryMat = new THREE.MeshBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.45 });
    const catenaryGeo = new THREE.BoxGeometry(length + 20, 0.03, 0.03);

    const allTrackZ = [
      ...Object.values(TRACK_Z_MAP.THSR),
      ...Object.values(TRACK_Z_MAP.TRA)
    ];

    allTrackZ.forEach((z) => {
      const ballast = new THREE.Mesh(ballastGeo, ballastMat);
      ballast.position.set(0, b2TrackY + 0.04, z);
      ballast.receiveShadow = true;
      this.b2Group.add(ballast);

      [-0.65, 0.65].forEach((offset) => {
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(0, b2TrackY + 0.18, z + offset);
        this.b2Group.add(rail);
      });

      for (let x = -length / 2 - 8; x <= length / 2 + 8; x += 2.4) {
        const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
        sleeper.position.set(x, b2TrackY + 0.1, z);
        this.b2Group.add(sleeper);
      }

      const wire = new THREE.Mesh(catenaryGeo, catenaryMat);
      wire.position.set(0, b2TrackY + 4.35, z);
      this.b2Group.add(wire);
    });

    const tunnelWallMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
    [-length / 2 - 6, length / 2 + 6].forEach((endX) => {
      const endWall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.2, width + 4), tunnelWallMat);
      endWall.position.set(endX, b2TrackY + 3.1, 0);
      this.b2Group.add(endWall);

      allTrackZ.forEach((tz) => {
        const portal = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 4.4, 3.3),
          new THREE.MeshBasicMaterial({ color: '#030508' })
        );
        portal.position.set(endX, b2TrackY + 2.2, tz);
        this.b2Group.add(portal);
      });
    });

    const platTileMaps = createTerrazzoTileMaps('#445266', '#2b3647');
    platTileMaps.map.repeat.set(28, 2);
    platTileMaps.bumpMap.repeat.set(28, 2);

    const vendingBodyMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.4, roughness: 0.35 });
    const vendingDisplayMat = new THREE.MeshBasicMaterial({ color: '#bae6fd' });
    const binMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.5, roughness: 0.4 });
    const hydrantMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35, metalness: 0.2 });

    const createPlatform = ({
      zCenter,
      platWidth,
      accentColor,
      labelZh,
      subEn,
      isTHSR,
      trackA,
      trackB,
      dirA,
      dirB
    }) => {
      const group = new THREE.Group();
      const platHeight = b2PlatformY - b2TrackY;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(length - 12, platHeight, platWidth),
        new THREE.MeshStandardMaterial({
          map: platTileMaps.map,
          bumpMap: platTileMaps.bumpMap,
          bumpScale: 0.035,
          roughness: 0.38,
          metalness: 0.14
        })
      );
      body.position.set(0, b2TrackY + platHeight / 2, zCenter);
      body.receiveShadow = true;
      group.add(body);

      [-platWidth / 2 + 0.25, platWidth / 2 - 0.25].forEach((edgeZ) => {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(length - 12, 0.04, 0.26),
          new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 0.22 })
        );
        strip.position.set(0, b2PlatformY + 0.015, zCenter + edgeZ);
        group.add(strip);
      });

      const decalTex = createFloorQueueDecalTexture(isTHSR ? '高鐵排隊區' : '台鐵候車區', accentColor);
      const decalMat = new THREE.MeshBasicMaterial({ map: decalTex, depthWrite: false });
      for (let x = -36; x <= 36; x += 18) {
        [-platWidth / 2 + 0.85, platWidth / 2 - 0.85].forEach((dz) => {
          const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.65), decalMat);
          decal.rotation.x = -Math.PI / 2;
          decal.position.set(x, b2PlatformY + 0.012, zCenter + dz);
          group.add(decal);
        });
      }

      const pillarGeo = new THREE.BoxGeometry(0.52, 4.0, 0.52);
      const pillarMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.5, roughness: 0.4 });
      for (let x = -48; x <= 48; x += 24) {
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(x, b2PlatformY + 2.0, zCenter);
        pillar.castShadow = true;
        group.add(pillar);

        addContactShadow(group, x, b2PlatformY, zCenter, 1.35, 1.35);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, platWidth + 3.2), pillarMat);
        arm.position.set(x, b2TrackY + 4.4, zCenter);
        group.add(arm);

        const hydrant = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.46), hydrantMat);
        hydrant.position.set(x + 0.32, b2PlatformY + 1.05, zCenter);
        group.add(hydrant);

        const bin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.85), binMat);
        bin.position.set(x - 0.65, b2PlatformY + 0.43, zCenter);
        group.add(bin);
        addContactShadow(group, x - 0.65, b2PlatformY, zCenter, 0.9, 1.1);
      }

      const benchMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.4, roughness: 0.35 });
      for (let x = -36; x <= 36; x += 24) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 0.72), benchMat);
        bench.position.set(x, b2PlatformY + 0.24, zCenter);
        bench.castShadow = true;
        group.add(bench);
        addContactShadow(group, x, b2PlatformY, zCenter, 2.9, 1.05);
      }

      [-12, 12].forEach((vx) => {
        const vm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.95, 0.85), vendingBodyMat);
        vm.position.set(vx, b2PlatformY + 0.98, zCenter);
        vm.castShadow = true;
        group.add(vm);

        const vmWin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.89), vendingDisplayMat);
        vmWin.position.set(vx, b2PlatformY + 1.15, zCenter);
        group.add(vmWin);

        addContactShadow(group, vx, b2PlatformY, zCenter, 1.45, 1.2);
      });

      const signTex = createStationSignTexture(labelZh, subEn, accentColor);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 1.05, 0.28),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissiveMap: signTex,
          emissive: '#ffffff',
          emissiveIntensity: 0.6
        })
      );
      sign.position.set(0, b2PlatformY + 3.15, zCenter);
      sign.userData = { platformLabel: labelZh };
      group.add(sign);

      const pidsCtrl = createDynamicPIDSController(isTHSR ? 'THSR' : 'TRA', accentColor);
      if (isTHSR) this.thsrPidsControllers.push(pidsCtrl);
      else this.traPidsControllers.push(pidsCtrl);

      const pidsMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.05, 0.18),
        new THREE.MeshBasicMaterial({ map: pidsCtrl.texture })
      );
      pidsMesh.position.set(10, b2PlatformY + 3.15, zCenter);
      pidsMesh.userData = { platformLabel: `${labelZh} 動態 PIDS` };
      group.add(pidsMesh);

      const badgeATex = createTrackBadgeTexture(trackA, dirA, accentColor);
      const badgeBTex = createTrackBadgeTexture(trackB, dirB, accentColor);
      [-18, 18].forEach((bx) => {
        const bA = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.72, 0.16),
          new THREE.MeshBasicMaterial({ map: badgeATex })
        );
        bA.position.set(bx, b2PlatformY + 3.05, zCenter + platWidth / 2 - 0.55);
        group.add(bA);

        const bB = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.72, 0.16),
          new THREE.MeshBasicMaterial({ map: badgeBTex })
        );
        bB.position.set(bx, b2PlatformY + 3.05, zCenter - platWidth / 2 + 0.55);
        group.add(bB);
      });

      if (isTHSR) {
        const frameMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.75, roughness: 0.2 });
        const glassMat = new THREE.MeshStandardMaterial({
          color: '#bae6fd',
          transparent: true,
          opacity: 0.5,
          roughness: 0.1,
          metalness: 0.25
        });

        [
          { trackKey: trackB, edgeZ: zCenter - platWidth / 2 + 0.12 },
          { trackKey: trackA, edgeZ: zCenter + platWidth / 2 - 0.12 }
        ].forEach(({ trackKey, edgeZ }) => {
          for (let x = -34; x <= 34; x += 5.75) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 0.14), frameMat);
            post.position.set(x - 1.8, b2PlatformY + 0.68, edgeZ);
            group.add(post);

            const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.32, 0.08), glassMat);
            const closedX = x + 0.65;
            leaf.position.set(closedX, b2PlatformY + 0.66, edgeZ);
            group.add(leaf);

            this.thsrPlatformDoors[trackKey].push({
              mesh: leaf,
              closedX,
              openX: closedX - 1.25
            });
          }
        });
      }

      this.b2Group.add(group);
    };

    createPlatform({
      zCenter: -23.5,
      platWidth: 4.4,
      accentColor: '#f97316',
      labelZh: '板橋 · 高鐵第 1 月台 (1A/1B)',
      subEn: 'BANQIAO THSR Platform 1 · Southbound',
      isTHSR: true,
      trackA: '1A',
      trackB: '1B',
      dirA: '南下左營',
      dirB: '南下左營'
    });

    createPlatform({
      zCenter: -11.5,
      platWidth: 4.4,
      accentColor: '#f97316',
      labelZh: '板橋 · 高鐵第 2 月台 (2A/2B)',
      subEn: 'BANQIAO THSR Platform 2 · Northbound',
      isTHSR: true,
      trackA: '2A',
      trackB: '2B',
      dirA: '北上南港',
      dirB: '北上南港'
    });

    const dividerWall = new THREE.Mesh(
      new THREE.BoxGeometry(length - 8, 4.4, 0.8),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 })
    );
    dividerWall.position.set(0, b2PlatformY + 2.2, 0);
    this.b2Group.add(dividerWall);

    createPlatform({
      zCenter: 11.5,
      platWidth: 4.4,
      accentColor: '#38bdf8',
      labelZh: '板橋 · 台鐵第 1 月台 (1A/1B)',
      subEn: 'BANQIAO TRA Platform 1 · Northbound',
      isTHSR: false,
      trackA: '1A',
      trackB: '1B',
      dirA: '北上東部',
      dirB: '北上基隆'
    });

    createPlatform({
      zCenter: 23.5,
      platWidth: 4.4,
      accentColor: '#38bdf8',
      labelZh: '板橋 · 台鐵第 2 月台 (2A/2B)',
      subEn: 'BANQIAO TRA Platform 2 · Southbound',
      isTHSR: false,
      trackA: '2A',
      trackB: '2B',
      dirA: '南下西部',
      dirB: '南下樹林'
    });
  }

  _buildB2CeilingAndLighting() {
    const { width, b2PlatformY } = STATION_DIMS;
    const ceilingY = b2PlatformY + 4.35;

    const beamMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.4 });
    const tubeMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });

    for (let x = -54; x <= 54; x += 12) {
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, width - 4), beamMat);
      crossBeam.position.set(x, ceilingY, 0);
      this.b2CeilingGroup.add(crossBeam);

      [-23.5, -11.5, 11.5, 23.5].forEach((pz) => {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.32), tubeMat);
        lamp.position.set(x, ceilingY - 0.2, pz);
        this.b2CeilingGroup.add(lamp);
      });
    }
  }

  _buildB1Concourse() {
    const { length, width, b1FloorY } = STATION_DIMS;

    const concourseTileMaps = createTerrazzoTileMaps('#2d3c52', '#1d2738');
    concourseTileMaps.map.repeat.set(32, 16);
    concourseTileMaps.bumpMap.repeat.set(32, 16);

    const floorMat = new THREE.MeshStandardMaterial({
      map: concourseTileMaps.map,
      bumpMap: concourseTileMaps.bumpMap,
      bumpScale: 0.03,
      roughness: 0.32,
      metalness: 0.2,
      transparent: true,
      opacity: 0.92
    });
    this.b1Materials.push(floorMat);

    const concourseFloor = new THREE.Mesh(
      new THREE.BoxGeometry(length - 4, 0.6, width - 2),
      floorMat
    );
    concourseFloor.position.set(0, b1FloorY, 0);
    concourseFloor.receiveShadow = true;
    this.b1Group.add(concourseFloor);

    const gateMat = new THREE.MeshStandardMaterial({
      color: '#0284c7',
      metalness: 0.55,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92
    });
    const gateLedMat = new THREE.MeshBasicMaterial({
      color: '#22c55e',
      transparent: true,
      opacity: 0.92
    });
    this.b1Materials.push(gateMat, gateLedMat);

    [-17.5, 17.5].forEach((zoneZ) => {
      for (let i = -4; i <= 4; i++) {
        const gate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.12, 1.35), gateMat);
        gate.position.set(i * 2.2, b1FloorY + 0.86, zoneZ);
        this.b1Group.add(gate);

        const led = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.35), gateLedMat);
        led.position.set(i * 2.2, b1FloorY + 1.44, zoneZ);
        this.b1Group.add(led);
      }
    });

    const tvmBodyMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      metalness: 0.55,
      roughness: 0.35,
      transparent: true,
      opacity: 0.95
    });
    const tvmScreenMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.9
    });
    this.b1Materials.push(tvmBodyMat, tvmScreenMat);

    [-8, 8].forEach((zOff) => {
      for (let i = 0; i < 4; i++) {
        const tvm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.05, 0.85), tvmBodyMat);
        tvm.position.set(-22, b1FloorY + 1.32, zOff + (i - 1.5) * 1.25);
        this.b1Group.add(tvm);

        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.72), tvmScreenMat);
        screen.position.set(-21.45, b1FloorY + 1.5, zOff + (i - 1.5) * 1.25);
        this.b1Group.add(screen);

        addContactShadow(this.b1Group, -22, b1FloorY + 0.3, zOff + (i - 1.5) * 1.25, 1.4, 1.25);
      }
    });

    const boardWallTex = createConcourseBoardWallTexture();
    const boardWallMat = new THREE.MeshStandardMaterial({
      map: boardWallTex,
      emissiveMap: boardWallTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.68,
      transparent: true,
      opacity: 0.96
    });
    this.b1Materials.push(boardWallMat);

    const concourseBoard = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.3, 5.2), boardWallMat);
    concourseBoard.position.set(-12, b1FloorY + 3.2, 0);
    concourseBoard.userData = { platformLabel: 'B1 穿堂大型時刻看板' };
    this.b1Group.add(concourseBoard);

    const metroTex = createMetroTransferSignTexture();
    const metroSignMat = new THREE.MeshStandardMaterial({
      map: metroTex,
      emissiveMap: metroTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.95
    });
    this.b1Materials.push(metroSignMat);

    const metroSign = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.35, 5.4), metroSignMat);
    metroSign.position.set(4, b1FloorY + 3.45, 0);
    this.b1Group.add(metroSign);

    const stairMat = new THREE.MeshStandardMaterial({
      color: '#64748b',
      metalness: 0.65,
      roughness: 0.35,
      transparent: true,
      opacity: 0.95
    });
    const handrailMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.4,
      transparent: true,
      opacity: 0.95
    });
    this.b1Materials.push(stairMat, handrailMat);

    [-17.5, 17.5].forEach((zoneZ) => {
      const slopeAngle = -Math.atan2(b1FloorY - STATION_DIMS.b2PlatformY, 11);
      const midY = (b1FloorY + STATION_DIMS.b2PlatformY) / 2;

      const ramp = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.42, 3.2), stairMat);
      ramp.position.set(22, midY, zoneZ);
      ramp.rotation.z = slopeAngle;
      this.b1Group.add(ramp);

      [-1.5, 1.5].forEach((railZ) => {
        const handrail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.95, 0.14), handrailMat);
        handrail.position.set(22, midY + 0.55, zoneZ + railZ);
        handrail.rotation.z = slopeAngle;
        this.b1Group.add(handrail);
      });
    });

    const colMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.55,
      transparent: true,
      opacity: 0.92
    });
    this.b1Materials.push(colMat);

    for (let x = -48; x <= 48; x += 24) {
      [-24, 0, 24].forEach((z) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.3, 1.15), colMat);
        col.position.set(x, b1FloorY + 2.45, z);
        this.b1Group.add(col);
        addContactShadow(this.b1Group, x, b1FloorY + 0.3, z, 1.65, 1.65);
      });
    }
  }

  updateDynamicPIDS(liveTrains = []) {
    const now = performance.now();
    if (now - this._lastPidsRenderTime < 400) return;
    this._lastPidsRenderTime = now;

    const activeOrUpcoming = liveTrains.filter((t) => t.state !== 'DEPARTING');
    const thsrTrains = activeOrUpcoming.filter((t) => t.operator === 'THSR');
    const traTrains = activeOrUpcoming.filter((t) => t.operator === 'TRA');

    this.thsrPidsControllers.forEach((ctrl) => ctrl.renderTrains(thsrTrains));
    this.traPidsControllers.forEach((ctrl) => ctrl.renderTrains(traTrains));
  }

  syncPlatformDoors(liveTrains = [], dt = 0.016) {
    const openTracks = new Set();
    for (const t of liveTrains) {
      if (t.operator === 'THSR' && t.state === 'DOCKED' && t.doorsOpen) {
        openTracks.add(t.track);
      }
    }

    for (const trackKey of Object.keys(this.thsrPlatformDoors)) {
      const target = openTracks.has(trackKey) ? 1 : 0;
      const cur = this.platformDoorOpenState[trackKey];
      const next = cur + (target - cur) * Math.min(1, dt * 6.5);
      this.platformDoorOpenState[trackKey] = next;

      for (const door of this.thsrPlatformDoors[trackKey]) {
        door.mesh.position.x = door.closedX + (door.openX - door.closedX) * next;
      }
    }
  }

  cycleFloorMode() {
    this.floorModeIndex = (this.floorModeIndex + 1) % FLOOR_MODES.length;
    const mode = FLOOR_MODES[this.floorModeIndex];

    if (mode === 'SPLIT') {
      this.b2Group.visible = true;
      this.b2CeilingGroup.visible = false;
      this.b1Group.visible = true;
      this.b1Materials.forEach((m) => { m.opacity = 0.92; });
    } else if (mode === 'CUTAWAY') {
      this.b2Group.visible = true;
      this.b2CeilingGroup.visible = false;
      this.b1Group.visible = true;
      this.b1Materials.forEach((m) => { m.opacity = 0.24; });
    } else if (mode === 'B2_ONLY') {
      this.b2Group.visible = true;
      this.b2CeilingGroup.visible = true;
      this.b1Group.visible = false;
    } else if (mode === 'B1_ONLY') {
      this.b2Group.visible = false;
      this.b2CeilingGroup.visible = false;
      this.b1Group.visible = true;
      this.b1Materials.forEach((m) => { m.opacity = 0.96; });
    }

    return FLOOR_MODE_LABELS[mode];
  }

  getTrackPose(operator, track, direction, trackProgress) {
    const z = TRACK_Z_MAP[operator]?.[track] ?? 0;
    const stopX = 0;
    const entryX = direction === 'SOUTH' ? 68 : -68;
    const exitX = direction === 'SOUTH' ? -68 : 68;

    let x = stopX;
    if (trackProgress <= 1.0) {
      const t = Math.max(0, Math.min(1, trackProgress));
      const eased = 1 - Math.pow(1 - t, 2.2);
      x = entryX + (stopX - entryX) * eased;
    } else {
      const t = Math.max(0, Math.min(1, trackProgress - 1.0));
      const eased = t * t;
      x = stopX + (exitX - stopX) * eased;
    }

    const yaw = exitX > entryX ? 0 : Math.PI;
    return { x, y: STATION_DIMS.b2TrackY, z, yaw };
  }

  _bindResize() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = Math.max(this.container.clientHeight, 1);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  render() {
    if (this.controls.enabled) {
      this.controls.update();
    }
    this.renderer.render(this.scene, this.camera);
  }
}
