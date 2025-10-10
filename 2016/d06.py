from lib import run, AOCDay
from collections import defaultdict


class AOCDay6(AOCDay):
    def tests(self):
        return [
            (
                "eedadn\ndrvtee\neandsr\nraavrd\natevrs\ntsrnev\nsdttsa\nrasrtv\nnssdts\nntnada\nsvetve\ntesnvt\nvntsnd\nvrdear\ndvrsen\nenarar",
                "easter",
                "advent",
            )
        ]

    def parse_data(self, s):
        cols = None
        for l in s.strip().splitlines():
            if cols is None:
                cols = [""] * len(l)
            for i, c in enumerate(l):
                cols[i] += c
        return cols

    def solve(self, cols, reverse):
        def mostfrequent(col):
            counts = defaultdict(lambda: 0)
            for c in col:
                counts[c] += 1
            return sorted(counts.items(), key=lambda k: k[1], reverse=reverse)[0][0]

        return "".join(map(mostfrequent, cols))

    def part1(self, cols):
        return self.solve(cols, True)

    def part2(self, cols):
        return self.solve(cols, False)


run(AOCDay6)
