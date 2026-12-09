import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const B1_GROUND_Y = STATION_DIMS.b1FloorY + 0.3;
const B2_PLATFORM_Y = STATION_DIMS.b2PlatformY;
const BOY_EYE_OFFSET = 1.18;
const FPS_EYE_OFFSET = 1.24;
const CABIN_SEAT_OFFSET = 1.62;

function createLittleRailfanMesh() {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f5cba7', roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.5 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.5 });
  const bagMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.45 });
  const cameraMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.3 });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), jacketMat);
  torso.position.set(0, 0.68, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.08, 0.23), trimMat);
  chestStripe.position.set(0, 0.76, 0);
  bodyGroup.add(chestStripe);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.14), bagMat);
  backpack.position.set(0, 0.7, -0.17);
  backpack.castShadow = true;
  bodyGroup.add(backpack);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.06, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.set(0, 0.02, -0.01);
  headGroup.add(hair);

  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    capMat
  );
  capDome.position.set(0, 0.06, 0);
  headGroup.add(capDome);

  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.14), capMat);
  capBrim.position.set(0, 0.07, 0.16);
  headGroup.add(capBrim);

  [-0.06, 0.06].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), hairMat);
    eye.position.set(ex, 0.0, 0.16);
    headGroup.add(eye);
  });

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.23, 0.85, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.11), jacketMat);
  lArmMesh.position.set(0, -0.15, 0);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  lHand.position.set(0, -0.33, 0);
  leftArmPivot.add(lArmMesh, lHand);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.23, 0.85, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.11), jacketMat);
  rArmMesh.position.set(0, -0.15, 0);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  rHand.position.set(0, -0.33, 0);

  const cameraBody = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.07), cameraMat);
  cameraBody.position.set(0.04, -0.18, 0.06);
  const cameraLens = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 8), trimMat);
  cameraLens.rotation.x = Math.PI / 2;
  cameraLens.position.set(0.04, -0.18, 0.1);
  rightArmPivot.add(rArmMesh, rHand, cameraBody, cameraLens);
  bodyGroup.add(rightArmPivot);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.095, 0.47, 0);
  const lShorts = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.16), shortsMat);
  lShorts.position.set(0, -0.08, 0);
  const lCalf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.12), skinMat);
  lCalf.position.set(0, -0.26, 0);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.22), shoeMat);
  lShoe.position.set(0, -0.41, 0.04);
  leftLegPivot.add(lShorts, lCalf, lShoe);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.095, 0.47, 0);
  const rShorts = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.16), shortsMat);
  rShorts.position.set(0, -0.08, 0);
  const rCalf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.12), skinMat);
  rCalf.position.set(0, -0.26, 0);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.22), shoeMat);
  rShoe.position.set(0, -0.41, 0.04);
  rightLegPivot.add(rShorts, rCalf, rShoe);
  bodyGroup.add(rightLegPivot);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot
  };
}

export class PlayerController {
  constructor(stationScene, trainFactory) {
    this.stationScene = stationScene;
    this.trainFactory = trainFactory;
    this.camera = stationScene.camera;
    this.controls = stationScene.controls;
    this.domElement = stationScene.renderer.domElement;

    this.perspective = 'THIRD_PERSON';
    this.followTrainMode = false;
    this.followedTrainId = null;

    this.playerPos = new THREE.Vector3(-6, B1_GROUND_Y, 17.5);
    this.yaw = -Math.PI / 2;
    this.pitch = 0.14;
    this.thirdPersonDistance = 4.6;

    this.walkSpeed = 6.2;
    this.sprintSpeed = 11.2;
    this.isSprinting = false;

    this.animPhase = 0;
    this.actionTimer = 0;
    this.currentAction = null;

    this.joyVec = { x: 0, y: 0 };
    this.joyPointerId = null;
    this.joyOrigin = { x: 0, y: 0 };

    this.lookPointerId = null;
    this.lastLookPos = { x: 0, y: 0 };
    this.lookMoved = false;

    this.keysDown = new Set();

    this.boardedTrainId = null;
    this.lastGateToastTime = 0;
    this.currentContextAction = { type: 'WAVE_PHOTO', label: '揮手／拍照', targetTrainId: null };

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.boyRig = createLittleRailfanMesh();
    this.stationScene.scene.add(this.boyRig.root);
    this._syncBoyVisibilityAndPose(0, false);

    this._bindTouchControls();
    this._bindKeyboardControls();
    this._bindActionButtons();
    this._updateUIState();
  }

