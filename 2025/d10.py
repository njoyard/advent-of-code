from collections import namedtuple, Counter
from functools import cache
from fractions import Fraction
import math

from lib import AOCDay, run, astar, LinearSystem

TESTDATA = """
[.##.] (3) (1,3) (2) (2,3) (0,2) (0,1) {3,5,4,7}
[...#.] (0,2,3,4) (2,3) (0,4) (0,1,2) (1,2,3,4) {7,5,12,7,2}
[.###.#] (0,1,2,3,4) (0,3,4) (0,1,2,4,5) (1,2) {10,11,11,5,10,5}
"""


def sort_buttons(buttons):
    # Compute wire frequencies
    freqs = Counter()
    for b in buttons:
        for w in b:
            freqs[w] += 1

    # Sort buttons by:
    # - minimum wire frequency (least frequent wires first)
    # - number of wires descending
    return sorted(buttons, key=lambda b: (min(freqs[w] for w in b), -len(b)))


class Machine:
    def __init__(self, line):
        parts = line.split(" ")
        indicators, *parts = parts
        *buttons, joltage = parts

        # Reverse and convert to binary
        self.indicators = int(
            indicators[1:-1][::-1].replace(".", "0").replace("#", "1"), 2
        )

        # Each button is a value to XOR the indicators with
        self.buttons = [
            sum(1 << i for i in tuple(map(int, b[1:-1].split(",")))) for b in buttons
        ]

        # Buttons for joltage are sets of wired indices
        self.jbuttons = tuple(set(map(int, b[1:-1].split(","))) for b in buttons)
        self.joltages = tuple(map(int, joltage[1:-1].split(",")))

    def indicators_fewest_presses(self):
        states = {(): self.indicators}

        while True:
            newstates = {}
            for presses, value in states.items():
                for b in self.buttons:
                    newpresses = tuple(sorted((*presses, b)))
                    if newpresses in newstates:
                        # duplicate button combination
                        continue

                    newvalue = value ^ b
                    if newvalue == 0:
                        # done
                        return len(newpresses)

                    newstates[newpresses] = newvalue

            states = newstates

    def joltage_fewest_presses_astar(self):
        """
        A* search in state space, with reversed joltages (start with target, goal
        is all zero, button presses decrement). Still quite slow.

        - State is (last pressed button index, current joltages)
        - Start state is (-1, target joltages, 0)
        - Goal state is all zero joltages
        - Neighbours press the next button
        - Distance computes the presses between state from last pressed button index
        - Heuristic combines highest joltage with total/largest-button bound

        This is too slow.
        """

        State = namedtuple("State", "last joltages")

        sorted_buttons = sort_buttons(self.jbuttons)

        def heuristic(s):
            # Only buttons after `last` can still be pressed.
            remaining_buttons = sorted_buttons[s.last + 1 :]
            if not remaining_buttons:
                return 0

            # A single press can reduce the total remaining joltage
            # by at most the number of wires on the largest remaining button.
            largest = max(len(b) for b in remaining_buttons)

            # Lower bound 1: one counter needs j[i] presses touching it.
            per_counter = max(s.joltages)

            # Lower bound 2: sum(j) needs ceil(sum(j) / largest) presses.
            aggregate = (sum(s.joltages) + largest - 1) // largest

            return max(per_counter, aggregate)

        def neighbours(s):
            nextbutton = s.last + 1
            if nextbutton < len(sorted_buttons):
                wires = sorted_buttons[nextbutton]

                # All non-zero wires
                nonzero_wires = set(i for i, j in enumerate(s.joltages) if j > 0)

                # All wires after that button
                remaining_wires = set(
                    i for b in sorted_buttons[nextbutton + 1 :] for i in b
                )

                # Wires that we must set to zero
                must_zero = nonzero_wires - remaining_wires
                if must_zero:
                    if not must_zero <= wires:
                        # Some of them we cannot set to zero
                        return []

                    must_zero_values = set(s.joltages[w] for w in must_zero)
                    if len(must_zero_values) != 1:
                        # They have different joltages, we cannot set them all to zero
                        return []

                    (value,) = must_zero_values
                    minpresses = maxpresses = value
                else:
                    minpresses = 0

                    # We can press at most M times where M is the lowest joltage wired to that button
                    maxpresses = min(s.joltages[w] for w in wires)

                return [
                    State(
                        nextbutton,
                        tuple(
                            j - presses if i in wires else j
                            for i, j in enumerate(s.joltages)
                        ),
                    )
                    for presses in range(minpresses, maxpresses + 1)
                ]
            else:
                return []

        return astar(
            State(last=-1, joltages=self.joltages),
            lambda s: all(j == 0 for j in s.joltages),
            neighbours,
            lambda a, b: max(x - y for x, y in zip(a.joltages, b.joltages)),
            heuristic,
            costonly=True,
        )

    def joltage_fewest_presses_dfs(self):
        """DFS with pruning

        We work in reverse: start with target joltages, buttons decrease them,
        target is all joltages at zero.
        """
        best_sum = math.inf
        button_count = len(self.jbuttons)

        sorted_buttons = sort_buttons(self.jbuttons)

        def dfs(button_index, joltages, current_sum):
            nonlocal best_sum, button_count, sorted_buttons

            # Wires of current button
            wires = sorted_buttons[button_index]

            # We can press at most M times where M is the lowest joltage wired to that button
            maxpresses = min(joltages[w] for w in wires)

            # All non-zero joltage wires
            nonzero_wires = set(joltages.keys())

            # All wires after that button
            remaining_wires = set(
                i for b in sorted_buttons[button_index + 1 :] for i in b
            )

            # Wires that we must set to zero
            must_zero = nonzero_wires - remaining_wires
            if must_zero:
                if not must_zero <= wires:
                    # Some of them we cannot set to zero
                    return

                must_zero_values = set(joltages[w] for w in must_zero)
                if len(must_zero_values) != 1:
                    # They have different joltages, we cannot set them all to zero
                    return

                (minpresses,) = must_zero_values
            else:
                minpresses = 0

            for presses in range(minpresses, maxpresses + 1):
                new_sum = current_sum + presses

                if new_sum >= best_sum:
                    # Exceeded best sum yet, prune all remaining presses
                    break

                if button_index + 1 == button_count:
                    best_sum = new_sum
                    break

                new_joltages = Counter(joltages)
                for i in wires:
                    if new_joltages[i] == presses:
                        del new_joltages[i]
                    else:
                        new_joltages[i] -= presses

                dfs(button_index + 1, new_joltages, new_sum)

        dfs(0, Counter({i: j for i, j in enumerate(self.joltages) if j > 0}), 0)
        return best_sum

    def joltage_fewest_presses_elimination(self):
        """
        Gaussian elimination

        Set up equations for each channel (joltage index):
            (eq i) 0*p_0 + 1*p_1 + ... + 1*p_n = j_i
        where
            p_x is the number of presses of button x
            j_i is the target joltage for channel i
            0/1 coefficients indicate whether button x is wired to channel i
        for example (0) (0,1) {8, 9} gives equations:
            [0, 1, 8]
            [1, 1, 9]
        """
        equations = [
            [Fraction(1) if i in b else Fraction(0) for b in self.jbuttons]
            + [Fraction(j)]
            for i, j in enumerate(self.joltages)
        ]

        # print("Equations:")
        # for e in equations:
        #     print("  ", [float(x) for x in e])

        # Elementary row perations
        def swap(i, j):
            equations[i], equations[j] = equations[j], equations[i]

        def scale(i, factor):
            equations[i] = [x * factor for x in equations[i]]

        def addmul(i, j, factor):
            equations[i] = [x + factor * y for x, y in zip(equations[i], equations[j])]

        # Forward elimination to row echelon form
        num_rows = len(equations)
        num_cols = len(equations[0]) - 1
        row = 0
        col = 0

        while row < num_rows and col < num_cols:
            # Find pivot in column col from row downwards
            pivot_row = None
            for r in range(row, num_rows):
                if equations[r][col] != 0:
                    pivot_row = r
                    break

            if pivot_row is None:
                # No pivot in this column, move to next column
                col += 1
                continue

            # Move pivot to (row, col)
            swap(row, pivot_row)

            # Eliminate below
            for r in range(row + 1, num_rows):
                if equations[r][col] != 0:
                    factor = -equations[r][col] / equations[row][col]
                    addmul(r, row, factor)

            row += 1
            col += 1

        # print("Row echelon form:")
        # for e in equations:
        #     print("  ", [float(x) for x in e])

        # Back substitution to reduced row echelon form, saving pivot columns
        pivot_cols = [None] * num_rows

        for row in range(num_rows - 1, -1, -1):
            # Find pivot column
            pivot_col = None
            for col in range(num_cols):
                if equations[row][col] != 0:
                    pivot_col = col
                    break

            if pivot_col is None:
                # No pivot in this row, skip
                continue

            pivot_cols[row] = pivot_col

            # Scale row to make pivot 1
            scale(row, 1 / equations[row][pivot_col])

            # Eliminate above
            for above in range(row - 1, -1, -1):
                if equations[above][pivot_col] != 0:
                    factor = -equations[above][pivot_col]
                    addmul(above, row, factor)

        free_cols = [col for col in range(num_cols) if col not in pivot_cols]

        # print("Reduced row echelon form:")
        # for e in equations:
        #     print("  ", [float(x) for x in e])

        # print("   Pivot columns:", pivot_cols)
        # print("   Free columns:", free_cols)
        # print(" ") # clear for progress

        # Check consistency
        for row in range(num_rows):
            if pivot_cols[row] is None and equations[row][-1] != 0:
                raise ValueError("Inconsistent system, no solution")

        if len(free_cols) == 0:
            # Easy case: no free variables, unique solution
            solution = 0
            for row in range(num_rows):
                pivot_col = pivot_cols[row]
                if pivot_col is not None:
                    value = equations[row][-1]
                    if value < 0:
                        raise ValueError("Negative solution, no valid button presses")
                    if value.denominator != 1:
                        raise ValueError(
                            "Non-integer solution, no valid button presses"
                        )
                    solution += value.numerator
            return solution
        else:
            # Hard case: free variables, multiple solutions
            best = math.inf
            free_vals = [0] * len(free_cols)

            # Upper bounds for free variables: the smallest target joltage among counters wired by that button
            free_ubs = [
                min(self.joltages[c] for c in self.jbuttons[fc]) for fc in free_cols
            ]

            def dfs(i, free_sum):
                nonlocal best

                # Prune if current sum exceeds best found
                if free_sum >= best:
                    return

                if i == len(free_cols):
                    # Base case: all free variables assigned, compute dependent variables
                    total = free_sum
                    for row in range(num_rows):
                        pivot_col = pivot_cols[row]
                        if pivot_col is None:
                            continue

                        # Substitute free variable values into the equation
                        value = equations[row][-1] - sum(
                            equations[row][free_cols[j]] * free_vals[j]
                            for j in range(len(free_cols))
                        )

                        if value < 0 or value.denominator != 1:
                            # Not a positive integer, no valid solution here
                            return

                        total += value.numerator
                        if total >= best:
                            # Exceeded best found, prune
                            return

                    best = total
                else:
                    # Recursive case
                    free_col = free_cols[i]

                    # Determine the range of valid values for this free variable
                    lo, hi = 0, free_ubs[i]
                    if best != math.inf:
                        hi = min(hi, best - free_sum - 1)

                    for row in range(num_rows):
                        pivot_col = pivot_cols[row]
                        if pivot_col is None:
                            continue

                        c_i = equations[row][free_col]
                        if c_i == 0:
                            # This row says nothing about this free column
                            continue

                        # Compute remaining available presses for this variable
                        remaining = (
                            # RHS (target joltage)
                            equations[row][-1]
                            # Subtract total for assigned free variables
                            - sum(
                                equations[row][free_cols[j]] * free_vals[j]
                                for j in range(i)
                            )
                            # Subtract upper bounds for unassigned free variables
                            - sum(
                                equations[row][free_cols[j]] * free_ubs[j]
                                for j in range(i + 1, len(free_cols))
                                if equations[row][free_cols[j]] < 0
                            )
                        )

                        if c_i > 0:
                            # free_vals[i] <= remaining / c_i
                            hi = min(hi, math.floor(remaining / c_i))
                        else:
                            # c_i < 0: free_vals[i] >= remaining / -c_i
                            lo = max(lo, math.ceil(remaining / c_i))

                    if lo > hi:
                        # Branch is impossible, prune
                        return

                    # Search all press counts
                    for presses in range(lo, hi + 1):
                        free_vals[i] = presses
                        dfs(i + 1, free_sum + presses)

            dfs(0, 0)

            if best == math.inf:
                raise ValueError("No valid solution found")

            return best

        return 0

    def joltage_fewest_presses_linear(self):
        """
        Same, but uses LinearSystem
        """

        system = LinearSystem()
        buttons = range(len(self.jbuttons))

        for i, j in enumerate(self.joltages):
            system.add_equation({b: 1 for b in buttons if i in self.jbuttons[b]}, j)

        pivots = system.pivots
        free_cols = [b for b in buttons if b not in pivots]

        if not free_cols:
            # Unique solution, all buttons are pivots
            solution = 0
            for p in pivots.values():
                (value,) = p.rhs
                if value < 0 or value.denominator != 1:
                    raise ValueError("No valid positive integer solution")
                solution += value.numerator
            return solution

        # Hard case: free variables, multiple solutions
        best = math.inf
        free_vals = {}

        # Upper bounds for free variables: the smallest target joltage among counters wired by that button
        free_ubs = [
            min(self.joltages[c] for c in self.jbuttons[fc]) for fc in free_cols
        ]

        def pivot_value(p):
            # Substitute free variables in the pivot equation
            (rhs,) = p.rhs
            return rhs - sum(p.row.get(f, 0) * free_vals[f] for f in free_cols)

        def dfs(i, free_sum):
            nonlocal best

            # Prune if current sum exceeds best found
            if free_sum >= best:
                return

            if i == len(free_cols):
                # Base case: all free variables assigned, compute dependent variables
                total = free_sum

                for p in pivots.values():
                    value = pivot_value(p)
                    if value < 0 or value.denominator != 1:
                        # Not a positive integer, prune
                        return
                    total += value.numerator
                    if total >= best:
                        # Not better, prune
                        return

                best = total
                return

            # Recursive case
            free_col = free_cols[i]

            # Determine the range of valid values for this free variable
            lo, hi = 0, free_ubs[i]
            if best != math.inf:
                hi = min(hi, best - free_sum - 1)

            # Tighten bounds using pivot rows (pivot presses must stay >= 0)
            for p in pivots.values():
                row, (rhs,) = p.row, p.rhs
                c_i = row.get(free_col, 0)
                if c_i == 0:
                    # This row says nothing
                    continue

                # Compute remaining available presses for this pivot
                remaining = (
                    # target joltage
                    rhs
                    # Subtract total for assigned free variables
                    - sum(row.get(f, 0) * free_vals[f] for f in free_cols[:i])
                    # Subtract worst case total for unassigned free variables
                    - sum(
                        row.get(f, 0) * free_ubs[j]
                        for j, f in enumerate(free_cols)
                        if j > i and row.get(f, 0) < 0
                    )
                )

                if c_i > 0:
                    # free_vals[i] <= remaining / c_i
                    hi = min(hi, math.floor(remaining / c_i))
                else:
                    # c_i < 0: free_vals[i] >= remaining / -c_i
                    lo = max(lo, math.ceil(remaining / c_i))

            if lo > hi:
                # Branch is impossible, prune
                return

            # Search all press counts
            for presses in range(lo, hi + 1):
                free_vals[free_col] = presses
                dfs(i + 1, free_sum + presses)
            del free_vals[free_col]

        dfs(0, 0)

        if best == math.inf:
            raise ValueError("No valid solution found")

        return best


class AOCDay10(AOCDay):
    def tests(self):
        return [(TESTDATA, 7, 33)]

    def parse_data(self, s):
        return [Machine(l) for l in s.strip().splitlines()]

    def part1(self, machines):
        return sum(m.indicators_fewest_presses() for m in machines)

    def part2(self, machines):
        total = 0
        for i, m in enumerate(machines):
            total += m.joltage_fewest_presses_linear()
            self.progress(i + 1, len(machines))
        return total


run(AOCDay10)
