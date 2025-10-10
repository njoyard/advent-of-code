from lib import AOCDay, run
from functools import cache
import math


@cache
def power(x, y, s, zx, zy):
    """
    Total power of a zx*zy rect with top left at x,y and seed s
    """

    if zx == 1 and zy == 1:
        return ((((10 + x) * y + s) * (10 + x)) // 100) % 10 - 5

    if zx > 1:
        return power(x, y, s, zx - 1, zy) + power(x + zx - 1, y, s, 1, zy)
    else:
        return power(x, y, s, zx, zy - 1) + power(x, y + zy - 1, s, zx, 1)


def max_cell(seed, force_size=None, day=None):
    power.cache_clear()

    power_from_topleft = {
        (i, j): power(1, 1, seed, i, j) for i in range(1, 301) for j in range(1, 301)
    }

    maxpower = -math.inf
    maxcell = None

    for z in [force_size] if force_size else range(1, 301):
        if day:
            day.progress(z, 300)
        for x in range(1, 302 - z):
            for y in range(1, 302 - z):
                cellpower = (
                    power_from_topleft[(x + z - 1, y + z - 1)]
                    - (power_from_topleft[(x + z - 1, y - 1)] if y > 1 else 0)
                    - (power_from_topleft[(x - 1, y + z - 1)] if x > 1 else 0)
                    + (power_from_topleft[(x - 1, y - 1)] if x > 1 and y > 1 else 0)
                )
                if cellpower > maxpower:
                    maxpower = cellpower
                    maxcell = (x, y, z)

    return ",".join(map(str, maxcell[:2] if force_size else maxcell))


class AOCDay11(AOCDay):
    def tests(self):
        return [(18, "33,45", "90,269,16"), (42, "21,61", "232,251,12")]

    def parse_data(self, s):
        return int(s)

    def part1(self, s):
        return max_cell(s, 3)

    def part2(self, s):
        return max_cell(s, day=self)


run(AOCDay11)
