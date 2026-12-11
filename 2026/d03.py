from lib import AOCDay, run, GREEN, RED

TEST_ONE = """
.#..#
.....
.....
.#..#
.....

.....
.....
.##..
.##..
.....

#.###
.##.#
##.##
.#.#.
.##.#
"""

TEST_TWO = """
#..#
.##.
.##.
#..#

#...#
.....
..#.#
.....
#.#.#

#...#..
.......
..#...#
.......
#...#..
.......
..#...#

.##..
.##.#
.....
#.##.
..##.
"""

TEST_FIVE = """
#.#.#
.....
#.#.#
.....
#.#.#
"""


TEST_THIRTY = """
#####
#####
#####
#####
#####
"""

TEST_R_ONE = """
#...#
.....
.....
.....
#...#

.#...
....#
.....
#....
...#.

..#..
.....
#...#
.....
..#..

....#..
.......
#......
.......
......#
.......
..#....
"""

TEST_R_FIVE = """
#.###
.##.#
##.##
.#.#.
.##.#
"""

TEST_R_SIX = """
#..#..#
.......
.......
#..#..#
.......
.......
#..#..#

..#....
....#..
.#....#
...#...
#....#.
..#....
....#..
"""

TEST_R_196 = """
#######
#######
#######
#######
#######
#######
#######
"""


class Forest:
    def __init__(self, data, d):
        self.day = d
        self.trees = []

        lines = data.strip().splitlines()
        for r, l in enumerate(lines):
            for c, v in enumerate(l):
                if v == "#":
                    self.trees.append((r, c))

        # set for faster lookup
        self.tree_set = set(self.trees)

    def count_squares(self):
        squares = set()

        # Loop over each pair of trees (suboptimal, but enough for our input)
        for i in range(len(self.trees)):
            for j in range(i + 1, len(self.trees)):
                r1, c1 = self.trees[i]
                r2, c2 = self.trees[j]

                if abs(r1 - r2) != abs(c1 - c2):
                    # Not a diagonal pair of trees
                    continue

                # Check if the other two corners are trees
                if (r1, c2) in self.tree_set and (r2, c1) in self.tree_set:
                    squares.add((min(r1, r2), min(c1, c2), max(r1, r2), max(c1, c2)))

        self.day.draw(
            points=[(c, r, GREEN) for r, c in self.trees],
            lines=[
                (
                    s[a],
                    s[b],
                    s[c],
                    s[d],
                    (255, 0, 0, 31),
                )
                for a, b, c, d in [
                    [1, 0, 1, 2],
                    [1, 0, 3, 0],
                    [1, 2, 3, 2],
                    [3, 0, 3, 2],
                ]
                for s in squares
            ],
        )

        return len(squares)

    def count_rotated_squares(self):
        squares = set()

        # Loop over each pair of trees (suboptimal, but enough for our input)
        for i in range(len(self.trees)):
            for j in range(i + 1, len(self.trees)):
                r1, c1 = self.trees[i]
                r2, c2 = self.trees[j]

                dr = r2 - r1
                dc = c2 - c1

                # Find the other two corners of the rotated square
                # .1...
                # ....2
                # .....
                # 4....
                # ...3.

                r3, c3 = r1 - dc, c1 + dr
                r4, c4 = r2 - dc, c2 + dr

                if (r3, c3) in self.tree_set and (r4, c4) in self.tree_set:
                    squares.add(tuple(sorted([(r1, c1), (r2, c2), (r3, c3), (r4, c4)])))

        self.day.draw(
            points=[(c, r, GREEN) for r, c in self.trees],
            lines=[
                (
                    s[a][1],
                    s[a][0],
                    s[b][1],
                    s[b][0],
                    (255, 0, 0, 31),
                )
                for a, b in [[0, 1], [1, 3], [3, 2], [2, 0]]
                for s in squares
            ],
        )
        return len(squares)


class AOCDay3(AOCDay):
    def tests(self):
        return (
            [(t, 1, None) for t in TEST_ONE.strip().split("\n\n")]
            + [(t, 2, None) for t in TEST_TWO.strip().split("\n\n")]
            + [(t, 5, None) for t in TEST_FIVE.strip().split("\n\n")]
            + [(t, 30, None) for t in TEST_THIRTY.strip().split("\n\n")]
            + [(t, None, 1) for t in TEST_R_ONE.strip().split("\n\n")]
            + [(t, None, 5) for t in TEST_R_FIVE.strip().split("\n\n")]
            + [(t, None, 6) for t in TEST_R_SIX.strip().split("\n\n")]
            + [(t, None, 196) for t in TEST_R_196.strip().split("\n\n")]
        )

    def parse_data(self, s):
        return Forest(s, self)

    def part1(self, f):
        return f.count_squares()

    def part2(self, f):
        return f.count_rotated_squares()


run(AOCDay3)
