from functools import cache
from math import floor

from lib import AOCDay, run

TESTDATA = """
0:
###
##.
##.

1:
###
##.
.##

2:
.##
###
##.

3:
##.
###
##.

4:
###
#..
###

5:
###
.#.
###

4x4: 0 0 0 0 2 0
12x5: 1 0 1 0 2 2
12x5: 1 0 1 0 3 2
"""


def rot90(lines):
    return [
        f"{lines[2][0]}{lines[1][0]}{lines[0][0]}",
        f"{lines[2][1]}{lines[1][1]}{lines[0][1]}",
        f"{lines[2][2]}{lines[1][2]}{lines[0][2]}",
    ]


def flipv(lines):
    return list(reversed(lines))


def asc2bin(lines):
    return tuple(int(l.replace("#", "1").replace(".", "0"), 2) for l in lines)


class Shape:
    def __init__(self, lines):
        self.h = "".join(lines)
        self.occupied = sum([1 if c == "#" else 0 for l in lines for c in l])

        transforms = [
            (),
            (rot90,),
            (rot90, rot90),
            (rot90, rot90, rot90),
            (flipv,),
            (flipv, rot90),
            (flipv, rot90, rot90),
            (flipv, rot90, rot90, rot90),
        ]

        self.values = []
        for ts in transforms:
            cur = lines
            while ts:
                *ts, t = ts
                cur = t(cur)
            self.values.append(asc2bin(cur))

    @cache
    def placements(self, w, h):
        placements = []
        for v in self.values:
            for x in range(0, w - 2):
                for y in range(0, h - 2):
                    p = 0
                    for r in range(h):
                        p <<= w
                        if y <= r <= y + 2:
                            p |= (v[r - y]) << x
                    placements.append(p)
        return placements

    def __hash__(self):
        return hash(self.h)


class Tree:
    def __init__(self, w, h, counts):
        self.w = w
        self.h = h
        self.counts = counts

    def fits_bfs(self, shapes):
        """Breadth-first search, builds all possible arrangements.
        Way too slow.
        """

        required = [shapes[i] for i, c in enumerate(self.counts) for j in range(c)]
        arrangements = [0]

        while required:
            print(
                f"{len(required)} shapes left, {len(arrangements)} valid arrangements"
            )
            shape, *required = required
            newarrangements = []

            for p in shape.placements(self.w, self.h):
                for a in arrangements:
                    if not (a & p):
                        if not required:
                            # last required shape placed
                            return True
                        newarrangements.append(a | p)

            arrangements = newarrangements
            if not arrangements:
                return False

    def fits_dfs(self, shapes):
        """DFS with strong pruning
        Each step we try to place the most constrained piece
        (ie. that with the least possible placements)
        Still way too slow!
        """

        @cache
        def most_constrained(arrangement, shapes_left):
            min_shape = None
            min_placements = []

            for shape, _ in shapes_left:
                placements = []
                for p in shape.placements(self.w, self.h):
                    if not (p & arrangement):
                        placements.append(p)
                if not min_shape or len(placements) < len(min_placements):
                    min_shape = shape
                    min_placements = placements

            return min_shape, min_placements

        def updated_counter(shapes_left, to_remove):
            return tuple(
                (sh, c - 1 if sh == to_remove else c)
                for sh, c in shapes_left
                if sh != to_remove or c > 1
            )

        @cache
        def search(arrangement, shapes_left):
            if not shapes_left:
                return True

            shape, placements = most_constrained(arrangement, shapes_left)
            for placement in placements:
                if search(arrangement | placement, updated_counter(shapes_left, shape)):
                    return True

            return False

        return search(0, tuple((s, self.counts[i]) for i, s in enumerate(shapes)))

    def classify(self, shapes):
        # Number of 3x3 cells that fit in the area
        cells = floor(self.w / 3) * floor(self.h / 3)

        total_counts = sum(self.counts)
        if cells >= total_counts:
            return "fits_easy"

        # Total area
        area = self.w * self.h
        needed = 0

        required = [(c, shapes[i]) for i, c in enumerate(self.counts)]
        for c, s in required:
            needed = needed + c * s.occupied

        if needed > area:
            return "cannot_fit"

        return "unknown"


class AOCDay12(AOCDay):
    def tests(self):
        return []

    def parse_data(self, s):
        lines = s.strip().splitlines()

        shapelines = [l for l in lines if "." in l or "#" in l]
        shapes = [Shape(shapelines[i : i + 3]) for i in range(0, len(shapelines), 3)]

        trees = [
            Tree(
                int(l.split(":")[0].split("x")[0]),
                int(l.split(":")[0].split("x")[1]),
                tuple(map(int, l.split(": ")[1].split(" "))),
            )
            for l in lines
            if "x" in l
        ]

        return shapes, trees

    def part1(self, data):
        shapes, trees = data
        fit = 0

        neasy = 0
        ncannot = 0
        ncomputed = 0

        for t in trees:
            k = t.classify(shapes)
            if k == "fits_easy":
                fit += 1
                neasy += 1
            elif k == "unknown":
                # Never happens in real input... TROLOLO
                ncomputed += 1
                if t.fits_dfs(shapes):
                    fit += 1
            else:
                ncannot += 1

        print(
            f"{len(trees)} trees: {neasy} easy, {ncannot} cannot fit, {ncomputed} computed with DFS"
        )
        return fit

    def part2(self, edges):
        pass


run(AOCDay12)
