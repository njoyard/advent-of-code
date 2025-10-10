from collections import namedtuple

IntcodeOp = namedtuple("IntcodeOp", "num name params compute")

MODE_POS = 0
MODE_IMM = 1
MODE_REL = 2


class IntcodeParam:
    def __init__(self, raw, mode):
        self.raw = raw
        self.mode = mode

    def get(self, ic):
        if self.mode == MODE_IMM:
            return self.raw
        elif self.mode == MODE_POS:
            return ic.get_mem(self.raw)
        elif self.mode == MODE_REL:
            return ic.get_mem(ic.rb + self.raw)
        else:
            raise Intcode.InvalidOpmode()

    def set(self, ic, value):
        if self.mode == MODE_POS:
            ic.set_mem(self.raw, value)
        elif self.mode == MODE_REL:
            ic.set_mem(ic.rb + self.raw, value)
        else:
            raise Intcode.InvalidOpmode()

    def __str__(self):
        if self.mode == MODE_POS:
            return f"@{self.raw}"
        if self.mode == MODE_IMM:
            return f"={self.raw}"
        if self.mode == MODE_REL:
            return f"rb{'+' if self.raw >= 0 else ''}{self.raw}"
        raise Intcode.InvalidOpmode()


OPS = {
    1: IntcodeOp(1, "add", 3, lambda ic, a, b, c: c.set(ic, a.get(ic) + b.get(ic))),
    2: IntcodeOp(2, "mul", 3, lambda ic, a, b, c: c.set(ic, a.get(ic) * b.get(ic))),
    3: IntcodeOp(3, "in", 1, lambda ic, a: a.set(ic, ic.get_input())),
    4: IntcodeOp(4, "out", 1, lambda ic, a: ic.set_output(a.get(ic))),
    5: IntcodeOp(5, "jnz", 2, lambda ic, a, b: ic.jump_if(a.get(ic) != 0, b.get(ic))),
    6: IntcodeOp(6, "jz", 2, lambda ic, a, b: ic.jump_if(a.get(ic) == 0, b.get(ic))),
    7: IntcodeOp(
        7, "lt", 3, lambda ic, a, b, c: c.set(ic, 1 if a.get(ic) < b.get(ic) else 0)
    ),
    8: IntcodeOp(
        8, "eq", 3, lambda ic, a, b, c: c.set(ic, 1 if a.get(ic) == b.get(ic) else 0)
    ),
    9: IntcodeOp(9, "arb", 1, lambda ic, a: ic.adj_rb(a.get(ic))),
    99: IntcodeOp(99, "hlt", 0, lambda ic: ic.halt()),
}


