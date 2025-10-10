from lib import run, AOCDay


def runprogram(program, c=0):
    i = 0
    registers = {"a": 0, "b": 0, "c": c, "d": 0}
    while i < len(program):
        instr = program[i]
        if instr[0] == "cpy":
            registers[instr[2]] = (
                instr[1] if isinstance(instr[1], int) else registers[instr[1]]
            )
        elif instr[0] == "inc":
            registers[instr[1]] += 1
        elif instr[0] == "dec":
            registers[instr[1]] -= 1
        elif instr[0] == "jnz":
            value = instr[1] if isinstance(instr[1], int) else registers[instr[1]]
            if value != 0:
                i += instr[2] - 1
        i += 1
    return registers["a"]


class AOCDay12(AOCDay):
    def parse_data(self, s):
        def parse_op(i):
            try:
                return int(i)
            except ValueError:
                return i

        def parse_instr(i):
            return list(map(parse_op, i.split(" ")))

        return [parse_instr(l) for l in s.strip().splitlines()]

    def tests(self):
        return [("cpy 41 a\ninc a\ninc a\ndec a\njnz a 2\ndec a\n", 42, None)]

    def part1(self, prog):
        return runprogram(prog)

    def part2(self, prog):
        return runprogram(prog, 1)


run(AOCDay12)
