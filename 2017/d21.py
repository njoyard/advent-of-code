from lib import AOCDay, run
from functools import reduce, cache


class AOCDay21(AOCDay):
    START = (0b010, 0b001, 0b111)

    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "../.# => ##./#../...",
                        ".#./..#/### => #..#/..../..../#..#",
                    ]
                ),
                12,
                None,
            )
        ]

    def parse_data(self, s):
        """
        Images are represented as tuples of ints, one per row, whose
        binary representation is the row (1=pixel on, 0=pixel off).

        Eatch rule is unfolded into all matching patterns in a dict
        mapping inputs to outputs
        """
        return {
            i: o for l in s.strip().splitlines() for i, o in self.parse_rule(l).items()
        }

    def parse_rule(self, s):
        left, right = s.replace("#", "1").replace(".", "0").split(" => ")
        output = self.parse_pattern(right)
        return {i: output for i in self.parse_matcher(left)}

    def parse_pattern(self, o):
        if isinstance(o, str):
            return tuple(int(r, 2) for r in o.split("/"))
        else:
            return tuple(int(r, 2) for r in o)

    def parse_matcher(self, m):
        base = [list(r) for r in m.split("/")]
        size = len(base)

        inputs = set()

        rotations = (
            lambda i, j: (i, j),
            lambda i, j: (j, size - 1 - i),
            lambda i, j: (size - 1 - i, size - 1 - j),
            lambda i, j: (size - 1 - j, i),
        )

        reflections = (lambda i, j: (i, j), lambda i, j: (i, size - 1 - j))

        for ref in reflections:
            for rot in rotations:
                inputs.add(
                    self.parse_pattern(
                        [
                            "".join(
                                [
                                    base[ti][tj]
                                    for i in range(size)
                                    for ti, tj in (rot(*ref(i, j)),)
                                ]
                            )
                            for j in range(size)
                        ]
                    )
                )

        return inputs

    def join(self, images, stride):
        src_size = len(images[0])
        size = src_size * stride

        return tuple(
            reduce(
                lambda x, y: x << src_size | y,
                [
                    images[stride * (r // src_size) + i][r % src_size]
                    for i in range(stride)
                ],
            )
            for r in range(size)
        )

    def split(self, image, target):
        size = len(image)
        mask = 2**target - 1

        return [
            tuple((image[r + i] >> (size - c - target)) & mask for i in range(target))
            for r in range(0, size, target)
            for c in range(0, size, target)
        ]

    def step(self, image, rules):
        size = len(image)
        blocksize = 2 if size % 2 == 0 else 3

        return self.join(
            [rules[sub] for sub in self.split(image, blocksize)],
            size // blocksize,
        )

    def count(self, rules, steps):
        image = AOCDay21.START
        for i in range(steps):
            self.progress(i + 1, steps)
            image = self.step(image, rules)

        return sum(i.bit_count() for i in image)

    def part1(self, rules):
        if len(rules) == 12:
            return self.count(rules, 2)

        return self.count(rules, 5)

    def part2(self, rules):
        return self.count(rules, 18)


run(AOCDay21)
