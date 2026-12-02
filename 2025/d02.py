from lib import AOCDay, run


def invalid_id(num, part):
    s = str(num)
    if part == 1:
        return len(s) % 2 == 0 and s[: len(s) // 2] == s[len(s) // 2 :]
    else:
        for d in range(2, len(s) + 1):
            if len(s) % d == 0 and s == s[: len(s) // d] * d:
                return True
        return False


def sum_invalid(ranges, part):
    sum_invalid = 0
    for a, b in ranges:
        for v in range(a, b + 1):
            if invalid_id(v, part):
                sum_invalid += v
    return sum_invalid


class AOCDay2(AOCDay):
    def tests(self):
        return [
            (
                "11-22,95-115,998-1012,1188511880-1188511890,222220-222224,1698522-1698528,446443-446449,38593856-38593862,565653-565659,824824821-824824827,2121212118-2121212124",
                1227775554,
                4174379265,
            )
        ]

    def parse_data(self, s):
        return [tuple(map(int, r.split("-"))) for r in s.strip().split(",")]

    def part1(self, ranges):
        return sum_invalid(ranges, 1)

    def part2(self, ranges):
        return sum_invalid(ranges, 2)


run(AOCDay2)