  togglePerspective() {
    this.perspective = this.perspective === 'THIRD_PERSON' ? 'FIRST_PERSON' : 'THIRD_PERSON';
    this.followTrainMode = false;
    this.followedTrainId = null;
    this.controls.enabled = false;
    this._syncBoyVisibilityAndPose(0, false);
    this._applyCamera(0.18);
    this._updateUIState();
  }

  setGodView() {
    this.perspective = 'THIRD_PERSON';
    this.followTrainMode = false;
    this.followedTrainId = null;
    this.boardedTrainId = null;
    this.controls.enabled = true;
    this.camera.position.set(56, 32, 60);
    this.controls.target.set(0, 3.5, 0);
    this._syncBoyVisibilityAndPose(0, false);
    this._updateUIState();
  }

  setFollowTrainMode(trainId = null) {
    this.perspective = 'THIRD_PERSON';
    this.boardedTrainId = null;
    this.followTrainMode = true;
    this.controls.enabled = true;
    if (trainId) {
      this.followedTrainId = trainId;
    } else if (!this.followedTrainId && this.trainFactory) {
      const first = this.trainFactory.activeTrains.values().next().value;
      this.followedTrainId = first ? first.mesh.userData?.trainData?.id || null : null;
    }
    this._syncBoyVisibilityAndPose(0, false);
    this._updateUIState();
  }

  setSprint(active) {
    this.isSprinting = Boolean(active);
    document.getElementById('btn-sprint-toggle')?.classList.toggle('active', this.isSprinting);
  }

  triggerContextualAction() {
    if (this.boardedTrainId) {
      this.exitTrainToPlatform();
      return;
    }

    const ctx = this._computeContextAction();
    if (ctx.type === 'BOARD_TRAIN' && ctx.targetTrainId) {
      this._tryBoardTrain(ctx.targetTrainId);
    } else if (ctx.type === 'SWITCH_FLOOR') {
      this._toggleFloorLevel();
    } else {
      this.currentAction = 'WAVE_PHOTO';
      this.actionTimer = 1.4;
      this._setBannerText('小鐵道迷舉起相機與揮手，正在觀察雙鐵動態！');
    }
  }

  _toggleFloorLevel() {
    const midY = (B1_GROUND_Y + B2_PLATFORM_Y) / 2;
    const onB1 = this.playerPos.y > midY;
    this.playerPos.y = onB1 ? B2_PLATFORM_Y : B1_GROUND_Y;
    this.playerPos.x = 20;
    this.playerPos.z = onB1 ? 15.5 : 17.5;
    this._setBannerText(onB1 ? '已抵達 B2 雙鐵月台層' : '已返回 B1 穿堂層');
    this._applyCamera(1);
  }

  exitTrainToPlatform() {
    if (!this.boardedTrainId) return;
    const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
    this.boardedTrainId = null;

    if (entry) {
      const p = entry.mesh.position;
      const offsetZ = p.z < 0 ? 2.6 : -2.6;
      this.playerPos.set(p.x, B2_PLATFORM_Y, p.z + offsetZ);
    } else {
      this.playerPos.set(0, B2_PLATFORM_Y, 13.5);
    }
    this._syncBoyVisibilityAndPose(0, false);
    this._applyCamera(1);
    this._updateUIState();
  }

