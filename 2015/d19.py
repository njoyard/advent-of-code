from collections import defaultdict
import math
import re

from lib import AOCDay, run, astar

TEST_INPUT = """
H => HO
H => OH
O => HH

HOH
"""

TEST_INPUT2 = """
H => HO
H => OH
O => HH

HOHOHO
"""


class Machine:
    def __init__(self, s):
        fwd = defaultdict(lambda: set())
        bck = {}

        for l in s.strip().splitlines():
            if "=>" in l:
                a, b = l.split(" => ")
                fwd[a].add(b)
                bck[b] = a
            elif len(l):
                self.molecule = l

        self.fwd = fwd
        self.bck = bck

    def calibrate(self):
        molecules = set()

        for a in self.fwd:
            for b in self.fwd[a]:
                pos = self.molecule.find(a)
                while pos != -1:
                    molecules.add(
                        self.molecule[0:pos] + b + self.molecule[pos + len(a) :]
                    )
                    pos = self.molecule.find(a, pos + 1)

        return len(molecules)

    def fabricate(self):
        """
        Replacements in actual input take two forms
            (1) a => b c
            (2) a => b Rn c Y d Y e ... Ar

        The second form can be seen as
                a => b (  c , d , e ... )

        if we assign weights:
            - Rn or Ar = 0
            - Y = -1
            - any other = +1
        then any replacement done will increase the total weight by 1.

        So the number of replacements to reach our molecule from e is
        the molecule weight minus 1 (the weight of 'e')
        """

        tokens = re.findall(r"[A-Z][a-z]?", self.molecule)

        rn = tokens.count("Rn")
        ar = tokens.count("Ar")
        y = tokens.count("Y")
        other = len(tokens) - (rn + ar + y)

        return other - y - 1


class AOCDay19(AOCDay):
    def tests(self):
        return [
            (TEST_INPUT, 4, None),
            (TEST_INPUT2, 7, None),
        ]

    def parse_data(self, s):
        return Machine(s)

    def part1(self, m):
        return m.calibrate()

    def part2(self, m):
        return m.fabricate()


run(AOCDay19)