class Intcode:
    class IntcodeException(Exception):
        pass

    class Halt(IntcodeException):
        pass

    class InvalidOpcode(IntcodeException):
        pass

    class InvalidOpmode(IntcodeException):
        pass

    class NoInput(IntcodeException):
        pass

    def __init__(self, program):
        self.mem = list(program)
        self.ip = 0
        self.rb = 0
        self.input = lambda: None
        self.output = lambda x: None
        self.executed = set()

    def get_mem(self, addr):
        if addr >= len(self.mem):
            self.mem += [0] * (addr - len(self.mem) + 1)

        return self.mem[addr]

    def get_mem_range(self, start, end):
        if end > len(self.mem):
            self.mem += [0] * (end - len(self.mem))

        return self.mem[start:end]

    def set_mem(self, addr, value):
        if addr >= len(self.mem):
            self.mem += [0] * (addr - len(self.mem) + 1)

        self.mem[addr] = value

    def jump_if(self, cond, target):
        if cond:
            self.ip = target
            return True

    def adj_rb(self, value):
        self.rb += value

    def halt(self):
        raise Intcode.Halt()

    def step(self):
        ip = self.ip
        raw_opcode = self.get_mem(self.ip)

        opcode = raw_opcode % 100
        if opcode not in OPS:
            raise Intcode.InvalidOpcode()

        op = OPS[opcode]
        params = [
            IntcodeParam(v, m)
            for v, m in zip(
                self.get_mem_range(self.ip + 1, self.ip + 1 + op.params),
                reversed([int(i) for i in str(raw_opcode // 100).zfill(op.params)]),
            )
        ]

        jumped = op.compute(self, *params)
        self.executed.add(ip)

        if not jumped:
            self.ip += 1 + op.params

    def save(self):
        return (list(self.mem), self.ip)

    def restore(self, state):
        mem, ip = state

        self.mem = list(mem)
        self.ip = ip

    def get_input(self):
        data = self.input()
        if data is not None:
            return data

        raise Intcode.NoInput()

    def set_output(self, value):
        self.output(value)

    def dump(self, generate=False, executed_only=False):
        skip = 0
        for ip in range(len(self.mem)):
            if skip > 0:
                skip -= 1
                continue

            skip = 0
            value = self.get_mem(ip)
            try:
                if not executed_only or ip in self.executed:
                    opcode = value % 100
                    op = OPS[opcode]
                    params = [
                        IntcodeParam(v, m)
                        for v, m in zip(
                            self.get_mem_range(ip + 1, ip + 1 + op.params),
                            reversed(
                                [int(i) for i in str(value // 100).zfill(op.params)]
                            ),
                        )
                    ]

                    dump = f"{op.name.upper():5s} " + " ".join(str(p) for p in params)

                    if (
                        op.name == "jnz"
                        and params[0].mode == MODE_IMM
                        and params[0].raw != 0
                    ):
                        dump = f"J {str(p[1])}           ({dump})"
                    elif (
                        op.name == "jz"
                        and params[0].mode == MODE_IMM
                        and params[0].raw == 0
                    ):
                        dump = f"J {str(p[1])}           ({dump})"

                    if executed_only:
                        skip = op.params
                else:
                    dump = ""
            except:
                dump = ""

            char = ""
            if value == 10:
                char = "CR"
            if ord(" ") <= value <= 127:
                char = f"'{chr(value)}'"

            line = f"{ip:05d}: {value:16d} {char:4s} {dump}"

            if generate:
                yield line
            else:
                print(line)

    def run(self, input=None, output=None, ascii=False):
        if isinstance(input, str):
            input = [ord(c) for c in input]

        if isinstance(input, int):
            input = [input]

        if isinstance(input, list):
            l = iter(input)
            input = lambda: next(l)

        if input:
            self.input = input

        try:
            out = []
            self.output = output or (lambda v: out.append(v))
            while True:
                self.step()
        except Intcode.Halt:
            if ascii:
                return "".join(chr(o) for o in out)
            if len(out) == 1:
                return out[0]
            return out

    def repl(self, commands=[], handler=None):
        """
        Run a REPL on ascii intcode program

        Will echo output and ask for commands interactively, sending them to the program with a
        trailing newline.

        In addition to what the program expects, the following commands are supported:
            *halt: halts the machine
            *dump: dumps memory into file 'dump', trying to decode instructions everywhere
            *edump: dumps memory into file 'dump', only decoding executed addresses

        If 'commands' is provided, its content will be sent as if input by the user, each item
        with an appended trailing newline. *-commands are supported in there.

        If 'handler' is provided, it will be called whenever the program asks for input and any
        pending input in 'commands' is exhausted. The handler will receive all the output generated
        since the last input was sent, and should return the next command, to which a newline will
        be appended. If the handler ever returns None, the REPL will fall back to user input and
        never call the handler again. Output generated while the handler is active (ie. until it
        returns None) will not be echoed, but the handler can print it if needed.

        If the machine ever halts, the REPL will dump memory (as with the '*edump' command) and
        return all the output generated since the last input was sent.
        """
        pending = []
        out_since_input = ""

        def do_input():
            nonlocal pending, commands, out_since_input, handler
            if not pending:
                s = None

                if commands:
                    s, *commands = commands
                elif handler:
                    s = handler(out_since_input)

                if not s:
                    print(out_since_input)
                    handler = None
                    s = input()

                if s == "*dump":
                    with open("dump", "w") as f:
                        for line in self.dump(generate=True):
                            f.write(line + "\n")
                    print("Intcode memory dumped")
                    return do_input()

                if s == "*edump":
                    with open("dump", "w") as f:
                        for line in self.dump(generate=True, executed_only=True):
                            f.write(line + "\n")
                    print("Intcode memory dumped (only decoded executed parts)")
                    return do_input()

                if s == "*halt":
                    raise Intcode.Halt()
                else:
                    pending = [ord(c) for c in s] + [10]
                    out_since_input = ""

            if len(pending):
                c, *pending = pending
                return c

        def do_output(v):
            nonlocal out_since_input, handler
            out_since_input += chr(v)
            if not handler:
                print(chr(v), end="", flush=True)

        self.input = lambda: do_input()
        self.output = lambda v: do_output(v)

        try:
            while True:
                self.step()
        except Intcode.Halt:
            with open("dump", "w") as f:
                for line in self.dump(generate=True, executed_only=True):
                    f.write(line + "\n")
            print("Intcode memory dumped (only decoded executed parts)")
            return out_since_input
