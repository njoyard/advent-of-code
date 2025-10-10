from lib import run, AOCDay
import re


class AOCDay9(AOCDay):
    def parse_data(self, s):
        return s.strip()

    def tests(self):
        return [
            ("ADVENT", 6, None),
            ("A(1x5)BC", 7, None),
            ("(3x3)XYZ", 9, 9),
            ("A(2x2)BCD(2x2)EFG", 11, None),
            ("(6x1)(1x3)A", 6, None),
            ("X(8x2)(3x3)ABCY", 18, 20),
            ("(27x12)(20x12)(13x14)(7x10)(1x12)A", None, 241920),
            ("(25x3)(3x3)ABC(2x3)XY(5x2)PQRSTX(18x9)(3x2)TWO(5x7)SEVEN", None, 445),
        ]

    def final_size(self, stream, recursive=False):
        size = 0
        while len(stream):
            m = re.search(r"\((\d+)x(\d+)\)", stream)
            if m:
                s, e = m.span()
                n, r = map(int, m.groups())
                size += s
                subject = stream[e : e + n]
                size += (
                    self.final_size(subject, True) if recursive else len(subject)
                ) * r
                stream = stream[e + n :]
            else:

                size += len(stream)
                stream = ""
        return size

    def part1(self, stream):
        return self.final_size(stream)

    def part2(self, stream):
        return self.final_size(stream, True)


run(AOCDay9)
