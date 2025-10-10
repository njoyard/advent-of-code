from lib import AOCDay, run
from collections import defaultdict
import re


def count_constellations(points):
    edges = defaultdict(lambda: set())
    for i, a in enumerate(points):
        for b in points[i + 1 :]:
            if sum(abs(a[i] - b[i]) for i in range(4)) <= 3:
                edges[a].add(b)
                edges[b].add(a)

    remaining = set(points)
    count = 0

    while remaining:
        seed = remaining.pop()

        frontier = {seed}
        constellation = {seed}

        while frontier:
            point = frontier.pop()

            frontier |= edges[point] - constellation
            constellation |= edges[point]

        remaining -= constellation
        count += 1

    return count


class AOCDay25(AOCDay):
    def parse_data(self, s):
        return [
            tuple(map(int, re.findall(r"-?\d+", l))) for l in s.strip().splitlines()
        ]

    def part1(self, points):
        return count_constellations(points)


run(AOCDay25)
