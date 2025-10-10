from lib import AOCDay, run
from collections import namedtuple
from math import gcd


# Deck transformations as linear transformations (offset, ratio)
# Card at index I moves to ((I * ratio) + offset) % decksize
deal = lambda decksize: (decksize - 1, -1)
inc = lambda inc: lambda decksize: (0, inc)
cut = lambda off: lambda decksize: (-off, 1)


# Compute composition of b after a, returning total offset and ratio modulo decksize
def compose(a, b, decksize):
    oa, ra = a
    ob, rb = b
    return ((rb * oa + ob) % decksize, (rb * ra) % decksize)


# Apply ratio and offset
def apply(transform, value, decksize):
    o, r = transform
    return (r * value + o) % decksize


# Compute the linear transformation of the whole shuffle modulo decksize
def get_shuffle_transform(shuffle, decksize):
    transform = (0, 1)
    for technique in shuffle:
        transform = compose(transform, technique(decksize), decksize)
    return transform


class AOCDay22(AOCDay):
    def parse_data(self, s):
        shuffle = []
        for l in s.strip().splitlines():
            if l.startswith("cut"):
                count = int(l[4:])
                shuffle.append(cut(count))
            elif l.startswith("deal with increment"):
                count = int(l[20:])
                shuffle.append(inc(count))
            else:
                shuffle.append(deal)
        return shuffle

    def part1(self, shuffle):
        card = 2019
        decksize = 10007

        transform = get_shuffle_transform(shuffle, decksize)

        return apply(transform, card, decksize)

    def part2(self, shuffle):
        position = 2020
        decksize = 119315717514047
        repeat = 101741582076661

        transform = get_shuffle_transform(shuffle, decksize)
        b, a = transform

        # (all equalities below are mod decksize)
        # shuffle(i)    = a * i + b
        # shuffle**2(i) = a(a * i + b) + b
        #               = a**2 * i + a * b + b
        # shuffle**3(i) = a**2 *(a * i + b) + a * b + b
        #               = a**3 * i + a**2 * b + a * b + b
        # shuffle**n(i) = a**n * i + b * (1 + a + a**2 + ... + a**(n - 1))
        #               = A * i + B
        # with: A = a**n
        #       B = b * (1 + a + a**2 + ... + a**(n - 1))
        #         = b * (a ** n - 1) / (a - 1)
        #         = b * (A - 1) / (a - 1)
        #
        # Card C ends up at position A * C + B
        # So at position P, card is (P - B) / A (mod decksize)
        #
        # We'll need a**n mod decksize and the inverses of (a-1) and A mod decksize

        assert a != 1, "a is 1"
        assert gcd(a - 1, decksize) == 1, "a-1 and deck size are not coprime"

        # Use fast exponentiation modulo decksize, much faster than (a ** repeat) % decksize
        A = pow(a, repeat, decksize)

        assert gcd(A, decksize) == 1, "A and deck size are not coprime"

        # Use pow to compute the inverse modulo decksize
        B = (b * (A - 1) * pow(a - 1, -1, decksize)) % decksize
        card = ((position - B) * pow(A, -1, decksize)) % decksize

        # Reverse check
        assert apply((B, A), card, decksize) == position
        return card


run(AOCDay22)


94311963871150
