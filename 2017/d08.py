from lib import AOCDay, run
import re
from collections import defaultdict

TESTS = {
    "==": lambda a, b: a == b,
    "!=": lambda a, b: a != b,
    ">=": lambda a, b: a >= b,
    "<=": lambda a, b: a <= b,
    "<": lambda a, b: a < b,
    ">": lambda a, b: a > b,
}

OPS = {"inc": lambda a, b: a + b, "dec": lambda a, b: a - b}


def execute(program, monitor=False):
    registers = defaultdict(lambda: 0)
    highest = 0
    for instr in program:
        reg, op, amount, treg, cmp, value = re.search(
            r"(\w+) (inc|dec) (-?\d+) if (\w+) (==|!=|<=|>=|>|<) (-?\d+)", instr
        ).groups()

        if TESTS[cmp](registers[treg], int(value)):
            registers[reg] = OPS[op](registers[reg], int(amount))
            highest = max(registers[reg], highest)
    return highest if monitor else max(registers.values())


class AOCDay8(AOCDay):
    def parse_data(self, s):
        return s.strip().splitlines()

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "b inc 5 if a > 1",
                        "a inc 1 if b < 5",
                        "c dec -10 if a >= 1",
                        "c inc -20 if c == 10",
                    ]
                ),
                1,
                10,
            )
        ]

    def part1(self, prog):
        return execute(prog)

    def part2(self, prog):
        return execute(prog, True)


run(AOCDay8)
