# Contributing

Thanks for helping! Türkçe veya İngilizce issue/PR açabilirsiniz.

## Adding or fixing a series

1. Add the generator in `src/mcb.js` or `src/contactor.js` and register it in `MCB_SERIES` / `CONTACTOR_SERIES`.
2. Return `null` for any combination that does not exist in the manufacturer's range.
3. Add test cases in `test/` using **real part numbers** from the manufacturer's catalogue.
4. Put the catalogue source (document name or URL) in the PR description.
5. Run `npm test` before opening the PR.

## Reporting a wrong part number

Open an issue with the input spec, the code you got, the correct code, and a link to the catalogue page.
