from lib import AOCDay, run


class AOCDay1(AOCDay):
    def tests(self):
        return [
            ("1122", 3, None),
            ("1111", 4, None),
            ("1234", 0, None),
            ("91212129", 9, None),
            ("1212", None, 6),
            ("1221", None, 0),
            ("123425", None, 4),
            ("123123", None, 12),
            ("12131415", None, 4),
        ]

    def parse_data(self, s):
        return list(map(int, s.strip()))

    def part1(self, s):
        return sum([d for i, d in enumerate(s) if s[(i + 1) % len(s)] == d])

    def part2(self, s):
        return sum([d for i, d in enumerate(s) if s[(i + len(s) // 2) % len(s)] == d])


run(AOCDay1)
