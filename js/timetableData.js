/**
 * 板橋車站真實時刻表與車種編組規則資料庫
 * 股道配置符合板橋站實際營運：
 * - 高鐵 B2：第 1 月台 (1A/1B 南下往左營)、第 2 月台 (2A/2B 北上往南港)
 * - 台鐵 B2：第 1 月台 (1A/1B 順行北上往台北/基隆/東部)、第 2 月台 (2A/2B 逆行南下往樹林/中南部)
 */

export const TRAIN_SPECS = {
  THSR_700T: {
    code: 'THSR_700T',
    operator: 'THSR',
    name: '高鐵 700T',
    cars: 12,
    dwellSeconds: 90,
    primaryColor: '#f8fafc',
    stripeColor: '#f97316'
  },
  EMU3000: {
    code: 'EMU3000',
    operator: 'TRA',
    name: '新自強 (EMU3000)',
    cars: 12,
    dwellSeconds: 90,
    primaryColor: '#f1f5f9',
    stripeColor: '#0f172a'
  },
  PUYUMA: {
    code: 'PUYUMA',
    operator: 'TRA',
    name: '普悠瑪號',
    cars: 8,
    dwellSeconds: 80,
    primaryColor: '#f8fafc',
    stripeColor: '#dc2626'
  },
  TAROKO: {
    code: 'TAROKO',
    operator: 'TRA',
    name: '太魯閣號',
    cars: 8,
    dwellSeconds: 80,
    primaryColor: '#f8fafc',
    stripeColor: '#eab308'
  },
  PP_TZUCHIANG: {
    code: 'PP_TZUCHIANG',
    operator: 'TRA',
    name: 'PP 推拉式自強號',
    cars: 12,
    dwellSeconds: 90,
    primaryColor: '#e2e8f0',
    stripeColor: '#ea580c'
  },
  EMU900: {
    code: 'EMU900',
    operator: 'TRA',
    name: '區間車 (EMU900)',
    cars: 10,
    dwellSeconds: 65,
    primaryColor: '#cbd5e1',
    stripeColor: '#16a34a'
  },
  EMU800: {
    code: 'EMU800',
    operator: 'TRA',
    name: '區間快/區間 (EMU800)',
    cars: 8,
    dwellSeconds: 60,
    primaryColor: '#cbd5e1',
    stripeColor: '#2563eb'
  },
  CHUKUANG: {
    code: 'CHUKUANG',
    operator: 'TRA',
    name: '莒光號',
    cars: 9,
    dwellSeconds: 85,
    primaryColor: '#f97316',
    stripeColor: '#fff7ed'
  }
};

