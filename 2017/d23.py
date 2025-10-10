from lib import AOCDay, run
from collections import defaultdict
import math


def execute(prog):
    regs = defaultdict(lambda: 0)
    ip = 0
    muls = 0

    while ip < len(prog):
        op, *p = prog[ip]

        # print(
        #     f"{' '.join(f'{a}={regs[a]}' for a in regs)} ip={ip:02d} {op} {' '.join(map(str, p))}     last={last}"
        # )

        if op in ("set", "add", "sub", "mul", "mod"):
            target, value = p
            if isinstance(value, str):
                value = regs[value]

            if op == "set":
                regs[target] = value
            elif op == "add":
                regs[target] += value
            elif op == "sub":
                regs[target] -= value
            elif op == "mul":
                regs[target] *= value
                muls += 1
            elif op == "mod":
                regs[target] %= value
        elif op in ("jgz", "jnz"):
            x, y = (v if isinstance(v, int) else regs[v] for v in p)
            if (op == "jgz" and x > 0) or (op == "jnz" and x != 0):
                ip += y
                continue
        else:
            raise Exception("invalid " + op)

        ip += 1

    return muls


def execute_nodebug(prog):
    regs = defaultdict(lambda: 0)
    regs["a"] = 1
    ip = 0

    while ip < len(prog):
        op, *p = prog[ip]

        # print(
        #     f"{' '.join(f'{a}={regs[a]}' for a in regs)} ip={ip:02d} {op} {' '.join(map(str, p))}     last={last}"
        # )

        if op in ("set", "add", "sub", "mul", "mod"):
            target, value = p
            if isinstance(value, str):
                value = regs[value]

            if op == "set":
                regs[target] = value
            elif op == "add":
                regs[target] += value
            elif op == "sub":
                regs[target] -= value
            elif op == "mul":
                regs[target] *= value
            elif op == "mod":
                regs[target] %= value
        elif op in ("jgz", "jnz"):
            x, y = (v if isinstance(v, int) else regs[v] for v in p)
            if (op == "jgz" and x > 0) or (op == "jnz" and x != 0):
                ip += y
                continue
        else:
            raise Exception("invalid " + op)

        ip += 1

    return regs["h"]


class AOCDay23(AOCDay):

    def parse_data(self, s):
        def parse_op(i):
            try:
                return int(i)
            except ValueError:
                return i

        def parse_instr(i):
            return list(map(parse_op, i.replace(",", "").split(" ")))

        return [parse_instr(l) for l in s.strip().splitlines()]

    def part1(self, program):
        return execute(program)

    def part2(self, program):
        """
        Below is a rewrite of the program in python, without optimization
        - a is omitted (when a is 0 it uses lower values for the outer range)
        - b is 'cur' (initialized to 108400)
        - c is the last value in the outer range
        - d, e are still in the rewrite
        - f is found but inverted (f=1 == found=False, f=0 == found=True)
        - g is used as a temp value to check if x = y (set g x, sub g y, jnz g ...)
        - h is count

            count = 0
            for cur in range(108400, 125400 + 1, 17):
                found = False
                for d in range(2, cur + 1):
                    for e in range(2, cur + 1):
                        if d * e == cur:
                            found = True
                if found:
                    count = count + 1

        It counts non-primes in the outer range in a very inefficient manner, by comparing
        each number in the range to all products of numbers lower or equal to it

        Below is a more efficient reimplementation
        """

        def isprime(n):
            for i in range(2, int(math.sqrt(n)) + 1):
                if n % i == 0:
                    return False
            return True

        return sum(1 for i in range(108400, 125400 + 1, 17) if not isprime(i))


run(AOCDay23)
