import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mcbCode, abbS200Article, poleLabel, poleTerminals,
  contactor, contactorKW, contactorIe, selectContactor,
} from '../src/index.js';

test('MCB order codes', () => {
  const s = (series, poles, curve, amp) => mcbCode({ series, poles, curve, amp });
  assert.equal(s('schneider-ic60n', 3, 'C', 16), 'A9F74316');
  assert.equal(s('schneider-ic60n', '1P+N', 'B', 10), 'A9F73610');
  assert.equal(s('schneider-easy9', 1, 'C', 16), 'EZ9F57116');
  assert.equal(s('schneider-easy9', '1P+N', 'C', 16), null);
  assert.equal(s('abb-s200', 3, 'C', 16), 'S203-C16');
  assert.equal(s('abb-s200', '1P+N', 'C', 16), 'S201-C16NA');
  assert.equal(abbS200Article({ poles: 3, curve: 'C', amp: 16 }), '2CDS253001R0164');
  assert.equal(s('siemens-5sl6', 3, 'C', 16), '5SL6316-7');
  assert.equal(s('siemens-5sl6', 1, 'B', 4), null);
  assert.equal(s('hager-mbn-mcn', 3, 'C', 16), 'MCN316');
  assert.equal(s('eaton-pl6', 1, 'C', 16), 'PL6-C16/1');
  assert.equal(s('chint-nxb63', '3P+N', 'C', 32), 'NXB-63 3P+N C32');
  assert.equal(s('unknown', 1, 'C', 16), null);
});

test('pole helpers', () => {
  assert.equal(poleLabel(3), '3P');
  assert.equal(poleLabel('1p+n'), '1P+N');
  assert.deepEqual(poleTerminals('1P+N'), { count: 2, phases: 1, neutral: true, top: ['N', '1'], bottom: ['N', '2'] });
});

test('contactors', () => {
  assert.equal(contactor({ series: 'schneider-tesys-d', amp: 9, coil: '230VAC' }).code, 'LC1D09P7');
  assert.equal(contactor({ series: 'schneider-tesys-d', amp: 40, coil: '24VDC' }).code, 'LC1D40ABD');
  assert.equal(contactor({ series: 'schneider-tesys-d', amp: 9, coil: '999V' }), null);
  assert.deepEqual(
    [contactor({ series: 'siemens-3rt2', amp: 25 }).model, contactor({ series: 'siemens-3rt2', amp: 25 }).frame],
    ['3RT2026', 'S0'],
  );
  assert.equal(contactor({ series: 'siemens-3rt2', amp: 150 }), null);
  assert.equal(contactor({ series: 'abb-af', amp: 18 }).model, 'AF16');
  assert.equal(contactor({ series: 'ls-metasol', amp: 25, coil: '230VAC' }).code, 'MC-22b AC220V');
  assert.equal(contactorKW(9), 4);
  assert.equal(contactorKW(9, '230V'), 2.2);
  assert.ok(Math.abs(contactorIe(9) - 7.63) < 0.05);
  assert.equal(selectContactor(7.5), 18);
  assert.equal(selectContactor(500), null);
});
