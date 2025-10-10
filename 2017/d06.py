from lib import AOCDay, run
import re


class AOCDay6(AOCDay):
    def tests(self):
        return [("0 2 7 0", 5, 4)]

    def parse_data(self, s):
        return list(map(int, re.findall(r"\d+", s.strip())))

    def redistribute(self, banks):
        v = max(banks)
        i = banks.index(v)
        banks[i] = 0
        while v > 0:
            i = (i + 1) % len(banks)
            banks[i] += 1
            v -= 1

    def part1(self, banks):
        seen = set([tuple(banks)])
        steps = 0
        while True:
            steps += 1
            self.redistribute(banks)
            if tuple(banks) in seen:
                return steps
            seen.add(tuple(banks))

    def part2(self, banks):
        self.part1(banks)
        seen = set([tuple(banks)])
        steps = 0
        while True:
            steps += 1
            self.redistribute(banks)
            if tuple(banks) in seen:
                return steps
            seen.add(tuple(banks))


run(AOCDay6)
