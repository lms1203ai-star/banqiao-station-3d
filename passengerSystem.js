import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const PASSENGER_COUNT = 90;
const STAFF_COUNT = 6;

const TRACK_Z_LOOKUP = {
  THSR: { '1B': -25.5, '1A': -21.5, '2A': -13.5, '2B': -9.5 },
  TRA:  { '1B': 9.5,   '1A': 13.5,  '2A': 21.5,  '2B': 25.5 }
};

export class PassengerSystem {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;

    const headGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const torsoGeo = new THREE.BoxGeometry(0.42, 0.52, 0.24);
    const singleLegGeo = new THREE.BoxGeometry(0.15, 0.54, 0.16);
    const armGeo = new THREE.BoxGeometry(0.12, 0.46, 0.14);
    const luggageGeo = new THREE.BoxGeometry(0.32, 0.36, 0.22);
    const wheelGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8);
    wheelGeo.rotateX(Math.PI / 2);

    const neutralMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#f1c27d', roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 });
    const luggageMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.4, metalness: 0.3 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 });

    this.headMesh = new THREE.InstancedMesh(headGeo, skinMat, PASSENGER_COUNT);
    this.torsoMesh = new THREE.InstancedMesh(torsoGeo, neutralMat, PASSENGER_COUNT);
    this.leftLegMesh = new THREE.InstancedMesh(singleLegGeo, pantsMat, PASSENGER_COUNT);
    this.rightLegMesh = new THREE.InstancedMesh(singleLegGeo, pantsMat, PASSENGER_COUNT);
    this.leftArmMesh = new THREE.InstancedMesh(armGeo, neutralMat, PASSENGER_COUNT);
    this.rightArmMesh = new THREE.InstancedMesh(armGeo, neutralMat, PASSENGER_COUNT);
    this.luggageMesh = new THREE.InstancedMesh(luggageGeo, luggageMat, PASSENGER_COUNT);
    this.luggageWheelMesh = new THREE.InstancedMesh(wheelGeo, wheelMat, PASSENGER_COUNT);

    [
      this.headMesh,
      this.torsoMesh,
      this.leftLegMesh,
      this.rightLegMesh,
      this.leftArmMesh,
      this.rightArmMesh,
      this.luggageMesh,
      this.luggageWheelMesh
    ].forEach((m) => {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.parentGroup.add(m);
    });

    const staffTorsoGeo = new THREE.BoxGeometry(0.45, 0.56, 0.26);
    const staffHeadGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const staffArmGeo = new THREE.BoxGeometry(0.13, 0.48, 0.15);
    const batonGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.52, 8);

    const staffTorsoMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 });
    const staffVestMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#eab308',
      emissiveIntensity: 0.25
    });
    const batonMat = new THREE.MeshBasicMaterial({ color: '#fb7185' });

    this.staffHeadMesh = new THREE.InstancedMesh(staffHeadGeo, skinMat, STAFF_COUNT);
    this.staffTorsoMesh = new THREE.InstancedMesh(staffTorsoGeo, staffTorsoMat, STAFF_COUNT);
    this.staffVestMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.47, 0.22, 0.28),
      staffVestMat,
      STAFF_COUNT
    );
    this.staffLeftArmMesh = new THREE.InstancedMesh(staffArmGeo, staffTorsoMat, STAFF_COUNT);
    this.staffRightArmMesh = new THREE.InstancedMesh(staffArmGeo, staffTorsoMat, STAFF_COUNT);
    this.staffBatonMesh = new THREE.InstancedMesh(batonGeo, batonMat, STAFF_COUNT);

    [
      this.staffHeadMesh,
      this.staffTorsoMesh,
      this.staffVestMesh,
      this.staffLeftArmMesh,
      this.staffRightArmMesh,
      this.staffBatonMesh
    ].forEach((m) => {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.parentGroup.add(m);
    });

    this.dummy = new THREE.Object3D();
    this.passengers = [];
    this.staffList = [];

    this._initPassengers();
    this._initStaff();
  }

  _initPassengers() {
    const shirtPalette = ['#f8fafc', '#38bdf8', '#fb923c', '#4ade80', '#f87171', '#c084fc'];
    const color = new THREE.Color();

    for (let i = 0; i < PASSENGER_COUNT; i++) {
      const zoneType = i % 3;
      let x = (Math.random() - 0.5) * 76;
      let floorY = STATION_DIMS.b1FloorY + 0.3;
      let z = (Math.random() - 0.5) * 42;

      if (zoneType === 1) {
        floorY = STATION_DIMS.b2PlatformY;
        z = (Math.random() < 0.5 ? -23.5 : -11.5) + (Math.random() - 0.5) * 2.2;
      } else if (zoneType === 2) {
        floorY = STATION_DIMS.b2PlatformY;
        z = (Math.random() < 0.5 ? 11.5 : 23.5) + (Math.random() - 0.5) * 2.2;
      }

      const shirtColor = shirtPalette[i % shirtPalette.length];
      color.set(shirtColor);
      this.torsoMesh.setColorAt(i, color);
      this.leftArmMesh.setColorAt(i, color);
      this.rightArmMesh.setColorAt(i, color);

      const heightScale = 0.92 + (i % 5) * 0.04;

      this.passengers.push({
        zoneType,
        x,
        floorY,
        z,
        vx: (Math.random() - 0.5) * 2.2,
        vz: (Math.random() - 0.5) * 0.9,
        phase: Math.random() * Math.PI * 2,
        hasLuggage: i % 2 === 0,
        heightScale
      });
    }

    if (this.torsoMesh.instanceColor) this.torsoMesh.instanceColor.needsUpdate = true;
    if (this.leftArmMesh.instanceColor) this.leftArmMesh.instanceColor.needsUpdate = true;
    if (this.rightArmMesh.instanceColor) this.rightArmMesh.instanceColor.needsUpdate = true;
  }

  _initStaff() {
    const zones = [
      { floorY: STATION_DIMS.b1FloorY + 0.3, z: 0, x: -18 },
      { floorY: STATION_DIMS.b1FloorY + 0.3, z: 17.5, x: 8 },
      { floorY: STATION_DIMS.b2PlatformY, z: -23.5, x: -14 },
      { floorY: STATION_DIMS.b2PlatformY, z: -11.5, x: 14 },
      { floorY: STATION_DIMS.b2PlatformY, z: 11.5, x: -10 },
      { floorY: STATION_DIMS.b2PlatformY, z: 23.5, x: 10 }
    ];

    zones.forEach((st, idx) => {
      this.staffList.push({
        ...st,
        vx: idx % 2 === 0 ? 1.3 : -1.3,
        phase: idx * 1.1
      });
    });
  }

  update(dt, liveTrains = []) {
    const dockedTrains = liveTrains.filter((t) => t.state === 'DOCKED' && t.doorsOpen);
    const speedFactor = dockedTrains.length > 0 ? 1.4 : 0.78;

    for (let i = 0; i < PASSENGER_COUNT; i++) {
      const p = this.passengers[i];
      p.phase += dt * 7.5 * speedFactor;

      let targetBiasZ = 0;
      if (dockedTrains.length > 0 && p.zoneType !== 0) {
        const nearest = dockedTrains[i % dockedTrains.length];
        const trackZ = TRACK_Z_LOOKUP[nearest.operator]?.[nearest.track];
        if (trackZ !== undefined) {
          if (p.zoneType === 1 && nearest.operator === 'THSR') {
            const platCenter = p.z < -17.5 ? -23.5 : -11.5;
            if (Math.abs(trackZ - platCenter) < 4.5) {
              targetBiasZ = (trackZ - platCenter) * 0.28;
            }
          } else if (p.zoneType === 2 && nearest.operator === 'TRA') {
            const platCenter = p.z < 17.5 ? 11.5 : 23.5;
            if (Math.abs(trackZ - platCenter) < 4.5) {
              targetBiasZ = (trackZ - platCenter) * 0.28;
            }
          }
        }
      }

      p.x += p.vx * dt * speedFactor;
      p.z += (p.vz + targetBiasZ) * dt * speedFactor;

      if (p.x > 44 || p.x < -44) p.vx *= -1;

      if (p.zoneType === 0) {
        if (p.z > 24 || p.z < -24) p.vz *= -1;
      } else if (p.zoneType === 1) {
        const baseZ = p.z < -17.5 ? -23.5 : -11.5;
        if (Math.abs(p.z - baseZ) > 1.55) p.vz *= -1;
      } else {
        const baseZ = p.z < 17.5 ? 11.5 : 23.5;
        if (Math.abs(p.z - baseZ) > 1.55) p.vz *= -1;
      }

      const h = p.heightScale;
      const bob = Math.abs(Math.sin(p.phase)) * 0.05 * h;
      const yaw = Math.atan2(p.vx, p.vz);
      const baseY = p.floorY + bob;
      const strideAngle = Math.sin(p.phase) * 0.52;
      const armSwing = Math.sin(p.phase) * 0.55;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const legOffset = 0.1;

      this.dummy.position.set(
        p.x + cosY * legOffset,
        baseY + 0.28 * h,
        p.z - sinY * legOffset
      );
      this.dummy.rotation.set(strideAngle, yaw, 0);
      this.dummy.scale.set(1, h, 1);
      this.dummy.updateMatrix();
      this.leftLegMesh.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(
        p.x - cosY * legOffset,
        baseY + 0.28 * h,
        p.z + sinY * legOffset
      );
      this.dummy.rotation.set(-strideAngle, yaw, 0);
      this.dummy.scale.set(1, h, 1);
      this.dummy.updateMatrix();
      this.rightLegMesh.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(p.x, baseY + 0.82 * h, p.z);
      this.dummy.rotation.set(0, yaw, 0);
      this.dummy.scale.set(1, h, 1);
      this.dummy.updateMatrix();
      this.torsoMesh.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(p.x, baseY + 1.24 * h, p.z);
      this.dummy.rotation.set(0, yaw, 0);
      this.dummy.scale.set(h, h, h);
      this.dummy.updateMatrix();
      this.headMesh.setMatrixAt(i, this.dummy.matrix);

      const sideOffset = 0.27;
      this.dummy.position.set(
        p.x + cosY * sideOffset,
        baseY + 0.82 * h,
        p.z - sinY * sideOffset
      );
      this.dummy.rotation.set(armSwing, yaw, 0);
      this.dummy.scale.set(1, h, 1);
      this.dummy.updateMatrix();
      this.leftArmMesh.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(
        p.x - cosY * sideOffset,
        baseY + 0.82 * h,
        p.z + sinY * sideOffset
      );
      this.dummy.rotation.set(-armSwing, yaw, 0);
      this.dummy.scale.set(1, h, 1);
      this.dummy.updateMatrix();
      this.rightArmMesh.setMatrixAt(i, this.dummy.matrix);

      if (p.hasLuggage) {
        const backX = p.x - sinY * 0.26;
        const backZ = p.z - cosY * 0.26;
        this.dummy.position.set(backX, baseY + 0.78 * h, backZ);
        this.dummy.rotation.set(0, yaw, 0);
        this.dummy.scale.set(1, h, 1);
        this.dummy.updateMatrix();
        this.luggageMesh.setMatrixAt(i, this.dummy.matrix);

        this.dummy.position.set(backX, baseY + 0.56 * h, backZ);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.luggageWheelMesh.setMatrixAt(i, this.dummy.matrix);
      } else {
        this.dummy.position.set(p.x, -50, p.z);
        this.dummy.scale.set(0.001, 0.001, 0.001);
        this.dummy.updateMatrix();
        this.luggageMesh.setMatrixAt(i, this.dummy.matrix);
        this.luggageWheelMesh.setMatrixAt(i, this.dummy.matrix);
      }
    }

    this.dummy.scale.set(1, 1, 1);
    this.leftLegMesh.instanceMatrix.needsUpdate = true;
    this.rightLegMesh.instanceMatrix.needsUpdate = true;
    this.torsoMesh.instanceMatrix.needsUpdate = true;
    this.headMesh.instanceMatrix.needsUpdate = true;
    this.leftArmMesh.instanceMatrix.needsUpdate = true;
    this.rightArmMesh.instanceMatrix.needsUpdate = true;
    this.luggageMesh.instanceMatrix.needsUpdate = true;
    this.luggageWheelMesh.instanceMatrix.needsUpdate = true;

    for (let s = 0; s < STAFF_COUNT; s++) {
      const st = this.staffList[s];
      st.phase += dt * 6;
      st.x += st.vx * dt;
      if (st.x > 34 || st.x < -34) st.vx *= -1;

      const bob = Math.abs(Math.sin(st.phase)) * 0.04;
      const yaw = st.vx >= 0 ? Math.PI / 2 : -Math.PI / 2;
      const baseY = st.floorY + bob;
      const armSwing = Math.sin(st.phase) * 0.45;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const sideOffset = 0.29;

      this.dummy.position.set(st.x, baseY + 0.84, st.z);
      this.dummy.rotation.set(0, yaw, 0);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      this.staffTorsoMesh.setMatrixAt(s, this.dummy.matrix);

      this.dummy.position.set(st.x, baseY + 0.92, st.z);
      this.dummy.updateMatrix();
      this.staffVestMesh.setMatrixAt(s, this.dummy.matrix);

      this.dummy.position.set(st.x, baseY + 1.28, st.z);
      this.dummy.updateMatrix();
      this.staffHeadMesh.setMatrixAt(s, this.dummy.matrix);

      this.dummy.position.set(
        st.x + cosY * sideOffset,
        baseY + 0.84,
        st.z - sinY * sideOffset
      );
      this.dummy.rotation.set(armSwing, yaw, 0);
      this.dummy.updateMatrix();
      this.staffLeftArmMesh.setMatrixAt(s, this.dummy.matrix);

      const rightArmX = st.x - cosY * sideOffset;
      const rightArmZ = st.z + sinY * sideOffset;
      this.dummy.position.set(rightArmX, baseY + 0.84, rightArmZ);
      this.dummy.rotation.set(-armSwing, yaw, 0);
      this.dummy.updateMatrix();
      this.staffRightArmMesh.setMatrixAt(s, this.dummy.matrix);

      this.dummy.position.set(
        rightArmX + sinY * 0.22,
        baseY + 0.98,
        rightArmZ + cosY * 0.22
      );
      this.dummy.rotation.set(0.85 + Math.sin(st.phase * 1.5) * 0.25, yaw, 0);
      this.dummy.updateMatrix();
      this.staffBatonMesh.setMatrixAt(s, this.dummy.matrix);
    }

    this.staffTorsoMesh.instanceMatrix.needsUpdate = true;
    this.staffVestMesh.instanceMatrix.needsUpdate = true;
    this.staffHeadMesh.instanceMatrix.needsUpdate = true;
    this.staffLeftArmMesh.instanceMatrix.needsUpdate = true;
    this.staffRightArmMesh.instanceMatrix.needsUpdate = true;
    this.staffBatonMesh.instanceMatrix.needsUpdate = true;
  }
}
