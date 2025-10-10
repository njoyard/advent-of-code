from lib import AOCDay, run, Intcode


class AOCDay9(AOCDay):
    def parse_data(self, s):
        return list(map(int, s.strip().split(",")))

    def part1(self, p):
        ic = Intcode(p)
        return ic.run(input=1)

    def part2(self, p):
        ic = Intcode(p)
        return ic.run(input=2)


run(AOCDay9)
