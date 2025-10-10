from lib import AOCDay, run, astar
import re

ROCKY = 0
WET = 1
NARROW = 2

NEITHER = 0
GEAR = 1
TORCH = 2

TOOLS = {ROCKY: (GEAR, TORCH), WET: (GEAR, NEITHER), NARROW: (TORCH, NEITHER)}
DIRECTIONS = [(0, 1), (0, -1), (1, 0), (-1, 0)]


def generate_cave(depth, tx, ty):
    cave = {}

    # Margins determined empirically
    for y in range(0, ty + 150):
        for x in range(0, tx + 150):
            if (x, y) in [(0, 0), (tx, ty)]:
                gi = 0
            elif x == 0:
                gi = y * 48271
            elif y == 0:
                gi = x * 16807
            else:
                gi = cave[(x - 1, y)][1] * cave[(x, y - 1)][1]

            el = (gi + depth) % 20183
            r = el % 3
            cave[(x, y)] = (gi, el, r)

    return cave, tx, ty


def total_risk_level(cave, tx, ty):
    return sum(cave[(x, y)][2] for x, y in cave if x <= tx and y <= ty)


def find_path(cave, tx, ty):
    def neighbours(p):
        px, py, tool = p

        return [(px, py, t) for t in TOOLS[cave[(px, py)][2]] if t != tool] + [
            (px + dx, py + dy, tool)
            for dx, dy in DIRECTIONS
            if px + dx >= 0
            and py + dy >= 0
            and tool in TOOLS[cave[(px + dx, py + dy)][2]]
        ]

    return astar(
        (0, 0, TORCH),
        lambda p: p == (tx, ty, TORCH),
        lambda p: neighbours(p),
        lambda a, b: 1 if a[2] == b[2] else 7,
        lambda p: abs(p[0] - tx) + abs(p[1] - ty),
        costonly=True,
    )


class AOCDay22(AOCDay):
    def tests(self):
        return [("depth: 510 target: 10,10", 114, 45)]

    def parse_data(self, s):
        return generate_cave(*map(int, re.findall(r"\d+", s)))

    def part1(self, data):
        cave, tx, ty = data
        return total_risk_level(cave, tx, ty)

    def part2(self, data):
        cave, tx, ty = data
        return find_path(cave, tx, ty)


run(AOCDay22)
