from lib import run, AOCDay
from functools import cache
import math


@cache
def dragon_value(index, seed, steps, indent=""):
    """
    Length at step i is sum from 0 to i of series with term U(n) = 2*U(n-1) + 1, U(0) = len(seed)
    Which is 2**i * U(0) + 2**i - 1 = 2**i * (U(0) + 1) - 1
    """

    if steps == 0:
        return seed[index]

    length = 2**steps * (len(seed) + 1) - 1
    hlen = length // 2

    if index == hlen:
        return 0
    elif index < hlen:
        return dragon_value(index, seed, steps - 1, indent + "  ")
    else:
        return 1 - dragon_value(2 * hlen - index, seed, steps - 1, indent + "  ")


def dragon_steps(minsize, seed):
    """
    Given L = len(seed), we search the smallest i such that
        2**i * (L + 1) - 1 >= minsize
    ie. i >= log2((minsize - 1) / (L + 1))
    """
    return int(math.log2((minsize - 1) / (len(seed) + 1))) + 1


class AOCDay16(AOCDay):
    def tests(s):
        return [("10000", "01100", None)]

    def parse_data(self, s):
        return tuple(map(int, s))

    def checksum(self, values):
        self.progress_text(f"checksum length = {len(values)}")
        if len(values) % 2 == 0:
            return self.checksum(
                [
                    1 if values[i] == values[i + 1] else 0
                    for i in range(0, len(values), 2)
                ]
            )
        else:
            return "".join([str(v) for v in values])

    def fill_disk(self, minsize, seed):
        steps = dragon_steps(minsize, seed)
        return self.checksum(
            [
                (
                    1
                    if dragon_value(i, seed, steps) == dragon_value(i + 1, seed, steps)
                    else 0
                )
                for i in range(0, minsize, 2)
            ]
        )

    def part1(self, seed):
        if len(seed) == 5:
            return self.fill_disk(20, seed)
        return self.fill_disk(272, seed)

    def part2(self, seed):
        return self.fill_disk(35651584, seed)


run(AOCDay16)
