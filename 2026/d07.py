from collections import defaultdict

from lib import AOCDay, run, LinearSystem

TESTINPUT = """
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
"""


class ShovelMap:
    def __init__(self, input):
        constraints = defaultdict(lambda: [])
        coords = {}

        for l in input.strip().splitlines():
            if " is at " in l:
                ident, cs = l.split(" is at ")
                x, y = map(int, cs.split(","))
                coords[ident] = complex(x, y)
            elif " is between " in l:
                ident, others = l.split(" is between ")
                othera, otherb = others.split(" and ")
                constraints[ident].append({"between": (othera, otherb)})
            elif " from " in l:
                ident, spec = l.split(" is ")
                cs, other = spec.split(" from ")
                dx, dy = map(int, cs.split(","))
                constraints[ident].append({"offset": (other, complex(dx, dy))})
            else:
                raise ValueError(f"Unparseable line: {l}")

        self.coords = coords
        self.constraints = constraints

    def get(self, ident, trail=[]):
        """
        Recursively compute coordinates from constraints
        """
        if ident not in self.coords:
            if ident in self.constraints:
                for c in self.constraints[ident]:
                    if "between" in c:
                        a, b = c["between"]

                        az = self.get(a, [*trail, ident])
                        bz = self.get(b, [*trail, ident])

                        self.coords[ident] = (az + bz) / 2
                        break
                    elif "offset" in c:
                        o, dz = c["offset"]

                        if o in trail:
                            continue

                        oz = self.get(o, [*trail, ident])

                        self.coords[ident] = oz + dz
                        break
                    else:
                        raise ValueError(f"Invalid constraint for {ident}: {c}")

                if ident not in self.coords:
                    raise ValueError(f"Could not find a value for {ident}")
            else:
                raise ValueError(f"No constraints for {ident}")

        return self.coords[ident]

    def solve(self, ident):
        """
        Interpret input as a system of linear equations between point coords
        Solve for {ident}

        (note: works for part 1 as well, but not needed there)
        """

        system = LinearSystem(2)

        # Add equations for known coordinates
        for i, c in self.coords.items():
            # i = (x, y)
            system.add_equation({i: 1}, c.real, c.imag)

        # Add equations for constraints
        for i, cs in self.constraints.items():
            for c in cs:
                if "offset" in c:
                    other, offset = c["offset"]

                    if i == other and c != 0:
                        raise ValueError(
                            f"Invalid constraint: {i} = {other} + {offset}"
                        )

                    # i - other = (ox, oy)
                    system.add_equation({i: 1, other: -1}, offset.real, offset.imag)
                elif "between" in c:
                    a, b = c["between"]

                    if i == a or i == b or a == b:
                        # Not actually true but doesn't happen in input
                        raise ValueError(f"Invalid constraint: {i} = mid({a}, {b})")

                    # 2i - (a + b) = (0, 0)
                    system.add_equation({i: 2, a: -1, b: -1}, 0, 0)
                else:
                    raise ValueError(f"Cannot encode constraint {c}")

        return tuple(int(x) for x in system.solve_for(ident))


class AOCDay7(AOCDay):
    def tests(self):
        return [(TESTINPUT, (10185, 13797), None)]

    def parse_data(self, s):
        return ShovelMap(s)

    def part1(self, m):
        z = m.get("SHOVEL")
        return (int(z.real), int(z.imag))

    def part2(self, m):
        return m.solve("X")


run(AOCDay7)
