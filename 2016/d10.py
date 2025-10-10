from lib import run, AOCDay
import re


class Bot:
    def __init__(self, factory, instr):
        self.factory = factory
        self.values = []
        num, self.tl, dl, self.th, dh = re.match(
            r"bot (\d+) gives low to (bot|output) (\d+) and high to (bot|output) (\d+)",
            instr,
        ).groups()

        self.num = int(num)
        self.dl = int(dl)
        self.dh = int(dh)

    def receive(self, value):
        self.values.append(value)
        if len(self.values) == 2:
            low, high = sorted(self.values)

            if (low, high) in self.factory.watch:
                self.factory.watch[(low, high)] = self.num

            self.values = []
            self.factory.give(low, self.tl, self.dl)
            self.factory.give(high, self.th, self.dh)


class Factory:
    def __init__(self, watch=[]):
        self.bots = {}
        self.outputs = {}
        self.watch = {k: None for k in watch}

    def give(self, value, typ, number):
        if typ == "output":
            self.outputs[number] = value
        else:
            self.bots[number].receive(value)

    def execute(self, instructions):
        self.create_bots([i for i in instructions if i.startswith("bot")])
        self.give_values([i for i in instructions if i.startswith("value")])

    def create_bots(self, instructions):
        for i in instructions:
            bot = Bot(self, i)
            self.bots[bot.num] = bot

    def give_values(self, instructions):
        for i in instructions:
            v, t, d = re.match(r"value (\d+) goes to (bot|output) (\d+)", i).groups()
            v = int(v)
            d = int(d)
            self.give(v, t, d)


class AOCDay10(AOCDay):

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "value 5 goes to bot 2",
                        "bot 2 gives low to bot 1 and high to bot 0",
                        "value 3 goes to bot 1",
                        "bot 1 gives low to output 1 and high to bot 0",
                        "bot 0 gives low to output 2 and high to output 0",
                        "value 2 goes to bot 2",
                    ]
                ),
                {(2, 5): 2, (17, 61): None},
                None,
            )
        ]

    def parse_data(self, s):
        return s.strip().splitlines()

    def part1(self, instructions):
        f = Factory([(2, 5), (17, 61)])
        f.execute(instructions)
        return f.watch

    def part2(self, instructions):
        f = Factory()
        f.execute(instructions)
        return f.outputs[0] * f.outputs[1] * f.outputs[2]


run(AOCDay10)
