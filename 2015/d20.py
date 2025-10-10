from lib import AOCDay, run
import math
from functools import cache


# cache to speedup part 2
@cache
def divisors(n):
    lows = [i for i in range(1, int(math.sqrt(n))) if n % i == 0]
    highs = [n / d for d in lows if n != d * d]
    return lows + highs


class AOCDay20(AOCDay):
    def parse_data(self, s):
        return int(s)

    def part1(self, presents):
        n = 1
        while True:
            if n % 10000 == 0:
                self.progress_text(str(n))
            if sum(divisors(n)) * 10 >= presents:
                return n
            n += 1

    def part2(self, presents):
        n = 1
        while True:
            if n % 10000 == 0:
                self.progress_text(str(n))
            if sum(d for d in divisors(n) if n / d <= 50) * 11 >= presents:
                return n
            n += 1


run(AOCDay20)
