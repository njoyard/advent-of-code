from lib import AOCDay, run, astar
from functools import reduce
import math
import time

DIRECTIONS = ((0, -1), (-1, 0), (1, 0), (0, 1))


def moved(p, d):
    pr, pc = p
    dr, dc = d
    return (pr + dr, pc + dc)


def distance(a, b):
    return sum(abs(a[i] - b[i]) for i in range(2))


def neighbours(p):
    return set(moved(p, d) for d in DIRECTIONS)


class Unit:
    MAX_NUM = 0

    def __init__(self, pos, hp, atk, typ):
        self.pos = pos
        self.hp = hp
        self.atk = atk
        self.typ = typ
        self.num = Unit.MAX_NUM
        Unit.MAX_NUM += 1

    def __hash__(self):
        return hash(self.num)

    def clone(self):
        return Unit(self.pos, self.hp, self.atk, self.typ)


class Cavern:
    def __init__(self, s):
        self.units = set()
        self.walls = set()
        self.completed = 0

        for y, r in enumerate(s.strip().splitlines()):
            for x, c in enumerate(r):
                if c == "#":
                    self.walls.add((y, x))
                elif c in "GE":
                    self.units.add(Unit((y, x), 200, 3, c))

    def move_towards_enemies(self, unit, enemies):
        occupied = (
            set(u.pos for u in self.units) | self.walls | set(e.pos for e in enemies)
        )

        starts = set(n for n in neighbours(unit.pos) if n not in occupied)
        goals = set(n for e in enemies for n in neighbours(e.pos) if n not in occupied)

        # Find closest goal
        best = (math.inf, (math.inf, math.inf), (math.inf, math.inf))
        found = False
        for s in starts:
            for g in goals:
                cost = astar(
                    s,
                    lambda p: p == g,
                    lambda p: [n for n in neighbours(p) if n not in occupied],
                    lambda a, b: 1,
                    lambda p: distance(p, g),
                    costonly=True,
                )

                if cost is not None:
                    best = min(best, (cost, g, s))
                    found = True

        if not found:
            return None

        return best[2]

    def do_round(self):
        order = sorted(self.units, key=lambda u: u.pos)

        for unit in order:
            if unit not in self.units:
                # Skip unit if it died this round
                continue

            enemies = [u for u in self.units if u.typ != unit.typ]
            if not enemies:
                # Combat ends
                return self.completed

            inrange = [e for e in enemies if e.pos in neighbours(unit.pos)]

            if not inrange:
                # Move
                next_pos = self.move_towards_enemies(unit, enemies)

                if next_pos:
                    unit.pos = next_pos

                    # Update in range
                    inrange = [e for e in enemies if e.pos in neighbours(unit.pos)]
                else:
                    # No path
                    continue

            if inrange:
                # Attack
                target = min(inrange, key=lambda u: (u.hp, u.pos))

                target.hp -= unit.atk
                if target.hp <= 0:
                    # Dead
                    self.units.remove(target)

        self.completed += 1

    def outcome(self, day):
        G = len([u for u in self.units if u.typ == "G"])
        E = len([u for u in self.units if u.typ == "E"])

        ended = None
        while ended is None:
            g = len([u for u in self.units if u.typ == "G"])
            e = len([u for u in self.units if u.typ == "E"])
            day.progress_text(
                f"round {self.completed + 1}: {g}/{G} goblins vs {e}/{E} elves"
            )
            ended = self.do_round()

        return ended * sum(u.hp for u in self.units)

    def best_outcome(self, day):
        start_units = [u.clone() for u in self.units]

        G = len([u for u in self.units if u.typ == "G"])
        E = len([u for u in self.units if u.typ == "E"])

        damage = 4
        while True:
            self.completed = 0
            self.units = set(u.clone() for u in start_units)
            for u in self.units:
                if u.typ == "E":
                    u.atk = damage

            ended = None
            while ended is None:
                ended = self.do_round()
                g = len([u for u in self.units if u.typ == "G"])
                e = len([u for u in self.units if u.typ == "E"])

                if e < E:
                    break

                day.progress_text(
                    f"damage {damage}, round {self.completed + 1}: {g}/{G} goblins vs {e}/{E} elves"
                )

            if e == E:
                return ended * sum(u.hp for u in self.units)

            damage += 1


class AOCDay15(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "#######",
                        "#.G...#",
                        "#...EG#",
                        "#.#.#G#",
                        "#..G#E#",
                        "#.....#",
                        "#######",
                    ]
                ),
                27730,
                4988,
            ),
            (
                "\n".join(
                    [
                        "#######",
                        "#G..#E#",
                        "#E#E.E#",
                        "#G.##.#",
                        "#...#E#",
                        "#...E.#",
                        "#######",
                    ]
                ),
                36334,
                None,
            ),
        ]

    def parse_data(self, s):
        return Cavern(s)

    def part1(self, c):
        return c.outcome(self)

    def part2(self, c):
        return c.best_outcome(self)


run(AOCDay15)
