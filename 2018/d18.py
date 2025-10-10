from lib import AOCDay, run


DIRECTIONS = [(dx, dy) for dx in [-1, 0, 1] for dy in [-1, 0, 1] if (dx, dy) != (0, 0)]


class AOCDay18(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        ".#.#...|#.",
                        ".....#|##|",
                        ".|..|...#.",
                        "..|#.....#",
                        "#.#|||#|#|",
                        "...#.||...",
                        ".|....|...",
                        "||...#|.#|",
                        "|.||||..|.",
                        "...#.|..|.",
                    ]
                ),
                1147,
                None,
            )
        ]

    def parse_data(self, s):
        yards = set()
        trees = set()

        lines = s.strip().splitlines()
        width = len(lines[0])
        height = len(lines)

        for y, l in enumerate(lines):
            for x, c in enumerate(l):
                if c == "#":
                    yards.add((x, y))
                elif c == "|":
                    trees.add((x, y))

        return width, height, yards, trees

    def step(self, width, height, yards, trees):
        newyards = set()
        newtrees = set()

        for x in range(width):
            for y in range(height):
                nyards = 0
                ntrees = 0

                for dx, dy in DIRECTIONS:
                    nx, ny = x + dx, y + dy
                    if (nx, ny) in yards:
                        nyards += 1
                    if (nx, ny) in trees:
                        ntrees += 1

                if (x, y) in yards:
                    if nyards >= 1 and ntrees >= 1:
                        newyards.add((x, y))
                elif (x, y) in trees:
                    if nyards >= 3:
                        newyards.add((x, y))
                    else:
                        newtrees.add((x, y))
                else:
                    if ntrees >= 3:
                        newtrees.add((x, y))

        return newyards, newtrees

    def part1(self, data):
        w, h, y, t = data
        for _ in range(10):
            y, t = self.step(w, h, y, t)
        return len(y) * len(t)

    def part2(self, data):
        w, h, y, t = data

        values = [len(y) * len(t)]
        consecutive = 0
        count = 1_000_000_000

        for i in range(count):
            y, t = self.step(w, h, y, t)
            v = len(y) * len(t)

            if v in values:
                consecutive += 1
            else:
                consecutive = 0

            if consecutive > 5:
                loopsize = list(reversed(values)).index(v) + 1
                values.append(v)
                loop = values[-loopsize:]
                remaining = count - (i + 1)
                return loop[(remaining - 1) % loopsize]

            values.append(v)


run(AOCDay18)
