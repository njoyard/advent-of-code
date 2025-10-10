from lib import AOCDay, run
from collections import defaultdict


def first_rcv(prog):
    regs = defaultdict(lambda: 0)
    ip = 0
    last = None

    while ip < len(prog):
        op, *p = prog[ip]

        # print(
        #     f"{' '.join(f'{a}={regs[a]}' for a in regs)} ip={ip:02d} {op} {' '.join(map(str, p))}     last={last}"
        # )

        if op in ("set", "add", "mul", "mod"):
            target, value = p
            if isinstance(value, str):
                value = regs[value]

            if op == "set":
                regs[target] = value
            elif op == "add":
                regs[target] += value
            elif op == "mul":
                regs[target] *= value
            elif op == "mod":
                regs[target] %= value
        elif op in ("snd", "rcv"):
            (value,) = p
            if isinstance(value, str):
                value = regs[value]

            if op == "snd":
                last = value
            elif op == "rcv":
                if value != 0:
                    if last is None:
                        raise Exception("nothing to recover")
                    return last
        elif op == "jgz":
            x, y = (v if isinstance(v, int) else regs[v] for v in p)
            if x > 0:
                ip += y
                continue
        else:
            raise Exception("invalid " + op)

        ip += 1


class Instance:
    def __init__(self, program, p):
        self.ip = 0
        self.program = program
        self.finished = False
        self.queue = []
        self.regs = defaultdict(lambda: 0)
        self.regs["p"] = p
        self.sent = 0

    def run(self, other):
        while 0 <= self.ip < len(self.program):
            op, *p = self.program[self.ip]

            if op in ("set", "add", "mul", "mod"):
                target, value = p
                if isinstance(value, str):
                    value = self.regs[value]

                if op == "set":
                    self.regs[target] = value
                elif op == "add":
                    self.regs[target] += value
                elif op == "mul":
                    self.regs[target] *= value
                elif op == "mod":
                    self.regs[target] %= value
            elif op == "snd":
                (value,) = p
                if isinstance(value, str):
                    value = self.regs[value]
                other.queue.append(value)
                self.sent += 1
            elif op == "rcv":
                if self.queue:
                    (target,) = p
                    self.regs[target], *self.queue = self.queue
                else:
                    return
            elif op == "jgz":
                x, y = (v if isinstance(v, int) else self.regs[v] for v in p)
                if x > 0:
                    self.ip += y
                    continue
            else:
                raise Exception("invalid " + op)

            self.ip += 1
        self.finished = True


def run_sync(program):
    a = Instance(program, 0)
    b = Instance(program, 1)
    while not a.finished or not b.finished:
        a.run(b)
        b.run(a)

        if not a.queue and not b.queue:
            break
    return b.sent


class AOCDay18(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "set a 1",
                        "add a 2",
                        "mul a a",
                        "mod a 5",
                        "snd a",
                        "set a 0",
                        "rcv a",
                        "jgz a -1",
                        "set a 1",
                        "jgz a -2",
                    ]
                ),
                4,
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
            return list(map(parse_op, i.replace(",", "").split(" ")))

        return [parse_instr(l) for l in s.strip().splitlines()]

    def part1(self, prog):
        return first_rcv(prog)

    def part2(self, prog):
        return run_sync(prog)


run(AOCDay18)
