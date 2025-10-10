from lib import run, AOCDay
import re
from collections import defaultdict


class AOCDay4(AOCDay):
    def test_data(self):
        return [
            (
                "aaaaa-bbb-z-y-x-123[abxyz]\na-b-c-d-e-f-g-h-987[abcde]\nnot-a-real-room-404[oarel]\ntotally-real-room-200[decoy]\n",
                1514,
                None,
            )
        ]

    def parse_data(self, s):
        lines = s.strip().splitlines()
        return [
            re.search(r"([a-z-]+)-(\d+)\[([a-z]+)\]", line).groups() for line in lines
        ]

    def is_real(self, room):
        name, sid, expect_checksum = room

        counts = defaultdict(lambda: 0)
        for c in name:
            if c != "-":
                counts[c] += 1

        checksum = "".join(
            [
                k[0]
                for k in sorted(
                    counts.items(), key=lambda i: (i[1], 255 - ord(i[0])), reverse=True
                )[:5]
            ]
        )
        return checksum == expect_checksum

    def part1(self, rooms):
        sectorsum = 0
        for r in rooms:
            if self.is_real(r):
                sectorsum += int(r[1])
        return sectorsum

    def part2(self, rooms):
        a = ord("a")

        def rotate(c, count):
            if c == "-":
                return " "
            return chr(a + ((ord(c) - a + count) % 26))

        for encrypted, sid, ck in rooms:
            name = "".join([rotate(c, int(sid)) for c in encrypted])
            if "north" in name:
                return sid


run(AOCDay4)
