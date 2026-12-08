import * as THREE from 'three';
import { TRAIN_SPECS } from './timetableData.js';
import { STATION_DIMS } from './stationScene.js';

const CAR_LENGTH = 5.4;
const CAR_GAP = 0.38;
const CAR_WIDTH = 2.48;
const CAR_HEIGHT = 2.38;

function createDestinationBoardTexture(trainNo, carIndex, carCount, destination, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#070b14';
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

function createTrainCar({
  spec,
  trainNo,
  carIndex,
  carCount,
  destination,
  isFront,
  isRear,
  hasPantograph,
  boardTexture
}) {
  const carGroup = new THREE.Group();
  const baseY = 0.65;

  const bogieMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65, metalness: 0.55 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.25, metalness: 0.85 });
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 12);
  wheelGeo.rotateX(Math.PI / 2);

  [-1.75, 1.75].forEach((bx) => {
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.42, CAR_WIDTH - 0.36), bogieMat);
    bogie.position.set(bx, 0.38, 0);
    carGroup.add(bogie);

    [-0.45, 0.45].forEach((ax) => {
      [-1.08, 1.08].forEach((wz) => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.position.set(bx + ax, 0.32, wz);
        carGroup.add(wheel);
      });
    });
  });

  const bodyMat = new THREE.MeshStandardMaterial({
    color: spec.primaryColor,
    roughness: 0.3,
    metalness: 0.18
  });
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH, CAR_HEIGHT, CAR_WIDTH),
    bodyMat
  );
  body.position.set(0, baseY + CAR_HEIGHT / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  carGroup.add(body);

  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH - 0.2, 0.14, CAR_WIDTH - 0.35),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4, metalness: 0.3 })
  );
  roofCap.position.set(0, baseY + CAR_HEIGHT + 0.05, 0);
  carGroup.add(roofCap);

  [-1.4, 1.4].forEach((acX) => {
    const acUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.22, 1.45),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.5, metalness: 0.4 })
    );
    acUnit.position.set(acX, baseY + CAR_HEIGHT + 0.21, 0);
    carGroup.add(acUnit);
  });

  const stripeMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    roughness: 0.35
  });
  [-CAR_WIDTH / 2 - 0.015, CAR_WIDTH / 2 + 0.015].forEach((sz) => {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(CAR_LENGTH - 0.08, 0.34, 0.04),
      stripeMat
    );
    stripe.position.set(0, baseY + 0.68, sz);
    carGroup.add(stripe);

    if (spec.code === 'THSR_700T') {
      const blueAccent = new THREE.Mesh(
        new THREE.BoxGeometry(CAR_LENGTH - 0.08, 0.1, 0.045),
        new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35 })
      );
      blueAccent.position.set(0, baseY + 0.44, sz);
      carGroup.add(blueAccent);
    }
  });

  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.12,
    metalness: 0.75
  });
  const cabinGlowMat = new THREE.MeshBasicMaterial({
    color: spec.operator === 'THSR' ? '#fef3c7' : '#e0f2fe',
    transparent: true,
    opacity: 0.26
  });

  [-0.55, 0.55].forEach((winX) => {
    [-CAR_WIDTH / 2 - 0.018, CAR_WIDTH / 2 + 0.018].forEach((wz) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.03), windowGlassMat);
      win.position.set(winX, baseY + CAR_HEIGHT - 0.72, wz);
      carGroup.add(win);

      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.02), cabinGlowMat);
      glow.position.set(winX, baseY + CAR_HEIGHT - 0.72, wz + (wz < 0 ? 0.015 : -0.015));
      carGroup.add(glow);
    });
  });

  if (!isRear) {
    const gangway = new THREE.Mesh(
      new THREE.BoxGeometry(CAR_GAP + 0.18, CAR_HEIGHT - 0.25, CAR_WIDTH - 0.32),
      new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 })
    );
    gangway.position.set(-CAR_LENGTH / 2 - CAR_GAP / 2, baseY + CAR_HEIGHT / 2, 0);
    carGroup.add(gangway);
  }

  if (isFront) {
    const isTilting = spec.code === 'PUYUMA' || spec.code === 'TAROKO';
    const noseLength = spec.code === 'THSR_700T' ? 2.35 : (isTilting ? 1.65 : 1.35);
    const noseMat = new THREE.MeshStandardMaterial({
      color: spec.code === 'THSR_700T' ? '#f8fafc' : spec.stripeColor,
      roughness: 0.25,
      metalness: 0.25
    });

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(CAR_WIDTH * 0.51, noseLength, 20),
      noseMat
    );
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(CAR_LENGTH / 2 + noseLength * 0.46, baseY + CAR_HEIGHT * 0.45, 0);
    nose.castShadow = true;
    carGroup.add(nose);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.56, CAR_WIDTH * 0.68),
      windowGlassMat
    );
    windshield.position.set(CAR_LENGTH / 2 + noseLength * 0.35, baseY + CAR_HEIGHT * 0.68, 0);
    windshield.rotation.z = -0.35;
    carGroup.add(windshield);

    const headLightMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
    [-0.78, 0.78].forEach((hz) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.26), headLightMat);
      lamp.position.set(CAR_LENGTH / 2 + noseLength * 0.65, baseY + 0.68, hz);
      carGroup.add(lamp);
    });

    const beamGeo = new THREE.ConeGeometry(1.75, 12, 18, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: spec.operator === 'THSR' ? '#fef9c3' : '#e0f2fe',
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.rotation.z = -Math.PI / 2;
    beam.position.set(CAR_LENGTH / 2 + noseLength + 5.2, baseY + 0.8, 0);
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
    metalness: 0.5,
    roughness: 0.28
  });
  [-1.5, 1.5].forEach((dx) => {
    [-CAR_WIDTH / 2 - 0.02, CAR_WIDTH / 2 + 0.02].forEach((dz) => {
      const sign = dz < 0 ? -1 : 1;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.68, 0.06), doorMat);
      door.position.set(dx, baseY + 0.96, dz);
      carGroup.add(door);
      doors.push({
        mesh: door,
        closedZ: dz,
        openZ: dz + sign * 0.3
      });
    });
  });

  const boardMat = new THREE.MeshBasicMaterial({ map: boardTexture });
  [-CAR_WIDTH / 2 - 0.03, CAR_WIDTH / 2 + 0.03].forEach((bz) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.46), boardMat);
    board.position.set(0, baseY + CAR_HEIGHT - 0.16, bz);
    if (bz < 0) {
      board.rotation.y = Math.PI;
    }
    carGroup.add(board);
  });

  if (hasPantograph) {
    const pantoGroup = new THREE.Group();
    const pantoMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.2 });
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
    pantoGroup.position.set(0, baseY + CAR_HEIGHT + 0.1, 0);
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
        trainNo: train.trainNo,
        carIndex: i,
        carCount,
        destination: train.destination,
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
