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

export class StationScene {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090d16');
    this.scene.fog = new THREE.FogExp2('#090d16', 0.0055);

    this.camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.2,
      400
    );
    this.camera.position.set(58, 34, 62);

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
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = isMobileOrTablet
      ? THREE.BasicShadowMap
      : THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 155;
    this.controls.target.set(0, 3.5, 0);

    this.b2Group = new THREE.Group();
    this.b1Group = new THREE.Group();
    this.trainsGroup = new THREE.Group();
    this.scene.add(this.b2Group, this.b1Group, this.trainsGroup);

    this.b1Materials = [];
    this.floorModeIndex = 0;

    this._setupLights();
    this._buildB2TracksAndPlatforms();
    this._buildB1Concourse();
    this._bindResize();
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight('#cbd5e1', '#1e293b', 1.15);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight('#f8fafc', 1.6);
    dirLight.position.set(45, 65, 35);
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

    const thsrLight = new THREE.PointLight('#fb923c', 28, 55);
    thsrLight.position.set(0, 5.2, -17.5);
    this.b2Group.add(thsrLight);

    const traLight = new THREE.PointLight('#38bdf8', 28, 55);
    traLight.position.set(0, 5.2, 17.5);
    this.b2Group.add(traLight);
  }

  _buildB2TracksAndPlatforms() {
    const { length, width, b2TrackY, b2PlatformY } = STATION_DIMS;

    const slabGeo = new THREE.BoxGeometry(length + 24, 1.0, width + 8);
    const slabMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.set(0, b2TrackY - 0.5, 0);
    slab.receiveShadow = true;
    this.b2Group.add(slab);

    const railMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.75, roughness: 0.3 });
    const sleeperMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 });
    const sleeperGeo = new THREE.BoxGeometry(0.35, 0.12, 2.2);
    const railGeo = new THREE.BoxGeometry(length + 20, 0.14, 0.08);

    const allTrackZ = [
      ...Object.values(TRACK_Z_MAP.THSR),
      ...Object.values(TRACK_Z_MAP.TRA)
    ];

    allTrackZ.forEach((z) => {
      [-0.65, 0.65].forEach((offset) => {
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(0, b2TrackY + 0.12, z + offset);
        this.b2Group.add(rail);
      });

      for (let x = -length / 2 - 8; x <= length / 2 + 8; x += 2.5) {
        const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
        sleeper.position.set(x, b2TrackY + 0.05, z);
        this.b2Group.add(sleeper);
      }
    });

    const createPlatform = (zCenter, platWidth, accentColor, label) => {
      const group = new THREE.Group();
      const platHeight = b2PlatformY - b2TrackY;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(length - 12, platHeight, platWidth),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.65 })
      );
      body.position.set(0, b2TrackY + platHeight / 2, zCenter);
      body.receiveShadow = true;
      group.add(body);

      [-platWidth / 2 + 0.25, platWidth / 2 - 0.25].forEach((edgeZ) => {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(length - 12, 0.04, 0.28),
          new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.25 })
        );
        strip.position.set(0, b2PlatformY + 0.01, zCenter + edgeZ);
        group.add(strip);
      });

      const pillarGeo = new THREE.BoxGeometry(0.45, 3.8, 0.45);
      const pillarMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.4, roughness: 0.5 });
      for (let x = -48; x <= 48; x += 24) {
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(x, b2PlatformY + 1.9, zCenter);
        pillar.castShadow = true;
        group.add(pillar);
      }

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.75, 0.25),
        new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: accentColor, emissiveIntensity: 0.35 })
      );
      sign.position.set(0, b2PlatformY + 3.1, zCenter);
      sign.userData = { platformLabel: label };
      group.add(sign);

      this.b2Group.add(group);
    };

    createPlatform(-23.5, 4.4, '#f97316', '高鐵第 1 月台 (1A/1B)');
    createPlatform(-11.5, 4.4, '#f97316', '高鐵第 2 月台 (2A/2B)');

    const dividerWall = new THREE.Mesh(
      new THREE.BoxGeometry(length - 8, 4.2, 0.8),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 })
    );
    dividerWall.position.set(0, b2PlatformY + 2.1, 0);
    this.b2Group.add(dividerWall);

    createPlatform(11.5, 4.4, '#38bdf8', '台鐵第 1 月台 (1A/1B)');
    createPlatform(23.5, 4.4, '#38bdf8', '台鐵第 2 月台 (2A/2B)');
  }

  _buildB1Concourse() {
    const { length, width, b1FloorY } = STATION_DIMS;

    const floorMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.15,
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
      color: '#0ea5e9',
      roughness: 0.4,
      transparent: true,
      opacity: 0.9
    });
    this.b1Materials.push(gateMat);

    [-17.5, 17.5].forEach((zoneZ) => {
      for (let i = -4; i <= 4; i++) {
        const gate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 1.3), gateMat);
        gate.position.set(i * 2.2, b1FloorY + 0.85, zoneZ);
        this.b1Group.add(gate);
      }
    });

    const stairMat = new THREE.MeshStandardMaterial({
      color: '#64748b',
      metalness: 0.5,
      roughness: 0.4,
      transparent: true,
      opacity: 0.95
    });
    this.b1Materials.push(stairMat);

    [-17.5, 17.5].forEach((zoneZ) => {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(11, 0.4, 3.2), stairMat);
      ramp.position.set(22, (b1FloorY + STATION_DIMS.b2PlatformY) / 2, zoneZ);
      ramp.rotation.z = -Math.atan2(b1FloorY - STATION_DIMS.b2PlatformY, 11);
      this.b1Group.add(ramp);
    });

    const colMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.6,
      transparent: true,
      opacity: 0.92
    });
    this.b1Materials.push(colMat);

    for (let x = -48; x <= 48; x += 24) {
      [-24, 0, 24].forEach((z) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.2, 1.1), colMat);
        col.position.set(x, b1FloorY + 2.4, z);
        this.b1Group.add(col);
      });
    }
  }

  cycleFloorMode() {
    this.floorModeIndex = (this.floorModeIndex + 1) % FLOOR_MODES.length;
    const mode = FLOOR_MODES[this.floorModeIndex];

    if (mode === 'SPLIT') {
      this.b2Group.visible = true;
      this.b1Group.visible = true;
      this.b1Materials.forEach((m) => { m.opacity = 0.92; });
    } else if (mode === 'CUTAWAY') {
      this.b2Group.visible = true;
      this.b1Group.visible = true;
      this.b1Materials.forEach((m) => { m.opacity = 0.24; });
    } else if (mode === 'B2_ONLY') {
      this.b2Group.visible = true;
      this.b1Group.visible = false;
    } else if (mode === 'B1_ONLY') {
      this.b2Group.visible = false;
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
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
