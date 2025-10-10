from lib import run, AOCDay
from hashlib import md5
import re


class Screen:
    def __init__(self):
        self.w = 50
        self.h = 6
        self.data = [[" "] * self.w] * self.h

    def execute(self, line):
        if line.startswith("rect"):
            w, h = map(int, re.findall(r"\d+", line))
            for x in range(w):
                for y in range(h):
                    self.data[y][x] = "#"

        if line.startswith("rotate row"):
            y, n = map(int, re.findall(r"\d+", line))
            self.data[y] = self.data[y][-n:] + self.data[y][:-n]

        if line.startswith("rotate col"):
            x, n = map(int, re.findall(r"\d+", line))
            transposed = [list(r) for r in zip(*self.data)]
            transposed[x] = transposed[x][-n:] + transposed[x][:-n]
            self.data = [list(r) for r in zip(*transposed)]

    def count(self):
        return len(
            [1 for x in range(self.w) for y in range(self.h) if self.data[y][x] == "#"]
        )

    def display(self):
        for r in range(self.h):
            print("".join(self.data[r]))


class AOCDay8(AOCDay):
    def parse_data(self, s):
        return s.strip().splitlines()

    def part1(self, instructions):
        screen = Screen()
        for instr in instructions:
            screen.execute(instr)
        return screen.count()

    def part2(self, instructions):
        screen = Screen()
        for instr in instructions:
            screen.execute(instr)
        screen.display()


run(AOCDay8)