  _computeContextAction() {
    if (this.boardedTrainId) {
      return { type: 'EXIT_TRAIN', label: '下車回月台', targetTrainId: this.boardedTrainId };
    }

    if (this.trainFactory) {
      for (const [id, entry] of this.trainFactory.activeTrains.entries()) {
        const tData = entry.mesh.userData?.trainData;
        if (!tData || !tData.doorsOpen) continue;
        const dist = Math.hypot(
          entry.mesh.position.x - this.playerPos.x,
          entry.mesh.position.z - this.playerPos.z
        );
        if (dist < 16) {
          return { type: 'BOARD_TRAIN', label: `上車 #${tData.trainNo}`, targetTrainId: id };
        }
      }
    }

    const nearStair = Math.abs(this.playerPos.x - 22) < 9 && Math.abs(Math.abs(this.playerPos.z) - 17.5) < 6;
    if (nearStair) {
      const onB1 = this.playerPos.y > (B1_GROUND_Y + B2_PLATFORM_Y) / 2;
      return { type: 'SWITCH_FLOOR', label: onB1 ? '下 B2 月台' : '上 B1 穿堂', targetTrainId: null };
    }

    return { type: 'WAVE_PHOTO', label: '揮手／拍照', targetTrainId: null };
  }

  _tryBoardTrain(trainId) {
    const entry = this.trainFactory?.activeTrains.get(trainId);
    const tData = entry?.mesh.userData?.trainData;
    if (!entry || !tData || !tData.doorsOpen) {
      this._setBannerText('車門尚未開啟或列車已離站，請靠近停靠開門中的列車。');
      return;
    }
    this.boardedTrainId = trainId;
    this.isSprinting = false;
    this._syncBoyVisibilityAndPose(0, false);
    this._applyCamera(1);
    this._updateUIState();
  }

  _setBannerText(msg) {
    const el = document.getElementById('fps-status-text');
    if (el) el.textContent = msg;
  }

  _updateUIState() {
    const isExplorationActive = !this.controls.enabled;
    const hudEl = document.getElementById('explorer-hud');
    const bannerEl = document.getElementById('fps-banner');
    const btnPersp = document.getElementById('btn-perspective-toggle');
    const btnCtx = document.getElementById('btn-context-action');

    const btnGod = document.getElementById('btn-view-god');
    const btnFollow = document.getElementById('btn-follow-train');
    const btnExplore = document.getElementById('btn-view-fps');

    btnGod?.classList.toggle('active', !this.followTrainMode && this.controls.enabled);
    btnFollow?.classList.toggle('active', this.followTrainMode);
    btnExplore?.classList.toggle('active', isExplorationActive);

    if (isExplorationActive) {
      hudEl?.classList.remove('hidden-el');
      bannerEl?.classList.remove('hidden-el');
    } else {
      hudEl?.classList.add('hidden-el');
      bannerEl?.classList.add('hidden-el');
      this.joyVec.x = 0;
      this.joyVec.y = 0;
    }

    if (btnPersp) {
      btnPersp.textContent = this.perspective === 'THIRD_PERSON' ? '第一人稱' : '第三人稱';
      btnPersp.classList.toggle('active', this.perspective === 'FIRST_PERSON');
    }

    const ctx = this._computeContextAction();
    this.currentContextAction = ctx;
    if (btnCtx) {
      btnCtx.textContent = ctx.label;
    }

    if (isExplorationActive && !this.actionTimer) {
      if (this.boardedTrainId) {
        const tData = this.trainFactory?.activeTrains.get(this.boardedTrainId)?.mesh.userData?.trainData;
        this._setBannerText(
          tData
            ? `已就座搭乘：${tData.modelName} #${tData.trainNo}（往 ${tData.destination}）· 右滑環顧窗外`
            : '列車客艙搭乘中'
        );
      } else {
        this._setBannerText(
          this.perspective === 'THIRD_PERSON'
            ? '第三人稱探索 · 左半螢幕動態搖桿走動 / 右半螢幕滑動轉頭'
            : '第一人稱小男孩視角 · 左半螢幕動態搖桿走動 / 右半螢幕滑動轉頭'
        );
      }
    }
  }

  _bindActionButtons() {
    document.getElementById('btn-perspective-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.togglePerspective();
    });

