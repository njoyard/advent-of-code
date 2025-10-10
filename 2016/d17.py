from lib import run, AOCDay, astar

from hashlib import md5
import heapq
import math
import time

DIRS = (("U", 0, -1, 0), ("D", 0, 1, 1), ("L", -1, 0, 2), ("R", 1, 0, 3))


def neighbours(p, passcode):
    x, y, t = p
    doors = list(
        map(
            lambda c: c in "bcdef",
            md5(f"{passcode}{t}".encode("utf-8")).hexdigest()[:4],
        )
    )
    return [
        (x + dx, y + dy, t + k)
        for k, dx, dy, door in DIRS
        if x + dx >= 0 and x + dx < 4 and y + dy >= 0 and y + dy < 4 and doors[door]
    ]


def shortest_path(passcode):
    (path, *_), c = astar(
        (0, 0, ""),
        lambda p: p[:2] == (3, 3),
        lambda p: neighbours(p, passcode),
        lambda a, b: 1,
        lambda p: abs(3 - p[0]) + abs(3 - p[1]),
    )

    return path[-1][2]


def longest_path(passcode, day):
    frontier = [(0, 0, "")]
    maxlen = 0
    finished = 0

    st = time.time()
    while frontier:
        p = frontier.pop()
        if p[:2] == (3, 3):
            maxlen = max(maxlen, len(p[2]))
            finished += 1
        else:
            neighs = neighbours(p, passcode)
            frontier.extend(neighs)

            nt = time.time()
            if nt - st > 1:
                day.progress_text(
                    f"p={passcode} frontier={len(frontier)} max={maxlen}, cnt={finished}"
                )
                st = nt

    return maxlen


class AOCDay17(AOCDay):
    def tests(self):
        return [
            ("ihgpwlah", "DDRRRD", 370),
            ("kglvqrro", "DDUDRLRRUDRD", 492),
            ("ulqzkmiv", "DRURDRUDDLLDLUURRDULRLDUUDDDRR", 830),
        ]

    def part1(self, passcode):
        return shortest_path(passcode)

    def part2(self, passcode):
        return longest_path(passcode, self)


run(AOCDay17)
