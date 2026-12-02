from lib import AOCDay, run


def maxjolt(bank, count=2):
    joltage = 0

    while count > 0:
        digit = max(bank[: -(count - 1)] if count > 1 else bank)
        bank = bank[bank.index(digit) + 1 :]
        joltage = 10 * joltage + digit
        count -= 1

    return joltage


class AOCDay3(AOCDay):
    def tests(self):
        return [
            (
                "987654321111111\n811111111111119\n234234234234278\n818181911112111",
                357,
                3121910778619,
            )
        ]

    def parse_data(self, s):
        return [tuple(map(int, l)) for l in s.strip().splitlines()]

    def part1(self, banks):
        return sum(maxjolt(b) for b in banks)

    def part2(self, banks):
        return sum(maxjolt(b, 12) for b in banks)


run(AOCDay3)
