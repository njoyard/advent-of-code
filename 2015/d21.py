from lib import AOCDay, run
from itertools import product
import re
import math

WEAPONS = [
    (8, 4, 0, "dag"),
    (10, 5, 0, "shs"),
    (25, 6, 0, "wrh"),
    (40, 7, 0, "lgs"),
    (74, 8, 0, "gax"),
]

ARMOR = [
    (0, 0, 0, "---"),
    (13, 0, 1, "lea"),
    (31, 0, 2, "chl"),
    (53, 0, 3, "spl"),
    (75, 0, 4, "bdl"),
    (102, 0, 5, "plt"),
]

RINGS = [
    (25, 1, 0, "dm1"),
    (50, 2, 0, "dm2"),
    (100, 3, 0, "dm3"),
    (20, 0, 1, "df1"),
    (40, 0, 2, "df2"),
    (80, 0, 3, "df3"),
]

RING_CONFIGS = (
    [(0, 0, 0, "---")]
    + RINGS
    + [
        (a[0] + b[0], a[1] + b[1], a[2] + b[2], f"{a[3]}+{b[3]}")
        for a in RINGS
        for b in RINGS
        if a != b
    ]
)


class AOCDay21(AOCDay):
    def parse_data(self, s):
        return tuple(map(int, re.findall(r"\d+", "".join(s.splitlines()))))

    def wins(self, boss, player):
        bh, bd, ba = boss
        ph, pd, pa = player

        player_turn = True
        while bh > 0 and ph > 0:
            if player_turn:
                bh -= max(1, pd - ba)
            else:
                ph -= max(1, bd - pa)
            player_turn = not player_turn

        return bh <= 0

    def part1(self, boss):
        configs = [
            (
                100,
                sum([e[1] for e in equipment]),
                sum([e[2] for e in equipment]),
                sum([e[0] for e in equipment]),
                " ".join([e[3] for e in equipment]),
            )
            for equipment in list(product(WEAPONS, ARMOR, RING_CONFIGS))
        ]

        lowest = math.inf
        for health, damage, armor, cost, descr in configs:
            if self.wins(boss, (health, damage, armor)):
                lowest = min(lowest, cost)
        return lowest

    def part2(self, boss):
        configs = [
            (
                100,
                sum([e[1] for e in equipment]),
                sum([e[2] for e in equipment]),
                sum([e[0] for e in equipment]),
                " ".join([e[3] for e in equipment]),
            )
            for equipment in list(product(WEAPONS, ARMOR, RING_CONFIGS))
        ]

        highest = 0
        for health, damage, armor, cost, descr in configs:
            if not self.wins(boss, (health, damage, armor)):
                highest = max(highest, cost)
        return highest


run(AOCDay21)
