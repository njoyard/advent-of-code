from lib import run, AOCDay


def runprogram(program, a=0, b=0, c=0, d=0, day=None, patches={}):
    registers = {"a": a, "b": b, "c": c, "d": d}

    for i, p in patches.items():
        program[i] = p

    i = 0
    outs = 0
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
        elif instr[0] == "out":
            outs += 1
            print(
                "out: "
                + str(instr[1] if isinstance(instr[1], int) else registers[instr[1]])
            )
        else:
            exc = "Invalid: " + " ".join(map(str, instr))

        if exc:
            raise Exception(exc)

        i += 1
    return registers["a"]


class AOCDay25(AOCDay):
    """
    a = input
    d = input + 14 * 182
    b = 0
    c = 0
                    00 cpy a d
                    01 cpy 14 c
                :init_repeat_C_times
                    02 cpy 182 b                            b = 182
                :init_add_B_to_D
                    03 inc d                                d++
                    04 dec b                                b--
                    05 jnz b :init_add_B_to_D               goto :init_add_B_to_D if b != 0
                    06 dec c                                c--
                    07 jnz c :init_repeat_C_times           goto :init_repeat_C_times if c != 0


    :main_loop
        08 cpy d a              a = input + 14 * 182 (d never touched after this point)
    :inner_loop
        09 noop

    a = (input + 14 * 182) // 2
    c = 2 - (input + 14 * 182) % 2    (2 if even, 1 if odd)
    b = 0

                    10 cpy a b              b = a
                    11 cpy 0 a              a = 0
                :divide_loop
                    12 cpy 2 c              c = 2
                :6
                    13 jnz b :7             goto :7 if b != 0
                    14 jnz 1 :8             goto :8
                :7
                    15 dec b                b--
                    16 dec c                c--
                    17 jnz c :6             goto :6 if c != 0
                    18 inc a                a++
                    19 jnz 1 :divide_loop   goto :divide_loop

    b = (input + 14 * 182) % 2       (b = 2 - c)
                :8
                    20 cpy 2 b              ; b=2
                :9
                    21 jnz c :A
                    22 jnz 1 :B
                :A
                    23 dec b
                    24 dec c
                    25 jnz 1 :9

    :B
        26 noop
        27 out b
        28 jnz a :inner_loop
        29 jnz 1 :main_loop

    summary:
        data = input + 14*182
        while data > 0:
            output data % 2
            data = data // 2

        basically output all bits from input + 14*182 in a loop

        14*182 = 100111110100
        goal     101010101010 = 2730
        so we add 182

    """

    def parse_data(self, s):
        def parse_op(i):
            try:
                return int(i)
            except ValueError:
                return i

        def parse_instr(i):
            return list(map(parse_op, i.split(" ")))

        return [parse_instr(l) for l in s.strip().splitlines()]

    def part1(self, program):
        # runprogram(program, a=182)
        return 182  # solved by hand, see comment above


run(AOCDay25)
