from collections import Counter

from lib import AOCDay, run


class Robot:
    def __init__(self, pattern, program):
        self.pattern = pattern
        self.program = program

    def distance(self):
        program = self.program
        position = 0  # in pattern
        distance = 0

        while len(program):
            color, *program = program
            index = self.pattern.index(color)
            if index == position:
                distance += len(self.pattern)
            else:
                distance += (index - position) % len(self.pattern)
            position = index

        return distance

    def furthest(self):
        # Merge program into instruction counts
        counts = Counter(self.program)
        position = 0  # in pattern
        furthest = 0

        while counts.total():
            # Find the best color in the program to move to
            best = None
            best_adds = 0

            for color in counts.keys():
                index = self.pattern.index(color)
                distance = (
                    len(self.pattern)
                    if index == position
                    else ((index - position) % len(self.pattern))
                )

                if distance > best_adds:
                    best_adds = distance
                    best = color

            # Retrieve the program count for that color and remove it
            count = counts.get(best)
            del counts[best]

            # Add to total distance
            furthest += best_adds + len(self.pattern) * (count - 1)
            position = self.pattern.index(best)

        return furthest


class AOCDay2(AOCDay):
    def tests(self):
        return [
            ("obbvb", 16, None),
            ("roygbv", 11, None),
            ("vbgyor", 30, None),
            ("vvvvvv", 35, None),
            ("rybryb", None, 32),
            ("vrvbvg", None, 33),
            ("groovyyoyo", None, 55),
            ("roygbvroygbvroygbv", None, 103),
        ]

    def parse_data(self, s):
        return Robot("roygbv", list(s.strip()))

    def part1(self, robot):
        return robot.distance()

    def part2(self, robot):
        return robot.furthest()


run(AOCDay2)
