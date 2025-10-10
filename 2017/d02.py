from lib import AOCDay, run
import re
from itertools import combinations


class AOCDay2(AOCDay):
    def tests(self):
        return [
            ("5 1 9 5\n7 5 3\n2 4 6 8", 18, None),
            ("5 9 2 8\n9 4 7 3\n3 8 6 5", None, 9),
        ]

    def parse_data(self, s):
        return [list(map(int, re.findall(f"\d+", r))) for r in s.strip().splitlines()]

    def checksum(self, spreadsheet):
        return sum([max(r) - min(r) for r in spreadsheet])

    def quotients(self, spreadsheet):
        def quotient(row):
            for a, b in combinations(row, 2):
                if a % b == 0:
                    return a // b
                if b % a == 0:
                    return b // a

        return sum([quotient(r) for r in spreadsheet])

    def part1(self, spreadsheet):
        return self.checksum(spreadsheet)

    def part2(self, spreadsheet):
        return self.quotients(spreadsheet)


run(AOCDay2)
