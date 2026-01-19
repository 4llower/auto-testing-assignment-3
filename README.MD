## DemoQA Playwright Automation

### Setup

- `npm install`
- `npx playwright install`

### Run

- `npm test`
- `npm run test:chrome`
- `npm run test:firefox`
- Single spec: `npx playwright test tests/bookstore.spec.ts`
- `npx playwright show-report` to open last HTML report run

### Notes

- Page objects live in `src/pages`, tests in `tests/`, utils in `src/utils`
- Env flags: `VIEWPORT_WIDTH`, `VIEWPORT_HEIGHT`
- Reports and failure artifacts land in `playwright-report/` and `reports/`.
