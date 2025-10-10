from lib import AOCDay, run
import math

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
    def __init__(self, registers=[0, 0, 0, 0, 0, 0]):
        self.registers = list(registers)

    def get(self, index):
        return self.registers[index]

    def set(self, index, value):
        self.registers[index] = value

    def exec(self, op, a, b, c):
        OPCODES[op](self, a, b, c)

    def run(self, program, ip_index):
        ip = 0
        while 0 <= ip < len(program):
            self.set(ip_index, ip)
            self.exec(*program[ip])
            ip = self.get(ip_index)
            ip += 1

    @staticmethod
    def analyze(program, ip, registers="ABCDEF"):
        sops = {"add": "+", "mul": "*", "ban": "&", "bor": "|"}
        dops = {"eq": "==", "gt": ">"}

        r = list("ABCDEF")
        r[ip] = "I"

        addr = 0
        for op, a, b, c in program:
            target = r[c]

            if op == "seti":
                value = a
            elif op == "setr":
                value = f"{r[a]}"
                if value == "I":
                    value = addr
            else:
                if op[:3] in sops:
                    o = sops[op[:3]]
                    m = op[3]
                    left = r[a]
                    right = b if m == "i" else r[b]
                else:
                    o = dops[op[:2]]
                    ml, mr = list(op[2:])
                    left = a if ml == "i" else r[a]
                    right = b if mr == "i" else r[b]

                if left == "I":
                    left = addr
                if right == "I":
                    right = addr

                value = f"{left} {o} {right}"

                if isinstance(left, int) and isinstance(right, int):
                    value = eval(value)

            if target == "I":
                value = (value + 1) if isinstance(value, int) else f"{value} + 1"
                s = f"goto {value}"
            else:
                s = f"{target} = {value}"

            print(f"{addr:02d}: {s:16s} ; {op} {a} {b} {c}")
            addr += 1


class AOCDay19(AOCDay):
    def parse_data(self, s):
        ip = None
        prog = []

        for l in s.strip().splitlines():
            if l.startswith("#ip "):
                ip = int(l[4:])
            else:
                op, *params = l.split(" ")
                prog.append((op, *map(int, params)))

        return prog, ip

    def part1(self, data):
        vm = VM()
        vm.run(*data)
        return vm.get(0)

    def part2(self, data):
        """
        VM.analyze(*data) gives:

        @START
          00: goto 17          ; addi 3 16 3      goto INIT

        @MAIN
          01: C = 1            ; seti 1 3 2

        @LOOP1
          02: F = 1            ; seti 1 0 5

        @LOOP2
          03: B = C * F        ; mulr 2 5 1

          04: B = B == E       ; eqrr 1 4 1       /- if B == E
          05: goto B + 5 + 1   ; addr 1 3 3       |     A = C + A
          06: goto 8           ; addi 3 1 3       |
          07: A = C + A        ; addr 2 0 0       +----

          08: F = F + 1        ; addi 5 1 5

          09: B = F > E        ; gtrr 5 4 1       /- if F <= E
          10: goto 10 + B + 1  ; addr 3 1 3       |     goto LOOP2
          11: goto 3           ; seti 2 2 3       +----

          12: C = C + 1        ; addi 2 1 2

          13: B = C > E        ; gtrr 2 4 1       /- if C > E goto HALT
          14: goto B + 14 + 1  ; addr 1 3 3       |  else goto LOOP1
          15: goto 2           ; seti 1 1 3       |
          16: goto 257         ; mulr 3 3 3       +----

        @INIT
          17: E = E + 2        ; addi 4 2 4       /- E = 11 * 19 * ((E + 2)**2)
          18: E = E * E        ; mulr 4 4 4       |
          19: E = 19 * E       ; mulr 3 4 4       |
          20: E = E * 11       ; muli 4 11 4      +----

          21: B = B + 4        ; addi 1 4 1       /- B = ((B + 4) * 22) + 2
          22: B = B * 22       ; mulr 1 3 1       |
          23: B = B + 2        ; addi 1 2 1       +----

          24: E = E + B        ; addr 4 1 4
          25: goto 25 + A + 1  ; addr 3 0 3       /- if A == 0 goto MAIN
          26: goto 1           ; seti 0 2 3       +----

          27: B = 27           ; setr 3 6 1       /- E = E + 10550400
          28: B = B * 28       ; mulr 1 3 1       |
          29: B = 29 + B       ; addr 3 1 1       |
          30: B = 30 * B       ; mulr 3 1 1       |
          31: B = B * 14       ; muli 1 14 1      |
          32: B = B * 32       ; mulr 1 3 1       |
          33: E = E + B        ; addr 4 1 4       +----
          34: A = 0            ; seti 0 6 0       A = 0
          35: goto 1           ; seti 0 9 3       goto MAIN

        @HALT

        ---

        Program rewrite:

            E = 90 + 836 + (10550400 if A else 0)
            A = 0
            for C in range(1, E):
                for F in range(1, E)
                    B = C * F
                    if B == E:
                        A += C

        This searches for all divisors of E and sums them in A.
        """

        divisors = set()
        E = 10551326
        for i in range(1, int(math.sqrt(E)) + 1):
            if E % i == 0:
                divisors.add(i)
                divisors.add(E // i)
        return sum(divisors)


run(AOCDay19)
