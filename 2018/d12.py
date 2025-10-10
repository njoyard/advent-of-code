from lib import AOCDay, run


class RowOfPots:
    def __init__(self, values, center=0):
        self.values = values
        self.center = center

        while len(self.values) and self.values[-1] == 0:
            self.values.pop()

        while len(self.values) and self.values[0] == 0:
            _, *self.values = self.values
            self.center -= 1

    def at(self, k):
        if k < 0 or k >= len(self.values):
            return 0
        return self.values[k]

    def around(self, key):
        return tuple(self.at(k) for k in range(key - 2, key + 3))

    def plants_sum(self):
        return sum(
            k - self.center for k in range(len(self.values)) if self.values[k] == 1
        )

    def grow(self, grow_patterns):
        return RowOfPots(
            [
                1 if (self.around(k) in grow_patterns) else 0
                for k in range(-2, len(self.values) + 2)
            ],
            self.center + 2,
        )


class AOCDay12(AOCDay):

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "initial state: #..#.#..##......###...###",
                        "",
                        "...## => #",
                        "..#.. => #",
                        ".#... => #",
                        ".#.#. => #",
                        ".#.## => #",
                        ".##.. => #",
                        ".#### => #",
                        "#.#.# => #",
                        "#.### => #",
                        "##.#. => #",
                        "##.## => #",
                        "###.. => #",
                        "###.# => #",
                        "####. => #",
                    ]
                ),
                325,
                None,
            )
        ]

    def parse_data(self, s):
        state = None
        rules = set()

        for l in s.strip().splitlines():
            if l.startswith("initial"):
                state = [1 if c == "#" else 0 for c in l[15:]]
            elif l.endswith("=> #"):
                rules.add(tuple(1 if c == "#" else 0 for c in l[:5]))

        return RowOfPots(state), rules

    def part1(self, data):
        row, rules = data

        for i in range(20):
            row = row.grow(rules)
        return row.plants_sum()

    def part2(self, data):
        """
        From simulation at some point the pattern adds the same value
        on each new generation. Look for repeated diffs between pot sums
        and once we find it we just compute the result after 50B gens.
        """
        row, rules = data

        prev_sum = row.plants_sum()
        prev_diff = -1
        same_diff_count = 0
        gen = 0
        while True:
            row = row.grow(rules)
            gen += 1
            s = row.plants_sum()
            d = s - prev_sum
            prev_sum = s
            if d == prev_diff:
                same_diff_count += 1
                if same_diff_count > 10:
                    return s + (50_000_000_000 - gen) * d
            else:
                same_diff_count = 0
                prev_diff = d


run(AOCDay12)
