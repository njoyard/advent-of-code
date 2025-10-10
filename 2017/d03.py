from lib import AOCDay, run
import math


class AOCDay3(AOCDay):
    def tests(self):
        return [("1", 0, None), ("12", 3, None), ("23", 2, None), ("1024", 31, None)]

    def parse_data(self, s):
        return int(s)

    def square_side(self, num):
        """
        Find the side of the square N lies on, ie. the biggest odd number whose square is >= N
        """
        side = math.ceil(math.sqrt(num))
        return side if side % 2 else side + 1

    def find_distance(self, num):
        if num == 1:
            return 0

        side = self.square_side(num)
        radius = (side - 1) // 2

        # Last number of the previous square and first on this square
        last_prev = (side - 2) ** 2
        first_this = last_prev + 1

        # Bring number back to first side (right side, going up)
        side_index = (num - first_this) % (side - 1)

        # Compute which modulo would be at the center of this side (aligned with value 1, y = 0)
        side_center = (side - 3) // 2

        return radius + abs(side_index - side_center)

    def part1(self, number):
        return self.find_distance(number)

    def find_coords(self, num):
        if num == 1:
            return (0, 0)

        side = self.square_side(num)
        radius = (side - 1) // 2

        # Last number of the previous square and first on this square
        last_prev = (side - 2) ** 2
        first_this = last_prev + 1

        # Bring number back to first side (right side, going up)
        side_index = (num - first_this) % (side - 1)

        # Compute which modulo would be at the center of this side (aligned with value 1, y = 0)
        side_center = (side - 3) // 2

        # Which side are we on ?
        side_num = (num - first_this) // (side - 1)

        if side_num == 0:
            return (radius, side_center - side_index)
        if side_num == 1:
            return (side_center - side_index, -radius)
        if side_num == 2:
            return (-radius, side_index - side_center)
        if side_num == 3:
            return (side_index - side_center, radius)

    def part2(self, number):
        values = {(0, 0): 1}
        idx = 1
        cur = 1
        neighbours = [
            (i, j) for i in [-1, 0, 1] for j in [-1, 0, 1] if (i, j) != (0, 0)
        ]
        while cur <= number:
            self.progress_text(str(cur))
            idx += 1
            x, y = self.find_coords(idx)
            cur = values[(x, y)] = sum(
                [
                    values[(x + dx, y + dy)]
                    for (dx, dy) in neighbours
                    if (x + dx, y + dy) in values
                ]
            )
        return cur


run(AOCDay3)
