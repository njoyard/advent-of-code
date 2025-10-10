from lib import run, AOCDay, astar


def is_wall(x, y, v):
    r = v + x * x + 3 * x + 2 * x * y + y + y * y
    return r.bit_count() % 2


def neighbours(p):
    x, y, v = p
    return [
        (x + dx, y + dy, v)
        for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0))
        if x + dx >= 0 and y + dy >= 0 and not is_wall(x + dx, y + dy, v)
    ]


class AOCDay13(AOCDay):
    def tests(self):
        return [(10, 11, None)]

    def parse_data(self, s):
        return int(s)

    def part1(self, designer_number):
        if designer_number == 10:
            target = (7, 4, designer_number)
        else:
            target = (31, 39, designer_number)

        return astar(
            (1, 1, designer_number),
            lambda p: p == target,
            lambda p: neighbours(p),
            lambda a, b: 1,
            lambda h: abs(h[0] - target[0]) + abs(h[1] - target[1]),
            costonly=True,
        )

    def visit(self, start, max_distance):
        frontier = {start}
        visited = set(start)
        for i in range(max_distance):
            frontier = {n for p in frontier for n in neighbours(p) if n not in visited}
            visited.update(frontier)
        return len(visited)

    def part2(self, designer_number):
        return self.visit((1, 1, designer_number), 50)


run(AOCDay13)
