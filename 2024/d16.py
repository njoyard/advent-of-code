from common import AsciiMatrix, run_day, astar


class Maze(AsciiMatrix):
    def __init__(self, rows):
        AsciiMatrix.__init__(self, rows)

    def find_best_path(self):
        def neighbours(x, y, dx, dy):
            points = [(x, y, -dy, dx), (x, y, dy, -dx)]  # 90° right  # 90° left

            if self.at(x + dx, y + dy) != "#":
                points.append((x + dx, y + dy, dx, dy))  # forward

            return points

        def distance(a, b):
            ax, ay, adx, ady = a
            bx, by, bdx, bdy = b

            if adx == bdx and ady == bdy:
                turn_cost = 0
            else:
                turn_cost = 1000

            if ax == bx and ay == by:
                return turn_cost
            else:
                return 1 + turn_cost

        end = self.find("E")

        return astar(
            (*self.find("S"), 1, 0),
            lambda p: p[0] == end[0] and p[1] == end[1],
            lambda p: neighbours(*p),
            lambda a, b: distance(a, b),
        )

    def find_best_cost(self):
        _, cost = self.find_best_path()
        return cost

    def count_best_spots(self):
        paths, _ = self.find_best_path()
        points = set([(p[0], p[1]) for path in paths for p in path])
        return len(points)


def part1(maze):
    return maze.find_best_cost()


def part2(maze):
    return maze.count_best_spots()


run_day(16, part1, part2, reader="lines", mapto=lambda d: Maze(d))
