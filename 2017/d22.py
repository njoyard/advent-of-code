from lib import AOCDay, run


class AOCDay22(AOCDay):
    def tests(self):
        return [("..#\n#..\n...", 5587, 2511944)]

    def parse_data(self, s):
        lines = s.strip().splitlines()
        width = len(lines[0])
        height = len(lines)

        infected = set(
            (c, r) for r in range(height) for c in range(width) if lines[r][c] == "#"
        )

        return width, height, infected

    def count(self, width, height, infected, bursts):
        x, y = (width - 1) // 2, (height - 1) // 2
        dx, dy = 0, -1
        infections = 0
        for i in range(bursts):
            self.progress(i + 1, bursts)
            if (x, y) in infected:
                dx, dy = -dy, dx  # right
                infected.remove((x, y))
            else:
                dx, dy = dy, -dx  # left
                infected.add((x, y))
                infections += 1
            x, y = x + dx, y + dy
        return infections

    def evolved(self, width, height, infected, bursts):
        x, y = (width - 1) // 2, (height - 1) // 2
        dx, dy = 0, -1

        flagged = set()
        weakened = set()
        infections = 0

        for i in range(bursts):
            if i % 10000 == 9999:
                self.progress(i + 1, bursts)

            # infected -> flagged, turn right
            if (x, y) in infected:
                dx, dy = -dy, dx
                infected.remove((x, y))
                flagged.add((x, y))

            # weakened -> infected, keep going
            elif (x, y) in weakened:
                weakened.remove((x, y))
                infected.add((x, y))
                infections += 1

            # flagged -> clean, reverse
            elif (x, y) in flagged:
                dx, dy = -dx, -dy
                flagged.remove((x, y))

            # clean -> weakened, turn left
            else:
                dx, dy = dy, -dx
                weakened.add((x, y))
            x, y = x + dx, y + dy

        return infections

    def part1(self, data):
        return self.count(*data, 10000)

    def part2(self, data):
        return self.evolved(*data, 10_000_000)


run(AOCDay22)
