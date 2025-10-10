from lib import AOCDay, run

# Axial (q, r) coordinates with implicit s for hex grid
# (q = down, r = right down, s = right up ; q+r+s = 0)
MOVES = {
    "n": (-1, 0),
    "ne": (-1, 1),
    "se": (0, 1),
    "s": (1, 0),
    "sw": (1, -1),
    "nw": (0, -1),
}


def moved_once(point, move):
    q, r = point
    dq, dr = MOVES[move]
    return q + dq, r + dr


def moved(point, moves):
    for m in moves:
        point = moved_once(point, m)
    return point


def distance(a, b):
    # Compute s given q+r+s = 0 - then distance is lowest over qr/qs/rs
    qa, ra = a
    qb, rb = b
    sa = -qa - ra
    sb = -qb - rb
    q, r, s = qa - qb, ra - rb, sa - sb
    return min(abs(i) + abs(j) for i, j in ((q, r), (q, s), (r, s)))


class AOCDay11(AOCDay):
    def parse_data(self, s):
        return s.strip().split(",")

    def tests(self):
        return [
            ("ne,ne,ne", 3, None),
            ("ne,ne,sw,sw", 0, None),
            ("ne,ne,s,s", 2, None),
            ("se,sw,se,sw,sw", 3, None),
        ]

    def part1(self, moves):
        return distance((0, 0), moved((0, 0), moves))

    def part2(self, moves):
        furthest = 0
        pos = (0, 0)
        for m in moves:
            pos = moved_once(pos, m)
            furthest = max(furthest, distance((0, 0), pos))
        return furthest


run(AOCDay11)
