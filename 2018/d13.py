from lib import AOCDay, run
from collections import namedtuple


UP = (0, -1)
DOWN = (0, 1)
LEFT = (-1, 0)
RIGHT = (1, 0)

DIRS = {"^": UP, "v": DOWN, "<": LEFT, ">": RIGHT}

TURN_LEFT = lambda dx, dy: (dy, -dx)
TURN_RIGHT = lambda dx, dy: (-dy, dx)
GO_STRAIGHT = lambda dx, dy: (dx, dy)

TURNS = {"/": lambda dx, dy: (-dy, -dx), "\\": lambda dx, dy: (dy, dx)}

Cart = namedtuple("Cart", "tick pos vel moves")


def tick(tracks, carts):
    t = min(c.tick for c in carts)

    occupied = set(c.pos for c in carts)
    updated = [c for c in carts if c.tick != t]
    remaining = sorted((c for c in carts if c.tick == t), key=lambda c: c.pos)

    while len(remaining):
        cart, *remaining = remaining
        occupied.remove(cart.pos)

        x, y = cart.pos
        dx, dy = cart.vel
        m = cart.moves
        nx, ny = x + dx, y + dy

        if (nx, ny) in occupied:
            # Collision
            return [c for c in (updated + remaining) if c.pos != (nx, ny)], (nx, ny)

        track = tracks[ny][nx]
        if track == "+":
            change = m[0]
            m = m[1:] + m[:1]
            dx, dy = change(dx, dy)
        elif track in TURNS:
            dx, dy = TURNS[track](dx, dy)

        occupied.add((nx, ny))
        updated.append(Cart(cart.tick + 1, (nx, ny), (dx, dy), m))

    return updated, None


def find_first_collision(tracks, carts):
    collided = None
    while not collided:
        carts, collided = tick(tracks, carts)
    return collided


def find_last_cart(tracks, carts):
    while len(carts) > 1:
        carts, _ = tick(tracks, carts)

    return carts[0].pos


class AOCDay13(AOCDay):
    def parse_data(self, s):
        tracks = [list(l) for l in s.splitlines() if l]
        carts = []

        for y, row in enumerate(tracks):
            for x, c in enumerate(tracks[y]):
                if c in "^v<>":
                    carts.append(
                        Cart(
                            0,
                            (x, y),
                            DIRS[c],
                            [TURN_LEFT, GO_STRAIGHT, TURN_RIGHT],
                        )
                    )

                    if c in "^v":
                        tracks[y][x] = "|"
                    else:
                        tracks[y][x] = "-"

        return tracks, carts

    def part1(self, data):
        return find_first_collision(*data)

    def part2(self, data):
        return find_last_cart(*data)


run(AOCDay13)
