from common import run_day
import re


class ThreeBitComputer:
    class HALT(Exception):
        pass

    class INVALID_COMBO(Exception):
        pass

    class INVALID_OPCODE(Exception):
        pass

    def __init__(self, a, b, c, program):
        self.a = a
        self.b = b
        self.c = c
        self.i = 0
        self.program = program
        self.output = []

    def combo(self, operand):
        if operand >= 0 and operand <= 3:
            return operand
        elif operand == 4:
            return self.a
        elif operand == 5:
            return self.b
        elif operand == 6:
            return self.c
        else:
            raise ThreeBitComputer.INVALID_COMBO()

    def out(self, value):
        self.output.append(value)

    def get_output(self):
        return ",".join([f"{o}" for o in self.output])

    def run(self):
        while True:
            self.step()

    def step(self):
        if self.i >= len(self.program):
            raise ThreeBitComputer.HALT()

        opcode, operand = self.program[self.i : self.i + 2]

        if opcode == 0:
            # adv: a = a / 2^combo
            self.a = self.a // (2 ** self.combo(operand))
        elif opcode == 1:
            # bxl: b = b ^ op
            self.b = self.b ^ operand
        elif opcode == 2:
            # bst: b = combo % 8
            self.b = self.combo(operand) % 8
        elif opcode == 3:
            # jnz: jump to op if a != 0
            if self.a != 0:
                self.i = operand
                return
        elif opcode == 4:
            # bxc: b = b ^ c
            self.b = self.b ^ self.c
        elif opcode == 5:
            # out
            self.out(self.combo(operand) % 8)
        elif opcode == 6:
            # bdv: b = a / 2^combo
            self.b = self.a // (2 ** self.combo(operand))
        elif opcode == 7:
            # cdv: c = a / 2^combo
            self.c = self.a // (2 ** self.combo(operand))
        else:
            raise ThreeBitComputer.INVALID_OPCODE()

        self.i = self.i + 2  # except jumps


def reader(s):
    for line in s.strip().splitlines():
        if line.startswith("Register A:"):
            a = int(re.search(r"(\d+)", line).groups()[0])
        elif line.startswith("Register B:"):
            b = int(re.search(r"(\d+)", line).groups()[0])
        elif line.startswith("Register C:"):
            c = int(re.search(r"(\d+)", line).groups()[0])
        elif line.startswith("Program: "):
            p = list(map(int, line[9:].split(",")))

    return ThreeBitComputer(a, b, c, p)


def output_for(a, b, c, p):
    k = ThreeBitComputer(a, b, c, p)
    try:
        k.run()
    except ThreeBitComputer.HALT:
        return (k.get_output() + f" a={k.a} b={k.b} c={k.c}").strip()


def find_register_a(program):
    """
    Find initial value of A so that program outputs itself
    Program analysis:
      2,4     b = a % 8
      1,1     b = b ^ 1
      7,5     c = a / 2^b
      4,7     b = b ^ c
      1,4     b = b ^ 1
      0,3     a = a / 2^3
      5,5     out b
      3,0     loop until a == 0

    Program 'consumes' A 3 bits at a time as such:
     - fetch lower 3 bits
     - change some internal state
     - shift a by 3 bits
     - output
     - repeat until a = 0

    So we start looking for the values for the 3 high bits that
    produce program[-1], then the 3 next bits that produce program[-2],
    etc.
    """

    def run(a):
        k = ThreeBitComputer(a, 0, 0, program)
        try:
            k.run()
        except ThreeBitComputer.HALT:
            return k.output

    def rec(step, a):
        for v in range(8):
            new_a = (a << 3) | v
            out = run(new_a)

            if out[-step:] == program[-step:]:
                if step == len(program):
                    return new_a
                else:
                    ret = rec(step + 1, new_a)
                    if ret:
                        return ret

    return rec(1, 0)


def part1(c):
    try:
        c.run()
    except ThreeBitComputer.HALT:
        return c.get_output()


def part2(c):
    if len(c.program) == 6:
        return "n/a for test"
    return find_register_a(c.program)


run_day(17, part1, part2, reader=reader)
