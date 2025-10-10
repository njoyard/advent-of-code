from lib import run, AOCDay


class AOCDay1(AOCDay):
    def parse_data(self, s):
        return s.split(", ")

    def part1(self, moves):
        x, y = 0, 0
        dx, dy = 0, -1

        for move in moves:
            turn = move[0]
            if turn == "R":
                dx, dy = -dy, dx
            else:
                dx, dy = dy, -dx

            steps = int(move[1:])
            x += dx * steps
            y += dy * steps

        return abs(x) + abs(y)

    def part2(self, moves):
        x, y = 0, 0
        dx, dy = 0, -1

        seen = set([(x, y)])
        for move in moves:
            turn = move[0]
            if turn == "R":
                dx, dy = -dy, dx
            else:
                dx, dy = dy, -dx

            steps = int(move[1:])
            for _ in range(steps):
                x += dx
                y += dy

                if (x, y) in seen:
                    return abs(x) + abs(y)
                else:
                    seen.add((x, y))


run(AOCDay1)
