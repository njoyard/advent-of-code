from dataclasses import dataclass
from fractions import Fraction


@dataclass
class Pivot:
    row: dict
    rhs: tuple


class LinearSystem:
    """
    Linear system solver by gaussian elimination. Keeps the system in RREF form.

    API:
        # Create system; dimension defaults to 1
        system = LinearSystem(3)

        # add 1*a + 2*b + ... = (9, 8, 7)
        system.add_equation({"a":1, "b":2, ...}, 9, 8, 7)

        # Solve for a given variable (returns a tuple of Fractions)
        x = system.solve_for("x")

        # Reduce 1*a + 2*b + ... = (9,8,7); does not mutate the system
        # (note: return values have Fractions)
        reduced_lhs, reduced_rhs = system.reduce({"a":1, "b":2, ...}, 9, 8, 7)
    """

    def __init__(self, dim=1):
        self.pivots = {}
        self.dim = dim

    def _cancel_pivot(self, pivot, prow, prhs, row, rhs):
        # Eliminate pivot in row
        factor = row[pivot]
        for k, c in prow.items():
            row[k] = row.get(k, 0) - factor * c

            # Make sure we remove zero coefficients
            if row[k] == 0:
                del row[k]

        rhs = tuple(rhs[i] - factor * prhs[i] for i in range(self.dim))

        return row, rhs

    def _reduce_row(self, row, rhs):
        # Eliminate all pivots
        for pivot, p in self.pivots.items():
            if pivot in row:
                row, rhs = self._cancel_pivot(pivot, p.row, p.rhs, row, rhs)

        return row, rhs

    def reduce(self, coeffs, *rhs):
        if len(rhs) != self.dim:
            raise ValueError(f"Expected {self.dim} values in RHS, got {len(rhs)}")

        reduced, rrhs = self._reduce_row(
            {k: Fraction(c) for k, c in coeffs.items() if c != 0},
            tuple(Fraction(x) for x in rhs),
        )
        return reduced, *rrhs

    def add_equation(self, coeffs, *rhs):
        if len(rhs) != self.dim:
            raise ValueError(f"Expected {self.dim} values in RHS, got {len(rhs)}")

        # Build row with nonzero coefficients
        row = {k: Fraction(c) for k, c in coeffs.items() if c != 0}

        # Cancel all existing pivots
        row, rhs = self._reduce_row(row, tuple(Fraction(x) for x in rhs))

        # No nonzero coefficients remaining?
        if len(row) == 0:
            if any(x != 0 for x in rhs):
                raise ValueError(
                    f"Inconsistent equation: 0 = ({', '.join(map(str, rhs))})"
                )

            # Skip 0 = 0 - equation was redundant
            return

        # Choose first key as pivot (has nonzero coeff by construction)
        pivot = next(iter(row))

        # Reduce pivot coefficient to 1
        factor = row[pivot]
        row = {k: c / factor for k, c in row.items()}
        rhs = tuple(x / factor for x in rhs)

        # Back-substitute (keep the system in RREF form)
        for p in self.pivots.values():
            if pivot not in p.row:
                continue
            p.row, p.rhs = self._cancel_pivot(pivot, row, rhs, p.row, p.rhs)

        # Save pivot
        self.pivots[pivot] = Pivot(row, rhs)

    def solve_for(self, key):
        rem, *rhs = self.reduce({key: Fraction(1)}, *([Fraction(0)] * self.dim))
        if len(rem):
            raise ValueError(
                f"Cannot solve for {key}: {rem} = ({', '.join(map(str, rhs))}) remain"
            )

        return (-x for x in rhs)
