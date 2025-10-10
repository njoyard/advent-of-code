from lib import AOCDay, run


class Node:
    @staticmethod
    def parse(numbers):
        nchildren, nmeta, *numbers = numbers

        children = []
        for i in range(nchildren):
            child, numbers = Node.parse(numbers)
            children.append(child)

        return Node(children, numbers[:nmeta]), numbers[nmeta:]

    def __init__(self, children, meta):
        self.children = children
        self.meta = meta

    def total_meta(self):
        return sum(self.meta) + sum(c.total_meta() for c in self.children)

    def value(self):
        if self.children:
            return sum(
                self.children[i - 1].value()
                for i in self.meta
                if i > 0 and i <= len(self.children)
            )
        else:
            return sum(self.meta)


class AOCDay8(AOCDay):
    def tests(self):
        return [
            (
                "2 3 0 3 10 11 12 1 1 0 1 99 2 1 1 2",
                138,
                66,
            )
        ]

    def parse_data(self, s):
        numbers = list(map(int, s.strip().split(" ")))
        root, _ = Node.parse(numbers)
        return root

    def part1(self, tree):
        return tree.total_meta()

    def part2(self, tree):
        return tree.value()


run(AOCDay8)
