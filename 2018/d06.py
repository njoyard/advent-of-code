from lib import AOCDay, run
from itertools import combinations
import math


def get_hull_points(points):
    hull = set()

    def side(ax, ay, bx, by, cx, cy):
        v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
        return 0 if v == 0 else v / abs(v)

    for a, b in combinations(points, 2):
        signs = {0: set(), -1: set(), 1: set()}
        for p in points:
            if p != a and p != b:
                signs[side(*a, *b, *p)].add(p)

        if len(signs[-1]) == 0 or len(signs[1]) == 0:
            hull.update([a, b, *signs[0]])

    return hull


def max_finite_area(points):
    hull = get_hull_points(points)
    inner = points - hull

    xs = sorted(x for x, y in points)
    ys = sorted(y for x, y in points)

    min_x, max_x = xs[0], xs[-1]
    min_y, max_y = ys[0], ys[-1]

    cells = {p: set([p]) for p in inner}

    def cell_for(p):
        x, y = p
        d = sorted((abs(px - x) + abs(py - y), px, py) for px, py in points)
        minp = d[0][1:]
        if d[1][0] > d[0][0] and minp in inner:
            return minp

    for x in range(min_x, max_x + 1):
        for y in range(min_y, max_y + 1):
            c = cell_for((x, y))
            if c:
                cells[c].add((x, y))

    w = max_x - min_x + 1
    h = max_y - min_y + 1

    def border(grow):
        for x in range(min_x - grow, max_x + 1 + grow):
            yield (x, min_y - grow)
            yield (x, max_y + grow)
        for y in range(min_y - grow, max_y + 1 + grow):
            yield (min_x - grow, y)
            yield (max_y + grow, y)

    grew = set()
    for x, y in border(max(w, h)):
        pass
        c = cell_for((x, y))
        if c:
            cells[c].add((x, y))
            grew.add(c)

    return max(len(v) for k, v in cells.items() if k not in grew)


def count_total_distance(points, distance):
    def inside(p):
        x, y = p
        total = 0
        for ox, oy in points:
            total += abs(x - ox) + abs(y - oy)
            if total >= distance:
                return False
        return True

    frontier = [
        p
        for cx, cy in [
            (
                sum(x for x, y in points) / len(points),
                sum(y for x, y in points) / len(points),
            )
        ]
        for p in {
            (math.floor(cx), math.floor(cy)),
            (math.floor(cx), math.ceil(cy)),
            (math.ceil(cx), math.floor(cy)),
            (math.ceil(cx), math.ceil(cy)),
        }
        if inside(p)
    ]

    seen = set(frontier)

    count = 0
    while frontier:
        (x, y), *frontier = frontier

        if inside((x, y)):
            count += 1

            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if (nx, ny) not in seen:
                    seen.add((nx, ny))
                    frontier.append((nx, ny))

    return count


class AOCDay6(AOCDay):
    def tests(self):
        return [("1, 1\n1, 6\n8, 3\n3, 4\n5, 5\n8, 9\n", 17, 16)]

    def parse_data(self, s):
        return set(tuple(map(int, l.split(", "))) for l in s.strip().splitlines())

    def part1(self, points):
        return max_finite_area(points)

    def part2(self, points):
        return count_total_distance(points, 32 if len(points) == 6 else 10000)


run(AOCDay6)
