# Money Genie

A zero-dependency, client-side Canadian take-home pay and income tax estimator built with plain HTML5, CSS3, and vanilla JavaScript.

> **Disclaimer:** This is a personal project and is **not** financial or tax advice. Results are rough estimates only.

## Features

- **All-local calculation:** Runs entirely in your browser with no backend, no build step, and no data collection.
- **Supported tax years:** `2023`, `2024`, `2025`, `2026`, and `2027`.
- **Supported jurisdictions:** Federal + 12 Canadian provinces and territories (`NL`, `PE`, `NS`, `NB`, `ON`, `MB`, `SK`, `AB`, `BC`, `YT`, `NT`, `NU`). *(Quebec is not currently supported due to its separate provincial tax and QPP system.)*
- **Income & deduction modeling:** Base salary, bonus %, stock grants, RRSP contributions & employer matching, ESPP contributions & FMV discount, additional taxable income, CPP/CPP2 & EI deductions (calculated on pre-RRSP gross employment earnings), non-refundable basic personal amount & spousal/common-law credits, and RRSP bracket-optimization tips.

## Usage

No build or installation is required:

- Open [`src/index.html`](src/index.html) directly in your browser, **or**
- Serve the `src/` directory with any static web server (e.g. `python3 -m http.server --directory src 8080`).

## Running Tests

Unit tests use Node.js's built-in test runner (`node --test`, Node.js 18+ recommended, CI runs Node.js 22) with zero external dependencies:

```bash
node --test
```

## License

MIT - see [`LICENSE`](LICENSE).
