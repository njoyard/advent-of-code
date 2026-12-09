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

TILES = {
    "#": set(),
    "-": {LEFT, RIGHT},
    "|": {UP, DOWN},
    "7": {LEFT, DOWN},
    "F": {RIGHT, DOWN},
    "L": {RIGHT, UP},
    "J": {LEFT, UP},
}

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


@dataclass
class Trace:
    char: str
    conn: set[tuple[int]]
    cost: int


class Track:
    def __init__(self, b, pos):
        self.positions = set()
        self.connections = []

        frontier = {pos}

        while len(frontier):
            pr, pc = p = frontier.pop()
            self.positions.add(p)
            t = b.board[p]
            for dr, dc in t.conn:
                n = pr + dr, pc + dc
                if n not in self.positions:
                    if n in b.damaged:
                        self.connections.append((p, n))
                    elif n in b.board:
                        frontier.add(n)


class Board:
    def __init__(self, s):
        self.board = {}

        self.damaged = set()

        lines = s.strip().splitlines()
        self.height = len(lines)

        for r, l in enumerate(lines):
            self.width = len(l)

            for c, d in enumerate(l):
                if d in TILES:
                    self.board[(r, c)] = Trace(
                        char=d, conn=TILES[d], cost=COSTS.get(d, 0)
                    )
                else:
                    self.damaged.add((r, c))

    @property
    def cost(self):
        return sum(t.cost * (1 + r + 1000 * c) for (r, c), t in self.board.items())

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
        while len(self.damaged):
            guessed = 0
            for r, c in list(self.damaged):
                # Directions that lead to an on-board tile
                on_board = set(
                    (dr, dc)
                    for (dr, dc) in (LEFT, RIGHT, UP, DOWN)
                    if r + dr >= 0
                    and r + dr < self.height
                    and c + dc >= 0
                    and c + dc < self.width
                )

                # Directions that lead to a tile connecting to us
                connected = set(
                    (dr, dc)
                    for (dr, dc) in on_board
                    if (r + dr, c + dc) in self.board
                    and (-dr, -dc) in self.board[(r + dr, c + dc)].conn
                )

                # Directions that lead to a damaged tile
                connectable = set(
                    (dr, dc)
                    for (dr, dc) in on_board
                    if ((r + dr, c + dc) in self.damaged)
                )

                connect_to = None
                if len(connected) == 2:
                    # We have 2 established connections
                    connect_to = connected

                if len(connected) + len(connectable) == 2:
                    # We have 2 established or damaged connections
                    connect_to = connected | connectable

                if connect_to:
                    (char,) = (ch for ch, cn in TILES.items() if cn == connect_to)
                    guessed += 1
                    self.damaged.remove((r, c))
                    self.board[(r, c)] = Trace(
                        char=char, conn=connect_to, cost=COSTS.get(char, 0)
                    )
            if guessed == 0:
                break

    def fix(self):
        self.guess_damaged()

        # Build track list: each track is a set of connected tiles
        frontier = set(p for p, t in self.board.items() if t.char != "#")
        tracks = []

        while len(frontier):
            pos = frontier.pop()
            track = Track(self, pos)
            frontier -= track.positions
            tracks.append(track)

        track_containing = {t: T for T in tracks for t in T.positions}

        print(f"{len(tracks)} tracks")


class AOCDay8(AOCDay):
    def tests(self):
        return [
            (TEST1, 290521, 662985),
            (TEST2, 50104, None),
            (TEST3, 1853455, 2663193),
        ]

    def parse_data(self, s):
        return Board(s)

    def part1(self, b):
        b.guess_damaged()
        return b.cost

    def part2(self, b):
        b.fix()
        if not self.testing:
            b.display()
        return b.cost


run(AOCDay8)
