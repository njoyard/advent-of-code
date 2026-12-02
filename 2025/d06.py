from functools import reduce
from operator import add, mul
import re

from lib import AOCDay, run


TESTDATA = """123 328  51 64 
 45 64  387 23 
  6 98  215 314
*   +   *   +  """

OPERATORS = {"+": add, "*": mul}


def solve_problems(s):
    *numbers, ops = list(
        map(lambda l: re.sub(r"\s+", " ", l).strip(), s.strip().splitlines())
    )

    numbers = [[int(s) for s in l.split(" ")] for l in numbers]
    ops = ops.split(" ")

    result = 0
    for i, o in enumerate(ops):
        result += reduce(OPERATORS[o], [n[i] for n in numbers])
    return result


def solve_transposed(s):
    lines = [l for l in s.splitlines() if l]
    width = len(lines[0])
    height = len(lines)

    result = 0
    numbers = []
    for x in reversed(range(width)):
        s = ""
        for y in range(height):
            s += lines[y][x]
        s = s.strip()
        if s:
            if s.endswith("+") or s.endswith("*"):
                op = OPERATORS[s[-1]]
                numbers.append(int(s[:-1]))
            else:
                op = None
                numbers.append(int(s))
            if op:
                result += reduce(op, numbers)
                numbers = []
    return result


class AOCDay6(AOCDay):
    def tests(self):
        return [(TESTDATA, 4277556, 3263827)]

    def parse_data(self, s):
        return s

    def part1(self, data):
        return solve_problems(data)

    def part2(self, data):
        return solve_transposed(data)


run(AOCDay6)
