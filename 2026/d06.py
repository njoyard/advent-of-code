from collections import defaultdict
import math

from lib import AOCDay, run

TEST_INPUT = """
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
"""


class LampGraph:
    def __init__(self, input):
        self.edges = defaultdict(lambda: set())

        for l in input.strip().splitlines():
            a, bs = l.split("-")
            for b in bs.split(","):
                self.edges[int(a)].add(int(b))
                self.edges[int(b)].add(int(a))

        self.build_map()

    def build_map(self):
        size = int(math.sqrt(len(self.edges)))

        nodes = {}
        coords = {}

        def assign(n, r, c):
            nodes[(r, c)] = n
            coords[n] = (r, c)

        corners = set(n for n in self.edges if len(self.edges[n]) == 2)
        if len(corners) != 4:
            raise ValueError(f"Found {len(corners)} corners, expected 4")

        # Define the first corner as 0,0
        origin = corners.pop()
        assign(origin, 0, 0)

        # Define its neighbours as "right" and "down"
        right, down = self.edges[origin]
        assign(right, 0, 1)

        # Fill in the first row
        node = right
        for c in range(2, size):
            # Next node is the only unassigned neighbour that's not an inside node
            (node,) = (
                n
                for n in self.edges[node]
                if n not in coords and len(self.edges[n]) < 4
            )
            assign(node, 0, c)

        # Fill in remaining rows
        for r in range(1, size):
            for c in range(0, size):
                # Find node above
                above = nodes[(r - 1, c)]

                # This node is the only unassigned neighbour from the above node
                (node,) = (n for n in self.edges[above] if n not in coords)

                assign(node, r, c)

        self.nodes = nodes
        self.coords = coords
        self.size = size

    def middle(self):
        return self.nodes[(self.size // 2, self.size // 2)]

    def transform(self, target, constraints):
        coords = self.coords

        # Translate to place 1
        r1, c1 = coords[1]
        r1t, c1t = constraints[1]
        dr, dc = r1t - r1, c1t - c1

        for n, (r, c) in coords.items():
            coords[n] = (r + dr, c + dc)

        r1, c1 = r1t, c1t

        # Place 2
        r2, c2 = coords[2]
        r2t, c2t = constraints[2]

        # Compute current and target 1->2 vectors
        dr, dc = r2 - r1, c2 - c1
        drt, dct = r2t - r1, c2t - c1

        if drt == dr and dct == dc:
            # no transform needed
            pass
        elif drt == dr and dct == -dc:
            # need horizontal flip around c1
            for n, (r, c) in coords.items():
                coords[n] = (r, c + 2 * (c1 - c))
        elif drt == -dr and dct == dc:
            # need vertical flip around r1
            for n, (r, c) in coords.items():
                coords[n] = (r + 2 * (r1 - r), c)
        else:
            raise ValueError("Cannot reach target positions")

        # Place 3
        r3, c3 = coords[3]
        r3t, c3t = constraints[3]

        # Compute current and target 1->3 vectors
        dr, dc = r3 - r1, c3 - c1
        drt, dct = r3t - r1, c3t - c1

        if drt == dr and dct == dc:
            # no transform needed
            pass
        elif drt == dr and dct == -dc:
            # need horizontal flip around c1
            for n, (r, c) in coords.items():
                coords[n] = (r, c + 2 * (c1 - c))
        elif drt == -dr and dct == dc:
            # need vertical flip around r1
            for n, (r, c) in coords.items():
                coords[n] = (r + 2 * (r1 - r), c)
        else:
            raise ValueError("Cannot reach target positions")

        return coords[target]


class AOCDay6(AOCDay):
    def tests(self):
        return [(TEST_INPUT, 6, (12, 22))]

    def parse_data(self, s):
        return LampGraph(s)

    def part1(self, g):
        return g.middle()

    def part2(self, g):
        if g.size == 3:
            return g.transform(7, {1: (11, 20), 2: (10, 22), 3: (12, 20)})

        return g.transform(2026, {1: (47, 30), 2: (29, 59), 3: (56, 35)})


run(AOCDay6)
