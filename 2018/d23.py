from lib import AOCDay, run
from collections import namedtuple
from itertools import product
import re
import math

Bot = namedtuple("Bot", "x y z r")


def distance(a, b):
    # Handle calls with (x,y,z) tuple
    if not isinstance(a, Bot):
        a = Bot(*a, 0)

    return abs(a.x - b.x) + abs(a.y - b.y) + abs(a.z - b.z)


def find_strongest(bots):
    strongest = max(bots, key=lambda b: b.r)
    return sum(1 for b in bots if distance(b, strongest) <= strongest.r)


class Range:
    """
    A range around a bot is a octahedron, we can change coordinates into:
        p = x + y + z
        q = x + y - z
        r = x - y + z
        s = -x + y + z

    These transform unit vectors in (x,y,z) into the 4 normal vectors of
    the octahedron, so that in these coordinates, ranges are 4D hypercubes,
    defined by integer ranges in each of the 4 dimensions, which we can
    intersect together by easily by intersecting ranges in each dimension.

    Reverse change is (for integer results):
        x = (p + q + r - s) / 4
        y = (p + q - r + s) / 4
        z = (p - q + r + s) / 4
    """

    @staticmethod
    def to_pqrs(x, y, z):
        return (x + y + z, x + y - z, x - y + z, -x + y + z)

    @staticmethod
    def from_pqrs(p, q, r, s):
        coords = (p + q + r - s, p + q - r + s, p - q + r + s)
        if any(c % 4 != 0 for c in coords):
            return None
        return tuple(c // 4 for c in coords)

    @staticmethod
    def from_bot(bot):
        return Range(
            tuple((c - bot.r, c + bot.r) for c in Range.to_pqrs(bot.x, bot.y, bot.z))
        )

    def __init__(self, ranges):
        self.ranges = ranges


def find_best_position(bots):
    # Line sweep in pqrs space

    # Store boundary crossings in p,q,r,s coordinates
    # as lists of (coord, 1 if entered or -1 if exited)
    crossings = ([], [], [], [])
    for b in bots:
        r = Range.from_bot(b)
        for i, (s, e) in enumerate(r.ranges):
            crossings[i].append((s, 1))
            crossings[i].append((e + 1, -1))

    # Sort crossings by ascending coordinates
    crossings = tuple(sorted(c, key=lambda c: c[0]) for c in crossings)

    # For each coordinate, generate a list of segments (start, end, #ranges overlapping)
    segments = tuple([] for _ in crossings)
    for i, c in enumerate(crossings):
        # Merge changes at the same coordinate
        merged = []
        for coord, change in c:
            if merged and merged[-1][0] == coord:
                merged[-1] = (coord, merged[-1][1] + change)
            else:
                merged.append((coord, change))

        start = None
        cur = 0
        for coord, change in merged:
            if start is not None:
                segments[i].append((start, coord - 1, cur))
            cur += change
            start = coord

    def segs_to_points(segs):
        for s, e, _ in segs:
            for i in range(s, e + 1):
                yield i

    # Start with the max number of ranges overlapping
    overlap_count = max(s[2] for segs in segments for s in segs)
    while overlap_count > 0:
        # Extract all segments that have this overlap count or more
        ovl_segments = tuple(
            [s for s in segs if s[2] >= overlap_count] for segs in segments
        )

        # Check none of them is empty
        if all(s for s in ovl_segments):
            candidates = []

            # Iterate over all points in the cross product of all matching coordinates
            for pqrs in product(*(segs_to_points(s) for s in ovl_segments)):
                # Transform back into xyz (excluding non-integers)
                xyz = Range.from_pqrs(*pqrs)
                if xyz:
                    candidates.append(xyz)

            # Check candidates
            matches = [
                p
                for p in candidates
                if sum(1 for bot in bots if distance(p, bot) <= bot.r) == overlap_count
            ]

            if matches:
                zero = Bot(0, 0, 0, 0)
                return f"{overlap_count} in range at distance {min(distance(p, zero) for p in matches)}"

        overlap_count -= 1


class AOCDay23(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "pos=<0,0,0>, r=4",
                        "pos=<1,0,0>, r=1",
                        "pos=<4,0,0>, r=3",
                        "pos=<0,2,0>, r=1",
                        "pos=<0,5,0>, r=3",
                        "pos=<0,0,3>, r=1",
                        "pos=<1,1,1>, r=1",
                        "pos=<1,1,2>, r=1",
                        "pos=<1,3,1>, r=1",
                    ]
                ),
                7,
                None,
            ),
            (
                "\n".join(
                    [
                        "pos=<10,12,12>, r=2",
                        "pos=<12,14,12>, r=2",
                        "pos=<16,12,12>, r=4",
                        "pos=<14,14,14>, r=6",
                        "pos=<50,50,50>, r=200",
                        "pos=<10,10,10>, r=5",
                    ]
                ),
                None,
                "5 in range at distance 36",
            ),
        ]

    def parse_data(self, s):
        return tuple(
            Bot(*map(int, re.findall(r"-?\d+", l))) for l in s.strip().splitlines()
        )

    def part1(self, bots):
        return find_strongest(bots)

    def part2(self, bots):
        return find_best_position(bots)


run(AOCDay23)
