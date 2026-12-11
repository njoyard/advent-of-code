from dataclasses import dataclass
import math
import re

from lib import AOCDay, run, WHITE

TESTINPUT = """
acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359
"""

## Helpers for sorted, disjoint lists of segments


# Clamp a list of segments to a lower boundary (boundary stays included)
def clamp_down(segments, lower):
    return [(max(s, lower), max(e, lower)) for s, e in segments if e >= lower]


# Clamp a list of segments to an upper boundary (boundary stays included)
def clamp_up(segments, upper):
    return [(min(s, upper), min(e, upper)) for s, e in segments if s <= upper]


# Merge two lists of segments, merging adjacent/overlapping segments
def merge(a, b):
    if len(a) == 0:
        return b

    if len(b) == 0:
        return a

    out = []
    i = j = 0
    while i < len(a) or j < len(b):
        # Take the segment with the smallest start
        if j == len(b) or (i < len(a) and a[i][0] < b[j][0]):
            s, e = a[i]
            i += 1
        else:
            s, e = b[j]
            j += 1

        if not out or s > out[-1][1] + 1:
            # Gap: add new segment
            out.append((s, e))
        else:
            if e > out[-1][1]:
                # (s, e) overlaps or is adjacent to out[-1]
                out[-1] = (out[-1][0], e)
            # else, (s, e) is already contained in out[-1]

    return out


@dataclass
class Instruction:
    factor: int
    offset: int
    lower: int
    upper: int

    def compute(self, acc: int) -> int:
        if self.lower < acc < self.upper:
            return acc * self.factor + self.offset
        else:
            return acc

    def reverse(self, cur: list[tuple[int, int]]) -> list[tuple[int, int]]:
        """
        Generate a list of possible input values that produce values in `cur`
        Both `cur` and the return value are sorted, disjoint lists of (start, end) segments
        """

        # Generate predecessor segments without the conditional
        if self.factor == 1:
            preds = [(s - self.offset, e - self.offset) for (s, e) in cur]
        else:
            preds = [(self.offset - e, self.offset - s) for (s, e) in reversed(cur)]

        if self.upper != math.inf:
            # 'if acc < upper' conditional
            return merge(
                # current values above or at upper are valid (unchanged)
                clamp_down(cur, self.upper),
                # predecessors that were strictly below upper are valid
                clamp_up(preds, self.upper - 1),
            )
        elif self.lower != -math.inf:
            # 'if acc > lower' conditional
            return merge(
                # current values below or at lower are valid (unchanged)
                clamp_up(cur, self.lower),
                # predecessors that were strictly above lower are valid
                clamp_down(preds, self.lower + 1),
            )
        else:
            # no conditional, all predecessors are valid
            return preds


class Program:
    def __init__(self, source, d):
        self.day = d
        self.instructions = []
        for l in source.strip().splitlines():
            m = re.search(r"^acc = acc \+ (-?\d+)", l)
            if m:
                factor = 1
                offset = int(m.groups()[0])
            else:
                m = re.search(r"^acc = (-?\d+) - acc", l)
                if m:
                    factor = -1
                    offset = int(m.groups()[0])
                else:
                    raise ValueError(f"Invalid instruction: {l}")

            lower = -math.inf
            upper = math.inf

            m = re.search(r"if acc ([<>]) (-?\d+)$", l)
            if m:
                d, v = m.groups()
                if d == "<":
                    upper = int(v)
                else:
                    lower = int(v)

            i = Instruction(factor=factor, offset=offset, lower=lower, upper=upper)

            self.instructions.append(i)

    def run(self, init):
        cur = init
        for i in self.instructions:
            cur = i.compute(cur)
        return cur

    def count_inputs_for(self, goal):
        cur = [(goal, goal)]
        rows = [cur]

        for i in reversed(self.instructions):
            cur = i.reverse(cur)
            rows.append(cur)

        self.draw(rows)

        return sum(e - s + 1 for s, e in cur)

    def draw(self, rows):
        width = 600
        xmin = min(s for row in rows for s, e in row)
        xmax = max(e for row in rows for s, e in row)

        def mapx(v):
            return width * (v - xmin) / (xmax - xmin)

        # Most segments cover less than a pixel, compute the maximum pixel coverage
        # to scale the output with
        max_coverage = max(
            (min(1.0, mapx(end) - mapx(start)) for r in rows for start, end in r),
            default=0.0,
        )
        scale = 1.0 / max_coverage if max_coverage > 0 else 1.0

        # Apply gamma to see smaller values better
        gamma = 0.15

        def gray(fraction):
            fraction = min(1.0, fraction * scale)
            level = round(255 * fraction**gamma)
            return (level, level, level)

        points = []

        for y, r in enumerate(rows):
            for start, end in r:
                sx, ex = mapx(start), mapx(end)
                left, right = math.floor(sx), math.floor(ex)

                if left == right:
                    points.append((left, y, gray(ex - sx)))
                    continue

                # Partially covered pixels at the two extremities
                points.append((left, y, gray(1.0 if sx == left else left + 1 - sx)))
                points.append((right, y, gray(1.0 if ex == right else ex - right)))

                # Fully covered pixels in between
                points.extend((x, y, WHITE) for x in range(left + 1, right))

        self.day.draw(points)


class AOCDay11(AOCDay):
    def tests(self):
        return [(TESTINPUT, 3545, 40)]

    def parse_data(self, s):
        return Program(s, self)

    def part1(self, p):
        return p.run(2026)

    def part2(self, p):
        return p.count_inputs_for(2026)


run(AOCDay11)
