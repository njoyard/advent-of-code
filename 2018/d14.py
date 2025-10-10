from lib import AOCDay, run


class Recipe:
    def __init__(self, score):
        self.score = score
        self.next = None
        self.prev = None

    def insertafter(self, other):
        other.next = self.next
        other.prev = self
        self.next.prev = other
        self.next = other

    def backward(self, count):
        cur = self
        for _ in range(count):
            cur = cur.prev
        return cur

    def forward(self, count):
        cur = self
        for _ in range(count):
            cur = cur.next
        return cur


class Board:
    def initialize(self, search=None):
        three = Recipe(3)
        seven = Recipe(7)

        three.next = three.prev = seven
        seven.next = seven.prev = three

        self.elves = [three, seven]

        self.count = 2

        self.first = three
        self.last = seven
        self.search = search

    def append(self, score):
        r = Recipe(score)
        self.last.insertafter(r)
        self.last = r
        self.count += 1

        if self.search and self.search[-1] == score:
            sz = len(self.search)
            start = cur = r.backward(sz - 1)
            pattern = ()
            while len(pattern) < sz and pattern == self.search[: len(pattern)]:
                pattern = (*pattern, cur.score)
                cur = cur.next
            if pattern == self.search:
                return start

    def create(self):
        found = None

        s = sum(e.score for e in self.elves)
        if s < 10:
            found = self.append(s)
        else:
            found = self.append(1)
            found = self.append(s - 10) or found

        self.elves = [e.forward(1 + e.score) for e in self.elves]

        return found

    def find10(self, count):
        self.initialize()

        while self.count < count + 10:
            self.create()

        pointer = self.last
        for _ in range(self.count - (count + 10)):
            pointer = pointer.prev

        result = ""
        for _ in range(10):
            result = str(pointer.score) + result
            pointer = pointer.prev

        return result

    def find(self, pattern):
        self.initialize(pattern)

        found = None
        while not found:
            found = self.create()

        from_end = 0
        while found != self.first:
            found = found.next
            from_end += 1

        return self.count - from_end


class AOCDay14(AOCDay):
    def tests(self):
        return [
            ("9", "5158916779", None),
            ("5", "0124515891", None),
            ("18", "9251071085", None),
            ("2018", "5941429882", None),
            ("51589", None, 9),
            ("01245", None, 5),
            ("92510", None, 18),
            ("59414", None, 2018),
        ]

    def part1(self, count):
        return Board().find10(int(count))

    def part2(self, pattern):
        return Board().find(tuple(map(int, pattern)))


run(AOCDay14)
