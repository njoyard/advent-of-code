from lib import AOCDay, run, Intcode


class AOCDay21(AOCDay):
    def parse_data(self, s):
        return list(map(int, s.strip().split(",")))

    def part1(self, p):
        """
        T = temp
        J = jump register
        A, B, C, D = ground present 1, 2, 3, 4 tiles away
        if we jump, we will land 4 tiles away

        NOT A J
        NOT B T
        OR T J
        NOT C T
        OR T J
        AND D J
        """
        ic = Intcode(p)
        out = ic.run(
            input="\n".join(
                ["NOT A J", "NOT B T", "OR T J", "NOT C T", "OR T J", "AND D J", "WALK"]
            )
            + "\n"
        )

        text = "".join(chr(i) for i in out[:-1])
        print(text)
        return out[-1]

    def part2(self, p):
        """
        T = temp
        J = jump register
        A, B, C, D, E, F, G, H, I = ground present 1 .. 9 tiles away
        if we jump, we will land 4 tiles away

        // jump if hole in B or C
        NOT B J
        NOT C T
        OR T J
        // and ground in D
        AND D J
        // and either ground in H (so we can jump again) or hole in A (so we have to jump immediately)
        AND H J
        NOT A T
        OR T J
        RUN

        """
        ic = Intcode(p)
        out = ic.run(
            input="\n".join(
                [
                    "NOT B J",
                    "NOT C T",
                    "OR T J",
                    "AND D J",
                    "AND H J",
                    "NOT A T",
                    "OR T J ",
                    "RUN",
                ]
            )
            + "\n"
        )

        tout = out[:-1] if out[-1] > 255 else out

        text = "".join(chr(i) for i in tout)
        print(text)
        return out[-1]


run(AOCDay21)
