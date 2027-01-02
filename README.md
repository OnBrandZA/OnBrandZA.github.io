# Brandon Kruger · Data analysis portfolio

[Interactive portfolio](https://onbrandza.github.io/) · [LinkedIn](https://www.linkedin.com/in/brandon-kruger-203081198/)

I work with Python, SQL, Power BI and Excel. These three independent studies show how I approach questions about performance, data quality and operational priorities.

| Study | Result | Technical focus |
| --- | --- | --- |
| [The chase at Imola](https://onbrandza.github.io/#imola) | Norris closed 6.817 seconds in 20 laps. | Python API ingestion, Power Query, DAX filter context |
| [Balancing the books](https://onbrandza.github.io/#payments) | 70 of 1,500 payment references need review. | pandas, duplicate handling, control totals |
| [Fraud review queues](https://onbrandza.github.io/#reviews) | The queue with the most urgent cases differs from the one with the highest overdue rate. | SQLite, window functions, historical state reconstruction |

**All three studies in one offline file** · [View HTML](https://onbrandza.github.io/portfolio.html) · [Download HTML](https://github.com/OnBrandZA/OnBrandZA.github.io/raw/refs/heads/main/portfolio.html)

## Run locally

[Download the complete source and Power BI report](Projects.zip) and extract the archive. Open `index.html` in a browser. The charts work offline. To reproduce the analysis, use Python 3.11 or newer with SQLite 3.38 or newer and run the following in this directory.

```sh
python -m pip install -r requirements.txt
python build.py
python test_projects.py -v
```

The build regenerates the dashboard data and Power BI project. The tests cover the timing calculations, agreement with the embedded model data, duplicate handling, control totals and point-in-time queue logic. Open `imola/Imola.pbip` in Power BI Desktop and refresh to explore the native report.

The race study uses [public Jolpica timing data](https://api.jolpi.ca/ergast/f1/2024/7/laps/). Both banking examples use deterministic synthetic data. These projects were developed with AI assistance. No employer data, customer records or internal business rules are included.

## Daily projects

- 2026-12-28 · [ATM cash planning in Python](2026-12-28-atm-cash.py) — Across 504 synthetic ATM-days, weekday targets cut unmet demand from 7.16% to 0.93% and reduced average closing cash from R12,136 to R7,673. Includes five tests. Built with AI assistance. [View HTML](https://onbrandza.github.io/2026-12-28-atm-cash.html) · [Download HTML](https://github.com/OnBrandZA/OnBrandZA.github.io/raw/refs/heads/main/2026-12-28-atm-cash.html)
- 2026-12-29 · [Monaco 2024, grid to flag · Power BI ZIP](2026-12-29-monaco.zip) — All ten top starters held their positions. Bottas gained four places. [View HTML](https://onbrandza.github.io/2026-12-29-monaco.html) · [Download HTML](https://github.com/OnBrandZA/OnBrandZA.github.io/raw/refs/heads/main/2026-12-29-monaco.html)
- 2026-12-30 · [Term deposit maturity peaks · SQLite ZIP](2026-12-30-maturities.zip) — In 600 synthetic deposits, the rolling seven-day peak exceeded the calendar-week peak by 59.7%. [View HTML](https://onbrandza.github.io/2026-12-30-maturities.html) · [Download HTML](https://github.com/OnBrandZA/OnBrandZA.github.io/raw/refs/heads/main/2026-12-30-maturities.html)
- 2027-01-02 · [Silverstone 2024 finish intervals · Power BI ZIP](2027-01-02-silverstone.zip) — Hülkenberg and Stroll finished 0.847 seconds apart, closer than the winning margin. [View HTML](https://onbrandza.github.io/2027-01-02-silverstone.html) · [Download HTML](https://github.com/OnBrandZA/OnBrandZA.github.io/raw/refs/heads/main/2027-01-02-silverstone.html)
