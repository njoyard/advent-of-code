from lib import AOCDay, run


def gather_letters(maze):
    x, y, dx, dy = maze[0].index("|"), 0, 0, 1
    letters = ""

    def ch(x, y):
        if 0 <= x < len(maze[0]) and 0 <= y < len(maze):
            return maze[y][x]
        return " "

    steps = 1

    while True:
        x, y = x + dx, y + dy
        steps += 1
        if ch(x, y) == "+":
            if dx != 0:
                if ch(x, y + 1) != " ":
                    dx, dy = 0, 1
                elif ch(x, y - 1) != " ":
                    dx, dy = 0, -1
                else:
                    break
            else:
                if ch(x + 1, y) != " ":
                    dx, dy = 1, 0
                elif ch(x - 1, y) != " ":
                    dx, dy = -1, 0
                else:
                    break

        if ch(x, y) == " ":
            steps -= 1
            break

        if ch(x, y) not in ("+|-"):
            letters += ch(x, y)

    return letters, steps


class AOCDay19(AOCDay):
    def parse_data(self, s):
        return [l for l in s.splitlines() if len(l) > 0]

    def part1(self, maze):
        return gather_letters(maze)[0]

    def part2(self, maze):
        return gather_letters(maze)[1]


run(AOCDay19)
