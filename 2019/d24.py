from lib import AOCDay, run
from functools import cache

SIZE = 5


def to_str(value):
    return f"{value:0{SIZE*SIZE}b}"


def from_str(value):
    return int(value, 2)


def step(value):
    # Binary for part 1, would have been useful if part2 would have been different...
    # Probably negligibly faster than a 5x5 array
    newvalue = value
    for row in range(SIZE):
        rowmask = 0b11111 << (row * SIZE)
        for col in range(SIZE):
            cellmask = 1 << (row * SIZE + col)
            alive = (value & cellmask) > 0

            sh = row * SIZE + col - 1
            row_adj_mask = ((0b101 << sh) if sh >= 0 else (0b101 >> -sh)) & rowmask
            col_adj_mask = (cellmask << SIZE) | (cellmask >> SIZE)
            adjacent = (value & (row_adj_mask | col_adj_mask)).bit_count()

            if (alive and adjacent != 1) or (not alive and 1 <= adjacent <= 2):
                newvalue ^= cellmask
    return newvalue


ADJACENT_DOWN = {
    (2, 1): [(i, 0) for i in range(SIZE)],
    (2, 3): [(i, SIZE - 1) for i in range(SIZE)],
    (1, 2): [(0, i) for i in range(SIZE)],
    (3, 2): [(SIZE - 1, i) for i in range(SIZE)],
}


def build_adj_up():
    adj = {}
    for up in ADJACENT_DOWN:
        for down in ADJACENT_DOWN[up]:
            if down not in adj:
                adj[down] = []
            adj[down].append(up)
    return adj


ADJACENT_UP = build_adj_up()


@cache
def neighbour_deltas(col, row):
    neighs = set(
        (0, col + dc, row + dr)
        for (dc, dr) in [(0, 1), (0, -1), (1, 0), (-1, 0)]
        if 0 <= col + dc < SIZE
        and 0 <= row + dr < SIZE
        and (col + dc, row + dr) != (SIZE // 2, SIZE // 2)
    )

    if (col, row) in ADJACENT_DOWN:
        neighs |= set((-1, c, r) for (c, r) in ADJACENT_DOWN[(col, row)])

    if (col, row) in ADJACENT_UP:
        neighs |= set((1, c, r) for (c, r) in ADJACENT_UP[(col, row)])

    return neighs


def recursive(start, steps=200):
    bugs = set()

    minlevel = maxlevel = 0

    for r in range(SIZE):
        rowmask = 0b11111 << (r * SIZE)
        for c in range(SIZE):
            cellmask = 1 << (r * SIZE + c)
            alive = (start & cellmask) > 0
            if alive:
                bugs.add((0, c, r))
                minlevel = min(minlevel, -1 if (c, r) in ADJACENT_DOWN else 0)
                maxlevel = max(maxlevel, 1 if (c, r) in ADJACENT_UP else 0)

    for _ in range(steps):
        newbugs = set()

        active_cells = (
            (l, c, r)
            for l in range(minlevel, maxlevel + 1)
            for c in range(SIZE)
            for r in range(SIZE)
            if (c, r) != (SIZE // 2, SIZE // 2)
        )

        for l, c, r in active_cells:
            neighbours = set((l + dl, c, r) for dl, c, r in neighbour_deltas(c, r))
            alive = (l, c, r) in bugs
            adjacent = len(bugs & neighbours)

            if (alive and adjacent == 1) or (not alive and 1 <= adjacent <= 2):
                newbugs.add((l, c, r))
                minlevel = min(minlevel, l - 2 if (c, r) in ADJACENT_DOWN else l - 1)
                maxlevel = max(maxlevel, l + 2 if (c, r) in ADJACENT_UP else l + 1)

        bugs = newbugs

    return len(bugs)


class AOCDay24(AOCDay):
    def parse_data(self, s):
        return from_str(
            "".join(
                reversed(
                    "".join(s.replace("#", "1").replace(".", "0").strip().splitlines())
                )
            )
        )

    def part1(self, i):
        seen = set()
        while True:
            i = step(i)
            if i in seen:
                return i
            seen.add(i)

    def part2(self, i):
        return recursive(i)


run(AOCDay24)
