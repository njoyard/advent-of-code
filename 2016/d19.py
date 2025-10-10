from lib import run, AOCDay


class AOCDay19(AOCDay):
    def tests(self):
        return [(5, 3, 2)]

    def parse_data(self, s):
        return int(s)

    def part1(self, count):
        elves = [i + 1 for i in range(count)]

        while len(elves) > 1:
            if len(elves) % 2 == 0:
                # even index elves steal from odd index elves, we only keep evens
                elves = [elves[i] for i in range(0, len(elves), 2)]
            else:
                # even index elves steal from odd index elves, then the last elf steals from 0
                elves = [elves[i] for i in range(2, len(elves) - 1, 2)] + [elves[-1]]

        return elves[0]

    def part2(self, count):
        elves = [i + 1 for i in range(count)]
        while len(elves) > 1:
            # Each loop we reduce the list by processing steals up to those targetting
            # the end of the list, then moving stealers past the end.
            #
            # Roughly the 1st third of elves will steal evenly from the 2nd half.
            #
            # Exact breakpoints in the list depend on the len of the list and its evenness,
            # formulas were determined empirically by analyzing steal-by-steal results over
            # 6 consecutive lengths (to have all combinations of len % 2 and len % 3)

            half = len(elves) // 2
            mod2 = len(elves) % 2

            # Number of stealers to process at the beginning so that the last stolen elf is as
            # close as possible to the end of the list
            stealers = (len(elves) - 1) // 3 + 1

            # First index stolen from
            first_stolen = half

            # First index remaining
            first_remaining = half + 1 + (1 - mod2)

            # Number of remaining elves in the stolen second half
            n_remaining = len(elves) - half - stealers

            elves = (
                elves[stealers:first_stolen]
                + [elves[first_remaining + 3 * i] for i in range(n_remaining)]
                + elves[:stealers]
            )

        return elves[0]


run(AOCDay19)
