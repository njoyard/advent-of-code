import re


class AOCInput:
    def __init__(self, raw):
        self.raw = raw

    def lines(self):
        return self.raw.strip().splitlines()

    def numbers(self):
        rows = tuple(tuple(map(int, re.findall(r"-?\d+", row))) for row in self.lines())
        return rows[0] if len(rows) == 1 else rows

    def __str__(self):
        return self.raw
