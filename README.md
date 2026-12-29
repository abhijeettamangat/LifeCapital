# LifeCapital
A complete, frontend-only React application for visualizing an assumed lifespan, career milestones and financial plans. No backend, database, authentication, bank integration, API keys, or external financial-data services are required.

## Run locally (Windows, macOS or Linux)
1. Extract the ZIP and open the **LifeCapital** folder in VS Code.
2. Install Node.js 22.12+ (or Node.js 20.19+).
3. Open a terminal in the project folder and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173). The first install requires internet access to download packages.

```bash
npm test       # Node.js calculation tests (no extra test library)
npm run build  # Generate the production website in dist/
npm run preview # Preview the production site locally
```

The included source also runs without a backend once built. For static hosting, deploy the generated **dist/** directory to a static host. Hash-based navigation works without server routing configuration.

## Features
- **Overview**: current age, assumed time remaining, working years left, net worth, animated red/green silhouette, prime years card, life stages, portfolio chart.
- **Life & career**: searchable male/female and seven animal silhouettes; birth date; editable assumed lifespan; live counter; employee/business/self-employed and other career choices; customizable work start and retirement age; prime earning phase at 25–40. Animal mode hides human-only financial modules.
- **Investments**: add/edit/delete SIPs, lump-sum mutual funds, fixed and recurring deposits, PPF, EPF, NPS, stocks and other holdings. Each has an opening value, monthly contribution, annual return and contribution duration. Explore higher/lower scenarios using the return adjustment slider.
- **Financial future**: salary, annual growth, cash, expenses, inflation, age-by-age forecasts, estimated net worth and purchasing power, loan balances and an illustrative post-retirement return income scenario.
- **Insurance & debt**: health/life coverage, premiums, renewal dates, outstanding liabilities, EMI and modeled payoff period.
- **Goals**: target amount, earmarked savings, inflation adjustment, progress and required monthly saving.
- **Privacy**: optional on-device saving, JSON export, reset to demo or clear all. Sample data is fictional; use **Start from blank** to remove it.

## Project structure
```
LifeCapital/
  public/favicon.svg
  src/
    main.jsx
    App.jsx                 # screens, state, navigation and record management
    model.js                # pure calculation and validation functions
    styles.css              # responsive dashboard
    components/
      UI.jsx                # reusable panels, fields, editor dialogs
      Visuals.jsx           # SVG silhouettes, progress and interactive charts
  tests/model.test.js       # automated unit tests
  index.html
  package.json
  package-lock.json
```

Stack: React, Vite, JavaScript ES modules, CSS, original SVG illustrations and charts, optional browser localStorage. No third-party UI or chart libraries needed.

## Calculation conventions and limitations
- Lifespan is a chosen planning horizon, **not a prediction of death**. Birth date is interpreted at local midnight (birth time is not entered; counters are estimates). The vertical fill is proportional to elapsed age, not body area. Animal examples are editable placeholders, not species-specific life expectancy advice.
- Work period is configurable; the 25–40 range is a motivational planning assumption, not a limit on employability or success. Retirement defaults to age 60. Business owners can choose a different target. Income is modeled as zero at and after retirement.
- Investments use effective annual return converted to monthly compounding: r = (1 + annualRate/100)^(1/12) - 1. Opening value compounds for the full horizon; monthly contributions are paid at month-end for the selected term and the balance stays invested thereafter. Fixed deposits assume renewal at the same fictional rate. The rate adjustment is in percentage points, and outcomes may be negative.
- Portfolio projections round to the nearest month. Taxes, trading costs, fees, changing rates, investment risk and withdrawals are not modeled. Current opening value can include past gains; the "contributed capital" number represents the opening balance **today** plus new contributions. SIP is a way to contribute, not an investment asset class. The user can enter different assumptions per holding.
- Net worth = investment portfolio + static cash/other assets - outstanding debt. Salary growth does not automatically increase contributions. Unallocated income is not automatically saved. Monthly cash flow is before taxes and depends on the expenses entered. Loan interest is modeled monthly using annual nominal rate / 12 and a fixed EMI. No fees or prepayments modeled.
- Purchasing power uses selected annual inflation. The retirement return scenario is illustrative gross interest/return, not a guaranteed payout or safe withdrawal recommendation. Insurance coverage is not investment wealth; policies have terms and exceptions. Goal savings are not added to net worth (avoid double counting).
- This project has **no real-time market prices or returns**, financial advice, authentication, cloud sync, or multi-user support. All financial values are INR, and all rates and example values are user assumptions.
- Storage is disabled by default. If enabled, plain JSON stays in browser localStorage; this is not encrypted storage. Avoid sensitive identifiers and credentials. Exported JSON is also private data; store carefully. Export is provided as a data snapshot, not an import facility.

## Verification
Run `npm test` and `npm run build` after changes. The test suite verifies birthday and lifespan calculations, career and prime phase boundaries, zero and negative return cases, SIP / lump-sum compounding, debt payoff, net worth and goal inflation.
