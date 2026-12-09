import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const B1_GROUND_Y = STATION_DIMS.b1FloorY + 0.3;
const B2_PLATFORM_Y = STATION_DIMS.b2PlatformY;
const BOY_FOCUS_OFFSET = 0.92;
const FPS_EYE_OFFSET = 1.24;
const CABIN_SEAT_OFFSET = 1.62;

// 確保第三人稱能完整看到小小鐵道迷全身的安全距離範圍
const MIN_CAM_DIST = 2.25;
const MAX_CAM_DIST = 6.4;
const DEFAULT_CAM_DIST = 4.35;
const DEFAULT_PITCH = 0.28;

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, alpha) {
  const diff = normalizeAngle(target - current);
  return current + diff * alpha;
}

function createLittleRailfanMesh() {
  const root = new THREE.Group();

  // 腳下柔和發光辨識環：讓小朋友在人潮與月台中一眼認出操作的小鐵道迷
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const footRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 32), ringMat);
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.set(0, 0.025, 0);
  root.add(footRing);

  const innerDiscMat = new THREE.MeshBasicMaterial({
    color: '#f97316',
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const footDisc = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), innerDiscMat);
  footDisc.rotation.x = -Math.PI / 2;
  footDisc.position.set(0, 0.022, 0);
  root.add(footDisc);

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
    rightLegPivot,
    footRing,
    ringMat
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
    // 'TAIL_LOCK' (尾隨鎖定) | 'FREE_ORBIT' (自由環視＋目標點鎖定)
    this.thirdPersonFollowMode = 'TAIL_LOCK';

    this.followTrainMode = false;
    this.followedTrainId = null;

    this.playerPos = new THREE.Vector3(-6, B1_GROUND_Y, 17.5);
    this.characterYaw = Math.PI / 2;
    this.yaw = -Math.PI / 2;
    this.pitch = DEFAULT_PITCH;
    this.thirdPersonDistance = DEFAULT_CAM_DIST;
    this.currentCamDistance = DEFAULT_CAM_DIST;

    this.recenterTimer = 0;
    this.manualLookCooldown = 0;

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
    this.lookVel = { x: 0, y: 0 };

    this.keysDown = new Set();

    this.boardedTrainId = null;
    this.lastGateToastTime = 0;
    this.currentContextAction = { type: 'WAVE_PHOTO', label: '揮手／拍照', targetTrainId: null };

    this.raycaster = new THREE.Raycaster();
    this.occlusionRaycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.boyRig = createLittleRailfanMesh();
    this.boyRig.root.rotation.y = this.characterYaw;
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
    if (this.perspective === 'FIRST_PERSON') {
      this.yaw = normalizeAngle(this.characterYaw + Math.PI);
      this.pitch = 0.04;
    } else {
      this.recenterCameraBehindCharacter(true);
    }
    this._syncBoyVisibilityAndPose(0, false);
    this._applyCamera(1, 0.016);
    this._updateUIState();
  }

  toggleThirdPersonFollowMode() {
    if (this.perspective !== 'THIRD_PERSON') {
      this.perspective = 'THIRD_PERSON';
    }
    this.thirdPersonFollowMode =
      this.thirdPersonFollowMode === 'TAIL_LOCK' ? 'FREE_ORBIT' : 'TAIL_LOCK';

    if (this.thirdPersonFollowMode === 'TAIL_LOCK') {
      this.recenterCameraBehindCharacter(false);
    }
    this._updateUIState();
  }

  recenterCameraBehindCharacter(instant = false) {
    if (this.perspective === 'FIRST_PERSON') {
      this.yaw = normalizeAngle(this.characterYaw + Math.PI);
      this.pitch = 0.04;
    } else {
      const targetCamYaw = normalizeAngle(this.characterYaw + Math.PI);
      if (instant) {
        this.yaw = targetCamYaw;
        this.pitch = DEFAULT_PITCH;
        this.currentCamDistance = this.thirdPersonDistance;
      } else {
        this.recenterTimer = 0.45;
        this.manualLookCooldown = 0;
      }
    }
    if (instant) {
      this._applyCamera(1, 0.016);
    }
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
    this.recenterCameraBehindCharacter(true);
    this._setBannerText(onB1 ? '已抵達 B2 雙鐵月台層' : '已返回 B1 穿堂層');
    this._applyCamera(1, 0.016);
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
    this.recenterCameraBehindCharacter(true);
    this._syncBoyVisibilityAndPose(0, false);
    this._applyCamera(1, 0.016);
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
    this._applyCamera(1, 0.016);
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
    const btnMode = document.getElementById('btn-camera-follow-mode');
    const btnRecenter = document.getElementById('btn-camera-recenter');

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

    if (btnMode) {
      const isTail = this.thirdPersonFollowMode === 'TAIL_LOCK';
      btnMode.textContent = isTail ? '鏡頭：尾隨' : '鏡頭：自由';
      btnMode.classList.toggle('active', isTail);
      btnMode.classList.toggle('free-mode', !isTail);
      btnMode.classList.toggle('hidden-el', this.perspective === 'FIRST_PERSON');
    }

    if (btnRecenter) {
      btnRecenter.classList.toggle('hidden-el', this.perspective === 'FIRST_PERSON');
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
      } else if (this.perspective === 'FIRST_PERSON') {
        this._setBannerText('第一人稱小男孩視角 · 左半螢幕搖桿走動 / 右半螢幕滑動轉頭');
      } else if (this.thirdPersonFollowMode === 'TAIL_LOCK') {
        this._setBannerText('尾隨鎖定 · 轉彎時鏡頭自動跟轉至身後（點「回正視角」立即對齊）');
      } else {
        this._setBannerText('自由環視 · 鎖定小鐵道迷為中心，右半螢幕可自由旋轉看列車');
      }
    }
  }

  _bindActionButtons() {
    document.getElementById('btn-perspective-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.togglePerspective();
    });

    document.getElementById('btn-camera-follow-mode')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleThirdPersonFollowMode();
    });

    document.getElementById('btn-camera-recenter')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.recenterCameraBehindCharacter(false);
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
    const joyDeadZone = 5;
    const lookDeadZone = 3.5;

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

      if (dist < joyDeadZone) {
        dynKnob.style.transform = 'translate(0px, 0px)';
        this.joyVec.x = 0;
        this.joyVec.y = 0;
        return;
      }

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
      if (this.controls.enabled) return;

      const halfWidth = window.innerWidth * 0.5;
      if (!this.boardedTrainId && e.clientX < halfWidth && this.joyPointerId === null) {
        this.joyPointerId = e.pointerId;
        this.joyOrigin = { x: e.clientX, y: e.clientY };
        positionJoystick(e.clientX, e.clientY);
        try {
          this.domElement.setPointerCapture(e.pointerId);
        } catch (_) {}
      } else if (this.lookPointerId === null) {
        this.lookPointerId = e.pointerId;
        this.lastLookPos = { x: e.clientX, y: e.clientY };
        this.lookMoved = false;
        this.lookVel = { x: 0, y: 0 };
        try {
          this.domElement.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    this.domElement.addEventListener('pointermove', (e) => {
      if (this.controls.enabled) return;

      if (e.pointerId === this.joyPointerId) {
        moveJoystick(e.clientX, e.clientY);
        return;
      }

      if (e.pointerId === this.lookPointerId) {
        const rawDx = e.clientX - this.lastLookPos.x;
        const rawDy = e.clientY - this.lastLookPos.y;
        const stepDist = Math.hypot(rawDx, rawDy);

        if (!this.lookMoved && stepDist < lookDeadZone) {
          return;
        }

        this.lookMoved = true;
        this.lastLookPos = { x: e.clientX, y: e.clientY };

        const clampedDx = Math.max(-48, Math.min(48, rawDx));
        const clampedDy = Math.max(-48, Math.min(48, rawDy));

        this.lookVel.x = this.lookVel.x * 0.35 + clampedDx * 0.65;
        this.lookVel.y = this.lookVel.y * 0.35 + clampedDy * 0.65;

        this.yaw = normalizeAngle(this.yaw - this.lookVel.x * 0.0048);
        this.pitch = Math.max(-0.35, Math.min(0.85, this.pitch - this.lookVel.y * 0.0038));
        this.manualLookCooldown = 1.6;
        this.recenterTimer = 0;
      }
    });

    const releasePointer = (e) => {
      try {
        if (this.domElement.hasPointerCapture(e.pointerId)) {
          this.domElement.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      if (e.pointerId === this.joyPointerId) {
        hideJoystick();
      }
      if (e.pointerId === this.lookPointerId) {
        const wasTap = !this.lookMoved;
        this.lookPointerId = null;
        this.lookVel = { x: 0, y: 0 };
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
      if (!this.controls.enabled && e.code === 'KeyR') {
        this.recenterCameraBehindCharacter(false);
      }
      if (!this.controls.enabled && e.code === 'KeyC') {
        this.toggleThirdPersonFollowMode();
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

  _computeOcclusionSafeDistance(focusPoint, desiredCamPos) {
    const dirVec = new THREE.Vector3().subVectors(desiredCamPos, focusPoint);
    const fullDist = dirVec.length();
    if (fullDist <= MIN_CAM_DIST) return MIN_CAM_DIST;

    dirVec.normalize();
    this.occlusionRaycaster.set(focusPoint, dirVec);
    this.occlusionRaycaster.near = 0.45;
    this.occlusionRaycaster.far = fullDist;

    const colliders = [];
    if (this.stationScene.b1Group?.visible) colliders.push(...this.stationScene.b1Group.children);
    if (this.stationScene.b2Group?.visible) colliders.push(...this.stationScene.b2Group.children);
    if (this.stationScene.trainsGroup?.visible) colliders.push(...this.stationScene.trainsGroup.children);

    const hits = this.occlusionRaycaster.intersectObjects(colliders, true);
    for (const hit of hits) {
      const obj = hit.object;
      if (!obj || obj.isInstancedMesh) continue;
      if (obj.material?.depthWrite === false || obj.material?.transparent) continue;
      if (hit.face && Math.abs(hit.face.normal.y) > 0.8) continue;

      // 僅針對大型實體牆柱、月台門與列車車廂做防穿牆縮距，排除小型裝飾與地面邊緣誤觸發
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      const bb = obj.geometry.boundingBox;
      if (bb) {
        const sizeX = bb.max.x - bb.min.x;
        const sizeY = bb.max.y - bb.min.y;
        const sizeZ = bb.max.z - bb.min.z;
        const maxDim = Math.max(sizeX, sizeY, sizeZ);
        if (maxDim < 1.2 || sizeY < 0.85) continue;
      }

      const safeDist = Math.max(MIN_CAM_DIST, hit.distance - 0.45);
      return Math.min(fullDist, safeDist);
    }

    return Math.min(MAX_CAM_DIST, Math.max(MIN_CAM_DIST, fullDist));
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

    // 腳下辨識光圈呼吸動畫
    if (this.boyRig.footRing && this.boyRig.root.visible) {
      const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.08;
      this.boyRig.footRing.scale.set(pulse, pulse, 1);
      this.boyRig.ringMat.opacity = 0.65 + Math.sin(performance.now() * 0.006) * 0.2;
    }

    if (this.actionTimer > 0) {
      this.actionTimer = Math.max(0, this.actionTimer - dt);
      if (this.actionTimer === 0) {
        this.currentAction = null;
        this._updateUIState();
      }
    }

    if (this.manualLookCooldown > 0) {
      this.manualLookCooldown = Math.max(0, this.manualLookCooldown - dt);
    }

    if (this.recenterTimer > 0) {
      this.recenterTimer = Math.max(0, this.recenterTimer - dt);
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
      this._applyCamera(1, dt);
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

      const targetCharacterYaw = Math.atan2(dirX, dirZ);
      this.characterYaw = lerpAngle(this.characterYaw, targetCharacterYaw, Math.min(1, dt * 14));
      this.boyRig.root.rotation.y = this.characterYaw;

      if (
        this.perspective === 'THIRD_PERSON' &&
        this.thirdPersonFollowMode === 'TAIL_LOCK' &&
        this.lookPointerId === null &&
        this.manualLookCooldown <= 0
      ) {
        const behindYaw = normalizeAngle(this.characterYaw + Math.PI);
        if (ny > -0.35) {
          this.yaw = lerpAngle(this.yaw, behindYaw, Math.min(1, dt * 2.6));
        }
      }
    }

    if (this.perspective === 'THIRD_PERSON' && this.recenterTimer > 0 && this.lookPointerId === null) {
      const behindYaw = normalizeAngle(this.characterYaw + Math.PI);
      this.yaw = lerpAngle(this.yaw, behindYaw, Math.min(1, dt * 8.5));
      this.pitch += (DEFAULT_PITCH - this.pitch) * Math.min(1, dt * 8.5);
    }

    this._handleTicketGateFeedback();
    this._syncBoyVisibilityAndPose(dt, isMoving);
    this._applyCamera(Math.min(1, dt * 16), dt);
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

  _applyCamera(lerpAlpha = 1, dt = 0.016) {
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

    // 越肩清晰構圖：鏡頭略偏角色右後方，注視點略偏角色右側與上方，讓小鐵道迷落在畫面左側安全區（避開右側操作鍵與上方時刻表）
    const rightVec = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const isPortrait = window.innerHeight > window.innerWidth;
    const shoulderOffset = isPortrait ? 0.42 : 0.32;

    const focusPoint = new THREE.Vector3(
      this.playerPos.x,
      this.playerPos.y + BOY_FOCUS_OFFSET,
      this.playerPos.z
    ).addScaledVector(rightVec, shoulderOffset);

    const cosPitch = Math.cos(this.pitch);
    const sinPitch = Math.sin(this.pitch);
    const offsetDir = new THREE.Vector3(
      Math.sin(this.yaw) * cosPitch,
      sinPitch,
      Math.cos(this.yaw) * cosPitch
    ).normalize();

    const rawDesiredCamPos = focusPoint
      .clone()
      .addScaledVector(offsetDir, this.thirdPersonDistance)
      .addScaledVector(rightVec, 0.25);
    rawDesiredCamPos.y = Math.max(this.playerPos.y + 1.35, rawDesiredCamPos.y);

    const safeDist = this._computeOcclusionSafeDistance(focusPoint, rawDesiredCamPos);
    const distAlpha = safeDist < this.currentCamDistance
      ? Math.min(1, dt * 16)
      : Math.min(1, dt * 6);
    this.currentCamDistance += (safeDist - this.currentCamDistance) * distAlpha;

    const finalCamPos = focusPoint
      .clone()
      .addScaledVector(offsetDir, this.currentCamDistance)
      .addScaledVector(rightVec, 0.25);
    finalCamPos.y = Math.max(this.playerPos.y + 1.35, finalCamPos.y);

    this.camera.position.lerp(finalCamPos, Math.max(0.5, lerpAlpha));
    this.camera.lookAt(focusPoint);
  }
}
