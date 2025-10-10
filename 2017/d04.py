from lib import AOCDay, run


class AOCDay4(AOCDay):
    def parse_data(self, s):
        return [l.split(" ") for l in s.strip().splitlines()]

    def part1(self, passwords):
        return sum([1 for p in passwords if len(set(p)) == len(p)])

    def part2(self, passwords):
        def sortletters(word):
            return "".join(sorted(list(word)))

        return self.part1([[sortletters(w) for w in p] for p in passwords])


run(AOCDay4)
