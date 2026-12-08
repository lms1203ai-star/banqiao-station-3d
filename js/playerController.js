import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const EYE_HEIGHT = 1.65;

export class PlayerController {
  constructor(stationScene, trainFactory) {
    this.stationScene = stationScene;
    this.trainFactory = trainFactory;
    this.camera = stationScene.camera;
    this.controls = stationScene.controls;
    this.domElement = stationScene.renderer.domElement;

    this.mode = 'GOD';
    this.followedTrainId = null;

    this.playerPos = new THREE.Vector3(0, STATION_DIMS.b1FloorY + 0.3 + EYE_HEIGHT, 17.5);
    this.yaw = 0;
    this.pitch = 0;
    this.walkSpeed = 7.5;

    this.joyVec = { x: 0, y: 0 };
    this.joyPointerId = null;

    this.lookPointerId = null;
    this.lastLookPos = { x: 0, y: 0 };
    this.lookMoved = false;

    this.walkTarget = null;
    this.pendingBoardTrainId = null;

    this.boardedTrainId = null;
    this.boardedOffset = new THREE.Vector3(0, 1.8, 0);

    this.lastGateToastTime = 0;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this._bindJoystick();
    this._bindFPSTouchLookAndTap();
  }

  setMode(nextMode) {
    this.mode = nextMode;
    this.walkTarget = null;
    this.pendingBoardTrainId = null;

    if (nextMode === 'GOD') {
      this.boardedTrainId = null;
      this.followedTrainId = null;
      this.controls.enabled = true;
      this.camera.position.set(58, 34, 62);
      this.controls.target.set(0, 3.5, 0);
    } else if (nextMode === 'FOLLOW') {
      this.boardedTrainId = null;
      this.controls.enabled = true;
      this._pickNextActiveTrain();
    } else if (nextMode === 'FPS') {
      this.boardedTrainId = null;
      this.followedTrainId = null;
      this.controls.enabled = false;
      this.playerPos.set(-6, STATION_DIMS.b1FloorY + 0.3 + EYE_HEIGHT, 17.5);
      this.yaw = -Math.PI / 2;
      this.pitch = -0.05;
      this._syncCameraToPlayer();
    }

    this._updateUIState();
  }

  followTrainById(trainId) {
    this.mode = 'FOLLOW';
    this.followedTrainId = trainId;
    this.controls.enabled = true;
    this._updateUIState();
  }

  exitTrainToPlatform() {
    if (!this.boardedTrainId) return;
    const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
    this.boardedTrainId = null;

    if (entry) {
      const p = entry.mesh.position;
      const offsetZ = p.z < 0 ? 2.6 : -2.6;
      this.playerPos.set(p.x, STATION_DIMS.b2PlatformY + EYE_HEIGHT, p.z + offsetZ);
    } else {
      this.playerPos.set(0, STATION_DIMS.b2PlatformY + EYE_HEIGHT, 11.5);
    }
    this._syncCameraToPlayer();
    this._updateUIState();
  }

  _pickNextActiveTrain() {
    if (!this.trainFactory) return;
    const first = this.trainFactory.activeTrains.values().next().value;
    this.followedTrainId = first ? first.mesh.userData?.trainData?.id || null : null;
  }

  _updateUIState() {
    const joyEl = document.getElementById('joystick-zone');
    const bannerEl = document.getElementById('fps-banner');
    const exitBtn = document.getElementById('btn-exit-train');
    const statusText = document.getElementById('fps-status-text');

    const btnGod = document.getElementById('btn-view-god');
    const btnFollow = document.getElementById('btn-follow-train');
    const btnFps = document.getElementById('btn-view-fps');

    btnGod?.classList.toggle('active', this.mode === 'GOD');
    btnFollow?.classList.toggle('active', this.mode === 'FOLLOW');
    btnFps?.classList.toggle('active', this.mode === 'FPS');

    if (this.mode === 'FPS') {
      joyEl?.classList.remove('hidden-el');
      bannerEl?.classList.remove('hidden-el');
      if (this.boardedTrainId) {
        exitBtn?.classList.remove('hidden-el');
        const tData = this.trainFactory?.activeTrains.get(this.boardedTrainId)?.mesh.userData?.trainData;
        statusText.textContent = tData
          ? `搭乘中：${tData.modelName} #${tData.trainNo}（往 ${tData.destination}）`
          : '列車搭乘中';
      } else {
        exitBtn?.classList.add('hidden-el');
        statusText.textContent = '第一人稱乘客模式 · 搖桿移動 / 滑動轉頭 / 點擊地板或列車走過去';
      }
    } else {
      joyEl?.classList.add('hidden-el');
      bannerEl?.classList.add('hidden-el');
      exitBtn?.classList.add('hidden-el');
    }
  }

