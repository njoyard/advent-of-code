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

    return "".join(f"{d:08b}" for d in dense)


class AOCDay14(AOCDay):
    def parse_data(self, s):
        return [knothash(f"{s.strip()}-{i}") for i in range(128)]

    def tests(self):
        return [("flqrgnkx", 8108, 1242)]

    def part1(self, disk):
        return sum(r.count("1") for r in disk)

    def part2(self, disk):
        blocks = {(r, c) for r in range(128) for c in range(128) if disk[r][c] == "1"}
        regions = 0

        def erase(block, blocks):
            frontier = set([block])
            seen = set()

            while frontier:
                r, c = frontier.pop()
                seen.add((r, c))

                for dr, dc in ((0, 1), (0, -1), (-1, 0), (1, 0)):
                    n = (r + dr, c + dc)
                    if n not in seen and n in blocks:
                        frontier.add(n)

            return seen

        while blocks:
            block = blocks.pop()
            regions += 1
            blocks -= erase(block, blocks)

        return regions


run(AOCDay14)
