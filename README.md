[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jumpscare-cmd/best-household-budget-site-entry/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jumpscare-cmd/best-household-budget-site-entry/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

# Kakeibo House — The Sato Family Budget

A working household budget site, built for the make.fun competition
[best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457).

One page for a whole month: what came in, what went out, what was saved, and
what is left. The site follows one example Japanese household — the Sato family
of Saitama — through November 2026, with figures that add up across every page
because the dashboard, the charts and the history all read the same transaction
list.

## What it does

- **Dashboard** (`#/`) — income vs spending vs savings, a spending donut, budget
  vs actual bars, a six-month trend chart, savings-goal progress and the latest
  transactions.
- **Transactions** (`#/transactions`) — the full history with type, category and
  text filters, plus add, edit and delete. Every change updates the dashboard,
  planner and charts at once.
- **Budget planner** (`#/budget`) — a monthly limit per category with progress
  bars, remaining amounts and on-track / near-limit / over-budget status.
  Limits are editable.
- **Spending** (`#/spending`) — the month's ¥358,500 broken down by category,
  with the biggest transactions in each.
- **Savings goals** (`#/goals`) — four goals with progress, add money to a goal,
  start a new goal, remove one.

Changes are saved in the browser's local storage on the device only; a
"Restore the example data" link in the footer brings the example household back.

## Run it

```sh
node serve.ts   # serves app/ at http://localhost:8080
```

Static files under `app/` only — no build step, no network requests, charts
drawn with our own SVG code. `main.ts` copies `app/` and `screenshots/` to
`/output` and writes `/output/dossier.json`.

## License

MIT — see [LICENSE](LICENSE).
