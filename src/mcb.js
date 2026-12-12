/**
 * Miniature circuit breaker (MCB) order-code generator.
 *
 * Input: { series, poles, curve, amp }
 *   series: one of MCB_SERIES keys
 *   poles:  1 | 2 | 3 | 4 | '1P+N' | '3P+N'
 *   curve:  'B' | 'C' | 'D'
 *   amp:    rated current in A (number)
 *
 * Every generator returns the manufacturer order code, or null when the
 * combination does not exist in that series.
 */

const pad2 = (n) => String(n).padStart(2, '0');
const normPoles = (p) => String(p).toUpperCase().replace(/\s/g, '');

/** Pole label as printed on drawings: 3 -> '3P', '1P+N' -> '1P+N'. */
export const poleLabel = (p) => (/\D/.test(normPoles(p)) ? normPoles(p) : normPoles(p) + 'P');

/** Terminal names for a pole configuration, e.g. '1P+N' -> { top:['N','1'], bottom:['N','2'] }. */
export function poleTerminals(p) {
  const s = normPoles(p);
  const withN = s.includes('+N');
  const k = parseInt(s, 10) || 1;
  const top = [];
  const bottom = [];
  if (withN) { top.push('N'); bottom.push('N'); }
  for (let i = 0; i < k; i++) { top.push(String(2 * i + 1)); bottom.push(String(2 * i + 2)); }
  return { count: k + (withN ? 1 : 0), phases: k, neutral: withN, top, bottom };
}

// Schneider Electric Acti9 iC60N: A9F7 + curve + pole code + amp
const IC60_POLES = { 1: 1, 2: 2, 3: 3, 4: 4, '1P+N': 6, '3P+N': 7 };
const IC60_CURVE = { B: 3, C: 4, D: 5 };
function schneiderIC60N({ poles, curve, amp }) {
  const pc = IC60_POLES[normPoles(poles)];
  const cc = IC60_CURVE[curve];
  return pc && cc ? `A9F7${cc}${pc}${pad2(amp)}` : null;
}

// Schneider Electric Easy9: EZ9F + (C:57 | B:27) + poles + amp
const EZ9_AMPS = [6, 10, 16, 20, 25, 32, 40, 50, 63];
function schneiderEasy9({ poles, curve, amp }) {
  const p = normPoles(poles);
  if (!'BC'.includes(curve) || !curve || !/^[1-4]$/.test(p) || !EZ9_AMPS.includes(+amp)) return null;
  return `EZ9F${curve === 'C' ? 57 : 27}${p}${pad2(amp)}`;
}

// ABB S200 (System pro M compact, 6 kA)
// name: S20<k>-<curve><amp>[NA]   article: 2CDS25<k><001|103>R0<amp><curve digit>
const ABB_POLES = { 1: ['1', '001'], 2: ['2', '001'], 3: ['3', '001'], 4: ['4', '001'], '1P+N': ['1', '103'], '3P+N': ['3', '103'] };
const ABB_CURVE = { B: 5, C: 4, D: 1 };
function abbS200({ poles, curve, amp }) {
  const q = ABB_POLES[normPoles(poles)];
  if (!q || !ABB_CURVE[curve]) return null;
  return `S20${q[0]}-${curve}${amp}${q[1] === '103' ? 'NA' : ''}`;
}
/** ABB S200 article number (2CDS…), or null. */
export function abbS200Article({ poles, curve, amp }) {
  const q = ABB_POLES[normPoles(poles)];
  const c = ABB_CURVE[curve];
  return q && c ? `2CDS25${q[0]}${q[1]}R0${pad2(amp)}${c}` : null;
}

// Siemens 5SL6 (6 kA): 5SL6 + poles(1-4, 1+N=5, 3+N=6) + amp + -6 (B) / -7 (C)
const SIE_POLES = { 1: 1, 2: 2, 3: 3, 4: 4, '1P+N': 5, '3P+N': 6 };
const SIE_CURVE = { B: 6, C: 7 };
function siemens5SL6({ poles, curve, amp }) {
  const k = SIE_POLES[normPoles(poles)];
  const c = SIE_CURVE[curve];
  if (!k || !c || (curve === 'B' && +amp < 6)) return null;
  return `5SL6${k}${pad2(amp)}-${c}`;
}

// Hager MBN (B) / MCN (C), 6 kA, 1-4P: <series><poles><amp>
function hager({ poles, curve, amp }) {
  const k = normPoles(poles);
  const s = { B: 'MBN', C: 'MCN' }[curve];
  if (!/^[1-4]$/.test(k) || !s || (s === 'MBN' && +amp < 6)) return null;
  return `${s}${k}${pad2(amp)}`;
}

// Eaton xPole PL6: PL6-<curve><amp>/<poles>
const ETN_POLES = { 1: '1', 2: '2', 3: '3', '1P+N': '1N', '3P+N': '3N' };
function eatonPL6({ poles, curve, amp }) {
  const k = ETN_POLES[normPoles(poles)];
  if (!k || !'BCD'.includes(curve) || !curve || (curve === 'B' && +amp < 6)) return null;
  return `PL6-${curve}${amp}/${k}`;
}

// Chint NXB-63 (6 kA)
function chintNXB63({ poles, curve, amp }) {
  if (!'BCD'.includes(curve) || !curve) return null;
  return `NXB-63 ${poleLabel(poles)} ${curve}${amp}`;
}

export const MCB_SERIES = {
  'schneider-ic60n': { brand: 'Schneider Electric', series: 'Acti9 iC60N', code: schneiderIC60N },
  'schneider-easy9': { brand: 'Schneider Electric', series: 'Easy9', code: schneiderEasy9 },
  'abb-s200': { brand: 'ABB', series: 'S200', code: abbS200, article: abbS200Article },
  'siemens-5sl6': { brand: 'Siemens', series: '5SL6', code: siemens5SL6 },
  'hager-mbn-mcn': { brand: 'Hager', series: 'MBN / MCN', code: hager },
  'eaton-pl6': { brand: 'Eaton', series: 'xPole PL6', code: eatonPL6 },
  'chint-nxb63': { brand: 'Chint', series: 'NXB-63', code: chintNXB63 },
};

/** Order code for an MCB, or null if the series/combination is unknown. */
export function mcbCode(spec) {
  const s = MCB_SERIES[spec?.series];
  return s ? s.code(spec) : null;
}
