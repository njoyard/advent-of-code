import math
import random

from lib import AOCDay, run


TESTDATA = """
7,1
11,1
11,7
9,7
9,5
2,5
2,3
7,3
"""


def rectangle_size(a, b):
    ax, ay = a
    bx, by = b

    return (abs(ax - bx) + 1) * (abs(ay - by) + 1)


def largest_rectangle(red_tiles):
    largest = 0

    for i, a in enumerate(red_tiles):
        for b in red_tiles[i + 1 :]:
            largest = max(largest, rectangle_size(a, b))

    return largest


class ZipValues:
    def __init__(self, values, spacing=1):
        values = sorted(set(values))
        self.zipped = {value: index * spacing for index, value in enumerate(values)}


def largest_included_rectangle(red_tiles):
    # Set of inside coordinates
    inside = set()

    # Extreme coordinates
    minx = miny = math.inf
    maxx = maxy = -math.inf

    # List of edges
    edges = []

    # Compress coordinates
    zipx = ZipValues(x for (x, y) in red_tiles)
    zipy = ZipValues(y for (x, y) in red_tiles)

    # Generate compressed vertices
    zipv = [(zipx.zipped[x], zipy.zipped[y]) for (x, y) in red_tiles]

    # Compute edges, add them to inside and figure out boundaries
    prev = zipv[-1]
    for vertex in zipv:
        vx, vy = vertex
        px, py = prev

        minx, miny = min(minx, vx), min(miny, vy)
        maxx, maxy = max(maxx, vx), max(maxy, vy)

        edges.append((min(vx, px), min(vy, py), max(vx, px), max(vy, py)))

        if vx == px:
            # vertical
            for y in range(min(vy, py), max(vy, py) + 1):
                inside.add((vx, y))
        else:
            # horizontal
            for x in range(min(vx, px), max(vx, px) + 1):
                inside.add((x, vy))

        prev = vertex

    # Find an inside point that's not on the edges
    while True:
        inx = random.randrange(minx, maxx + 1)
        iny = random.randrange(miny, maxy + 1)

        if (inx, iny) in inside:
            # on an edge
            continue

        # Cast ray to right and count vertical segment intersections
        intersects = sum(
            1
            for (xmin, ymin, xmax, ymax) in edges
            if xmin == xmax and xmin > inx and ymin <= iny < ymax
        )

        if intersects % 2 == 1:
            # odd intersect count => inside
            break

    # Flood fill
    frontier = [(inx, iny)]
    while frontier:
        (x, y), *frontier = frontier
        inside.add((x, y))

        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            p = (x + dx, y + dy)
            if p not in inside and p not in frontier:
                frontier.append(p)

    largest = 0
    for i, a in enumerate(red_tiles):
        ax, ay = a
        for b in red_tiles[i + 1 :]:
            bx, by = b

            zax, zay = (zipx.zipped[ax], zipy.zipped[ay])
            zbx, zby = (zipx.zipped[bx], zipy.zipped[by])

            sx, sy = (min(zax, zbx), min(zay, zby))
            ex, ey = (max(zax, zbx), max(zay, zby))

            points = (
                [(sx, y) for y in range(sy, ey + 1)]
                + [(x, sy) for x in range(sx, ex + 1)]
                + [(ex, y) for y in range(sy, ey + 1)]
                + [(x, ey) for x in range(sx, ex + 1)]
            )

            if any(p not in inside for p in points):
                continue

            largest = max(largest, rectangle_size(a, b))

    return largest


class AOCDay9(AOCDay):
    def tests(self):
        return [(TESTDATA, 50, 24)]

    def parse_data(self, s):
        return [tuple(map(int, l.split(","))) for l in s.strip().splitlines()]

    def part1(self, red_tiles):
        return largest_rectangle(red_tiles)

    def part2(self, red_tiles):
        return largest_included_rectangle(red_tiles)


run(AOCDay9)
