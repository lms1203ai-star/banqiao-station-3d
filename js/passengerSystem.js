import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const PASSENGER_COUNT = 96;

export class PassengerSystem {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;

    const bodyGeo = new THREE.CapsuleGeometry(0.22, 0.95, 4, 8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.6
    });

    this.mesh = new THREE.InstancedMesh(bodyGeo, bodyMat, PASSENGER_COUNT);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.parentGroup.add(this.mesh);

    this.dummy = new THREE.Object3D();
    this.passengers = [];
    this._initPassengers();
  }

  _initPassengers() {
    const palette = ['#f8fafc', '#93c5fd', '#fdba74', '#86efac', '#fca5a5', '#cbd5e1'];
    const color = new THREE.Color();

    for (let i = 0; i < PASSENGER_COUNT; i++) {
      const zoneType = i % 3;
      let x = (Math.random() - 0.5) * 80;
      let y = STATION_DIMS.b1FloorY + 0.3 + 0.72;
      let z = (Math.random() - 0.5) * 44;

      if (zoneType === 1) {
        y = STATION_DIMS.b2PlatformY + 0.72;
        z = Math.random() < 0.5 ? -23.5 : -11.5;
      } else if (zoneType === 2) {
        y = STATION_DIMS.b2PlatformY + 0.72;
        z = Math.random() < 0.5 ? 11.5 : 23.5;
      }

      color.set(palette[i % palette.length]);
      this.mesh.setColorAt(i, color);

      this.passengers.push({
        zoneType,
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 2.4,
        vz: (Math.random() - 0.5) * 1.1,
        phase: Math.random() * Math.PI * 2
      });
    }

    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
  }

  update(dt, liveTrains = []) {
    const hasDockedTrain = liveTrains.some((t) => t.state === 'DOCKED' && t.doorsOpen);
    const speedFactor = hasDockedTrain ? 1.45 : 0.75;

    for (let i = 0; i < PASSENGER_COUNT; i++) {
      const p = this.passengers[i];
      p.phase += dt * 7 * speedFactor;
      p.x += p.vx * dt * speedFactor;
      p.z += p.vz * dt * speedFactor;

      if (p.x > 46 || p.x < -46) p.vx *= -1;

      if (p.zoneType === 0) {
        if (p.z > 25 || p.z < -25) p.vz *= -1;
      } else if (p.zoneType === 1) {
        const baseZ = p.z < -17.5 ? -23.5 : -11.5;
        if (Math.abs(p.z - baseZ) > 1.4) p.vz *= -1;
      } else {
        const baseZ = p.z < 17.5 ? 11.5 : 23.5;
        if (Math.abs(p.z - baseZ) > 1.4) p.vz *= -1;
      }

      const bob = Math.abs(Math.sin(p.phase)) * 0.06;
      this.dummy.position.set(p.x, p.y + bob, p.z);
      this.dummy.rotation.y = Math.atan2(p.vx, p.vz);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
