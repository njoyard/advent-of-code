from lib import AOCDay, run
from itertools import combinations
from collections import defaultdict
from functools import reduce
import math


def manhattan_accel(p):
    i, x, v, a = p
    ax, ay, az = a
    return abs(ax) + abs(ay) + abs(az)


def manhattan_vel(p):
    i, x, v, a = p
    vx, vy, vz = v
    return abs(vx) + abs(vy) + abs(vz)


def manhattan_pos(p):
    i, x, v, a = p
    px, py, pz = x
    return abs(px) + abs(py) + abs(pz)


def collide_1d(a, b, i):
    # p(t) = x + vt + at(t+1)/2
    #      = x + (v + a/2)t + (a/2)t²

    A = (a[3][i] - b[3][i]) / 2
    B = a[2][i] - b[2][i] + (a[3][i] - b[3][i]) / 2
    C = a[1][i] - b[1][i]
    D = B * B - 4 * A * C

    if A == 0:
        if B == 0:
            if C == 0:
                return "always"
            else:
                roots = []
        else:
            roots = [-C / B]
    else:
        if D < 0:
            roots = []
        elif D == 0:
            roots = [-B / (2 * A)]
        else:
            roots = [(-B - math.sqrt(D)) / (2 * A), (-B + math.sqrt(D)) / (2 * A)]

    return set(int(t) for t in roots if t >= 0 and int(t) == t)


def collide(a, b):
    timesets = [collide_1d(a, b, i) for i in range(3)]
    return reduce(lambda x, y: x & y, [s for s in timesets if s != "always"])


class AOCDay20(AOCDay):
    def tests(s):
        return [
            (
                "p=< 3,0,0>, v=< 2,0,0>, a=<-1,0,0>\np=< 4,0,0>, v=< 0,0,0>, a=<-2,0,0>",
                0,
                None,
            ),
            (
                "\n".join(
                    [
                        "p=<-6,0,0>, v=< 3,0,0>, a=< 0,0,0>",
                        "p=<-4,0,0>, v=< 2,0,0>, a=< 0,0,0>",
                        "p=<-2,0,0>, v=< 1,0,0>, a=< 0,0,0>",
                        "p=< 3,0,0>, v=<-1,0,0>, a=< 0,0,0>",
                    ]
                ),
                None,
                1,
            ),
        ]

    def parse_data(self, s):
        return [
            (i, *self.parse_particle(l)) for i, l in enumerate(s.strip().splitlines())
        ]

    def parse_particle(self, l):
        return [self.parse_coords(c) for c in l.split(", ")]

    def parse_coords(self, c):
        return tuple([int(x) for x in c[3:-1].split(",")])

    def part1(self, particles):
        i, _, _, min_accel = min(particles, key=manhattan_accel)
        particles = [p for p in particles if p[3] == min_accel]
        if len(particles) == 1:
            return i

        i, _, min_vel, _ = min(particles, key=manhattan_vel)
        particles = [p for p in particles if p[2] == min_vel]
        if len(particles) == 1:
            return i

        i, min_pos, _, _ = min(particles, key=manhattan_pos)
        return i

    def part2(self, particles):
        collisions = defaultdict(lambda: set())

        for a, b in combinations(particles, 2):
            for t in collide(a, b):
                collisions[t].update({a[0], b[0]})

        remaining = {i for i, _, _, _ in particles}
        for t in sorted(collisions.keys()):
            c = collisions[t] & remaining
            if len(c) > 1:
                remaining -= c

        return len(remaining)


run(AOCDay20)
