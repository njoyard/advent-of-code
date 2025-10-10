from lib import run, AOCDay
import re


class AOCDay15(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "Disc #1 has 5 positions; at time=0, it is at position 4.",
                        "Disc #2 has 2 positions; at time=0, it is at position 1.",
                    ]
                ),
                5,
                None,
            )
        ]

    def parse_data(self, s):
        return [self.parse_disc(l) for l in s.strip().splitlines()]

    def parse_disc(self, s):
        return tuple(map(int, re.findall(r"\d+", s)))

    def find_first_alignment(self, discs):
        # We could use LCM here but really it's not worth bothering
        t = 0
        while True:
            if all(
                [
                    (t + number + initial) % positions == 0
                    for number, positions, _, initial in discs
                ]
            ):
                return t
            t += 1

    def part1(self, discs):
        return self.find_first_alignment(discs)

    def part2(self, discs):
        return self.find_first_alignment((*discs, (len(discs) + 1, 11, 0, 0)))


run(AOCDay15)
