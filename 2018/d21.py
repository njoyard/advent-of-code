from lib import AOCDay, run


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

    def run(self, program, ip_index, hook=lambda i, r: False):
        ip = 0
        while 0 <= ip < len(program):
            self.set(ip_index, ip)
            if hook(ip, self.registers):
                break
            self.exec(*program[ip])
            ip = self.get(ip_index)
            ip += 1

    @staticmethod
    def analyze(program, ip, registers=6):
        sops = {"add": "+", "mul": "*", "ban": "&", "bor": "|"}
        dops = {"eq": "==", "gt": ">"}
        cmp = list(dops.values())

        r = [chr(ord("A") + i) for i in range(registers)]
        r[ip] = "IP"

        addr = 0
        analyze = {}
        jumptargets = set()

        for op, a, b, c in program:
            target = r[c]

            if op == "seti":
                value = a
            elif op == "setr":
                value = f"{r[a]}"
                if value == "IP":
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

                if left == "IP":
                    left = addr
                if right == "IP":
                    right = addr

                value = (left, o, right)

                if isinstance(left, int) and isinstance(right, int):
                    value = eval(f"{left} {o} {right}")

            compare = False
            if target == "IP":
                if isinstance(value, int):
                    value += 1

                    if value >= len(program):
                        value = "HALT"
                    else:
                        jumptargets.add(value)
                elif isinstance(value, tuple):
                    left, o, right = value
                    if isinstance(left, int):
                        right, left = left + 1, right
                    elif isinstance(right, int):
                        right += 1

                    value = f"{left} {o} {right}"

                    if addr - 1 in analyze:
                        prev = analyze[addr - 1]
                        if (
                            prev["target"] == left
                            and prev["compare"]
                            and isinstance(right, int)
                        ):
                            jumptargets.add(right)
                            plusone = right + 1
                            if plusone >= len(program):
                                plusone = "HALT"
                            else:
                                jumptargets.add(plusone)
                            value = f"{left} ? {plusone} : {right}"

                else:
                    value += " + 1"
                s = f"goto {value}"
            else:
                if isinstance(value, tuple):
                    left, o, right = value
                    compare = o in [">", "=="]
                    if isinstance(left, int):
                        right, left = left, right
                        if o == ">":
                            o = "<"
                    value = f"{left} {o} {right}"

                s = f"{target} = {value}"

            analyze[addr] = {
                "decoded": s,
                "compare": compare,
                "target": target,
                "value": value,
                "instr": f"{op} {a} {b} {c}",
            }

            addr += 1

        print("J IP  Decoded                    Raw")
        print("------------------------------------------")

        for addr, data in analyze.items():
            j = "@" if addr in jumptargets else " "
            print(f"{j} {addr:02d}: {data['decoded']:24s} ; {data['instr']}")


class AOCDay21(AOCDay):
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

    def part1(self, d):
        """
        VM.analyze(*d) gives the following instructions related to A:

            28: F = B == A       ; eqrr 1 0 5               /- if B == A goto 31 (past program end)
            29: goto F + 29 + 1  ; addr 5 4 4               |  else goto 6
            30: goto 6           ; seti 5 7 4               +----

        Nothing else touches A. We need to figure which value B has when first reaching 28.
        """

        vm = VM()
        vm.run(*d, hook=lambda ip, r: ip == 28)
        return vm.registers[1]

    def part2(self, d):
        """
        Full VM.analyze(*d) output:

            @START
                00: B = 123                  ; seti 123 0 1        B = 00000000 01111011

            @CHECK
                01: B = B & 456              ; bani 1 456 1        /- infinite loop if B does not match _______0 01__1___
                02: B = B == 72              ; eqri 1 72 1         |
                03: goto B ? 5 : 4           ; addr 1 4 4          |
                04: goto 1                   ; seti 0 0 4          +---

            @MAIN
                05: B = 0                    ; seti 0 7 1           B = 0

            @LOOP1
                06: C = B | 65536            ; bori 1 65536 2       C = B with bit 17 set
                07: B = 8725355              ; seti 8725355 6 1     B = 10000101 00100011 01101011

            @LOOP2
                08: F = C & 255              ; bani 2 255 5        /- B = 24lowbitsof(65899 * 24lowbitsof(B + 8lowbitsof(B)))
                09: B = B + F                ; addr 1 5 1          |
                10: B = B & 16777215         ; bani 1 16777215 1   |
                11: B = B * 65899            ; muli 1 65899 1      |
                12: B = B & 16777215         ; bani 1 16777215 1   +----

                13: F = C < 256              ; gtir 256 2 5        /- if C < 256
                14: goto F ? 16 : 15         ; addr 5 4 4          |      break to @ENDCHECK
                15: goto 17                  ; addi 4 1 4          |
                16: goto 28                  ; seti 27 8 4         +---

                17: F = 0                    ; seti 0 0 5          F = 0

            @LOOP3
                18: D = F + 1                ; addi 5 1 3          D = (F + 1) << 8
                19: D = D * 256              ; muli 3 256 3
                20: D = D > C                ; gtrr 3 2 3          /- if D > C
                21: goto D ? 23 : 22         ; addr 3 4 4          |      C = F
                22: goto 24                  ; addi 4 1 4          |      goto LOOP2
                23: goto 26                  ; seti 25 1 4         |  else
                24: F = F + 1                ; addi 5 1 5          |      F += 1
                25: goto 18                  ; seti 17 9 4         |      goto LOOP3
                26: C = F                    ; setr 5 1 2          |
                27: goto 8                   ; seti 7 6 4          +---

            @ENDCHECK
                28: F = B == A               ; eqrr 1 0 5          /- if B == A HALT
                29: goto F ? HALT : 30       ; addr 5 4 4          |  else goto LOOP1
                30: goto 6                   ; seti 5 7 4          +---

        """

        def generate_values():
            """
            rewrite from @MAIN
            some kind of pseudorandom generator clamped to 24 bit
            the big winner in speed is reducing loop3 to c = c >> 8
            replaced comparison A == B with yield B to output all values
            """
            B = 0
            while True:  # @LOOP1
                C = B | 65536
                B = 8725355
                while True:  # @LOOP2
                    B = (((B + (C & 255)) & 16777215) * 65899) & 16777215
                    if C < 256:
                        break
                    C = C >> 8  # @LOOP3
                yield B

        # we're looking for the longest execution time
        # that is the last value generated before the generator cycles
        seen = set()
        prev = None
        count = 0
        for v in generate_values():
            count += 1
            self.progress_text(f"{count} values generated so far...")
            if v in seen:
                return prev
            prev = v
            seen.add(v)


run(AOCDay21)
