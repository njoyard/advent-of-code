from lib import AOCDay, run

TESTDATA = """
3-5
10-14
16-20
12-18

1
5
8
11
17
32
"""


def count_fresh(data):
    ranges, available = data
    fresh = 0

    for i in available:
        for a, b in ranges:
            if a <= i <= b:
                fresh += 1
                break

    return fresh


def total_fresh(data):
    ranges, available = data
    merged = []

    for a, b in sorted(ranges):
        if merged:
            pa, pb = merged[-1]
            if pa <= a <= pb:
                merged[-1] = (pa, max(pb, b))
                continue

        merged.append((a, b))

    return sum(b - a + 1 for a, b in merged)


class AOCDay5(AOCDay):
    def tests(self):
        return [(TESTDATA, 3, 14)]

    def parse_data(self, s):
        ranges = []
        available = []

        for l in s.strip().splitlines():
            if not l:
                continue

            if "-" in l:
                ranges.append(tuple(map(int, l.split("-"))))
            else:
                available.append(int(l))

        return ranges, available

    def part1(self, data):
        return count_fresh(data)

    def part2(self, data):
        return total_fresh(data)


run(AOCDay5)
