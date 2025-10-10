from lib import AOCDay, run


class AOCDay5(AOCDay):
    def parse_data(self, s):
        return [int(l) for l in s.strip().splitlines()]

    def part1(self, offsets):
        i = 0
        steps = 0
        while i < len(offsets):
            jump = offsets[i]
            offsets[i] += 1
            i += jump
            steps += 1
        return steps

    def part2(self, offsets):
        i = 0
        steps = 0
        while i < len(offsets):
            jump = offsets[i]
            offsets[i] += -1 if jump >= 3 else 1
            i += jump
            steps += 1
        return steps


run(AOCDay5)
