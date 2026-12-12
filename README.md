# voltpano-parts

Open-source order-code generator and selection data for **electrical control panel components**: miniature circuit breakers (MCBs) and contactors from Schneider Electric, ABB, Siemens, Hager, Eaton, Chint and LS Electric.

It is the parts engine extracted from [VoltPano](https://voltpano.com), a browser-based panel layout and wiring diagram tool. Panel builders use it to turn a spec like *"3-pole, C-curve, 16 A breaker"* into the exact manufacturer part number for a bill of materials, without searching through vendor catalogues.

- Zero dependencies, plain ES modules, Node ≥ 18 or any modern browser
- Returns `null` for combinations that don't exist in a series, so invalid parts can't end up in a BOM
- Contactor rating table (AC-3 kW at 230/400/500/690 V, AC-1 current, dimensions) based on typical IEC 60947-4-1 catalogue values

## Install

```bash
npm install github:<your-github-username>/voltpano-parts
```

## Usage

```js
import { mcbCode, abbS200Article, contactor, selectContactor } from 'voltpano-parts';

mcbCode({ series: 'schneider-ic60n', poles: 3, curve: 'C', amp: 16 });  // 'A9F74316'
mcbCode({ series: 'siemens-5sl6', poles: 3, curve: 'C', amp: 16 });     // '5SL6316-7'
mcbCode({ series: 'abb-s200', poles: '1P+N', curve: 'C', amp: 16 });    // 'S201-C16NA'
abbS200Article({ poles: 3, curve: 'C', amp: 16 });                      // '2CDS253001R0164'

selectContactor(7.5, '400V');                                          // 18 (power class in A)
contactor({ series: 'schneider-tesys-d', amp: 18, coil: '230VAC' }).code; // 'LC1D18P7'
contactor({ series: 'siemens-3rt2', amp: 25 });
// { brand: 'Siemens', series: 'SIRIUS 3RT2', model: '3RT2026', code: '3RT2026', ratedA: 25, frame: 'S0' }
```

## Supported series

| Type | Brand | Series | Key |
|---|---|---|---|
| MCB | Schneider Electric | Acti9 iC60N | `schneider-ic60n` |
| MCB | Schneider Electric | Easy9 | `schneider-easy9` |
| MCB | ABB | S200 | `abb-s200` |
| MCB | Siemens | 5SL6 | `siemens-5sl6` |
| MCB | Hager | MBN / MCN | `hager-mbn-mcn` |
| MCB | Eaton | xPole PL6 | `eaton-pl6` |
| MCB | Chint | NXB-63 | `chint-nxb63` |
| Contactor | Schneider Electric | TeSys D (with coil code) | `schneider-tesys-d` |
| Contactor | Siemens | SIRIUS 3RT2 (base type + frame) | `siemens-3rt2` |
| Contactor | ABB | AF (base type) | `abb-af` |
| Contactor | LS Electric | Metasol MC | `ls-metasol` |

## Roadmap

- Motor protection circuit breakers (GV2 / 3RV2 / MS132)
- Overload relays, terminal blocks (Weidmüller, Phoenix Contact), RCDs / RCBOs
- Liquid level relays (Entes, Omron K8AK)
- JSON export of the full catalogue for use from other languages

## Contributing

New series, corrections and catalogue references are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

> Part numbers are generated from published manufacturer coding schemes. Always check the final BOM against the manufacturer's current catalogue before ordering.

---

### Türkçe

`voltpano-parts`, elektrik panosu malzemeleri (sigorta, kontaktör) için **üretici sipariş kodu üreten**, açık kaynak bir JavaScript kütüphanesidir. [VoltPano](https://voltpano.com) pano çizim uygulamasının malzeme motorudur. Katkılar (yeni marka/seri, düzeltme) memnuniyetle kabul edilir.

## License

MIT © Berke Aykın
