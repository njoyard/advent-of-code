from lib import AOCDay, run
from itertools import batched
from functools import reduce


def step(circle, l, pos, skip):
    rotated = circle[pos:] + circle[:pos]
    if l > 0:
        rotated = list(reversed(rotated[0:l])) + rotated[l:]
    return (
        (pos + l + skip) % len(circle),
        (skip + 1) % len(circle),
        rotated[-pos:] + rotated[:-pos],
    )


def process(circle, lengths, pos=0, skip=0):
    for l in lengths:
        pos, skip, circle = step(circle, l, pos, skip)

    return pos, skip, circle


def sparsehash(circle, lengths):
    pos = skip = 0
    for i in range(64):
        pos, skip, circle = process(circle, lengths, pos, skip)
    return circle


def densehash(sparse):
    return [reduce(lambda a, b: a ^ b, block) for block in batched(sparse, 16)]


def knothash(data):
    circle = list(range(256))
    lengths = [ord(c) for c in data] + [17, 31, 73, 47, 23]
    sparse = sparsehash(circle, lengths)
    dense = densehash(sparse)

    return "".join(f"{d:02x}" for d in dense)


class AOCDay10(AOCDay):
    def tests(self):
        return [
            ("3,4,1,5", 12, None),
            ("", None, "a2582a3a0e66e6e86e3812dcb672a272"),
            ("AoC 2017", None, "33efeb34ea91902bb2f59c9920caa6cd"),
            ("1,2,3", None, "3efbe78a8d82f29979031a4aa0b16a9d"),
            ("1,2,4", None, "63960835bcdc130f0b66d7ff4f6a5a8e"),
        ]

    def parse_data(self, s):
        return s.strip()

    def part1(self, data):
        lengths = list(map(int, data.split(",")))
        _, _, circle = process(list(range(5 if len(lengths) == 4 else 256)), lengths)
        return circle[0] * circle[1]

    def part2(self, data):
        return knothash(data)


run(AOCDay10)
