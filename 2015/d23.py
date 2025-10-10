from lib import AOCDay, run
from itertools import groupby


def runprogram(p, a=0, b=0):
    regs = {"a": a, "b": b}
    i = 0
    while i < len(p):
        op, *params = p[i]
        if op == "arh":
            reg, factor, offset, jump = params
            regs[reg] = regs[reg] * factor + offset
            i += jump
        elif op == "jmp":
            (jump,) = params
            i += jump
        elif op == "jie":
            reg, jump = params
            if regs[reg] % 2 == 0:
                i += jump
            else:
                i += 1
        elif op == "jio":
            reg, jump = params
            if regs[reg] == 1:
                i += jump
            else:
                i += 1
        elif op == "inc":
            (reg,) = params
            regs[reg] += 1
            i += 1
        elif op == "tpl":
            (reg,) = params
            regs[reg] *= 3
            i += 1
        elif op == "hlf":
            (reg,) = params
            regs[reg] //= 2
            i += 1
        else:
            raise Exception(f"Invalid: {p}")

    return regs


class AOCDay23(AOCDay):
    def parse_data(self, s):
        def parse_op(i):
            try:
                return int(i)
            except ValueError:
                return i

        def parse_instr(i):
            return list(map(parse_op, i.replace(",", "").split(" ")))

        return self.simplify([parse_instr(l) for l in s.strip().splitlines()])

    def simplify(self, p):
        simplified = []

        def merge(instrs):
            factor = 1
            offset = 0
            reg = None
            cnt = 0

            for op, reg in instrs:
                if op == "inc":
                    offset += 1
                if op == "tpl":
                    factor *= 3
                    offset *= 3
                if op == "hlf":
                    factor /= 2
                    offset /= 2
                cnt += 1

            return [["arh", reg, factor, offset, cnt]] + [["noop"]] * (cnt - 1)

        # Group instructions by section of arithmetics on a register
        for reg, instrs in groupby(p, lambda i: None if i[0].startswith("j") else i[1]):
            simplified.extend(merge(instrs) if reg else instrs)

        return simplified

    def part1(self, p):
        return runprogram(p)["b"]

    def part2(self, p):
        return runprogram(p, a=1)["b"]


run(AOCDay23)
