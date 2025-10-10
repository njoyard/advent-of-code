from lib import run, AOCDay


class Range:
    def __init__(self, low, high):
        self.low = low
        self.high = high

    def __len__(self):
        return self.high - self.low + 1

    def __lt__(self, other):
        return (self.low, self.high) < (other.low, other.high)

    def try_merge(self, other):
        if self.low <= other.high and other.low <= self.high:
            self.low = min(self.low, other.low)
            self.high = max(self.high, other.high)
            return True
        return False


class AOCDay20(AOCDay):
    def tests(self):
        return [("5-8\n0-2\n4-7", 3, 2)]

    def parse_data(self, s):
        return sorted([Range(*map(int, l.split("-"))) for l in s.strip().splitlines()])

    def find_lowest_excluded(self, ranges):
        lowest = 0
        remaining = list(ranges)

        while remaining:
            r, *remaining = remaining
            if lowest < r.low:
                break
            if lowest <= r.high:
                lowest = r.high + 1

        return lowest

    def count_allowed(self, ranges):
        reduced = []
        total = 10 if len(ranges) == 3 else 4294967296

        while len(ranges):
            first, *ranges = ranges
            if not reduced or not reduced[-1].try_merge(first):
                reduced.append(first)

        return total - sum([len(r) for r in reduced])

    def part1(self, ranges):
        return self.find_lowest_excluded(ranges)

    def part2(self, ranges):
        return self.count_allowed(ranges)


run(AOCDay20)
