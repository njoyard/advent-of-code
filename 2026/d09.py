from collections import namedtuple
from dataclasses import dataclass

from lib import AOCDay, run, Viz, RED, GREEN, BLACK, BLUE

TEST1 = """
...#..
......
F...F.
L..7..
......
...#..
"""

TEST2 = """
F-7
|#|
L-J
"""

TEST3 = """
..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........
"""

# dr, dc
UP = (-1, 0)
DOWN = (1, 0)
RIGHT = (0, 1)
LEFT = (0, -1)
DIRS = {LEFT, RIGHT, UP, DOWN}

TILES = {
    "#": set(),
    "-": {LEFT, RIGHT},
    "|": {UP, DOWN},
    "7": {LEFT, DOWN},
    "F": {RIGHT, DOWN},
    "L": {RIGHT, UP},
    "J": {LEFT, UP},
}

CHARS = {frozenset(v): k for k, v in TILES.items()}

COSTS = {"|": 2, "-": 3, "F": 5, "7": 7, "L": 11, "J": 13}

SPRITES = {
    ".": [(1, 1)],
    "-": [(1, 0), (1, 1), (1, 2)],
    "|": [(0, 1), (1, 1), (2, 1)],
    "7": [(1, 0), (1, 1), (2, 1)],
    "F": [(1, 1), (1, 2), (2, 1)],
    "L": [(0, 1), (1, 1), (1, 2)],
    "J": [(0, 1), (1, 0), (1, 1)],
    "#": [(r, c) for r in range(3) for c in range(3)],
}


class Trace:
    def __init__(self, pos, char):
        r, c = pos
        self.pos = pos
        self.char = char
        self.dirs = TILES[char]
        self.cost = COSTS.get(char, 0) * (1 + r + 1000 * c)
        self.conn = set(off(pos, d) for d in self.dirs)


def rev(d):
    """Reverse a direction"""
    dr, dc = d
    return (-dr, -dc)


def off(p, d):
    """Offset a point"""
    pr, pc = p
    dr, dc = d
    return (pr + dr, pc + dc)


class TrackSet:
    """Disjoint set of tracks (union-find tree)"""

    def __init__(self):
        self.parent = {}
        self.size = {}

    def find(self, pos):
        if pos not in self.parent:
            self.parent[pos] = pos
            self.size[pos] = 1

        if self.parent[pos] != pos:
            self.parent[pos] = self.find(self.parent[pos])

        return self.parent[pos]

    def union(self, a, b):
        root_a = self.find(a)
        root_b = self.find(b)

        if root_a == root_b:
            return

        if self.size[root_a] < self.size[root_b]:
            root_a, root_b = root_b, root_a

        self.parent[root_b] = root_a
        self.size[root_a] += self.size[root_b]

    def add(self, pos, connections):
        for connection in connections:
            self.union(pos, connection)

    def connected(self, a, b):
        root_a = self.find(a)
        root_b = self.find(b)

        return root_a == root_b

    def groups(self):
        result = {}

        for pos in self.parent:
            root = self.find(pos)
            result.setdefault(root, set()).add(pos)

        return list(result.values())


class Board:
    def __init__(self, s, d):
        self.board = {}
        self.day = d

        self.damaged = set()

        lines = s.strip().splitlines()
        self.height = len(lines)

        for r, l in enumerate(lines):
            self.width = len(l)

            for c, d in enumerate(l):
                if d in TILES:
                    self.board[(r, c)] = Trace((r, c), d)
                else:
                    self.damaged.add((r, c))

    @property
    def cost(self):
        return sum(t.cost for t in self.board.values())

    def display(self):
        viz = Viz()
        viz.draw_points(
            [
                (0, 0, "C"),
                (0, 3 * self.height - 1, "C"),
                (3 * self.width - 1, 0, "C"),
                (3 * self.width - 1, 3 * self.height - 1, "C"),
            ]
            + [
                (3 * c + dc, 3 * r + dr, "D")
                for r, c in self.damaged
                for dr, dc in SPRITES["."]
            ]
            + [
                (3 * c + dc, 3 * r + dr, "B" if t.char == "#" else "W")
                for (r, c), t in self.board.items()
                for dr, dc in SPRITES[t.char]
            ],
            {"C": BLACK, "D": BLUE, "W": GREEN, "B": RED},
            pause=False,
        )
        viz.block()

    def guess_damaged(self):
        with self.day.time("guess"):
            while True:
                changed = False
                for p in list(self.damaged):
                    connected = set()
                    connectable = set()
                    blocked = set()

                    for d in DIRS:
                        n = off(p, d)
                        if n in self.damaged:
                            # This one is connectable to us
                            connectable.add(d)
                        elif n in self.board:
                            if rev(d) in self.board[n].dirs:
                                # This one is connected to us
                                connected.add(d)
                            else:
                                # We cannot connect to it
                                blocked.add(d)
                        else:
                            # Out of board
                            blocked.add(d)

                    connect_to = None
                    if len(connected) == 2:
                        connect_to = frozenset(connected)
                    elif len(connected) + len(connectable) == 2:
                        connect_to = frozenset(connected | connectable)
                    elif len(blocked) == 2:
                        connect_to = frozenset(DIRS - blocked)

                    if connect_to:
                        self.damaged.remove(p)
                        self.board[p] = Trace(p, CHARS[connect_to])
                        changed = True
                if not changed:
                    break

    def fix(self):
        with self.day.time("tracks"):
            # Build a disjoint set of tracks
            traces = set(k for k in self.board if len(self.board[k].dirs))
            tracks = TrackSet()

            while len(traces):
                pos, *traces = traces
                tracks.add(pos, {off(pos, d) for d in self.board[pos].dirs})

        with self.day.time("fix"):
            # Solve as in part 1, but use track set to block tiles from the same track
            while True:
                changed = False
                for p in list(self.damaged):
                    connected = set()
                    connectable = set()
                    blocked = set()

                    for d in DIRS:
                        n = off(p, d)
                        if n in self.damaged:
                            # This one is connectable to us
                            connectable.add(d)
                        elif n in self.board:
                            if rev(d) in self.board[n].dirs:
                                # This one is connected to us
                                connected.add(d)
                            else:
                                # We cannot connect to it
                                blocked.add(d)
                        else:
                            # Out of board
                            blocked.add(d)

                        # Consider connected track as blocked
                        if (
                            d not in blocked
                            and d not in connected
                            and tracks.connected(p, off(p, d))
                        ):
                            blocked.add(d)

                    connect_to = None
                    if len(connected) == 2:
                        connect_to = frozenset(connected)
                    elif len(connected) + len(connectable) == 2:
                        connect_to = frozenset(connected | connectable)
                    elif len(blocked) == 2:
                        connect_to = frozenset(DIRS - blocked)

                    if connect_to:
                        self.damaged.remove(p)
                        self.board[p] = Trace(p, CHARS[connect_to])

                        # Update track set
                        for n in self.board[p].conn:
                            tracks.union(p, n)

                        changed = True
                if not changed:
                    break


class AOCDay8(AOCDay):
    def tests(self):
        return [
            (TEST1, 290521, 662985),
            (TEST2, 50104, None),
            (TEST3, 1853455, 2663193),
        ]

    def parse_data(self, s):
        return Board(s, self)

    def part1(self, b):
        b.guess_damaged()
        if not self.testing:
            b.display()
        return b.cost

    def part2(self, b):
        b.fix()
        if not self.testing:
            b.display()
        return b.cost


run(AOCDay8)
