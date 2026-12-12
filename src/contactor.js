/**
 * Contactor selection data and order-code generator.
 *
 * Ratings: typical IEC 60947-4-1 catalogue values per power class
 * (AC-3 rated current class in A).
 */

const pad2 = (n) => String(n).padStart(2, '0');

/** Voltages for which AC-3 motor power is tabulated. */
export const CONTACTOR_VOLTAGES = ['230V', '400V', '500V', '690V'];

/**
 * Power class (A) -> { width, height, depth (mm), ac1 (A), kw: [230V, 400V, 500V, 690V] }
 */
export const CONTACTOR_RATINGS = Object.fromEntries(
  Object.entries({
    9: [45, 77, 86, 25, [2.2, 4, 5.5, 5.5]],
    12: [45, 77, 86, 25, [3, 5.5, 7.5, 7.5]],
    18: [45, 77, 86, 32, [4, 7.5, 10, 10]],
    25: [45, 85, 92, 40, [5.5, 11, 15, 15]],
    32: [45, 85, 92, 50, [7.5, 15, 18.5, 18.5]],
    38: [45, 85, 92, 50, [9, 18.5, 18.5, 18.5]],
    40: [55, 122, 120, 60, [11, 18.5, 22, 30]],
    50: [55, 122, 120, 80, [15, 22, 30, 33]],
    65: [55, 122, 120, 80, [18.5, 30, 37, 37]],
    80: [85, 127, 124, 125, [22, 37, 45, 45]],
    95: [85, 127, 124, 125, [25, 45, 55, 45]],
    115: [85, 174, 140, 200, [30, 55, 75, 80]],
    150: [85, 174, 140, 200, [40, 75, 90, 100]],
  }).map(([a, [width, height, depth, ac1, kw]]) => [a, { width, height, depth, ac1, kw }]),
);

/** AC-3 motor power (kW) for a power class at a voltage (default 400V). */
export function contactorKW(amp, voltage = '400V') {
  const r = CONTACTOR_RATINGS[amp];
  if (!r) return null;
  return r.kw[Math.max(0, CONTACTOR_VOLTAGES.indexOf(voltage))];
}

/** Approximate AC-3 operating current (A) at a voltage, from kW with cosφ 0.86, η 0.88. */
export function contactorIe(amp, voltage = '400V') {
  const kw = contactorKW(amp, voltage);
  if (kw == null) return null;
  const U = parseInt(voltage, 10);
  return Math.min(+amp, (kw * 1000) / (Math.sqrt(3) * U * 0.86 * 0.88));
}

/** Smallest power class able to switch a motor of `kw` at `voltage`. */
export function selectContactor(kw, voltage = '400V') {
  const a = Object.keys(CONTACTOR_RATINGS).map(Number).sort((x, y) => x - y)
    .find((amp) => contactorKW(amp, voltage) >= kw);
  return a ?? null;
}

/* ---------- Schneider TeSys D ---------- */
export const TESYS_COILS = {
  '24VAC': 'B7', '48VAC': 'E7', '110VAC': 'F7', '230VAC': 'P7', '400VAC': 'V7',
  '24VDC': 'BD', '48VDC': 'ED', '110VDC': 'FD', '220VDC': 'MD',
};
/** TeSys D aux contact blocks. */
export const TESYS_AUX = { '1NO+1NC': 'LADN11', '2NO': 'LADN20', '2NC': 'LADN02', '2NO+2NC': 'LADN22' };

function tesysD({ amp, coil }) {
  if (!CONTACTOR_RATINGS[amp]) return null;
  const c = coil ? TESYS_COILS[coil] : '';
  if (coil && !c) return null;
  return `LC1D${pad2(amp)}${[40, 50, 65].includes(+amp) ? 'A' : ''}${c}`;
}

