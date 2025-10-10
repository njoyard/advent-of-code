from lib import run, AOCDay, astar
import re
from itertools import combinations


class AOCDay11(AOCDay):
    materials = {}

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.",
                        "The second floor contains a hydrogen generator.",
                        "The third floor contains a lithium generator.",
                        "The fourth floor contains nothing relevant.",
                    ]
                ),
                11,
                None,
            )
        ]

    def parse_data(self, s):
        materials = {}
        floors = []

        for i, f in enumerate(s.strip().splitlines()):
            fnum, content = re.search(r"The (\w+) floor contains (.*)\.$", f).groups()

            if content == "nothing relevant":
                floors.append(())
            else:
                floors.append(
                    list(
                        map(
                            lambda c: self.parse_device(re.sub(r"^a ", "", c)),
                            re.split(r", and | and |, ", content),
                        )
                    )
                )

        return (0, tuple(tuple(sorted(f)) for f in floors))

    def parse_device(self, dev):
        """
        Record materials, turning them into integers
        Return -i for chips, +i for generators
        """
        mat, typ = dev.split(" ")

        if "-compatible" in mat:
            mat, _ = mat.split("-")

        if mat not in self.materials:
            idx = len(self.materials) + 1
            self.materials[mat] = idx
        else:
            idx = self.materials[mat]

        return -idx if typ == "microchip" else idx

    def is_goal(self, state):
        elevator, floors = state
        return elevator == 3 and all(len(f) == 0 for f in floors[:-1])

    def valid_floor(s, floor):
        if len(floor) == 0:
            # Empty
            return True

        if floor[-1] < 0:
            # Only chips
            return True

        # All chips (<0) should have their gen (-v) on the floor
        return all(-v in floor for v in floor if v < 0)

    def next_states(self, state):
        others = []

        elevator, floors = state
        current = floors[elevator]

        # New floors we can move to
        targets = [f for f in (elevator - 1, elevator + 1) if 0 <= f < 4]

        # Sets of items we can move from current floor
        item_sets = list(combinations(current, 2)) + list(combinations(current, 1))

        for tpos in targets:
            target = floors[tpos]

            for items in item_sets:
                new_current = tuple(v for v in current if v not in items)
                if not self.valid_floor(new_current):
                    continue

                new_target = tuple(sorted(target + items))
                if not self.valid_floor(new_target):
                    continue

                newfloors = list(floors)
                newfloors[elevator] = new_current
                newfloors[tpos] = new_target

                others.append((tpos, tuple(newfloors)))

        return others

    def heuristic(self, state):
        elevator, floors = state
        return abs(3 - elevator)
        # return -10 * len(floors[3])

    def solve(self, state):
        return astar(
            state,
            lambda s: self.is_goal(s),
            lambda s: self.next_states(s),
            lambda a, b: 1,
            lambda s: self.heuristic(s),
            costonly=True,
            progress=lambda t: self.progress_text(t),
        )

    def part1(self, state):
        return self.solve(state)

    def part2(self, state):
        elevator, (f1, f2, f3, f4) = state
        f1 = tuple(sorted(list(f1) + [1000, -1000, 2000, -2000]))
        state = (elevator, (f1, f2, f3, f4))
        return self.solve(state)


run(AOCDay11)
