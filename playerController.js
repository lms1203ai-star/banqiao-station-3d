import * as THREE from 'three';
import { STATION_DIMS } from './stationScene.js';

const B1_GROUND_Y = STATION_DIMS.b1FloorY + 0.3;
const B2_PLATFORM_Y = STATION_DIMS.b2PlatformY;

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

  const ringMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const footRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.56, 32), ringMat);
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.set(0, 0.03, 0);
  root.add(footRing);

  const innerDiscMat = new THREE.MeshBasicMaterial({
    color: '#f97316',
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const footDisc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), innerDiscMat);
  footDisc.rotation.x = -Math.PI / 2;
  footDisc.position.set(0, 0.025, 0);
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

    this.viewMode = 'COMMAND_CHARACTER';
    this.followedTrainId = null;

    this.followCharacterPan = true;

    this.playerPos = new THREE.Vector3(0, B1_GROUND_Y, 6);
    this.characterYaw = 0;

    this.moveTarget = null;
    this.walkSpeed = 7.2;

    this.animPhase = 0;
    this.actionTimer = 0;
    this.currentAction = null;

    this.boardedTrainId = null;
    this.nearestDockTrainId = null;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    const targetRingMat = new THREE.MeshBasicMaterial({
      color: '#facc15',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.targetMarker = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.44, 24), targetRingMat);
    this.targetMarker.rotation.x = -Math.PI / 2;
    this.targetMarker.visible = false;
    this.stationScene.scene.add(this.targetMarker);

    this.boyRig = createLittleRailfanMesh();
    this.boyRig.root.rotation.y = this.characterYaw;
    this.stationScene.scene.add(this.boyRig.root);
    this._syncBoyVisibilityAndPose(0, false);

    this.controls.enabled = true;
    this.camera.position.set(18, 22, 24);
    this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z);

    this._bindCanvasTapNavigation();
    this._bindCommandButtons();
    this._updateUIState();
  }

  _isOnB1() {
    return this.playerPos.y > (B1_GROUND_Y + B2_PLATFORM_Y) / 2;
  }

  _clampPosToFloor(x, z, onB1) {
    const cx = Math.max(-52, Math.min(52, x));
    const cz = onB1
      ? Math.max(-24, Math.min(24, z))
      : Math.max(-25.5, Math.min(25.5, z));
    return { x: cx, z: cz };
  }

  setMoveTarget(x, z, onArrive = null, label = null) {
    if (this.boardedTrainId) {
      const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
      if (!entry) return;
      const clampedX = Math.max(-14, Math.min(14, x));
      const clampedZ = Math.max(-0.75, Math.min(0.75, z));
      this.moveTarget = {
        x: entry.mesh.position.x + clampedX,
        y: this.playerPos.y,
        z: entry.mesh.position.z + clampedZ,
        onArrive
      };
      this.currentAction = null;
      this.actionTimer = 0;
      if (label) this._setBannerText(label);
      return;
    }

    const onB1 = this._isOnB1();
    const floorY = onB1 ? B1_GROUND_Y : B2_PLATFORM_Y;
    const clamped = this._clampPosToFloor(x, z, onB1);

    this.moveTarget = {
      x: clamped.x,
      y: floorY,
      z: clamped.z,
      onArrive
    };
    this.currentAction = null;
    this.actionTimer = 0;

    this.targetMarker.position.set(clamped.x, floorY + 0.03, clamped.z);
    this.targetMarker.visible = true;

    this._setBannerText(label || `小男孩正走向指定位置 (${clamped.x.toFixed(1)}, ${clamped.z.toFixed(1)})`);
  }

  goToGateShortcut() {
    if (this.boardedTrainId) return;
    if (!this._isOnB1()) {
      this.playerPos.y = B1_GROUND_Y;
      this.playerPos.set(18, B1_GROUND_Y, 17.5);
      this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z);
    }
    this.setMoveTarget(0, 17.5, () => {
      this.currentAction = 'WAVE_PHOTO';
      this.actionTimer = 1.2;
      this._setBannerText('小男孩已走到 B1 剪票閘門前！');
    }, '指令：前往 B1 剪票閘門');
  }

  goToStairOrPlatformShortcut() {
    if (this.boardedTrainId) return;
    if (this._isOnB1()) {
      this.setMoveTarget(22, 17.5, () => {
        this.playerPos.set(20, B2_PLATFORM_Y, 15.5);
        this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z);
        this._setBannerText('小男孩走下樓梯，抵達 B2 雙鐵月台層！');
        this._updateUIState();
      }, '指令：前往手扶梯並下至 B2 月台');
    } else {
      this.setMoveTarget(20, 15.5, () => {
        this.playerPos.set(22, B1_GROUND_Y, 17.5);
        this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z);
        this._setBannerText('小男孩走上樓梯，返回 B1 穿堂層！');
        this._updateUIState();
      }, '指令：前往樓梯並返回 B1 穿堂');
    }
  }

  goToWaitingAreaShortcut() {
    if (this.boardedTrainId) return;
    if (this._isOnB1()) {
      this.playerPos.set(20, B2_PLATFORM_Y, 15.5);
      this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z);
    }
    this.setMoveTarget(0, 11.5, () => {
      this._setBannerText('小男孩已走到 B2 月台候車區等車！');
      this._updateUIState();
    }, '指令：前往 B2 月台候車區');
  }

  triggerWaveOrPhoto() {
    this.currentAction = 'WAVE_PHOTO';
    this.actionTimer = 1.5;
    this._setBannerText('小鐵道迷舉起相機與揮手，觀察雙鐵列車中！');
  }

  triggerCabinSit() {
    if (!this.boardedTrainId) return;
    const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
    if (entry) {
      this.setMoveTarget(entry.mesh.position.x - 1.2, entry.mesh.position.z - 0.55, () => {
        this.currentAction = 'SIT_SEAT';
        this.actionTimer = 3.0;
        this._setBannerText('小男孩找到靠窗座位坐好，準備看列車風景！');
      }, '指令：在車廂內找位子坐下');
    }
  }

  triggerCabinWindow() {
    if (!this.boardedTrainId) return;
    this.currentAction = 'LOOK_WINDOW';
    this.actionTimer = 2.5;
    this._setBannerText('小男孩靠在車窗旁看窗外月台與列車！');
  }

  boardNearestOpenTrain() {
    if (this.boardedTrainId || !this.nearestDockTrainId) return;
    const entry = this.trainFactory?.activeTrains.get(this.nearestDockTrainId);
    const tData = entry?.mesh.userData?.trainData;
    if (!entry || !tData || !tData.doorsOpen) {
      this._setBannerText('目前附近沒有開門停靠中的列車可上車。');
      return;
    }

    this.moveTarget = null;
    this.targetMarker.visible = false;
    this.boardedTrainId = this.nearestDockTrainId;
    this.playerPos.copy(entry.mesh.position);
    this.currentAction = 'SIT_SEAT';
    this.actionTimer = 2.0;
    this.controls.target.set(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z);
    this._setBannerText(`已上車：${tData.modelName} #${tData.trainNo}（往 ${tData.destination}）`);
    this._updateUIState();
  }

  exitTrainToPlatform() {
    if (!this.boardedTrainId) return;
    const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
    this.boardedTrainId = null;
    this.currentAction = null;
    this.actionTimer = 0;

    if (entry) {
      const p = entry.mesh.position;
      const offsetZ = p.z < 0 ? 2.6 : -2.6;
      this.playerPos.set(p.x, B2_PLATFORM_Y, p.z + offsetZ);
    } else {
      this.playerPos.set(0, B2_PLATFORM_Y, 13.5);
    }
    this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z);
    this._setBannerText('小男孩已下車回到 B2 月台！');
    this._syncBoyVisibilityAndPose(0, false);
    this._updateUIState();
  }

  toggleFollowCharacterPan() {
    this.followCharacterPan = !this.followCharacterPan;
    this._updateUIState();
  }

  setGodView() {
    this.viewMode = 'GOD';
    this.followedTrainId = null;
    this.boardedTrainId = null;
    this.moveTarget = null;
    this.targetMarker.visible = false;
    this.controls.enabled = true;
    this.camera.position.set(56, 32, 60);
    this.controls.target.set(0, 3.5, 0);
    this._syncBoyVisibilityAndPose(0, false);
    this._updateUIState();
  }

  setFollowTrainMode(trainId = null) {
    this.viewMode = 'FOLLOW_TRAIN';
    this.boardedTrainId = null;
    this.moveTarget = null;
    this.targetMarker.visible = false;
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

  setCommandCharacterMode() {
    this.viewMode = 'COMMAND_CHARACTER';
    this.followedTrainId = null;
    this.controls.enabled = true;
    this.controls.target.set(this.playerPos.x, this.playerPos.y + 0.9, this.playerPos.z);
    this._syncBoyVisibilityAndPose(0, false);
    this._updateUIState();
  }

  _setBannerText(msg) {
    const el = document.getElementById('cmd-status-text');
    if (el) el.textContent = msg;
  }

  _updateUIState() {
    const isCmdMode = this.viewMode === 'COMMAND_CHARACTER';
    const bannerEl = document.getElementById('cmd-banner');
    const outsideHud = document.getElementById('outside-cmd-hud');
    const insideHud = document.getElementById('inside-cmd-hud');

    const btnGod = document.getElementById('btn-view-god');
    const btnFollow = document.getElementById('btn-follow-train');
    const btnCmd = document.getElementById('btn-view-fps');

    btnGod?.classList.toggle('active', this.viewMode === 'GOD');
    btnFollow?.classList.toggle('active', this.viewMode === 'FOLLOW_TRAIN');
    btnCmd?.classList.toggle('active', isCmdMode);

    if (!isCmdMode) {
      bannerEl?.classList.add('hidden-el');
      outsideHud?.classList.add('hidden-el');
      insideHud?.classList.add('hidden-el');
      return;
    }

    bannerEl?.classList.remove('hidden-el');

    const isBoarded = Boolean(this.boardedTrainId);
    outsideHud?.classList.toggle('hidden-el', isBoarded);
    insideHud?.classList.toggle('hidden-el', !isBoarded);

    const panLabel = this.followCharacterPan ? '跟隨平移：開' : '跟隨平移：關';
    const btnOutPan = document.getElementById('btn-follow-pan-toggle');
    const btnInPan = document.getElementById('btn-inside-follow-pan');
    [btnOutPan, btnInPan].forEach((b) => {
      if (!b) return;
      b.textContent = panLabel;
      b.classList.toggle('active', this.followCharacterPan);
    });

    let openTrain = null;
    if (!isBoarded && this.trainFactory) {
      for (const [id, entry] of this.trainFactory.activeTrains.entries()) {
        const tData = entry.mesh.userData?.trainData;
        if (!tData || !tData.doorsOpen) continue;
        const dist = Math.hypot(
          entry.mesh.position.x - this.playerPos.x,
          entry.mesh.position.z - this.playerPos.z
        );
        if (dist < 18) {
          openTrain = { id, tData };
          break;
        }
      }
    }

    const btnBoard = document.getElementById('btn-board-nearest');
    if (openTrain) {
      this.nearestDockTrainId = openTrain.id;
      btnBoard?.classList.remove('hidden-el');
      if (btnBoard) btnBoard.textContent = `上車 #${openTrain.tData.trainNo}`;
    } else {
      this.nearestDockTrainId = null;
      btnBoard?.classList.add('hidden-el');
    }
  }

  _bindCommandButtons() {
    document.getElementById('btn-follow-pan-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleFollowCharacterPan();
    });
    document.getElementById('btn-inside-follow-pan')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleFollowCharacterPan();
    });

    document.getElementById('btn-go-gate')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.goToGateShortcut();
    });
    document.getElementById('btn-go-stair')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.goToStairOrPlatformShortcut();
    });
    document.getElementById('btn-go-platform')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.goToWaitingAreaShortcut();
    });
    document.getElementById('btn-outside-wave')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.triggerWaveOrPhoto();
    });
    document.getElementById('btn-board-nearest')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.boardNearestOpenTrain();
    });

    document.getElementById('btn-cabin-sit')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.triggerCabinSit();
    });
    document.getElementById('btn-cabin-window')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.triggerCabinWindow();
    });
    document.getElementById('btn-cabin-wave')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.triggerWaveOrPhoto();
    });
    document.getElementById('btn-cabin-exit')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.exitTrainToPlatform();
    });
  }

  _bindCanvasTapNavigation() {
    this.domElement.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.domElement.addEventListener('pointerup', (e) => {
      if (this.viewMode !== 'COMMAND_CHARACTER') return;
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 8) {
        return;
      }

      const rect = this.domElement.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);

      if (this.boardedTrainId) {
        const entry = this.trainFactory?.activeTrains.get(this.boardedTrainId);
        if (entry) {
          const cabinPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(entry.mesh.position.y + 0.42));
          const hitPt = new THREE.Vector3();
          if (this.raycaster.ray.intersectPlane(cabinPlane, hitPt)) {
            this.setMoveTarget(hitPt.x, hitPt.z, null, '小男孩正在車廂內走向點選位置');
          }
        }
        return;
      }

      const onB1 = this._isOnB1();
      const floorY = onB1 ? B1_GROUND_Y : B2_PLATFORM_Y;
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floorY);
      const hitPoint = new THREE.Vector3();

      if (this.raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        let nearOpenTrain = null;
        if (this.trainFactory) {
          for (const [id, tEntry] of this.trainFactory.activeTrains.entries()) {
            const tData = tEntry.mesh.userData?.trainData;
            if (!tData || !tData.doorsOpen) continue;
            const d = Math.hypot(tEntry.mesh.position.x - hitPoint.x, tEntry.mesh.position.z - hitPoint.z);
            if (d < 14) {
              nearOpenTrain = tData;
              this.nearestDockTrainId = id;
              break;
            }
          }
        }

        const msg = nearOpenTrain
          ? `小男孩走向停靠中的 #${nearOpenTrain.trainNo} 列車旁（可點「上車」登車）`
          : '小男孩正在走向你點選的位置';
        this.setMoveTarget(hitPoint.x, hitPoint.z, null, msg);
        this._updateUIState();
      }
    });
  }

  update(dt) {
    if (this.viewMode === 'FOLLOW_TRAIN') {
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

    if (this.viewMode === 'GOD') return;

    if (this.boyRig.footRing && this.boyRig.root.visible) {
      const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.08;
      this.boyRig.footRing.scale.set(pulse, pulse, 1);
      this.boyRig.ringMat.opacity = 0.72 + Math.sin(performance.now() * 0.006) * 0.2;
    }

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

      const prevPos = this.playerPos.clone();

      if (this.moveTarget) {
        const dx = this.moveTarget.x - this.playerPos.x;
        const dz = this.moveTarget.z - this.playerPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          const step = Math.min(dist, this.walkSpeed * 0.55 * dt);
          this.playerPos.x += (dx / dist) * step;
          this.playerPos.z += (dz / dist) * step;
          this.characterYaw = lerpAngle(this.characterYaw, Math.atan2(dx, dz), Math.min(1, dt * 14));
          this._syncBoyVisibilityAndPose(dt, true);
        } else {
          const cb = this.moveTarget.onArrive;
          this.moveTarget = null;
          this._syncBoyVisibilityAndPose(dt, false);
          if (cb) cb();
        }
      } else {
        this.playerPos.copy(entry.mesh.position);
        this._syncBoyVisibilityAndPose(dt, false);
      }

      const deltaPos = this.playerPos.clone().sub(prevPos);
      this._applyFollowCharacterPan(deltaPos, dt);
      return;
    }

    const prevPos = this.playerPos.clone();
    let isMoving = false;

    if (this.moveTarget) {
      const dx = this.moveTarget.x - this.playerPos.x;
      const dz = this.moveTarget.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.15) {
        isMoving = true;
        const step = Math.min(dist, this.walkSpeed * dt);
        this.playerPos.x += (dx / dist) * step;
        this.playerPos.z += (dz / dist) * step;

        const targetYaw = Math.atan2(dx, dz);
        this.characterYaw = lerpAngle(this.characterYaw, targetYaw, Math.min(1, dt * 14));
      } else {
        this.playerPos.x = this.moveTarget.x;
        this.playerPos.z = this.moveTarget.z;
        this.targetMarker.visible = false;
        const cb = this.moveTarget.onArrive;
        this.moveTarget = null;
        this._setBannerText('小男孩已抵達指定位置！');
        if (cb) cb();
      }
    }

    const deltaPos = this.playerPos.clone().sub(prevPos);
    this._syncBoyVisibilityAndPose(dt, isMoving);
    this._applyFollowCharacterPan(deltaPos, dt);
    this._updateUIState();
  }

  _applyFollowCharacterPan(deltaPos, dt) {
    if (!this.followCharacterPan) return;

    this.camera.position.add(deltaPos);
    this.controls.target.add(deltaPos);

    const charWorld = new THREE.Vector3(
      this.playerPos.x,
      this.playerPos.y + (this.boardedTrainId ? 1.3 : 0.7),
      this.playerPos.z
    );
    const ndc = charWorld.clone().project(this.camera);
    const edgeExceedX = Math.max(0, Math.abs(ndc.x) - 0.62);
    const edgeExceedY = Math.max(0, Math.abs(ndc.y) - 0.58);

    if (edgeExceedX > 0 || edgeExceedY > 0) {
      const pullAlpha = Math.min(1, dt * 3.2 * (1 + (edgeExceedX + edgeExceedY) * 2));
      const idealTarget = charWorld.clone();
      const prevTarget = this.controls.target.clone();
      this.controls.target.lerp(idealTarget, pullAlpha);
      this.camera.position.add(this.controls.target.clone().sub(prevTarget));
    }
  }

  _syncBoyVisibilityAndPose(dt, isMoving) {
    this.boyRig.root.visible = true;

    if (this.boardedTrainId) {
      const baseCabinY = this.playerPos.y + 0.42;
      this.boyRig.root.position.set(this.playerPos.x, baseCabinY, this.playerPos.z);
      this.boyRig.root.rotation.y = this.characterYaw;

      if (this.currentAction === 'SIT_SEAT') {
        this.boyRig.leftLegPivot.rotation.x = -Math.PI / 2.2;
        this.boyRig.rightLegPivot.rotation.x = -Math.PI / 2.2;
        this.boyRig.leftArmPivot.rotation.x = -0.3;
        this.boyRig.rightArmPivot.rotation.x = -0.3;
        this.boyRig.bodyGroup.position.y = -0.14;
        return;
      }

      if (this.currentAction === 'LOOK_WINDOW') {
        this.boyRig.root.rotation.y = Math.PI / 2;
        this.boyRig.leftLegPivot.rotation.x = 0;
        this.boyRig.rightLegPivot.rotation.x = 0;
        this.boyRig.leftArmPivot.rotation.x = -0.25;
        this.boyRig.rightArmPivot.rotation.x = -0.55;
        this.boyRig.bodyGroup.position.y = 0;
        return;
      }
    }

    this.boyRig.root.position.copy(this.playerPos);
    this.boyRig.root.rotation.y = this.characterYaw;

    if (this.currentAction === 'WAVE_PHOTO') {
      const wave = Math.sin(performance.now() * 0.018) * 0.45;
      this.boyRig.rightArmPivot.rotation.x = -2.2 + wave;
      this.boyRig.leftArmPivot.rotation.x = -0.2;
      this.boyRig.leftLegPivot.rotation.x = 0;
      this.boyRig.rightLegPivot.rotation.x = 0;
      this.boyRig.bodyGroup.position.y = 0;
      return;
    }

    if (isMoving) {
      this.animPhase += dt * 10.5;
      const swing = Math.sin(this.animPhase) * 0.56;
      this.boyRig.leftLegPivot.rotation.x = swing;
      this.boyRig.rightLegPivot.rotation.x = -swing;
      this.boyRig.leftArmPivot.rotation.x = -swing * 0.85;
      this.boyRig.rightArmPivot.rotation.x = swing * 0.85;
      this.boyRig.bodyGroup.position.y = Math.abs(Math.cos(this.animPhase)) * 0.045;
    } else {
      this.boyRig.leftLegPivot.rotation.x = 0;
      this.boyRig.rightLegPivot.rotation.x = 0;
      this.boyRig.leftArmPivot.rotation.x = 0;
      this.boyRig.rightArmPivot.rotation.x = 0;
      this.boyRig.bodyGroup.position.y = 0;
    }
  }
}
