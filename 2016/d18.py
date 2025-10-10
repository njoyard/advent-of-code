from lib import run, AOCDay

TRAP_PATTERNS = ("^^.", ".^^", "^..", "..^")


def next_row(row):
    ext = f".{row}."
    return "".join(
        ["^" if ext[i : i + 3] in TRAP_PATTERNS else "." for i in range(len(row))]
    )


def count_safe(row, count, day):
    safe = 0
    for i in range(count):
        if i % 1000 == 0:
            day.progress(i + 1, count)
        safe += row.count(".")
        row = next_row(row)
    return safe


class AOCDay18(AOCDay):
    def parse_data(self, s):
        return s.strip()

    def part1(self, firstrow):
        return count_safe(firstrow, 40, self)

    def part2(self, firstrow):
        return count_safe(firstrow, 400000, self)


run(AOCDay18)
