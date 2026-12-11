from lib import AOCDay, run, astar, WHITE

TESTINPUT = """
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
"""

DIRS = ((0, 1), (1, 0), (0, -1), (-1, 0))


def move(p, d):
    pr, pc = p
    dr, dc = d
    return (pr + dr, pc + dc)


def blockingmove(p, d, allowed):
    moved = move(p, d)
    return moved if moved in allowed else p


def manhattan(a, b):
    ar, ac = a
    br, bc = b
    return abs(ar - br) + abs(ac - bc)


class Map:
    def __init__(self, s, i, d):
        paths = set()
        robots = []
        shelters = []

        for r, l in enumerate(s.splitlines()):
            for c, ch in enumerate(l):
                if ch in ".@S":
                    paths.add((r, c))
                if ch == "@":
                    robots.append((r, c))
                if ch == "S":
                    shelters.append((r, c))

        self.index = i
        self.day = d
        self.paths = paths
        self.robots = robots
        self.shelters = shelters

        # position => set(neighbours)
        self.moves = {
            p: set(move(p, d) for d in DIRS if move(p, d) in self.paths)
            for p in self.paths
        }

        # position => { direction: new position (possibly identical) }
        self.smoves = {
            p: {d: blockingmove(p, d, self.paths) for d in DIRS} for p in self.paths
        }

    def draw(self, paths=[]):
        self.day.draw(
            [(c, r, "path") for r, c in self.paths]
            + [(c, r, f"robot#{i}") for i, path in enumerate(paths) for r, c in path],
            colormap={"path": WHITE},
            clear=True,
        )

    def distance_to_shelter(self, robot, costonly=True):
        shelter = min(
            (s for s in self.shelters if s[1] >= robot[1]), key=lambda s: s[1]
        )

        return astar(
            robot,
            lambda p: p == shelter,
            lambda p: self.moves[p],
            lambda a, b: 1,
            lambda p: manhattan(p, shelter),
            costonly=costonly,
        )

    def shelter_each_robot(self):
        total = 0
        paths = []
        with self.day.time(f"each#{self.index+1}"):
            for r in self.robots:
                (path,), cost = self.distance_to_shelter(r, False)
                paths.append(path)
                total += cost
        self.draw(paths)
        return total

    def shelter_all_robots(self):
        with self.day.time(f"pre#{self.index+1}"):
            # Precompute shortest distance from each point to its goal
            distances = {p: self.distance_to_shelter(p) for p in self.paths}

        with self.day.time(f"all#{self.index+1}"):
            return astar(
                tuple(self.robots),
                lambda rs: rs == tuple(self.shelters),
                lambda rs: set(tuple(self.smoves[r][d] for r in rs) for d in DIRS)
                - {rs},
                lambda a, b: 1,
                lambda rs: max(distances[r] for r in rs),
                costonly=True,
            )

            return cost


class AOCDay10(AOCDay):
    def tests(self):
        return [(TESTINPUT, 48384, 21 * 16 * 34)]

    def parse_data(self, s):
        return [Map(m, i, self) for i, m in enumerate(s.strip().split("\n\n"))]

    def part1(self, ms):
        product = 1
        for m in ms:
            product *= m.shelter_each_robot()
        return product

    def part2(self, ms):
        product = 1
        for m in ms:
            product *= m.shelter_all_robots()

        return product


run(AOCDay10)