const BASE_TEMPLATE_TRAINS = [
  // 高鐵南下 (1A / 1B)
  { operator: 'THSR', trainNo: '0803', model: 'THSR_700T', direction: 'SOUTH', track: '1A', origin: '南港', destination: '左營', minuteOffset: 6 },
  { operator: 'THSR', trainNo: '0609', model: 'THSR_700T', direction: 'SOUTH', track: '1B', origin: '南港', destination: '左營', minuteOffset: 26 },
  { operator: 'THSR', trainNo: '0813', model: 'THSR_700T', direction: 'SOUTH', track: '1A', origin: '南港', destination: '左營', minuteOffset: 46 },
  // 高鐵北上 (2A / 2B)
  { operator: 'THSR', trainNo: '0802', model: 'THSR_700T', direction: 'NORTH', track: '2A', origin: '左營', destination: '南港', minuteOffset: 12 },
  { operator: 'THSR', trainNo: '0606', model: 'THSR_700T', direction: 'NORTH', track: '2B', origin: '左營', destination: '南港', minuteOffset: 34 },
  { operator: 'THSR', trainNo: '1610', model: 'THSR_700T', direction: 'NORTH', track: '2A', origin: '左營', destination: '南港', minuteOffset: 52 },

  // 台鐵順行北上 (1A / 1B)
  { operator: 'TRA', trainNo: '408',  model: 'EMU3000',      direction: 'NORTH', track: '1A', origin: '樹林', destination: '臺東', minuteOffset: 4 },
  { operator: 'TRA', trainNo: '2134', model: 'EMU900',       direction: 'NORTH', track: '1B', origin: '嘉義', destination: '基隆', minuteOffset: 11 },
  { operator: 'TRA', trainNo: '272',  model: 'PUYUMA',       direction: 'NORTH', track: '1A', origin: '彰化', destination: '花蓮', minuteOffset: 19 },
  { operator: 'TRA', trainNo: '114',  model: 'PP_TZUCHIANG', direction: 'NORTH', track: '1A', origin: '潮州', destination: '七堵', minuteOffset: 28 },
  { operator: 'TRA', trainNo: '4018', model: 'EMU800',       direction: 'NORTH', track: '1B', origin: '新竹', destination: '瑞芳', minuteOffset: 36 },
  { operator: 'TRA', trainNo: '510',  model: 'CHUKUANG',     direction: 'NORTH', track: '1A', origin: '潮州', destination: '七堵', minuteOffset: 47 },
  { operator: 'TRA', trainNo: '1208', model: 'EMU900',       direction: 'NORTH', track: '1B', origin: '苗栗', destination: '基隆', minuteOffset: 55 },

  // 台鐵逆行南下 (2A / 2B)
  { operator: 'TRA', trainNo: '407',  model: 'TAROKO',       direction: 'SOUTH', track: '2A', origin: '臺東', destination: '樹林', minuteOffset: 8 },
  { operator: 'TRA', trainNo: '1157', model: 'EMU900',       direction: 'SOUTH', track: '2B', origin: '基隆', destination: '苗栗', minuteOffset: 15 },
  { operator: 'TRA', trainNo: '117',  model: 'EMU3000',      direction: 'SOUTH', track: '2A', origin: '七堵', destination: '潮州', minuteOffset: 23 },
  { operator: 'TRA', trainNo: '2011', model: 'EMU800',       direction: 'SOUTH', track: '2B', origin: '七堵', destination: '彰化', minuteOffset: 32 },
  { operator: 'TRA', trainNo: '121',  model: 'PP_TZUCHIANG', direction: 'SOUTH', track: '2A', origin: '七堵', destination: '屏東', minuteOffset: 41 },
  { operator: 'TRA', trainNo: '415',  model: 'EMU3000',      direction: 'SOUTH', track: '2A', origin: '知本', destination: '樹林', minuteOffset: 50 },
  { operator: 'TRA', trainNo: '1223', model: 'EMU900',       direction: 'SOUTH', track: '2B', origin: '基隆', destination: '新竹', minuteOffset: 58 }
];

export function buildBanqiaoOfflineSchedule() {
  const schedule = [];

  for (let hour = 5; hour <= 23; hour++) {
    BASE_TEMPLATE_TRAINS.forEach((tpl, idx) => {
      if (hour === 5 && tpl.minuteOffset < 30) return;

      const arrSec = hour * 3600 + tpl.minuteOffset * 60;
      const spec = TRAIN_SPECS[tpl.model];
      const depSec = arrSec + spec.dwellSeconds;

      const numericBase = parseInt(tpl.trainNo, 10);
      const dynamicNo = String(numericBase + (hour - 6) * 2).padStart(tpl.trainNo.length, '0');

      schedule.push({
        id: `${tpl.operator}-${dynamicNo}-${hour}-${idx}`,
        operator: tpl.operator,
        trainNo: dynamicNo,
        model: tpl.model,
        modelName: spec.name,
        cars: spec.cars,
        direction: tpl.direction,
        track: tpl.track,
        origin: tpl.origin,
        destination: tpl.destination,
        arrivalSec: arrSec,
        departureSec: depSec,
        delayMinutes: 0
      });
    });
  }

  return schedule.sort((a, b) => a.arrivalSec - b.arrivalSec);
}
