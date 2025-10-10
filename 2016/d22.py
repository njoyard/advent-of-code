from lib import run, AOCDay, astar
import re


class AOCDay22(AOCDay):
    def parse_data(self, s):
        return [
            tuple(map(int, re.findall(r"\d+", l))) for l in s.strip().splitlines()[2:]
        ]

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "$ df -h",
                        "Filesystem            Size  Used  Avail  Use%",
                        "/dev/grid/node-x0-y0   10T    8T     2T   80%",
                        "/dev/grid/node-x0-y1   11T    6T     5T   54%",
                        "/dev/grid/node-x0-y2   32T   28T     4T   87%",
                        "/dev/grid/node-x1-y0    9T    7T     2T   77%",
                        "/dev/grid/node-x1-y1    8T    0T     8T    0%",
                        "/dev/grid/node-x1-y2   11T    7T     4T   63%",
                        "/dev/grid/node-x2-y0   10T    6T     4T   60%",
                        "/dev/grid/node-x2-y1    9T    8T     1T   88%",
                        "/dev/grid/node-x2-y2    9T    6T     3T   66%",
                    ]
                ),
                7,
                7,
            )
        ]

    def count_viable_pairs(self, nodes):
        count = 0
        for i in range(len(nodes)):
            for j in range(i + 1, len(nodes)):
                _, _, _, au, aa, _ = nodes[i]
                _, _, _, bu, ba, _ = nodes[j]

                if au != 0 and au <= ba:
                    count += 1

                if bu != 0 and bu <= aa:
                    count += 1
        return count

    def fewest_steps(self, nodes):
        width = max([x for x, *_ in nodes]) + 1
        height = max([y for _, y, *_ in nodes]) + 1

        blocked = set()
        empty = None

        for x, y, s, u, a, p in nodes:
            if u > 100:
                blocked.add((x, y))
            if u == 0:
                empty = (x, y)

        def neighbours(state):
            ((gx, gy), (ex, ey)) = state

            return [
                ((ex, ey) if (nx, ny) == (gx, gy) else (gx, gy), (nx, ny))
                for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0))
                for nx, ny in [(ex + dx, ey + dy)]
                if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in blocked
            ]

        return astar(
            ((width - 1, 0), empty),
            lambda s: s[0] == (0, 0),
            lambda s: neighbours(s),
            lambda a, b: 1,
            lambda s: s[0][0] + s[0][1],
            costonly=True,
        )

    def part1(self, nodes):
        return self.count_viable_pairs(nodes)

    def part2(self, nodes):
        return self.fewest_steps(nodes)


run(AOCDay22)
