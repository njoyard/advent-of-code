from lib import AOCDay, run
import math


def machine(stopafter=math.inf):
    config = {
        "A": {0: (1, 1, "B"), 1: (0, -1, "D")},
        "B": {0: (1, 1, "C"), 1: (0, 1, "F")},
        "C": {0: (1, -1, "C"), 1: (1, -1, "A")},
        "D": {0: (0, -1, "E"), 1: (1, 1, "A")},
        "E": {0: (1, -1, "A"), 1: (0, 1, "B")},
        "F": {0: (0, 1, "C"), 1: (0, 1, "E")},
    }

    state = "A"
    steps = 0
    ones = set()
    pos = 0

    while steps < stopafter:
        value = 1 if pos in ones else 0
        write, move, state = config[state][value]

        if write != value:
            if write == 1:
                ones.add(pos)
            else:
                ones.remove(pos)

        pos += move

        steps += 1

    return len(ones)


class AOCDay25(AOCDay):
    def part1(self, d):
        return machine(stopafter=12317297)


run(AOCDay25)