/* ---------- Siemens SIRIUS 3RT2: [type, AC-3 A @400 V, frame] ---------- */
const SIRIUS = {
  9: ['3RT2016', 9, 'S00'], 12: ['3RT2017', 12, 'S00'], 18: ['3RT2018', 16, 'S00'],
  25: ['3RT2026', 25, 'S0'], 32: ['3RT2027', 32, 'S0'], 38: ['3RT2028', 38, 'S0'],
  40: ['3RT2035', 40, 'S2'], 50: ['3RT2036', 50, 'S2'], 65: ['3RT2037', 65, 'S2'],
  80: ['3RT2038', 80, 'S2'], 95: ['3RT2046', 95, 'S3'], 115: ['3RT2047', 110, 'S3'],
};

/* ---------- ABB AF: [suffix, AC-3 A @400 V] ---------- */
const ABB_AF = {
  9: ['09', 9], 12: ['12', 12], 18: ['16', 18], 25: ['26', 26], 32: ['30', 32], 38: ['38', 38],
  40: ['40', 40], 50: ['52', 53], 65: ['65', 65], 80: ['80', 80], 95: ['96', 96], 115: ['116', 116], 150: ['146', 146],
};

/* ---------- LS Electric Metasol MC: [type, AC-3 A @400 V, W/H/D mm] ---------- */
const LS1 = [45, 73.5, 87.4], LS2 = [69, 83, 90], LS3 = [79, 106, 119], LS4 = [94, 140, 135.8];
const METASOL = {
  9: ['MC-9b', 9, LS1], 12: ['MC-12b', 12, LS1], 18: ['MC-18b', 18, LS1], 25: ['MC-22b', 22, LS1],
  32: ['MC-32a', 32, LS2], 38: ['MC-40a', 40, LS2], 40: ['MC-40a', 40, LS2], 50: ['MC-50a', 50, LS3],
  65: ['MC-65a', 65, LS3], 80: ['MC-75a', 75, LS4], 95: ['MC-85a', 85, LS4], 115: ['MC-100a', 105, LS4],
  150: ['MC-150a', 150, [119, 158, 130.3]],
};
export const METASOL_COILS = {
  '24VAC': 'AC24V', '48VAC': 'AC48V', '110VAC': 'AC110V', '230VAC': 'AC220V', '400VAC': 'AC380V',
  '24VDC': 'DC24V', '48VDC': 'DC48V', '110VDC': 'DC110V', '220VDC': 'DC220V',
};

export const CONTACTOR_SERIES = {
  'schneider-tesys-d': { brand: 'Schneider Electric', series: 'TeSys D' },
  'siemens-3rt2': { brand: 'Siemens', series: 'SIRIUS 3RT2' },
  'abb-af': { brand: 'ABB', series: 'AF' },
  'ls-metasol': { brand: 'LS Electric', series: 'Metasol MC' },
};

/**
 * Resolve a contactor for a power class.
 * Returns { brand, series, model, code, ratedA, frame?, dims? } or null.
 * `code` is a full order code only where the series encodes the coil in it
 * (TeSys D); otherwise it is the base type and the coil is given separately.
 */
export function contactor({ series, amp, coil }) {
  const a = +amp;
  switch (series) {
    case 'schneider-tesys-d': {
      const code = tesysD({ amp: a, coil });
      return !code ? null : { ...CONTACTOR_SERIES[series], model: `LC1D${pad2(a)}${[40, 50, 65].includes(a) ? 'A' : ''}`, code, ratedA: a };
    }
    case 'siemens-3rt2': {
      const m = SIRIUS[a];
      return !m ? null : { ...CONTACTOR_SERIES[series], model: m[0], code: m[0], ratedA: m[1], frame: m[2] };
    }
    case 'abb-af': {
      const m = ABB_AF[a];
      return !m ? null : { ...CONTACTOR_SERIES[series], model: `AF${m[0]}`, code: `AF${m[0]}`, ratedA: m[1] };
    }
    case 'ls-metasol': {
      const m = METASOL[a];
      if (!m) return null;
      const [width, height, depth] = m[2];
      return {
        ...CONTACTOR_SERIES[series], model: m[0], code: coil && METASOL_COILS[coil] ? `${m[0]} ${METASOL_COILS[coil]}` : m[0],
        ratedA: m[1], dims: { width, height, depth },
      };
    }
    default:
      return null;
  }
}
