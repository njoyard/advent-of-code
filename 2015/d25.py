from lib import AOCDay, run


def code_number(row, column):
    # Cantor pairing
    i, j = (row - 1), (column - 1)
    return (i + j) * (i + j + 1) // 2 + j + 1


class AOCDay25(AOCDay):
    def part1(self, data):
        rank = code_number(3010, 3019)
        cur = 27995004
        i = 61
        while i < rank:
            if i % 10000 == 0:
                self.progress(i, rank)
            cur = (cur * 252533) % 33554393
            i += 1
        return cur


run(AOCDay25)
