import * as THREE from 'three';
import { TRAIN_SPECS } from './timetableData.js';
import { STATION_DIMS } from './stationScene.js';

const CAR_LENGTH = 5.4;
const CAR_GAP = 0.35;
const CAR_WIDTH = 2.45;
const CAR_HEIGHT = 2.35;

function createDestinationBoardTexture(trainNo, destination, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${trainNo}`, 14, 32);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
  ctx.fillText(`往 ${destination}`, 96, 32);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createTrainCar({
  spec,
  trainNo,
  destination,
  isFront,
  isRear,
  hasPantograph,
  boardTexture
}) {
  const carGroup = new THREE.Group();
  const baseY = 0.65;

  const bogieMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7, metalness: 0.5 });
  [-1.7, 1.7].forEach((bx) => {
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, CAR_WIDTH - 0.3), bogieMat);
    bogie.position.set(bx, 0.35, 0);
    carGroup.add(bogie);
  });

  const bodyMat = new THREE.MeshStandardMaterial({
    color: spec.primaryColor,
    roughness: 0.35,
    metalness: 0.15
  });
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(CAR_LENGTH, CAR_HEIGHT, CAR_WIDTH),
    bodyMat
  );
  body.position.set(0, baseY + CAR_HEIGHT / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  carGroup.add(body);

  const stripeMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    roughness: 0.4
  });
  [-CAR_WIDTH / 2 - 0.015, CAR_WIDTH / 2 + 0.015].forEach((sz) => {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(CAR_LENGTH - 0.1, 0.38, 0.04),
      stripeMat
    );
    stripe.position.set(0, baseY + 0.72, sz);
    carGroup.add(stripe);
  });

  if (isFront) {
    const noseLength = spec.code === 'THSR_700T' ? 2.2 : 1.35;
    const noseMat = new THREE.MeshStandardMaterial({
      color: spec.code === 'THSR_700T' ? '#f8fafc' : spec.stripeColor,
      roughness: 0.25,
      metalness: 0.2
    });
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(CAR_WIDTH * 0.52, noseLength, 16),
      noseMat
    );
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(CAR_LENGTH / 2 + noseLength * 0.45, baseY + CAR_HEIGHT * 0.45, 0);
    nose.castShadow = true;
    carGroup.add(nose);

    const beamGeo = new THREE.ConeGeometry(1.6, 11, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: spec.operator === 'THSR' ? '#fef9c3' : '#e0f2fe',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.rotation.z = -Math.PI / 2;
    beam.position.set(CAR_LENGTH / 2 + noseLength + 4.8, baseY + 0.85, 0);
    carGroup.add(beam);
  }

  if (isRear) {
    const tailMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 0.7
    });
    [-0.75, 0.75].forEach((tz) => {
      const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.28), tailMat);
      tailLight.position.set(-CAR_LENGTH / 2 - 0.04, baseY + 0.75, tz);
      carGroup.add(tailLight);
    });
  }

  const doors = [];
  const doorMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    metalness: 0.4,
    roughness: 0.3
  });
  [-1.45, 1.45].forEach((dx) => {
    [-CAR_WIDTH / 2 - 0.02, CAR_WIDTH / 2 + 0.02].forEach((dz) => {
      const sign = dz < 0 ? -1 : 1;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 0.06), doorMat);
      door.position.set(dx, baseY + 0.95, dz);
      carGroup.add(door);
      doors.push({
        mesh: door,
        closedZ: dz,
        openZ: dz + sign * 0.28
      });
    });
  });

  const boardMat = new THREE.MeshBasicMaterial({ map: boardTexture });
  [-CAR_WIDTH / 2 - 0.03, CAR_WIDTH / 2 + 0.03].forEach((bz) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.44), boardMat);
    board.position.set(0, baseY + CAR_HEIGHT - 0.45, bz);
    if (bz < 0) {
      board.rotation.y = Math.PI;
    }
    carGroup.add(board);
  });

  if (hasPantograph) {
    const pantoGroup = new THREE.Group();
    const pantoMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.8, roughness: 0.25 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.7), pantoMat);
    base.position.set(0, 0.07, 0);
    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), pantoMat);
    arm1.position.set(-0.22, 0.42, 0);
    arm1.rotation.z = -0.35;
    const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), pantoMat);
    arm2.position.set(0.22, 0.42, 0);
    arm2.rotation.z = 0.35;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.35), pantoMat);
    shoe.position.set(0, 0.78, 0);
    pantoGroup.add(base, arm1, arm2, shoe);
    pantoGroup.position.set(0, baseY + CAR_HEIGHT, 0);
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

    const boardTex = createDestinationBoardTexture(
      train.trainNo,
      train.destination,
      spec.operator === 'THSR' ? '#fb923c' : '#38bdf8'
    );

    for (let i = 0; i < carCount; i++) {
      const isFront = i === 0;
      const isRear = i === carCount - 1;
      const hasPantograph = i === 1 || i === carCount - 2;

      const { group: carGroup, doors } = createTrainCar({
        spec,
        trainNo: train.trainNo,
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
