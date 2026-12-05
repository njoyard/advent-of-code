from lib import AOCDay, run


def button(s):
    if s == "oct":
        return lambda v: int(oct(v)[2:])
    elif s == "bksp":
        return lambda v: int(str(v)[:-1]) if v > 9 else 0
    else:
        match list(s):
            case [a]:
                return lambda v: int(f"{v}{a}")
            case ["*", a]:
                return lambda v: v * int(a)
            case ["/", a]:
                return lambda v: v // int(a)
            case [a, "-", ">", b]:
                return lambda v: int(str(v).replace(str(a), str(b)))

    raise ValueError(f"Invalid button string: {s}")


class Microwave:
    def __init__(self, input):
        self.buttons = [button(i.strip("[]")) for i in input.strip().split(" ")]

    def values_with_three_presses(self):
        values = set()

        for b1 in self.buttons:
            values.add(b1(0))
            for b2 in self.buttons:
                values.add(b1(b2(0)))
                for b3 in self.buttons:
                    values.add(b1(b2(b3(0))))

        return values

    def all_values(self):
        frontier = set([0])
        closed = set()

        while len(frontier):
            v = frontier.pop()
            closed.add(v)

            values = set(
                w
                for w in set(b(v) for b in self.buttons)
                if w <= 9999 and w not in closed
            )

            frontier.update(values)

        return closed


class AOCDay5(AOCDay):
    def tests(self):
        return [
            (
                "[9] [*9] [/2] [1->9] [oct] [bksp]",
                4268,
                35332647,
            )
        ]

    def parse_data(self, s):
        return Microwave(s)

    def part1(self, m):
        return sum(m.values_with_three_presses())

    def part2(self, m):
        return sum(m.all_values())


run(AOCDay5)
