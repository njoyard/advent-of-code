from fractions import Fraction


class LinearSystem:
    """
    Linear system solver by gaussian elimination
    """

    def __init__(self, dim=1):
        self.rows = []
        self.pivots = {}
        self.dim = dim

    def reduce_row(self, row, *rhs):
        if len(rhs) != self.dim:
            raise ValueError(f"Expected {self.dim} values in RHS, got {len(rhs)}")

        for pivot, (other, *orhs) in self.pivots.items():
            if pivot not in row:
                # Skip this pivot, coefficient is zero in row
                continue

            # Cancel pivot in row
            factor = row[pivot]
            for k, c in other.items():
                row[k] = row.get(k, 0) - factor * c

                # Make sure we remove 0 coefficients
                if row[k] == 0:
                    del row[k]

            rhs = tuple(rhs[i] - factor * orhs[i] for i in range(self.dim))

        return row, *rhs

    def add_equation(self, coeffs, *rhs):
        if len(rhs) != self.dim:
            raise ValueError(f"Expected {self.dim} values in RHS, got {len(rhs)}")

        # Build row with nonzero coefficients
        row = {k: Fraction(c) for k, c in coeffs.items() if c != 0}

        # Cancel all existing pivots
        row, *rhs = self.reduce_row(row, *(Fraction(x) for x in rhs))

        # No nonzero coefficients remaining?
        if len(row) == 0:
            if some(x != 0 for x in rhs):
                raise ValueError(f"Inconsistent equation: 0 = ({', '.join(rhs)})")

            # Skip 0 = 0 - equation was redundant
            return

        # Choose first key as pivot (has nonzero coeff by construction)
        pivot = next(iter(row))

        # Reduce pivot coefficient to 1
        factor = row[pivot]
        row = {k: c / factor for k, c in row.items()}

        # Save pivot
        self.pivots[pivot] = (row, *(x / factor for x in rhs))

    def solve_for(self, key):
        rem, *rhs = self.reduce_row({key: Fraction(1)}, *([Fraction(0)] * self.dim))
        if len(rem):
            raise ValueError(
                f"Cannot solve for {key}: {rem} = ({', '.join(float(x) for x in rhs)}) remain"
            )

        return (-x for x in rhs)