  _bindJoystick() {
    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    if (!zone || !knob) return;

    const maxRadius = 34;

    const updateKnob = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.x = dx / maxRadius;
      this.joyVec.y = -dy / maxRadius;
      if (Math.hypot(this.joyVec.x, this.joyVec.y) > 0.12) {
        this.walkTarget = null;
      }
    };

    zone.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'FPS' || this.boardedTrainId) return;
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      updateKnob(e.clientX, e.clientY);
    });

    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.stopPropagation();
      updateKnob(e.clientX, e.clientY);
    });

    const resetJoy = (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      this.joyPointerId = null;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      knob.style.transform = 'translate(0px, 0px)';
    };

    zone.addEventListener('pointerup', resetJoy);
    zone.addEventListener('pointercancel', resetJoy);
  }

  _bindFPSTouchLookAndTap() {
    this.domElement.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'FPS' || this.boardedTrainId) return;
      this.lookPointerId = e.pointerId;
      this.lastLookPos = { x: e.clientX, y: e.clientY };
      this.lookMoved = false;
    });

    this.domElement.addEventListener('pointermove', (e) => {
      if (this.mode !== 'FPS' || this.boardedTrainId || e.pointerId !== this.lookPointerId) return;
      const dx = e.clientX - this.lastLookPos.x;
      const dy = e.clientY - this.lastLookPos.y;
      if (Math.hypot(dx, dy) > 4) {
        this.lookMoved = true;
      }
      this.lastLookPos = { x: e.clientX, y: e.clientY };

      this.yaw -= dx * 0.0055;
      this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.0045));
      this._syncCameraToPlayer();
    });

    this.domElement.addEventListener('pointerup', (e) => {
      if (this.mode !== 'FPS' || this.boardedTrainId || e.pointerId !== this.lookPointerId) return;
      const wasTap = !this.lookMoved;
      this.lookPointerId = null;

      if (wasTap) {
        this._handleFPSTapNavigate(e.clientX, e.clientY);
      }
    });
  }

  _handleFPSTapNavigate(clientX, clientY) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    if (this.trainFactory) {
      for (const [id, entry] of this.trainFactory.activeTrains.entries()) {
        const tData = entry.mesh.userData?.trainData;
        if (!tData || !tData.doorsOpen) continue;
        const hits = this.raycaster.intersectObject(entry.mesh, true);
        if (hits.length > 0) {
          const hitPt = hits[0].point;
          const platZ = hitPt.z < 0 ? hitPt.z + 2.2 : hitPt.z - 2.2;
          this.walkTarget = new THREE.Vector3(hitPt.x, STATION_DIMS.b2PlatformY + EYE_HEIGHT, platZ);
          this.pendingBoardTrainId = id;
          const statusText = document.getElementById('fps-status-text');
          if (statusText) {
            statusText.textContent = `正在前往 #${tData.trainNo} 車門準備登車...`;
          }
          return;
        }
      }
    }

    const onB1 = this.playerPos.y > (STATION_DIMS.b1FloorY + STATION_DIMS.b2PlatformY) / 2;
    const planeY = (onB1 ? STATION_DIMS.b1FloorY : STATION_DIMS.b2PlatformY) + EYE_HEIGHT;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
    const intersectPt = new THREE.Vector3();

    if (this.raycaster.ray.intersectPlane(plane, intersectPt)) {
      intersectPt.x = Math.max(-55, Math.min(55, intersectPt.x));
      intersectPt.z = Math.max(-28, Math.min(28, intersectPt.z));
      intersectPt.y = planeY;
      this.walkTarget = intersectPt;
      this.pendingBoardTrainId = null;
    }
  }

  update(dt) {
    if (this.mode === 'FOLLOW') {
      if (!this.followedTrainId || !this.trainFactory?.activeTrains.has(this.followedTrainId)) {
        this._pickNextActiveTrain();
      }
      const entry = this.followedTrainId ? this.trainFactory?.activeTrains.get(this.followedTrainId) : null;
      if (entry) {
        const targetPos = entry.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0));
        const prevTarget = this.controls.target.clone();
        this.controls.target.lerp(targetPos, Math.min(1, dt * 5));
        const delta = this.controls.target.clone().sub(prevTarget);
        this.camera.position.add(delta);
      }
      return;
    }

    if (this.mode !== 'FPS') return;

    if (this.boardedTrainId) {
      const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
      const tData = entry?.mesh.userData?.trainData;
      if (!entry || !tData) {
        this.exitTrainToPlatform();
        return;
      }
      this.playerPos.copy(entry.mesh.position).add(this.boardedOffset);
      this._syncCameraToPlayer();
      return;
    }

    let moveX = 0;
    let moveZ = 0;

    if (Math.abs(this.joyVec.x) > 0.05 || Math.abs(this.joyVec.y) > 0.05) {
      const forwardX = Math.sin(this.yaw);
      const forwardZ = Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      moveX = (forwardX * this.joyVec.y + rightX * this.joyVec.x) * this.walkSpeed * dt;
      moveZ = (forwardZ * this.joyVec.y + rightZ * this.joyVec.x) * this.walkSpeed * dt;
    } else if (this.walkTarget) {
      const toTarget = new THREE.Vector3().subVectors(this.walkTarget, this.playerPos);
      const dist = Math.hypot(toTarget.x, toTarget.z);
      if (dist < 0.45) {
        this.walkTarget = null;
        if (this.pendingBoardTrainId) {
          this._tryBoardTrain(this.pendingBoardTrainId);
          this.pendingBoardTrainId = null;
        }
      } else {
        const step = Math.min(dist, this.walkSpeed * dt);
        moveX = (toTarget.x / dist) * step;
        moveZ = (toTarget.z / dist) * step;
      }
    }

    this.playerPos.x = Math.max(-56, Math.min(56, this.playerPos.x + moveX));
    this.playerPos.z = Math.max(-28, Math.min(28, this.playerPos.z + moveZ));

    this._handleEscalatorTransition();
    this._handleTicketGateFeedback();
    this._syncCameraToPlayer();
  }

  _handleEscalatorTransition() {
    const nearEscalatorX = Math.abs(this.playerPos.x - 22) < 5.5;
    const nearZoneZ = Math.abs(Math.abs(this.playerPos.z) - 17.5) < 3.5;
    if (!nearEscalatorX || !nearZoneZ) return;

    const b1Eye = STATION_DIMS.b1FloorY + EYE_HEIGHT;
    const b2Eye = STATION_DIMS.b2PlatformY + EYE_HEIGHT;
    const onB1 = this.playerPos.y > (b1Eye + b2Eye) / 2;

    const targetEye = onB1 ? b2Eye : b1Eye;
    if (Math.abs(this.playerPos.y - targetEye) > 0.15) {
      this.playerPos.y += (targetEye - this.playerPos.y) * 0.18;
    }
  }

  _handleTicketGateFeedback() {
    const b1Eye = STATION_DIMS.b1FloorY + EYE_HEIGHT;
    const onB1 = Math.abs(this.playerPos.y - b1Eye) < 1.2;
    const nearGate = Math.abs(this.playerPos.x) < 10.5 && Math.abs(Math.abs(this.playerPos.z) - 17.5) < 1.3;
    const now = performance.now();

    if (onB1 && nearGate && now - this.lastGateToastTime > 3000) {
      this.lastGateToastTime = now;
      const statusText = document.getElementById('fps-status-text');
      if (statusText && !this.boardedTrainId) {
        statusText.textContent = '嗶！已通過板橋站剪票閘門 · 前往手扶梯下 B2 月台';
      }
    }
  }

  _tryBoardTrain(trainId) {
    const entry = this.trainFactory?.activeTrains.get(trainId);
    const tData = entry?.mesh.userData?.trainData;
    const statusText = document.getElementById('fps-status-text');

    if (!entry || !tData || !tData.doorsOpen) {
      if (statusText) {
        statusText.textContent = '車門尚未開啟或列車已離站，請選擇停靠且開門中的列車。';
      }
      return;
    }

    this.boardedTrainId = trainId;
    this.boardedOffset.set(0, 1.85, 0);
    this._updateUIState();
  }

  _syncCameraToPlayer() {
    this.camera.position.copy(this.playerPos);
    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }
}
