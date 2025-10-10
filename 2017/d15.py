from lib import AOCDay, run
import re


class AOCDay15(AOCDay):
    def tests(self):
        return [("65 8921", 588, 309)]

    def parse_data(self, s):
        return tuple(map(int, re.findall(r"\d+", s.replace("\n", " "))))

    def part1(self, initial):
        a, b = initial
        fa = 16807
        fb = 48271

        pairs = 0
        for i in range(40_000_000):
            if i % 400000 == 0:
                self.progress(i, 40_000_000)

            a = (a * fa) % 2147483647
            b = (b * fb) % 2147483647

            if a & 65535 == b & 65535:
                pairs += 1

        return pairs

    def part2(self, initial):
        a, b = initial
        fa = 16807
        fb = 48271

        pairs = 0
        for i in range(5_000_000):
            if i % 500000 == 0:
                self.progress(i, 5_000_000)

            while True:
                a = (a * fa) % 2147483647
                if a & 3 == 0:
                    break
            while True:
                b = (b * fb) % 2147483647
                if b & 7 == 0:
                    break

            if a & 65535 == b & 65535:
                pairs += 1

        return pairs


run(AOCDay15)
