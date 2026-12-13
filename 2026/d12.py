from functools import cache
from itertools import combinations
import math

from lib import AOCDay, run, astar, WHITE, WHITE, RED

TESTINPUT = """
Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##


Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##


Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##


Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##
"""

DIRS = {"L": (0, -1), "R": (0, 1), "U": (-1, 0), "D": (1, 0)}
OPPOSITES = {"L": "R", "R": "L", "U": "D", "D": "U"}


class Room:
    def __init__(self, rec, mun):
        self.size = len(rec)
        self.rec = rec
        self.spaces = set()

        for r, l in enumerate(mun):
            for c, v in enumerate(l):
                if v == ".":
                    self.spaces.add((r, c))


class Workshop:
    def __init__(self, s, d):
        self.day = d
        self.rooms = {}
        self.distances = {}

        name = None
        rec = []
        mun = []

        for l in s.strip().splitlines():
            if not l:
                continue

            if not name:
                name = l[6]
            elif not rec or len(rec) < len(rec[0]):
                rec.append(l)
                self.size = len(l)
            elif not mun or len(mun) < len(mun[0]):
                mun.append(l)

                if len(mun) == len(mun[0]):
                    self.rooms[name] = Room(rec, mun)

                    name = None
                    rec = []
                    mun = []

    ##
    ## INPUT EXPLORATION
    ##
    ## Call workshop.explore(1) to draw level-1 expansions for every room.
    ## Expect ~1 minute runtime.
    ##
    ## Level 2 should be doable, but will probably take hours and gigabytes of memory.
    ##

    def expand(self, room, levels):
        """
        Expand `room` recursively `levels` time. Level 0 gives the mundane
        version. Return a set of (r, c) coordinates of spaces.
        """
        n = self.size
        memo = {}

        def build(room, level):
            key = (room, level)
            if key in memo:
                return memo[key]

            if level == 0:
                out = set(self.rooms[room].spaces)
            else:
                # A sub-room one level down is n ** level cells wide.
                step = n**level
                rec = self.rooms[room].rec

                out = set()
                for r in range(n):
                    for c in range(n):
                        dr, dc = r * step, c * step
                        for sr, sc in build(rec[r][c], level - 1):
                            out.add((dr + sr, dc + sc))

            if level < levels:
                out = frozenset(out)
                memo[key] = out
            return out

        return build(room, levels)

    def _side_paths(self, spaces, side, start_side, goal_side):
        """
        Return every shortest path from any space on `start_side` to any space
        on `goal_side`, as lists of (r, c) points.

        A virtual start node joined to all spaces on `start_side` with cost 0
        lets a single astar run consider every entrance on that side at once.
        """

        def on_side(p, s):
            r, c = p
            if s == "L":
                return c == 0
            if s == "R":
                return c == side - 1
            if s == "U":
                return r == 0
            return r == side - 1

        starts = [p for p in spaces if on_side(p, start_side)]
        if not starts:
            return []

        def heuristic(p):
            # Distance to goal side
            r, c = p
            if goal_side == "L":
                return c
            if goal_side == "R":
                return side - 1 - c
            if goal_side == "U":
                return r
            return side - 1 - r

        virtual = object()

        def is_goal(p):
            return p is not virtual and on_side(p, goal_side)

        def neighdist(p):
            if p is virtual:
                return {s: 0 for s in starts}

            r, c = p
            return {
                (r + dr, c + dc): 1
                for dr, dc in DIRS.values()
                if (r + dr, c + dc) in spaces
            }

        result = astar(
            virtual,
            is_goal,
            None,
            None,
            lambda p: 0 if p is virtual else heuristic(p),
            neighdist=neighdist,
        )
        if result is None:
            return []

        paths, _ = result
        return [[p for p in path if p is not virtual] for path in paths]

    def explore(self, level):
        """
        For every room, draw its expansion by `level` with all shortest paths
        between every pair of sides highlighted in a unique colour.
        """

        for name in self.rooms:
            spaces = self.expand(name, level)
            side = self.size ** (level + 1)

            paths = []
            for a, b in combinations(DIRS, 2):
                paths += self._side_paths(spaces, side, a, b)

            points = [(c, r, ".") for (r, c) in spaces]
            points += [
                (c, r, f"room{name}-path{i}")
                for i, path in enumerate(paths)
                for (r, c) in path
            ]

            self.day.draw(points, colormap={".": WHITE}, clear=True)

    ##
    ## SOLUTION
    ##

    def shortest_path(self):
        """
        Key observation: at level 1, all paths from one side to another side use the middle space only.
        We assume that's true at any level to simplify the problem. This gives the correct answer for
        both the test input and actual puzzle input.
        """

        mid = self.size // 2
        midpoints = {
            "U": (0, mid),
            "L": (mid, 0),
            "D": (self.size - 1, mid),
            "R": (mid, self.size - 1),
        }

        def manhattan(a, b):
            ar, ac = a
            br, bc = b
            return abs(ar - br) + abs(ac - bc)

        @cache
        def shortest(name, sides, level):
            """
            Memoized distance between <sides> in room <name> at <level>
            """

            room = self.rooms[name]

            # Side order does not matter
            a, b = sides

            if level == 0:
                # Mundane
                cost = (
                    astar(
                        midpoints[a],
                        lambda p: p == midpoints[b],
                        lambda p: [
                            (p[0] + dr, p[1] + dc)
                            for dr, dc in DIRS.values()
                            if (p[0] + dr, p[1] + dc) in room.spaces
                        ],
                        lambda a, b: 1,
                        lambda p: manhattan(p, midpoints[b]),
                        costonly=True,
                    )
                    or math.inf
                )
            else:
                # Recurse
                # We're on a NxN grid of room names G = self.rooms[name].rec
                # State is (r, c, S) = "we are on the midpoint on side S of the cell at (r, c) on G"

                grid = room.rec

                def neighbours(s):
                    r, c, side = s
                    neighs = {}

                    # Move to the opposite side of the neighbouring cell on that side for cost 1
                    dr, dc = DIRS[side]
                    if 0 <= r + dr < self.size and 0 <= c + dc < self.size:
                        neighs[(r + dr, c + dc, OPPOSITES[side])] = 1

                    # Traverse this cell
                    for other, d in DIRS.items():
                        if other == side:
                            continue
                        cost = shortest(grid[r][c], frozenset((side, other)), level - 1)
                        if cost != math.inf:
                            neighs[(r, c, other)] = cost
                    return neighs

                cost = (
                    astar(
                        # Start on the A-side of the cell at midpoint on side A of G
                        (*midpoints[a], a),
                        # Goal is the B-side of the cell at midpoint on side B of G
                        lambda s: s == (*midpoints[b], b),
                        # No neighbour/distance, use neighdist
                        None,
                        None,
                        # Heuristic: manhattan distance to goal scaled to recursive grid size
                        lambda p: manhattan(p[0:2], midpoints[b])
                        * self.size ** (level + 1),
                        neighdist=neighbours,
                        costonly=True,
                    )
                    or math.inf
                )

            return cost

        # 9 levels, not 8: "T" is level 9, then we have 8 recursive expansions, and mundane level=0
        return shortest("T", frozenset(("L", "R")), 9)


class AOCDay12(AOCDay):
    def tests(self):
        return [
            (TESTINPUT, 19472200, None),
        ]

    def parse_data(self, s):
        return Workshop(s, self)

    def part1(self, w):
        # Uncomment to render all level-1 expansions
        # w.explore(1)
        return w.shortest_path()

    def part2(self, w):
        return "AoC 2026 done \\o/"


run(AOCDay12)
