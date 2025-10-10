from lib import AOCDay, run
import re


class AOCDay10(AOCDay):
    def parse_data(self, s):
        return [
            tuple(map(int, re.findall(r"-?\d+", l))) for l in s.strip().splitlines()
        ]

    def find_message(self, points, print=True):
        def vspan(points):
            ys = [y for x, y, vx, vy in points]
            return max(ys) - min(ys) + 1

        def moved(points):
            return [(x + vx, y + vy, vx, vy) for x, y, vx, vy in points]

        minspan = vspan(points)
        count = 0
        while True:
            m = moved(points)
            v = vspan(m)

            if v > minspan:
                if print:
                    self.print_message(points)
                return count

            count += 1
            minspan = v
            points = m

    def print_message(self, points):
        points = [(x, y) for x, y, vx, vy in points]
        xs = [x for x, y in points]
        ys = [y for x, y in points]
        minx, maxx = min(xs), max(xs)
        miny, maxy = min(ys), max(ys)

        for r in range(miny, maxy + 1):
            print(
                "".join("#" if (c, r) in points else " " for c in range(minx, maxx + 1))
            )

    def part1(self, points):
        self.find_message(points)

    def part2(self, points):
        return self.find_message(points, False)


run(AOCDay10)
