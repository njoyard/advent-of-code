from lib import AOCDay, run


class AOCDay5(AOCDay):
    def tests(self):
        return [("dabAcCaCBAcCcaDA", 10, None)]

    def parse_data(self, s):
        return s.strip()

    def react(self, polymer, remove=None):
        if remove:
            polymer = polymer.replace(remove.lower(), "").replace(remove.upper(), "")

        while True:
            initial = len(polymer)
            letters = set(polymer.lower())

            for l in letters:
                polymer = polymer.replace(f"{l}{l.upper()}", "").replace(
                    f"{l.upper()}{l}", ""
                )

            if len(polymer) == initial:
                return polymer

    def part1(self, polymer):
        return len(self.react(polymer))

    def part2(self, polymer):
        minlen = len(polymer)
        for i in range(ord("a"), ord("z") + 1):
            minlen = min(minlen, len(self.react(polymer, remove=chr(i))))
        return minlen


run(AOCDay5)
