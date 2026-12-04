from lib import AOCDay, run

TEST_INPUT_1 = """
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
""".strip()


TEST_INPUT_2 = """
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
""".strip()


class Barcode:
    def __init__(self, pattern):
        self.pattern = pattern

    def least_instructions(self):
        count = 0

        while True:
            count += 1

            if count >= len(self.pattern):
                break

            # Use the first chunk as a constraint
            constraint, *chunks = [
                list(self.pattern[i : i + count])
                for i in range(0, len(self.pattern), count)
            ]

            # Check if all remaining chunks match the constraint,
            # updating wildcards along the way
            matches = True
            for chunk in chunks:
                for i, c in enumerate(constraint):
                    if i >= len(chunk):
                        break

                    if c == "?":
                        # Update constraint
                        constraint[i] = chunk[i]
                    elif chunk[i] != "?" and c != chunk[i]:
                        # Does not match
                        matches = False
                        break
                if not matches:
                    break

            if matches:
                break

        return count


class AOCDay4(AOCDay):
    def tests(self):
        return [(TEST_INPUT_1, 16, None), (TEST_INPUT_2, None, 16)]

    def parse_data(self, s):
        return map(lambda p: Barcode(p), s.splitlines())

    def part1(self, barcodes):
        return sum(b.least_instructions() for b in barcodes)

    def part2(self, barcodes):
        return Barcode("".join(b.pattern for b in barcodes)).least_instructions()


run(AOCDay4)
