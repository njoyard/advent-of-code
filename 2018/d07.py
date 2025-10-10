from lib import AOCDay, run


class AOCDay7(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "Step C must be finished before step A can begin.",
                        "Step C must be finished before step F can begin.",
                        "Step A must be finished before step B can begin.",
                        "Step A must be finished before step D can begin.",
                        "Step B must be finished before step E can begin.",
                        "Step D must be finished before step E can begin.",
                        "Step F must be finished before step E can begin.",
                    ]
                ),
                "CABDFE",
                15,
            )
        ]

    def parse_data(self, s):
        return [(l[5], l[36]) for l in s.strip().splitlines()]

    def part1(self, rules):
        steps = {r[0] for r in rules} | {r[1] for r in rules}
        requirements = {s: {r[0] for r in rules if r[1] == s} for s in steps}
        ready = sorted(s for s in steps if len(requirements[s]) == 0)
        done = set()
        order = ""

        while len(done) < len(steps):
            s, *ready = ready
            done.add(s)
            order += s
            ready = sorted(
                s for s in steps if s not in done and len(requirements[s] - done) == 0
            )

        return order

    def part2(self, rules):
        nworkers = 2 if len(rules) == 7 else 5
        duration = 0 if len(rules) == 7 else 60

        steps = {r[0] for r in rules} | {r[1] for r in rules}
        requirements = {s: {r[0] for r in rules if r[1] == s} for s in steps}
        ready = sorted(s for s in steps if len(requirements[s]) == 0)
        started = set()
        done = set()
        workers = [[None, 0]] * nworkers

        t = 0
        while len(done) < len(steps):
            for i in range(nworkers):
                task, finish = workers[i]
                if task and finish <= t:
                    done.add(task)
                    workers[i] = [None, 0]

            ready = sorted(
                s
                for s in steps
                if s not in started and len(requirements[s] - done) == 0
            )

            for i in range(nworkers):
                task, finish = workers[i]
                if not task and ready:
                    task, *ready = ready
                    started.add(task)
                    workers[i] = [task, t + duration + ord(task) - ord("A") + 1]

            t += 1

        return t - 1


run(AOCDay7)
