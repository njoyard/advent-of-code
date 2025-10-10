from lib import run, AOCDay
import re


def runprogram(program, a=0, b=0, c=0, d=0, day=None, patches={}):
    registers = {"a": a, "b": b, "c": c, "d": d}

    for i, p in patches.items():
        program[i] = p

    i = 0
    while i < len(program):
        exc = None
        pi = i
        instr = program[i]
        if instr[0] == "cpy":
            if instr[2] in registers:
                registers[instr[2]] = (
                    instr[1] if isinstance(instr[1], int) else registers[instr[1]]
                )
        elif instr[0] == "inc":
            if instr[1] in registers:
                registers[instr[1]] += 1
        elif instr[0] == "dec":
            if instr[1] in registers:
                registers[instr[1]] -= 1
        elif instr[0] == "jnz":
            value = instr[1] if isinstance(instr[1], int) else registers[instr[1]]
            jmp = instr[2] if isinstance(instr[2], int) else registers[instr[2]]
            if value != 0:
                i += jmp - 1
        elif instr[0] == "tgl":
            value = i + (instr[1] if isinstance(instr[1], int) else registers[instr[1]])
            if 0 <= value < len(program):
                if program[value][0] == "inc":
                    program[value][0] = "dec"
                elif program[value][0] in ("tgl", "dec"):
                    program[value][0] = "inc"
                elif program[value][0] == "jnz":
                    program[value][0] = "cpy"
                elif program[value][0] == "cpy":
                    program[value][0] = "jnz"
                else:
                    exc = "Cannot toggle " + " ".join(map(str, program[value]))
        elif instr[0] == "MUL":
            # MUL x y : y = y*x
            registers[instr[2]] *= (
                instr[1] if isinstance(instr[1], int) else registers[instr[1]]
            )
        elif instr[0] == "ADD":
            # ADD x y : y = y+x
            registers[instr[2]] += (
                instr[1] if isinstance(instr[1], int) else registers[instr[1]]
            )
        else:
            exc = "Invalid: " + " ".join(map(str, instr))

        if exc:
            raise Exception(exc)

        i += 1
    return registers["a"]


class AOCDay23(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "cpy 2 a",
                        "tgl a",
                        "tgl a",
                        "tgl a",
                        "cpy 1 a",
                        "dec a",
                        "dec a",
                    ]
                ),
                3,
                None,
            )
        ]

    def parse_data(self, s):
        def parse_op(i):
            try:
                return int(i)
            except ValueError:
                return i

        def parse_instr(i):
            return list(map(parse_op, i.split(" ")))

        return [parse_instr(l) for l in s.strip().splitlines()]

    def part1(self, instrs):
        if len(instrs) == 7:
            return runprogram(instrs)
        return runprogram(instrs, a=7)

    def part2(self, instrs):
        if len(instrs) == 7:
            return

        patches = {
            # faster a *= b
            2: ("MUL", "b", "a"),
            3: ("cpy", 0, "c"),
            4: ("cpy", 0, "d"),
            5: ("jnz", 1, 5),
            6: ("not executed 1",),
            7: ("not executed 2",),
            8: ("not executed 3",),
            9: ("not executed 4",),
            # faster c *= 2
            12: ("MUL", 2, "c"),
            13: ("cpy", 0, "d"),
            14: ("jnz", 1, 2),
            15: ("not executed 5",),
            # remove toggle and keep "if c != 2 jump to 2" functionality
            16: ("cpy", "c", "d"),
            17: ("dec", "d"),
            18: ("dec", "d"),
            19: ("jnz", "d", -17),
            # faster a += 70 * 78
            20: ("cpy", 78, "c"),
            21: ("cpy", 70, "d"),
            22: ("MUL", "c", "d"),
            23: ("ADD", "d", "a"),
            24: ("jnz", 1, 1000),
            25: ("not executed 6",),
        }

        return runprogram(instrs, a=12, patches=patches)


run(AOCDay23)
