from lib import AOCDay, run, Intcode


class AOCDay2(AOCDay):
    def parse_data(self, s):
        return list(map(int, s.strip().split(",")))

    def part1(self, p):
        ic = Intcode(p)
        ic.mem[1] = 12
        ic.mem[2] = 2
        ic.run()
        return ic.mem[0]

    def part2(self, p):
        for noun in range(100):
            for verb in range(100):
                ic = Intcode(p)
                ic.mem[1] = noun
                ic.mem[2] = verb
                ic.run()
                if ic.mem[0] == 19690720:
                    return 100 * noun + verb


run(AOCDay2)
