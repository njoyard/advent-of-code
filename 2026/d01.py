from lib import AOCDay, run


class AOCDay1(AOCDay):
    def tests(self):
        return [
            (
                "57\n57\n55\n57\n76\n78\n57\n45\n43\n78\n43\n76\n43\n78\n57\n45\n57\n76\n43\n43\n76",
                186276,
                193050,
            )
        ]

    def parse_data(self, s):
        return [int(l) for l in s.strip().splitlines()]

    def part1(self, ids):
        counts = {}

        for id in ids:
            counts[id] = counts.get(id, 0) + 1

        sortedcounts = sorted(counts.items(), key=lambda x: x[1], reverse=True)
        a, b, c = sortedcounts[0][0], sortedcounts[1][0], sortedcounts[2][0]
        return a * b * c

    def part2(self, ids):
        counts = {}

        for id in ids:
            counts[id] = counts.get(id, 0) + 1

        sortedcounts = sorted(counts.items(), key=lambda x: x[1])
        a, b, c = sortedcounts[0][0], sortedcounts[1][0], sortedcounts[2][0]
        return a * b * c


run(AOCDay1)
