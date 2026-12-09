import * as THREE from 'three';
import { buildBanqiaoOfflineSchedule, TRAIN_SPECS } from './timetableData.js';
import { StationScene } from './stationScene.js';
import { TrainFactory } from './trainFactory.js';
import { PlayerController } from './playerController.js';
import { StationSoundEngine } from './soundEngine.js';
import { PassengerSystem } from './passengerSystem.js';

const APPROACH_WINDOW_SEC = 45;
const DEPART_WINDOW_SEC = 40;

export class TimetableEngine {
  constructor() {
    this.offlineSchedule = buildBanqiaoOfflineSchedule();
    this.activeSchedule = [...this.offlineSchedule];
    this.mode = 'OFFLINE';

    const now = new Date();
    this.simSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    this.timeScale = 1;
    this.lastFrameTime = performance.now();

    this.listeners = new Set();
    this.tdxToken = null;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  setTimeScale(scale) {
    this.timeScale = scale;
  }

  jumpToTime(hours, minutes, seconds = 0) {
    this.simSeconds = hours * 3600 + minutes * 60 + seconds;
  }

  getLiveTrainStates() {
    const t = this.simSeconds;
    const results = [];

    for (const train of this.activeSchedule) {
      const delaySec = (train.delayMinutes || 0) * 60;
      const effArr = train.arrivalSec + delaySec;
      const effDep = train.departureSec + delaySec;

      if (t >= effArr - APPROACH_WINDOW_SEC && t < effArr) {
        const progress = (t - (effArr - APPROACH_WINDOW_SEC)) / APPROACH_WINDOW_SEC;
        results.push({
          ...train,
          state: 'APPROACHING',
          stateLabel: '進站中',
          trackProgress: progress,
          doorsOpen: false,
          etaSeconds: Math.ceil(effArr - t)
        });
      } else if (t >= effArr && t <= effDep) {
        const dwellElapsed = t - effArr;
        const dwellTotal = effDep - effArr;
        const doorsOpen = dwellElapsed >= 3 && dwellElapsed <= dwellTotal - 5;
        results.push({
          ...train,
          state: 'DOCKED',
          stateLabel: doorsOpen ? '停靠中 · 開門' : '停靠中',
          trackProgress: 1.0,
          doorsOpen,
          etaSeconds: 0
        });
      } else if (t > effDep && t <= effDep + DEPART_WINDOW_SEC) {
        const progress = 1.0 + (t - effDep) / DEPART_WINDOW_SEC;
        results.push({
          ...train,
          state: 'DEPARTING',
          stateLabel: '離站中',
          trackProgress: progress,
          doorsOpen: false,
          etaSeconds: 0
        });
      } else if (t < effArr - APPROACH_WINDOW_SEC && effArr - t <= 1500) {
        results.push({
          ...train,
          state: 'SCHEDULED',
          stateLabel: `約 ${Math.ceil((effArr - t) / 60)} 分後`,
          trackProgress: 0,
          doorsOpen: false,
          etaSeconds: Math.ceil(effArr - t)
        });
      }
    }

    return results;
  }

  async connectTDX(clientId, clientSecret) {
    const tokenRes = await fetch('https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret
      })
    });

    if (!tokenRes.ok) {
      throw new Error('TDX 驗證失敗，請確認 Client ID 與 Secret');
    }

    const tokenData = await tokenRes.json();
    this.tdxToken = tokenData.access_token;

    const headers = { Authorization: `Bearer ${this.tdxToken}` };
    const [traRes, thsrRes] = await Promise.all([
      fetch('https://tdx.transportdata.tw/api/basic/v3/Rail/TRA/StationLiveBoard/Station/1020?$format=JSON', { headers }),
      fetch('https://tdx.transportdata.tw/api/basic/v2/Rail/THSR/LiveBoard/Station/1010?$format=JSON', { headers })
    ]);

    if (!traRes.ok || !thsrRes.ok) {
      throw new Error('TDX 即時看板資料讀取失敗');
    }

    const traJson = await traRes.json();
    const thsrJson = await thsrRes.json();
    const mergedLive = this._mapTdxToSchedule(traJson.StationLiveBoards || [], thsrJson || []);

    if (mergedLive.length > 0) {
      this.activeSchedule = mergedLive;
    }
    this.mode = 'TDX_ONLINE';
    const now = new Date();
    this.jumpToTime(now.getHours(), now.getMinutes(), now.getSeconds());
    return mergedLive.length;
  }

  disconnectTDX() {
    this.mode = 'OFFLINE';
    this.tdxToken = null;
    this.activeSchedule = [...this.offlineSchedule];
  }

  _mapTdxToSchedule(traBoards, thsrBoards) {
    const list = [];
    const parseTimeToSec = (hhmmss) => {
      if (!hhmmss) return null;
      const parts = hhmmss.split(':').map(Number);
      return parts[0] * 3600 + parts[1] * 60 + (parts[2] || 0);
    };

    thsrBoards.forEach((item, i) => {
      const arr = parseTimeToSec(item.ScheduleArrivalTime || item.ScheduleDepartureTime);
      if (arr === null) return;
      const dir = item.Direction === 0 ? 'SOUTH' : 'NORTH';
      list.push({
        id: `TDX-THSR-${item.TrainNo}-${i}`,
        operator: 'THSR',
        trainNo: item.TrainNo,
        model: 'THSR_700T',
        modelName: TRAIN_SPECS.THSR_700T.name,
        cars: 12,
        direction: dir,
        track: dir === 'SOUTH' ? (i % 2 === 0 ? '1A' : '1B') : (i % 2 === 0 ? '2A' : '2B'),
        origin: dir === 'SOUTH' ? '南港' : '左營',
        destination: item.EndingStationName?.Zh_tw || (dir === 'SOUTH' ? '左營' : '南港'),
        arrivalSec: arr,
        departureSec: arr + 90,
        delayMinutes: item.DelayTime || 0
      });
    });

    traBoards.forEach((item, i) => {
      const arr = parseTimeToSec(item.ScheduleArrivalTime || item.ScheduleDepartureTime);
      if (arr === null) return;
      const dir = item.Direction === 0 ? 'NORTH' : 'SOUTH';
      const typeName = item.TrainTypeName?.Zh_tw || '';
      let model = 'EMU900';
      if (typeName.includes('3000')) model = 'EMU3000';
      else if (typeName.includes('普悠瑪')) model = 'PUYUMA';
      else if (typeName.includes('太魯閣')) model = 'TAROKO';
      else if (typeName.includes('自強')) model = 'PP_TZUCHIANG';
      else if (typeName.includes('莒光')) model = 'CHUKUANG';
      else if (typeName.includes('區間快')) model = 'EMU800';

      const spec = TRAIN_SPECS[model];
      list.push({
        id: `TDX-TRA-${item.TrainNo}-${i}`,
        operator: 'TRA',
        trainNo: item.TrainNo,
        model,
        modelName: spec.name,
        cars: spec.cars,
        direction: dir,
        track: dir === 'NORTH' ? (i % 2 === 0 ? '1A' : '1B') : (i % 2 === 0 ? '2A' : '2B'),
        origin: item.StartingStationName?.Zh_tw || '',
        destination: item.EndingStationName?.Zh_tw || '',
        arrivalSec: arr,
        departureSec: arr + spec.dwellSeconds,
        delayMinutes: item.DelayTime || 0
      });
    });

    return list.sort((a, b) => a.arrivalSec - b.arrivalSec);
  }

  start() {
    const tick = (now) => {
      const dt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;

      this.simSeconds = (this.simSeconds + dt * this.timeScale) % 86400;
      const liveStates = this.getLiveTrainStates();

      this.listeners.forEach((cb) => cb({
        simSeconds: this.simSeconds,
        mode: this.mode,
        trains: liveStates
      }));

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

function formatHHMMSS(totalSec) {
  const s = Math.floor(totalSec);
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function formatHHMM(totalSec) {
  const s = Math.floor(totalSec) % 86400;
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

function renderTrainList(container, trains) {
  if (!container) return;
  if (trains.length === 0) {
    container.innerHTML = `<div class="train-sub" style="padding:12px;">目前時段暫無進站班次（可點擊右上角「早高峰」或「60x」快速測試）</div>`;
    return;
  }

  container.innerHTML = trains.slice(0, 8).map((t) => {
    const statusClass = `status-${t.state.toLowerCase()}`;
    const delayTag = t.delayMinutes > 0 ? ` · 晚 ${t.delayMinutes} 分` : '';
    return `
      <div class="train-row">
        <div>
          <div class="train-no">${t.trainNo}</div>
          <div class="train-type">${t.modelName}</div>
        </div>
        <div>
          <div class="train-dest">往 ${t.destination} <span style="font-size:12px;color:#94a3b8;">(${t.track} 股道)</span></div>
          <div class="train-sub">${t.origin} 開出 · ${t.cars} 節編組${delayTag}</div>
        </div>
        <div class="train-status-box">
          <span class="status-pill ${statusClass}">${t.stateLabel}</span>
          <div class="train-time">表定 ${formatHHMM(t.arrivalSec)}</div>
        </div>
      </div>
    `;
  }).join('');
}

const canvasContainer = document.getElementById('canvas-container');
const clockEl = document.getElementById('sim-clock');
const thsrListEl = document.getElementById('thsr-live-list');
const traListEl = document.getElementById('tra-live-list');
const sourceBadgeEl = document.getElementById('data-source-badge');
const floorBadgeEl = document.getElementById('floor-mode-badge');
const boardPanelEl = document.getElementById('board-panel');
const btnToggleBoards = document.getElementById('btn-toggle-boards');

function syncBoardToggleVisual() {
  if (!boardPanelEl || !btnToggleBoards) return;
  const isVisible = !boardPanelEl.classList.contains('hidden-panel');
  btnToggleBoards.classList.toggle('active-toggle', isVisible);
}

function setBoardPanelVisible(visible) {
  if (!boardPanelEl) return;
  boardPanelEl.classList.toggle('hidden-panel', !visible);
  syncBoardToggleVisual();
}

export const engine = new TimetableEngine();
export const stationScene = canvasContainer ? new StationScene(canvasContainer) : null;
export const trainFactory = stationScene ? new TrainFactory(stationScene.trainsGroup, stationScene) : null;
export const playerController = (stationScene && trainFactory) ? new PlayerController(stationScene, trainFactory) : null;
export const soundEngine = new StationSoundEngine();
export const passengerSystem = stationScene ? new PassengerSystem(stationScene.b2Group) : null;

syncBoardToggleVisual();

let selectedTrainForInspector = null;

function showTrainInspector(train) {
  selectedTrainForInspector = train;
  const card = document.getElementById('train-inspector-card');
  const opEl = document.getElementById('insp-operator');
  const titleEl = document.getElementById('insp-title');
  const routeEl = document.getElementById('insp-route');
  const metaEl = document.getElementById('insp-meta');

  if (!card || !train) return;
  opEl.textContent = train.operator === 'THSR' ? '台灣高鐵 THSR' : '臺灣鐵路 TRA';
  opEl.className = `operator-tag ${train.operator === 'THSR' ? 'thsr' : 'tra'}`;
  titleEl.textContent = `#${train.trainNo} ${train.modelName}`;
  routeEl.textContent = `${train.origin} → ${train.destination} · 第 ${train.track} 股道`;
  const delayTxt = train.delayMinutes > 0 ? ` · 晚 ${train.delayMinutes} 分` : '';
  metaEl.textContent = `表定到站 ${formatHHMM(train.arrivalSec)} · ${train.stateLabel} · ${train.cars} 節${delayTxt}`;
  card.classList.remove('hidden-el');
}

if (clockEl && thsrListEl && traListEl) {
  let lastRender = 0;
  let latestStates = [];

  engine.subscribe(({ simSeconds, mode, trains }) => {
    latestStates = trains;
    clockEl.textContent = formatHHMMSS(simSeconds);

    const now = performance.now();
    if (now - lastRender > 250) {
      lastRender = now;
      renderTrainList(thsrListEl, trains.filter((t) => t.operator === 'THSR'));
      renderTrainList(traListEl, trains.filter((t) => t.operator === 'TRA'));
    }

    sourceBadgeEl.textContent = mode === 'TDX_ONLINE' ? 'TDX 即時同步' : '離線真實時刻表';
    sourceBadgeEl.className = `source-pill ${mode === 'TDX_ONLINE' ? 'online' : 'offline'}`;
  });

  if (stationScene) {
    let prevTime = performance.now();
    const animate3D = (now) => {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (trainFactory) {
        trainFactory.syncTrains(latestStates, dt);
      }
      if (playerController) {
        playerController.update(dt);
      }
      if (passengerSystem) {
        passengerSystem.update(dt, latestStates);
      }
      soundEngine.updateFromTrains(latestStates);
      stationScene.syncPlatformDoors(latestStates, dt);
      stationScene.updateDynamicPIDS(latestStates);
      stationScene.render();
      requestAnimationFrame(animate3D);
    };
    requestAnimationFrame(animate3D);
  }

  if (stationScene && trainFactory) {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const dom = stationScene.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointerup', (e) => {
      if (!playerController?.controls.enabled) return;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, stationScene.camera);

      for (const entry of trainFactory.activeTrains.values()) {
        const hits = raycaster.intersectObject(entry.mesh, true);
        if (hits.length > 0 && entry.mesh.userData?.trainData) {
          showTrainInspector(entry.mesh.userData.trainData);
          return;
        }
      }

      const allObjects = [...stationScene.b2Group.children, ...stationScene.b1Group.children];
      const signHits = raycaster.intersectObjects(allObjects, true);
      const hitSign = signHits.find((h) => h.object?.userData?.platformLabel);
      if (hitSign) {
        renderTrainList(document.getElementById('big-thsr-list'), latestStates.filter((t) => t.operator === 'THSR'));
        renderTrainList(document.getElementById('big-tra-list'), latestStates.filter((t) => t.operator === 'TRA'));
        const clk = formatHHMMSS(engine.simSeconds);
        const c1 = document.getElementById('big-board-clock-thsr');
        const c2 = document.getElementById('big-board-clock-tra');
        if (c1) c1.textContent = clk;
        if (c2) c2.textContent = clk;
        document.getElementById('big-board-dialog')?.showModal();
      }
    });
  }

  document.getElementById('btn-close-inspector')?.addEventListener('click', () => {
    document.getElementById('train-inspector-card')?.classList.add('hidden-el');
  });

  document.getElementById('btn-insp-follow')?.addEventListener('click', () => {
    if (selectedTrainForInspector && playerController) {
      playerController.setFollowTrainMode(selectedTrainForInspector.id);
      setBoardPanelVisible(true);
    }
  });

  document.getElementById('btn-view-god')?.addEventListener('click', () => {
    playerController?.setGodView();
    setBoardPanelVisible(true);
  });

  document.getElementById('btn-follow-train')?.addEventListener('click', () => {
    playerController?.setFollowTrainMode(null);
    setBoardPanelVisible(true);
  });

  document.getElementById('btn-view-fps')?.addEventListener('click', () => {
    if (!playerController) return;
    playerController.perspective = 'THIRD_PERSON';
    playerController.followTrainMode = false;
    playerController.followedTrainId = null;
    playerController.controls.enabled = false;
    playerController.recenterCameraBehindCharacter(true);
    playerController._syncBoyVisibilityAndPose(0, false);
    playerController._applyCamera(1, 0.016);
    playerController._updateUIState();
    setBoardPanelVisible(false);
  });

  document.getElementById('btn-floor-toggle')?.addEventListener('click', () => {
    if (!stationScene || !floorBadgeEl) return;
    floorBadgeEl.textContent = stationScene.cycleFloorMode();
  });

  btnToggleBoards?.addEventListener('click', () => {
    if (!boardPanelEl) return;
    const willShow = boardPanelEl.classList.contains('hidden-panel');
    setBoardPanelVisible(willShow);
  });

  const btnAudio = document.getElementById('btn-audio-toggle');
  btnAudio?.addEventListener('click', () => {
    const nextState = !soundEngine.enabled;
    soundEngine.setEnabled(nextState);
    btnAudio.textContent = nextState ? '進站廣播：開' : '進站廣播：靜音';
    btnAudio.classList.toggle('active', nextState);
  });

  const bigDialog = document.getElementById('big-board-dialog');
  document.getElementById('btn-open-big-board')?.addEventListener('click', () => {
    renderTrainList(document.getElementById('big-thsr-list'), latestStates.filter((t) => t.operator === 'THSR'));
    renderTrainList(document.getElementById('big-tra-list'), latestStates.filter((t) => t.operator === 'TRA'));
    const clk = formatHHMMSS(engine.simSeconds);
    const c1 = document.getElementById('big-board-clock-thsr');
    const c2 = document.getElementById('big-board-clock-tra');
    if (c1) c1.textContent = clk;
    if (c2) c2.textContent = clk;
    bigDialog?.showModal();
  });

  document.getElementById('btn-close-big-board')?.addEventListener('click', () => {
    bigDialog?.close();
  });

  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      engine.setTimeScale(Number(btn.dataset.speed));
    });
  });

  document.getElementById('btn-jump-peak')?.addEventListener('click', () => {
    engine.jumpToTime(8, 15, 0);
  });

  const dialog = document.getElementById('tdx-dialog');
  const statusMsg = document.getElementById('tdx-status-msg');
  document.getElementById('btn-tdx-modal')?.addEventListener('click', () => dialog.showModal());

  document.getElementById('btn-tdx-connect')?.addEventListener('click', async () => {
    const id = document.getElementById('tdx-client-id').value.trim();
    const secret = document.getElementById('tdx-client-secret').value.trim();
    if (!id || !secret) {
      statusMsg.textContent = '請輸入有效的 Client ID 與 Secret。';
      return;
    }
    statusMsg.textContent = '連線 TDX 驗證中...';
    try {
      const count = await engine.connectTDX(id, secret);
      statusMsg.textContent = `連線成功！已載入 ${count} 筆板橋站即時動態班次。`;
    } catch (err) {
      statusMsg.textContent = err.message;
    }
  });

  document.getElementById('btn-tdx-disconnect')?.addEventListener('click', () => {
    engine.disconnectTDX();
    statusMsg.textContent = '已切換回離線真實時刻表模式。';
  });

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  engine.start();
}
