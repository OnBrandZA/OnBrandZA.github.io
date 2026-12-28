"""ATM cash planning | synthetic banking study | 2026-12-28

Run: python 2026-12-28-atm-cash.py
Test: python 2026-12-28-atm-cash.py --test
Python 3.10+, no dependencies. Developed with AI assistance.

Question: Can a weekday-specific cash target reduce unmet demand without
increasing the cash held overnight? Compare a rolling 28-day average to
the last four matching weekdays, each with a 10% buffer. Both strategies
observe past requested amounts, including requests that went unfilled.

Daily replenishment happens before opening and cannot remove surplus.
Amounts are rand, rounded up to R100 for replenishment. Unmet demand
is partial, not a count of declined transactions. The simulation ignores
capacity, fees, theft, transport limits and intraday arrival patterns.
The weekend effect is deliberately simulated. Results are illustrative.
"""
import random
import sys
import unittest
from math import ceil
from statistics import mean


def generate(seed=28):
    rng = random.Random(seed)
    # Day zero is Monday. Each terminal has a different base volume.
    return [[100 * round(base * (1.55 if day % 7 in (4, 5) else 1)
                         * rng.uniform(.85, 1.15)) for day in range(112)]
            for base in (310, 440, 520, 675, 800, 950)]


def target(history, weekday):
    if len(history) < 28:
        raise ValueError("Need four full weeks")
    window = history[-28:]
    sample = window[::7] if weekday else window
    return 100 * ceil(sum(sample) * 11 / (1000 * len(sample)))


def simulate(series, weekday):
    cash = 0
    rows = []
    for day in range(28, len(series)):
        opening = max(cash, target(series[:day], weekday))
        requested = series[day]
        paid = min(requested, opening)
        cash = opening - paid
        rows.append((requested, requested - paid, cash))
    return rows


def metrics(terminals, weekday):
    rows = [row for t in terminals for row in simulate(t, weekday)]
    demand, short, closing = zip(*rows)
    return len(rows), sum(short), sum(short) / sum(demand), mean(closing)


class Checks(unittest.TestCase):
    def test_rounding(self):
        self.assertEqual(target([1100]*28, False), 1300)

    def test_weekday(self):
        self.assertEqual(target([2000]+[1000]*6+[1000]*21, True), 1400)

    def test_no_lookahead(self):
        for amount in (100, 4000):
            demand, short, cash = simulate([1000]*28+[amount], False)[0]
            self.assertEqual(demand-short+cash, 1100)

    def test_surplus(self):
        self.assertEqual(simulate([10000]+[0]*29, False)[1][2], 400)

    def test_sample(self):
        self.assertEqual(metrics(generate(), True)[0], 504)


if __name__ == "__main__":
    if "--test" in sys.argv:
        unittest.main(argv=[sys.argv[0]])
    else:
        for flag in (False, True):
            n, lost, rate, surplus = metrics(generate(), flag)
            print("Weekday" if flag else "Rolling", n,
                  f"unmet R{lost:,} ({rate:.2%}), mean closing R{surplus:,.0f}")

# Sample output (six ATMs, 84 evaluation days each)
# Rolling 504 unmet R2,579,200 (7.16%), mean closing R12,136
# Weekday 504 unmet R334,500 (0.93%), mean closing R7,673
# Matching weekdays reduced both unmet demand and mean overnight cash
# in this scenario. Test on other demand patterns before generalising.
