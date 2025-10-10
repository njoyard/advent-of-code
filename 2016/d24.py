from lib import run, AOCDay, astar
from itertools import combinations, permutations
import math


class AOCDay24(AOCDay):
    def parse_data(self, s):
        return s.strip().splitlines()

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "###########",
                        "#0.1.....2#",
                        "#.#######.#",
                        "#4.......3#",
                        "###########",
                    ]
                ),
                None,
                None,
            )
        ]

    def shortest_path(self, a, b, maze):
        height = len(maze)
        width = len(maze[0])

        return astar(
            a,
            lambda p: p == b,
            lambda p: [
                (nx, ny)
                for x, y in [p]
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
                if 0 <= nx < width and 0 <= ny < height and maze[y][x] != "#"
            ],
            lambda a, b: 1,
            lambda p: abs(p[0] - b[0]) + abs(p[1] - b[1]),
            costonly=True,
        )

    def fewest_total_steps(self, maze, back=False):
        start = None
        places = []

        for y, r in enumerate(maze):
            for d in "0123456789":
                x = r.find(d)
                if x != -1:
                    if d == "0":
                        start = (x, y, d)
                    else:
                        places.append((x, y, d))

        add = (start,) if back else ()

        # Find the shortest length between all pairs of places
        combs = combinations([start] + places, 2)
        lengths = {(a, b): self.shortest_path(a[:2], b[:2], maze) for a, b in combs}
        for a, b in list(lengths.keys()):
            lengths[(b, a)] = lengths[(a, b)]

        # Find the shortest permutation of places
        shortest = math.inf
        for perm in permutations(places):
            prev = start
            length = 0
            for place in perm + add:
                length += lengths[(prev, place)]
                prev = place
            shortest = min(shortest, length)

        return shortest

    def part1(self, maze):
        return self.fewest_total_steps(maze)

    def part2(self, maze):
        return self.fewest_total_steps(maze, True)


run(AOCDay24)
