from lib import AOCDay, run


class Program:
    def __init__(self, s, tower):
        self.tower = tower

        if "->" in s:
            me, children = s.split(" -> ")

            self.name, w = me.split(" ")
            self.weight = int(w[1:-1])
            self.children = children.split(", ")

            for child in self.children:
                tower.register_children(self, child)
        else:
            self.name, w = s.split(" ")
            self.weight = int(w[1:-1])
            self.children = []

    def total_weight(self):
        return self.weight + sum(
            [self.tower.programs[c].total_weight() for c in self.children]
        )

    def balance(self):
        if not self.children:
            return 0

        children = [self.tower.programs[c] for c in self.children]
        child_balance = max([c.balance() for c in children])
        if child_balance > 0:
            return child_balance

        child_weights = {c: c.total_weight() for c in children}
        if len(set(child_weights.values())) > 1:
            lower = min(child_weights.values())
            clower = sum(1 for c in child_weights if child_weights[c] == lower)
            upper = max(child_weights.values())
            cupper = sum(1 for c in child_weights if child_weights[c] == upper)

            if clower == 1:
                target = lower
                change = upper - lower
            else:
                target = upper
                change = lower - upper

            for c, w in child_weights.items():
                if w == target:
                    c.weight += change
                    return c.weight

        return 0


class Tower:
    def __init__(self, s):
        self.parents = {}
        self.programs = {}
        for l in s.strip().splitlines():
            prog = Program(l, self)
            self.programs[prog.name] = prog

    def register_children(self, prog, child):
        self.parents[child] = prog

    def get_root(self):
        return [p for n, p in self.programs.items() if n not in self.parents][0]

    def get_root_name(self):
        return self.get_root().name

    def balance(self):
        return self.get_root().balance()


class AOCDay7(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "pbga (66)",
                        "xhth (57)",
                        "ebii (61)",
                        "havc (66)",
                        "ktlj (57)",
                        "fwft (72) -> ktlj, cntj, xhth",
                        "qoyq (66)",
                        "padx (45) -> pbga, havc, qoyq",
                        "tknk (41) -> ugml, padx, fwft",
                        "jptl (61)",
                        "ugml (68) -> gyxo, ebii, jptl",
                        "gyxo (61)",
                        "cntj (57)",
                    ]
                ),
                "tknk",
                60,
            )
        ]

    def parse_data(self, s):
        return Tower(s)

    def part1(self, tower):
        return tower.get_root_name()

    def part2(self, tower):
        return tower.balance()


run(AOCDay7)
