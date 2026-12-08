import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const PASSENGER_COUNT = 90;
const STAFF_COUNT = 6;

export class PassengerSystem {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;

    const headGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const torsoGeo = new THREE.BoxGeometry(0.42, 0.52, 0.24);
    const legsGeo = new THREE.BoxGeometry(0.36, 0.56, 0.22);
    const luggageGeo = new THREE.BoxGeometry(0.32, 0.38, 0.24);

    const neutralMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#f1c27d', roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.75 });
    const luggageMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.4, metalness: 0.3 });

    this.headMesh = new THREE.InstancedMesh(headGeo, skinMat, PASSENGER_COUNT);
    this.torsoMesh = new THREE.InstancedMesh(torsoGeo, neutralMat, PASSENGER_COUNT);
    this.legsMesh = new THREE.InstancedMesh(legsGeo, pantsMat, PASSENGER_COUNT);
    this.luggageMesh = new THREE.InstancedMesh(luggageGeo, luggageMat, PASSENGER_COUNT);

    [this.headMesh, this.torsoMesh, this.legsMesh, this.luggageMesh].forEach((m) => {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.parentGroup.add(m);
    });

    const staffTorsoGeo = new THREE.BoxGeometry(0.45, 0.56, 0.26);
    const staffHeadGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const staffTorsoMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 });
    const staffVestMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#eab308',
      emissiveIntensity: 0.25
    });

    this.staffHeadMesh = new THREE.InstancedMesh(staffHeadGeo, skinMat, STAFF_COUNT);
    this.staffTorsoMesh = new THREE.InstancedMesh(staffTorsoGeo, staffTorsoMat, STAFF_COUNT);
    this.staffVestMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.47, 0.22, 0.28),
      staffVestMat,
      STAFF_COUNT
    );

    [this.staffHeadMesh, this.staffTorsoMesh, this.staffVestMesh].forEach((m) => {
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

      color.set(shirtPalette[i % shirtPalette.length]);
      this.torsoMesh.setColorAt(i, color);

      this.passengers.push({
        zoneType,
        x,
        floorY,
        z,
        vx: (Math.random() - 0.5) * 2.2,
        vz: (Math.random() - 0.5) * 0.9,
        phase: Math.random() * Math.PI * 2,
        hasLuggage: i % 2 === 0
      });
    }

    if (this.torsoMesh.instanceColor) {
      this.torsoMesh.instanceColor.needsUpdate = true;
    }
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
        if (p.zoneType === 1 && nearest.operator === 'THSR') {
          const platCenter = p.z < -17.5 ? -23.5 : -11.5;
          const trackZ = nearest.track.startsWith('1') ? (nearest.track === '1B' ? -25.5 : -21.5) : (nearest.track === '2A' ? -13.5 : -9.5);
          targetBiasZ = (trackZ - platCenter) * 0.22;
        } else if (p.zoneType === 2 && nearest.operator === 'TRA') {
          const platCenter = p.z < 17.5 ? 11.5 : 23.5;
          const trackZ = nearest.track.startsWith('1') ? (nearest.track === '1B' ? 9.5 : 13.5) : (nearest.track === '2A' ? 21.5 : 25.5);
          targetBiasZ = (trackZ - platCenter) * 0.22;
        }
      }

      p.x += p.vx * dt * speedFactor;
      p.z += (p.vz + targetBiasZ) * dt * speedFactor;

      if (p.x > 44 || p.x < -44) p.vx *= -1;

      if (p.zoneType === 0) {
        if (p.z > 24 || p.z < -24) p.vz *= -1;
      } else if (p.zoneType === 1) {
        const baseZ = p.z < -17.5 ? -23.5 : -11.5;
        if (Math.abs(p.z - baseZ) > 1.45) p.vz *= -1;
      } else {
        const baseZ = p.z < 17.5 ? 11.5 : 23.5;
        if (Math.abs(p.z - baseZ) > 1.45) p.vz *= -1;
      }

      const bob = Math.abs(Math.sin(p.phase)) * 0.05;
      const yaw = Math.atan2(p.vx, p.vz);
      const baseY = p.floorY + bob;

      this.dummy.position.set(p.x, baseY + 0.28, p.z);
      this.dummy.rotation.set(0, yaw, 0);
      this.dummy.updateMatrix();
      this.legsMesh.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(p.x, baseY + 0.82, p.z);
      this.dummy.updateMatrix();
      this.torsoMesh.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(p.x, baseY + 1.24, p.z);
      this.dummy.updateMatrix();
      this.headMesh.setMatrixAt(i, this.dummy.matrix);

      if (p.hasLuggage) {
        const backX = p.x - Math.sin(yaw) * 0.26;
        const backZ = p.z - Math.cos(yaw) * 0.26;
        this.dummy.position.set(backX, baseY + 0.78, backZ);
        this.dummy.scale.set(1, 1, 1);
      } else {
        this.dummy.position.set(p.x, -50, p.z);
        this.dummy.scale.set(0.001, 0.001, 0.001);
      }
      this.dummy.updateMatrix();
      this.luggageMesh.setMatrixAt(i, this.dummy.matrix);
      this.dummy.scale.set(1, 1, 1);
    }

    this.legsMesh.instanceMatrix.needsUpdate = true;
    this.torsoMesh.instanceMatrix.needsUpdate = true;
    this.headMesh.instanceMatrix.needsUpdate = true;
    this.luggageMesh.instanceMatrix.needsUpdate = true;

    for (let s = 0; s < STAFF_COUNT; s++) {
      const st = this.staffList[s];
      st.phase += dt * 6;
      st.x += st.vx * dt;
      if (st.x > 34 || st.x < -34) st.vx *= -1;

      const bob = Math.abs(Math.sin(st.phase)) * 0.04;
      const yaw = st.vx >= 0 ? Math.PI / 2 : -Math.PI / 2;
      const baseY = st.floorY + bob;

      this.dummy.position.set(st.x, baseY + 0.84, st.z);
      this.dummy.rotation.set(0, yaw, 0);
      this.dummy.updateMatrix();
      this.staffTorsoMesh.setMatrixAt(s, this.dummy.matrix);

      this.dummy.position.set(st.x, baseY + 0.92, st.z);
      this.dummy.updateMatrix();
      this.staffVestMesh.setMatrixAt(s, this.dummy.matrix);

      this.dummy.position.set(st.x, baseY + 1.28, st.z);
      this.dummy.updateMatrix();
      this.staffHeadMesh.setMatrixAt(s, this.dummy.matrix);
    }

    this.staffTorsoMesh.instanceMatrix.needsUpdate = true;
    this.staffVestMesh.instanceMatrix.needsUpdate = true;
    this.staffHeadMesh.instanceMatrix.needsUpdate = true;
  }
}
