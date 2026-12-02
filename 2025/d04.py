from lib import AOCDay, run


TESTDATA = "\n".join(
    [
        "..@@.@@@@.",
        "@@@.@.@.@@",
        "@@@@@.@.@@",
        "@.@@@@..@.",
        "@@.@@@@.@@",
        ".@@@@@@@.@",
        ".@.@.@.@@@",
        "@.@@@.@@@@",
        ".@@@@@@@@.",
        "@.@.@@@.@.",
    ]
)


def accessible(grid):
    h = len(grid)
    w = len(grid[0])
    output = []

    for x in range(w):
        for y in range(h):
            if grid[y][x] != "@":
                continue

            rolls = 0

            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    if 0 <= x + dx < w and 0 <= y + dy < h:
                        rolls += 1 if grid[y + dy][x + dx] == "@" else 0

            if rolls < 4:
                output.append((x, y))

    return output


def count_accessible(grid):
    return len(accessible(grid))


def remove(grid):
    total = 0
    while True:
        removable = accessible(grid)
        total += len(removable)

        if not removable:
            break

        for x, y in removable:
            grid[y][x] = "."

    return total


class AOCDay4(AOCDay):
    def tests(self):
        return [(TESTDATA, 13, 43)]

    def parse_data(self, s):
        return [list(l) for l in s.strip().splitlines()]

    def part1(self, grid):
        return count_accessible(grid)

    def part2(self, grid):
        return remove(grid)


run(AOCDay4)
