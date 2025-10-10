from lib import run, AOCDay
import re


class AOCDay3(AOCDay):
    def parse_data(self, s):
        lines = s.strip().splitlines()
        return [list(map(int, re.split(r" +", line.strip()))) for line in lines]

    def part1(self, triangles):
        valid = 0
        for a, b, c in triangles:
            if a + b > c and a + c > b and b + c > a:
                valid += 1
        return valid

    def part2(self, numbers):
        triangles = []
        for c in range(3):
            for r in range(0, len(numbers), 3):
                triangles.append([numbers[r + i][c] for i in range(3)])

        return self.part1(triangles)


run(AOCDay3)
