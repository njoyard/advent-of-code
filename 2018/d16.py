from lib import AOCDay, run
import re


OPCODES = {
    "addr": lambda v, a, b, c: v.set(c, v.get(a) + v.get(b)),
    "addi": lambda v, a, b, c: v.set(c, v.get(a) + b),
    "mulr": lambda v, a, b, c: v.set(c, v.get(a) * v.get(b)),
    "muli": lambda v, a, b, c: v.set(c, v.get(a) * b),
    "banr": lambda v, a, b, c: v.set(c, v.get(a) & v.get(b)),
    "bani": lambda v, a, b, c: v.set(c, v.get(a) & b),
    "borr": lambda v, a, b, c: v.set(c, v.get(a) | v.get(b)),
    "bori": lambda v, a, b, c: v.set(c, v.get(a) | b),
    "setr": lambda v, a, b, c: v.set(c, v.get(a)),
    "seti": lambda v, a, b, c: v.set(c, a),
    "gtir": lambda v, a, b, c: v.set(c, 1 if a > v.get(b) else 0),
    "gtri": lambda v, a, b, c: v.set(c, 1 if v.get(a) > b else 0),
    "gtrr": lambda v, a, b, c: v.set(c, 1 if v.get(a) > v.get(b) else 0),
    "eqir": lambda v, a, b, c: v.set(c, 1 if a == v.get(b) else 0),
    "eqri": lambda v, a, b, c: v.set(c, 1 if v.get(a) == b else 0),
    "eqrr": lambda v, a, b, c: v.set(c, 1 if v.get(a) == v.get(b) else 0),
}


class VM:
    def __init__(self, registers=[0, 0, 0, 0]):
        self.registers = list(registers)

    def get(self, index):
        return self.registers[index]

    def set(self, index, value):
        self.registers[index] = value

    def exec(self, op, a, b, c):
        OPCODES[op](self, a, b, c)


def count_samples_ge3(samples):
    count = 0
    for before, op, after in samples:
        opcode, *params = op
        valid = 0
        for op in OPCODES:
            vm = VM(before)
            vm.exec(op, *params)
            if tuple(vm.registers) == after:
                valid += 1
                if valid >= 3:
                    count += 1
                    break

    return count


def find_opcodes(samples):
    candidates = {k: set(OPCODES.keys()) for k in set(s[1][0] for s in samples)}

    for before, op, after in samples:
        opcode, *params = op
        for candidate in list(candidates[opcode]):
            vm = VM(before)
            vm.exec(candidate, *params)
            if tuple(vm.registers) != after:
                candidates[opcode].remove(candidate)

    found = {}

    while len(candidates):
        one_candidate = [k for k in candidates if len(candidates[k]) == 1]

        for k in one_candidate:
            op = candidates[k].pop()
            del candidates[k]
            found[k] = op
            for c in candidates:
                candidates[c] -= {op}

    return found


def execute(ops, opcode_map):
    vm = VM()

    for op in ops:
        opcode, *params = op
        vm.exec(opcode_map[opcode], *params)

    return vm.registers[0]


class AOCDay15(AOCDay):
    def parse_data(self, s):
        before = op = after = None
        samples = []
        ops = []

        for l in s.strip().splitlines():
            if l == "":
                if before and op and after:
                    samples.append((before, op, after))
                    before = op = after = None
            elif l[0] == "B":
                before = tuple(map(int, re.findall(r"\d+", l)))
            elif l[0] == "A":
                after = tuple(map(int, re.findall(r"\d+", l)))
            else:
                if op:
                    ops.append(op)
                op = tuple(map(int, re.findall(r"\d+", l)))

        if op:
            ops.append(op)

        return samples, ops

    def part1(self, data):
        samples, _ = data
        return count_samples_ge3(samples)

    def part2(self, data):
        samples, ops = data
        opcode_map = find_opcodes(samples)
        return execute(ops, opcode_map)


run(AOCDay15)