    document.getElementById('btn-context-action')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.triggerContextualAction();
    });

    const sprintBtn = document.getElementById('btn-sprint-toggle');
    sprintBtn?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.setSprint(true);
    });
    sprintBtn?.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      this.setSprint(false);
    });
    sprintBtn?.addEventListener('pointercancel', () => this.setSprint(false));
    sprintBtn?.addEventListener('pointerleave', () => {
      if (!this.keysDown.has('ShiftLeft') && !this.keysDown.has('ShiftRight')) {
        this.setSprint(false);
      }
    });
  }

  _bindTouchControls() {
    const dynRing = document.getElementById('dynamic-joystick-ring');
    const dynKnob = document.getElementById('dynamic-joystick-knob');
    const maxRadius = 42;

    const positionJoystick = (clientX, clientY) => {
      if (!dynRing || !dynKnob) return;
      dynRing.style.left = `${clientX}px`;
      dynRing.style.top = `${clientY}px`;
      dynKnob.style.transform = 'translate(0px, 0px)';
      dynRing.classList.remove('hidden-el');
    };

    const moveJoystick = (clientX, clientY) => {
      if (!dynKnob) return;
      let dx = clientX - this.joyOrigin.x;
      let dy = clientY - this.joyOrigin.y;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      dynKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.x = dx / maxRadius;
      this.joyVec.y = -dy / maxRadius;
    };

    const hideJoystick = () => {
      this.joyPointerId = null;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      dynRing?.classList.add('hidden-el');
    };

    this.domElement.addEventListener('pointerdown', (e) => {
      if (this.controls.enabled || this.boardedTrainId) return;

      const halfWidth = window.innerWidth * 0.5;
      if (e.clientX < halfWidth && this.joyPointerId === null) {
        this.joyPointerId = e.pointerId;
        this.joyOrigin = { x: e.clientX, y: e.clientY };
        positionJoystick(e.clientX, e.clientY);
      } else if (this.lookPointerId === null) {
        this.lookPointerId = e.pointerId;
        this.lastLookPos = { x: e.clientX, y: e.clientY };
        this.lookMoved = false;
      }
    });

    this.domElement.addEventListener('pointermove', (e) => {
      if (this.controls.enabled) return;

      if (e.pointerId === this.joyPointerId) {
        moveJoystick(e.clientX, e.clientY);
        return;
      }

      if (e.pointerId === this.lookPointerId) {
        const dx = e.clientX - this.lastLookPos.x;
        const dy = e.clientY - this.lastLookPos.y;
        if (Math.hypot(dx, dy) > 4) this.lookMoved = true;
        this.lastLookPos = { x: e.clientX, y: e.clientY };

        this.yaw -= dx * 0.0052;
        this.pitch = Math.max(-0.85, Math.min(0.95, this.pitch - dy * 0.0042));
      }
    });

    const releasePointer = (e) => {
      if (e.pointerId === this.joyPointerId) {
        hideJoystick();
      }
      if (e.pointerId === this.lookPointerId) {
        const wasTap = !this.lookMoved;
        this.lookPointerId = null;
        if (wasTap && !this.boardedTrainId && !this.controls.enabled) {
          this._handleTapTrainOrSign(e.clientX, e.clientY);
        }
      }
    };

    this.domElement.addEventListener('pointerup', releasePointer);
    this.domElement.addEventListener('pointercancel', releasePointer);
  }

  _bindKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      this.keysDown.add(e.code);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.setSprint(true);
      }
      if (!this.controls.enabled && e.code === 'KeyE') {
        this.triggerContextualAction();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.setSprint(false);
      }
    });
  }

  _handleTapTrainOrSign(clientX, clientY) {
    if (!this.trainFactory) return;
    const rect = this.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    for (const [id, entry] of this.trainFactory.activeTrains.entries()) {
      const tData = entry.mesh.userData?.trainData;
      if (!tData || !tData.doorsOpen) continue;
      const hits = this.raycaster.intersectObject(entry.mesh, true);
      if (hits.length > 0) {
        this._tryBoardTrain(id);
        return;
      }
    }
  }

  update(dt) {
    if (this.followTrainMode) {
      if (!this.followedTrainId || !this.trainFactory?.activeTrains.has(this.followedTrainId)) {
        this.setFollowTrainMode(null);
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

    if (this.controls.enabled) return;

    if (this.actionTimer > 0) {
      this.actionTimer = Math.max(0, this.actionTimer - dt);
      if (this.actionTimer === 0) {
        this.currentAction = null;
        this._updateUIState();
      }
    }

    if (this.boardedTrainId) {
      const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
      const tData = entry?.mesh.userData?.trainData;
      if (!entry || !tData) {
        this.exitTrainToPlatform();
        return;
      }
      this.playerPos.copy(entry.mesh.position);
      this._syncBoyVisibilityAndPose(dt, false);
      this._applyCamera(1);
      return;
    }

    let inputX = this.joyVec.x;
    let inputY = this.joyVec.y;

    if (Math.hypot(inputX, inputY) < 0.05) {
      if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) inputY += 1;
      if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) inputY -= 1;
      if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) inputX += 1;
      if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) inputX -= 1;
    }

    const mag = Math.min(1, Math.hypot(inputX, inputY));
    const isMoving = mag > 0.06;

    if (isMoving) {
      const nx = inputX / Math.max(mag, 0.001);
      const ny = inputY / Math.max(mag, 0.001);

      const forwardX = -Math.sin(this.yaw);
      const forwardZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      const moveDirX = forwardX * ny + rightX * nx;
      const moveDirZ = forwardZ * ny + rightZ * nx;
      const len = Math.max(Math.hypot(moveDirX, moveDirZ), 0.001);
      const dirX = moveDirX / len;
      const dirZ = moveDirZ / len;

      const speed = (this.isSprinting ? this.sprintSpeed : this.walkSpeed) * mag;
      this.playerPos.x = Math.max(-56, Math.min(56, this.playerPos.x + dirX * speed * dt));
      this.playerPos.z = Math.max(-28, Math.min(28, this.playerPos.z + dirZ * speed * dt));

      if (this.perspective === 'THIRD_PERSON') {
        const targetCharacterYaw = Math.atan2(dirX, dirZ);
        this.boyRig.root.rotation.y = targetCharacterYaw;
      }
    }

    this._handleTicketGateFeedback();
    this._syncBoyVisibilityAndPose(dt, isMoving);
    this._applyCamera(Math.min(1, dt * 12));
    this._updateContextButtonLabel();
  }

  _updateContextButtonLabel() {
    const btnCtx = document.getElementById('btn-context-action');
    if (!btnCtx) return;
    const ctx = this._computeContextAction();
    if (ctx.label !== this.currentContextAction.label) {
      this.currentContextAction = ctx;
      btnCtx.textContent = ctx.label;
    }
  }

  _handleTicketGateFeedback() {
    const onB1 = Math.abs(this.playerPos.y - B1_GROUND_Y) < 1.0;
    const nearGate = Math.abs(this.playerPos.x) < 10.5 && Math.abs(Math.abs(this.playerPos.z) - 17.5) < 1.3;
    const now = performance.now();

    if (onB1 && nearGate && now - this.lastGateToastTime > 3200) {
      this.lastGateToastTime = now;
      this.currentAction = 'GATE_SCAN';
      this.actionTimer = 1.1;
      this._setBannerText('嗶！小鐵道迷刷卡通過板橋站剪票閘門，前往手扶梯下 B2 月台！');
    }
  }

  _syncBoyVisibilityAndPose(dt, isMoving) {
    const isBoarded = Boolean(this.boardedTrainId);
    const isFPS = this.perspective === 'FIRST_PERSON';

    this.boyRig.root.visible = !isFPS;
    if (isFPS) return;

    if (isBoarded) {
      this.boyRig.root.position.set(this.playerPos.x, this.playerPos.y + 0.42, this.playerPos.z);
      this.boyRig.root.rotation.y = 0;
      this.boyRig.leftLegPivot.rotation.x = -Math.PI / 2.2;
      this.boyRig.rightLegPivot.rotation.x = -Math.PI / 2.2;
      this.boyRig.leftArmPivot.rotation.x = -0.35;
      this.boyRig.rightArmPivot.rotation.x = -0.35;
      this.boyRig.bodyGroup.position.y = 0;
      return;
    }

    this.boyRig.root.position.copy(this.playerPos);

    if (this.currentAction === 'WAVE_PHOTO') {
      const wave = Math.sin(performance.now() * 0.018) * 0.45;
      this.boyRig.rightArmPivot.rotation.x = -2.2 + wave;
      this.boyRig.leftArmPivot.rotation.x = -0.2;
      this.boyRig.leftLegPivot.rotation.x = 0;
      this.boyRig.rightLegPivot.rotation.x = 0;
      this.boyRig.bodyGroup.position.y = 0;
      return;
    }

    if (this.currentAction === 'GATE_SCAN') {
      this.boyRig.rightArmPivot.rotation.x = -1.1;
      this.boyRig.leftArmPivot.rotation.x = 0;
      this.boyRig.leftLegPivot.rotation.x = 0;
      this.boyRig.rightLegPivot.rotation.x = 0;
      this.boyRig.bodyGroup.position.y = 0;
      return;
    }

    if (isMoving) {
      const freq = this.isSprinting ? 14.5 : 9.5;
      const amp = this.isSprinting ? 0.85 : 0.52;
      this.animPhase += dt * freq;

      const swing = Math.sin(this.animPhase) * amp;
      this.boyRig.leftLegPivot.rotation.x = swing;
      this.boyRig.rightLegPivot.rotation.x = -swing;
      this.boyRig.leftArmPivot.rotation.x = -swing * 0.85;
      this.boyRig.rightArmPivot.rotation.x = swing * 0.85;
      this.boyRig.bodyGroup.position.y = Math.abs(Math.cos(this.animPhase)) * (this.isSprinting ? 0.08 : 0.04);
    } else {
      this.boyRig.leftLegPivot.rotation.x = 0;
      this.boyRig.rightLegPivot.rotation.x = 0;
      this.boyRig.leftArmPivot.rotation.x = 0;
      this.boyRig.rightArmPivot.rotation.x = 0;
      this.boyRig.bodyGroup.position.y = 0;
    }
  }

  _applyCamera(lerpAlpha = 1) {
    if (this.perspective === 'FIRST_PERSON') {
      const eyeY = this.boardedTrainId
        ? this.playerPos.y + CABIN_SEAT_OFFSET
        : this.playerPos.y + FPS_EYE_OFFSET;

      const desiredPos = new THREE.Vector3(this.playerPos.x, eyeY, this.playerPos.z);
      this.camera.position.lerp(desiredPos, lerpAlpha);
      const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(euler);
      return;
    }

    if (this.boardedTrainId) {
      const camPos = new THREE.Vector3(
        this.playerPos.x - Math.sin(this.yaw) * 2.2,
        this.playerPos.y + 2.35,
        this.playerPos.z - Math.cos(this.yaw) * 2.2
      );
      this.camera.position.lerp(camPos, lerpAlpha);
      this.camera.lookAt(this.playerPos.x, this.playerPos.y + 1.65, this.playerPos.z);
      return;
    }

    const horizDist = Math.cos(this.pitch) * this.thirdPersonDistance;
    const vertDist = Math.sin(this.pitch) * this.thirdPersonDistance + BOY_EYE_OFFSET;

    const desiredCamPos = new THREE.Vector3(
      this.playerPos.x + Math.sin(this.yaw) * horizDist,
      this.playerPos.y + Math.max(0.85, vertDist),
      this.playerPos.z + Math.cos(this.yaw) * horizDist
    );

    this.camera.position.lerp(desiredCamPos, lerpAlpha);
    this.camera.lookAt(
      this.playerPos.x,
      this.playerPos.y + BOY_EYE_OFFSET * 0.85,
      this.playerPos.z
    );
  }
}
