from lib import AOCDay, run, Intcode
from collections import deque


def network(count, program):
    machines = {i: Intcode(program) for i in range(count)}
    inqueues = {i: deque([i]) for i in range(count)}
    outqueues = {i: deque([]) for i in range(count)}

    cur = 0
    while True:
        m = machines[cur]
        iq = inqueues[cur]
        oq = outqueues[cur]

        m.input = lambda: iq.popleft() if len(iq) else -1
        m.output = lambda v: oq.append(v)

        m.step()

        while len(oq) >= 3:
            dest = oq.popleft()
            x = oq.popleft()
            y = oq.popleft()

            if dest == 255:
                return y

            inqueues[dest].extend([x, y])

        cur = (cur + 1) % count


def network_nat(count, program):
    machines = {i: Intcode(program) for i in range(count)}
    inqueues = {i: deque([i]) for i in range(count)}
    outqueues = {i: deque([]) for i in range(count)}

    sent = 0
    nat = []
    last = None

    def machine_input(i):
        if len(inqueues[i]):
            return inqueues[i].popleft()
        return -1

    def machine_output(i, v):
        nonlocal sent, nat
        oq = outqueues[i]
        sent += 1
        oq.append(v)
        while len(oq) >= 3:
            dest = oq.popleft()
            x = oq.popleft()
            y = oq.popleft()

            if dest == 255:
                nat = [x, y]
            else:
                inqueues[dest].extend([x, y])

    for i in range(count):
        machines[i].input = lambda: machine_input(i)
        machines[i].output = lambda v: machine_output(i, v)

    while True:
        sent = 0

        for i in range(count):
            machines[i].step()

        if sent == 0 and all(len(q) == 0 for q in inqueues.values()) and nat:
            if nat[1] == last:
                return last
            last = nat[1]
            inqueues[0].extend(nat)
            nat = []


class AOCDay23(AOCDay):
    def parse_data(self, s):
        return list(map(int, s.strip().split(",")))

    def part1(self, p):
        return network(50, p)

    def part2(self, p):
        return network_nat(50, p)


run(AOCDay23)
