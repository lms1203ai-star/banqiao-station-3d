import * as THREE from 'three';
import { TRAIN_SPECS } from './timetableData.js';
import { STATION_DIMS } from './stationScene.js';

const CAR_LENGTH = 5.4;
const CAR_GAP = 0.36;
const CAR_WIDTH = 2.48;
const CAR_HEIGHT = 2.38;

function createDestinationBoardTexture(trainNo, carIndex, carCount, destination, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 21px "Noto Sans TC", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${trainNo}`, 12, 24);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 15px "Noto Sans TC", sans-serif';
  ctx.fillText(`第${carIndex + 1}/${carCount}車`, 12, 50);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 25px "Noto Sans TC", sans-serif';
  ctx.fillText(`往 ${destination}`, 98, 37);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createSoftHeadlightBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(254, 249, 195, 0.42)');
  grad.addColorStop(0.45, 'rgba(254, 249, 195, 0.14)');
  grad.addColorStop(1.0, 'rgba(254, 249, 195, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SOFT_BEAM_TEX = createSoftHeadlightBeamTexture();

const SHARED_WHEEL_GEO = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14);
SHARED_WHEEL_GEO.rotateX(Math.PI / 2);
const SHARED_BOGIE_GEO = new THREE.BoxGeometry(1.42, 0.38, CAR_WIDTH - 0.38);
const SHARED_SEAT_GEO = new THREE.BoxGeometry(0.36, 0.46, 0.42);

function createTrainCar({
  spec,
  isFront,
  isRear,
  hasPantograph,
  boardTexture
}) {
  const carGroup = new THREE.Group();
  const baseY = 0.65;
  const isTHSR = spec.operator === 'THSR';

  const bogieMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.22, metalness: 0.88 });
  const springMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.7 });

  [-1.75, 1.75].forEach((bx) => {
    const bogie = new THREE.Mesh(SHARED_BOGIE_GEO, bogieMat);
    bogie.position.set(bx, 0.38, 0);
    carGroup.add(bogie);

    [-1.1, 1.1].forEach((sz) => {
      const spring = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.14), springMat);
      spring.position.set(bx, 0.42, sz);
      carGroup.add(spring);
    });

    [-0.46, 0.46].forEach((ax) => {
      [-1.08, 1.08].forEach((wz) => {
        const wheel = new THREE.Mesh(SHARED_WHEEL_GEO, wheelMat);
        wheel.position.set(bx + ax, 0.32, wz);
        carGroup.add(wheel);
      });
    });
  });

  const bodyMat = new THREE.MeshStandardMaterial({
    color: spec.primaryColor,
    roughness: 0.26,
    metalness: 0.22
  });

  const underframe = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH, 0.92, CAR_WIDTH),
    bodyMat
  );
  underframe.position.set(0, baseY + 0.46, 0);
  underframe.castShadow = true;
  underframe.receiveShadow = true;
  carGroup.add(underframe);

  const upperRoofBody = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH, 0.68, CAR_WIDTH),
    bodyMat
  );
  upperRoofBody.position.set(0, baseY + CAR_HEIGHT - 0.34, 0);
  upperRoofBody.castShadow = true;
  carGroup.add(upperRoofBody);

  const roofCrown = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH - 0.14, 0.16, CAR_WIDTH - 0.36),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35, metalness: 0.35 })
  );
  roofCrown.position.set(0, baseY + CAR_HEIGHT + 0.06, 0);
  carGroup.add(roofCrown);

  [-1.45, 1.45].forEach((acX) => {
    const acUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.22, 1.45),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.45, metalness: 0.45 })
    );
    acUnit.position.set(acX, baseY + CAR_HEIGHT + 0.22, 0);
    carGroup.add(acUnit);
  });

  const pillarXPositions = [-2.45, -1.0, 0, 1.0, 2.45];
  pillarXPositions.forEach((px) => {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.82, CAR_WIDTH),
      bodyMat
    );
    post.position.set(px, baseY + 1.32, 0);
    carGroup.add(post);
  });

  const cabinFloor = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH - 0.3, 0.06, CAR_WIDTH - 0.22),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 })
  );
  cabinFloor.position.set(0, baseY + 0.94, 0);
  carGroup.add(cabinFloor);

  const seatMat = new THREE.MeshStandardMaterial({
    color: isTHSR ? '#ea580c' : '#1d4ed8',
    roughness: 0.65
  });
  [-0.58, 0.58].forEach((sx) => {
    [-0.68, 0.68].forEach((sz) => {
      const seat = new THREE.Mesh(SHARED_SEAT_GEO, seatMat);
      seat.position.set(sx, baseY + 1.18, sz);
      carGroup.add(seat);
    });
  });

  const ceilingLightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH - 0.6, 0.05, 0.45),
    new THREE.MeshBasicMaterial({ color: isTHSR ? '#fef3c7' : '#e0f2fe' })
  );
  ceilingLightStrip.position.set(0, baseY + CAR_HEIGHT - 0.72, 0);
  carGroup.add(ceilingLightStrip);

  const glassMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    transparent: true,
    opacity: 0.46,
    roughness: 0.08,
    metalness: 0.85
  });
  [-0.5, 0.5].forEach((wx) => {
    [-CAR_WIDTH / 2 + 0.03, CAR_WIDTH / 2 - 0.03].forEach((wz) => {
      const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 0.03), glassMat);
      winGlass.position.set(wx, baseY + 1.32, wz);
      carGroup.add(winGlass);
    });
  });

  const stripeMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    roughness: 0.32
  });
  [-CAR_WIDTH / 2 - 0.015, CAR_WIDTH / 2 + 0.015].forEach((sz) => {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(CAR_LENGTH - 0.06, 0.34, 0.04),
      stripeMat
    );
    stripe.position.set(0, baseY + 0.64, sz);
    carGroup.add(stripe);

    if (spec.code === 'THSR_700T') {
      const blueAccent = new THREE.Mesh(
        new THREE.BoxGeometry(CAR_LENGTH - 0.06, 0.1, 0.045),
        new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3 })
      );
      blueAccent.position.set(0, baseY + 0.4, sz);
      carGroup.add(blueAccent);
    }
  });

  if (!isRear) {
    const gangway = new THREE.Mesh(
      new THREE.BoxGeometry(CAR_GAP + 0.16, CAR_HEIGHT - 0.24, CAR_WIDTH - 0.34),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 })
    );
    gangway.position.set(-CAR_LENGTH / 2 - CAR_GAP / 2, baseY + CAR_HEIGHT / 2, 0);
    carGroup.add(gangway);
  }

  if (isFront) {
    const isTilting = spec.code === 'PUYUMA' || spec.code === 'TAROKO';
    const noseLength = spec.code === 'THSR_700T' ? 2.55 : (isTilting ? 1.72 : 1.35);
    const noseMat = new THREE.MeshStandardMaterial({
      color: spec.code === 'THSR_700T' ? '#f8fafc' : spec.stripeColor,
      roughness: 0.22,
      metalness: 0.28
    });

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(CAR_WIDTH * 0.51, noseLength, 24),
      noseMat
    );
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(CAR_LENGTH / 2 + noseLength * 0.46, baseY + CAR_HEIGHT * 0.44, 0);
    nose.castShadow = true;
    carGroup.add(nose);

    if (spec.code === 'THSR_700T') {
      const noseTip = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 14, 12),
        noseMat
      );
      noseTip.scale.set(1.8, 0.75, 1.1);
      noseTip.position.set(CAR_LENGTH / 2 + noseLength * 0.88, baseY + 0.62, 0);
      carGroup.add(noseTip);
    }

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.58, CAR_WIDTH * 0.7),
      new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.1, metalness: 0.9 })
    );
    windshield.position.set(CAR_LENGTH / 2 + noseLength * 0.34, baseY + CAR_HEIGHT * 0.68, 0);
    windshield.rotation.z = -0.38;
    carGroup.add(windshield);

    const headLightMat = new THREE.MeshBasicMaterial({ color: '#fef9c3' });
    [-0.78, 0.78].forEach((hz) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.28), headLightMat);
      lamp.position.set(CAR_LENGTH / 2 + noseLength * 0.64, baseY + 0.68, hz);
      carGroup.add(lamp);
    });

    const beamGeo = new THREE.ConeGeometry(1.85, 13, 20, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      map: SOFT_BEAM_TEX,
      color: isTHSR ? '#fef9c3' : '#e0f2fe',
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.rotation.z = -Math.PI / 2;
    beam.position.set(CAR_LENGTH / 2 + noseLength + 5.6, baseY + 0.78, 0);
    carGroup.add(beam);
  }

  if (isRear) {
    const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    [-0.78, 0.78].forEach((tz) => {
      const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.28), tailMat);
      tailLight.position.set(-CAR_LENGTH / 2 - 0.04, baseY + 0.75, tz);
      carGroup.add(tailLight);
    });
  }

  const doors = [];
  const doorMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    metalness: 0.55,
    roughness: 0.25
  });
  const doorWindowMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.85,
    roughness: 0.1
  });

  [-1.52, 1.52].forEach((dx) => {
    [-CAR_WIDTH / 2 - 0.015, CAR_WIDTH / 2 + 0.015].forEach((dz) => {
      const sign = dz < 0 ? -1 : 1;
      const doorGroup = new THREE.Group();

      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.72, 0.06), doorMat);
      const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.07), doorWindowMat);
      dWin.position.y = 0.28;
      doorGroup.add(leaf, dWin);

      doorGroup.position.set(dx, baseY + 0.96, dz);
      carGroup.add(doorGroup);

      doors.push({
        mesh: doorGroup,
        closedZ: dz,
        openZ: dz + sign * 0.3
      });
    });
  });

  const boardMat = new THREE.MeshBasicMaterial({ map: boardTexture });
  [-CAR_WIDTH / 2 - 0.03, CAR_WIDTH / 2 + 0.03].forEach((bz) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.46), boardMat);
    board.position.set(0, baseY + CAR_HEIGHT - 0.22, bz);
    if (bz < 0) {
      board.rotation.y = Math.PI;
    }
    carGroup.add(board);
  });

  if (hasPantograph) {
    const pantoGroup = new THREE.Group();
    const pantoMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.75), pantoMat);
    base.position.set(0, 0.07, 0);
    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), pantoMat);
    arm1.position.set(-0.22, 0.44, 0);
    arm1.rotation.z = -0.35;
    const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), pantoMat);
    arm2.position.set(0.22, 0.44, 0);
    arm2.rotation.z = 0.35;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.4), pantoMat);
    shoe.position.set(0, 0.8, 0);
    pantoGroup.add(base, arm1, arm2, shoe);
    pantoGroup.position.set(0, baseY + CAR_HEIGHT + 0.12, 0);
    carGroup.add(pantoGroup);
  }

  return { group: carGroup, doors };
}

export class TrainFactory {
  constructor(trainsGroup, stationScene) {
    this.trainsGroup = trainsGroup;
    this.stationScene = stationScene;
    this.activeTrains = new Map();
  }

  syncTrains(liveTrainStates, dt = 0.016) {
    const activeIds = new Set(liveTrainStates.map((t) => t.id));

    for (const [id, entry] of this.activeTrains.entries()) {
      if (!activeIds.has(id)) {
        this.trainsGroup.remove(entry.mesh);
        this.activeTrains.delete(id);
      }
    }

    for (const train of liveTrainStates) {
      if (train.state === 'SCHEDULED') continue;

      let entry = this.activeTrains.get(train.id);
      if (!entry) {
        entry = this._buildTrainAssembly(train);
        this.activeTrains.set(train.id, entry);
        this.trainsGroup.add(entry.mesh);
      }

      const pose = this.stationScene.getTrackPose(
        train.operator,
        train.track,
        train.direction,
        train.trackProgress
      );

      entry.mesh.position.set(pose.x, pose.y + STATION_DIMS.b2TrackY, pose.z);
      entry.mesh.rotation.y = pose.yaw;

      const targetOpen = train.doorsOpen ? 1 : 0;
      entry.doorOpenProgress += (targetOpen - entry.doorOpenProgress) * Math.min(1, dt * 7);

      entry.doors.forEach((d) => {
        d.mesh.position.z = d.closedZ + (d.openZ - d.closedZ) * entry.doorOpenProgress;
      });

      entry.mesh.userData = { trainData: train };
    }
  }

  _buildTrainAssembly(train) {
    const spec = TRAIN_SPECS[train.model] || TRAIN_SPECS.EMU900;
    const trainGroup = new THREE.Group();
    const allDoors = [];
    const carCount = train.cars || spec.cars;
    const step = CAR_LENGTH + CAR_GAP;
    const totalSpan = (carCount - 1) * step;
    const accent = spec.operator === 'THSR' ? '#fb923c' : '#38bdf8';

    for (let i = 0; i < carCount; i++) {
      const isFront = i === 0;
      const isRear = i === carCount - 1;
      const hasPantograph = i === 1 || i === carCount - 2;

      const boardTex = createDestinationBoardTexture(
        train.trainNo,
        i,
        carCount,
        train.destination,
        accent
      );

      const { group: carGroup, doors } = createTrainCar({
        spec,
        isFront,
        isRear,
        hasPantograph,
        boardTexture: boardTex
      });

      carGroup.position.x = totalSpan / 2 - i * step;
      trainGroup.add(carGroup);
      allDoors.push(...doors);
    }

    return {
      mesh: trainGroup,
      doors: allDoors,
      doorOpenProgress: 0
    };
  }
}
