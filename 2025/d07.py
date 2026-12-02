from collections import Counter

from lib import AOCDay, run


TESTDATA = """
.......S.......
...............
.......^.......
...............
......^.^......
...............
.....^.^.^.....
...............
....^.^...^....
...............
...^.^...^.^...
...............
..^...^.....^..
...............
.^.^.^.^.^...^.
...............
"""


def count_splits(data):
    beams = set([data[0].index("S")])
    row = 1
    splits = 0

    while row < len(data):
        newbeams = set()
        for index in beams:
            if data[row][index] == ".":
                newbeams.add(index)
            elif data[row][index] == "^":
                newbeams.add(index - 1)
                newbeams.add(index + 1)
                splits += 1
        beams = newbeams
        row += 1

    return splits


def count_timelines(data):
    beams = Counter({data[0].index("S"): 1})
    row = 1

    while row < len(data):
        newbeams = Counter()
        for index, count in beams.items():
            if data[row][index] == ".":
                newbeams.update({index: count})
            elif data[row][index] == "^":
                newbeams.update({index - 1: count})
                newbeams.update({index + 1: count})
        beams = newbeams
        row += 1

    return beams.total()


class AOCDay7(AOCDay):
    def tests(self):
        return [(TESTDATA, 21, 40)]

    def parse_data(self, s):
        return s.strip().splitlines()

    def part1(self, data):
        return count_splits(data)

    def part2(self, data):
        return count_timelines(data)


run(AOCDay7)
