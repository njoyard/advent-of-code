
class Func {
    constructor(init, diff, mod) {
        this.init = BigInt(init) % BigInt(mod);
        this.diff = BigInt(diff) % BigInt(mod);
        this.mod = BigInt(mod);
    }

    compute(x) {
        return (this.init + this.diff * BigInt(x)) % this.mod;
    }

    composeSelf() {
        return this.compose(this);
    }

    compose(other) {
        if (other.mod !== this.mod) {
            throw new Error("same mod only");
        }
        let newInit = (this.init + other.init * this.diff) % this.mod;
        let newDiff = (this.diff * other.diff) % this.mod
        return new Func(newInit, newDiff, this.mod);
    }

    toString() {
        return `${this.init} + ${this.diff}*x mod ${this.mod}`;
    }

    clone() {
        return new Func(this.init, this.diff, this.mod);
    }
}

function execute(stack, commands) {
    for (const command of commands) {
        if (command.command === 'cut') {
            stack.cut(command.count);
        }
        if (command.command === 'increment') {
            stack.increment(command.count);
        }
        if (command.command === 'new') {
            stack.newStack();
        }
    }
    return stack;
}

class OppositeStack {
    constructor(toFollow, total) {
        this.toFollow = toFollow;
        this.currentPosition = toFollow;
        this.total = total;
    }

    newStack() {
        this.currentPosition = this.total - this.currentPosition - 1n;
    }

    cut(val) {
        val = this.total - val;
        val = val < 0n ? (this.total + val) : val;
        const move = val % this.total;
        if (this.currentPosition < move) {
            const staying = this.total - move;
            this.currentPosition = staying + this.currentPosition;
        } else {
            this.currentPosition = this.currentPosition - move;
        }
    }

    increment(delta) {
        let pos = 0n;
        let i = 0n;
        const ceil = this.total % delta === 0 ? 0n : 1n;
        const toMul = (this.total / delta) + ceil;
        while (pos !== this.currentPosition) {
            const diff = this.currentPosition - pos;
            if (diff % delta === 0n) {
                const stepDelta = diff / delta;
                this.currentPosition = i + stepDelta;
                return;
            }
            pos = (pos + delta * toMul) % this.total;
            i += toMul;
        }
        throw new Error();
    }
}

// newpos(x) = ax + b

const INPUT = `
cut 8808
deal with increment 59
deal into new stack
deal with increment 70
cut -5383
deal with increment 4
deal into new stack
cut 9582
deal with increment 55
cut -355
deal with increment 61
deal into new stack
cut -6596
deal with increment 8
cut 4034
deal with increment 37
cut -8183
deal with increment 16
cut 9529
deal with increment 24
cut -7751
deal with increment 15
cut -8886
deal with increment 17
deal into new stack
cut -1157
deal with increment 74
cut -6960
deal with increment 49
cut 9032
deal with increment 47
cut 8101
deal with increment 59
cut -8119
deal with increment 35
cut -2017
deal with increment 10
cut -4431
deal with increment 47
cut 5712
deal with increment 18
cut 4424
deal with increment 69
cut 5382
deal with increment 40
cut -4266
deal with increment 58
cut -8911
deal with increment 24
cut 8231
deal with increment 74
cut -2055
deal into new stack
cut -1308
deal with increment 31
deal into new stack
deal with increment 18
cut 4815
deal with increment 5
deal into new stack
cut 1044
deal with increment 75
deal into new stack
deal with increment 13
cut 177
deal into new stack
deal with increment 28
cut 5157
deal with increment 31
deal into new stack
cut -8934
deal with increment 50
cut 4183
deal with increment 50
cut 1296
deal with increment 5
cut -5162
deal with increment 52
deal into new stack
cut -5207
deal with increment 30
cut -2767
deal with increment 71
deal into new stack
cut 5671
deal with increment 67
cut 4818
deal with increment 35
cut 9234
deal with increment 58
cut -8832
deal with increment 72
cut 1289
deal with increment 55
cut -8444
deal into new stack
deal with increment 19
cut -5512
deal with increment 29
cut 3680
`

function mod(a, b) {
  while (a < 0n) {
    a += b
  }

  return a % b
}

let shuffles = {
  'deal into new stack': () => {
    return { slope: -1n, offset: -1n }
  },
  'deal with increment ([0-9]+)': (increment) => {
    return { slope: BigInt(increment), offset: 0n }
  },
  'cut (-?[0-9]+)': (count) => {
    return { slope: 1n, offset: -BigInt(count) }
  }
}

function compose(first, second, length) {
  return {
    slope: mod(first.slope * second.slope, length),
    offset: mod(second.slope * first.offset + second.offset, length)
  }
}

function repeat({ slope, offset }, repetitions, length) {
  if (repetitions === 1n) {
    return { slope, offset }
  } else if (repetitions % 2n === 0n) {
    return repeat({
      slope: mod(slope * slope, length),
      offset: mod(slope * offset + offset, length)
    }, repetitions / 2n, length)
  } else {
    return compose({ slope, offset }, repeat({ slope, offset }, repetitions - 1n, length), length)
  }
}

function run({ slope, offset }, index, length) {
  return mod(slope * index + offset, length)
}

function extEuclid(a, b) {
  if (b === 0n) return [a, 1n, 0n]
  let [d, u, v] = extEuclid(b, mod(a, b))
  return [d, v, u - a / b * v]
}

function invert({ slope, offset }, index, length) {
  /*
    Solve slope * x + offset = index (mod length) 
       ie ax = b (mod m)

    => find u the inverse (mod m) of a using ext euclid algo
    => multiply equation above by u
    => x = bu (mod m) 
   */

  let a = slope
  let b = offset - index
  let m = length

  a = mod(a, m)
  b = mod(b, m)

  // au + mv = gcd(a, m) => au = 1 - mv = 1 (mod m)
  let [gcd, u, v] = extEuclid(a, m)
  
  return mod(b * u, m)
}

function doShuffle({ name, text, cards, repetitions, extract, find }) {
  let shufs = text.split('\n').filter(Boolean).map(line => {
    for (let [expr, fun] of Object.entries(shuffles)) {
      let match = line.match(new RegExp(`^${expr}$`))
      if (match) {
        return fun(match[1])
      }
    }
  })

  console.log(`------- ${name} -------`)

  repetitions = repetitions || 1n

  let transform = { slope: 1n, offset: 0n }
  for (let shuf of shufs) {
    transform = compose(transform, shuf, cards)
  }

  transform = repeat(transform, repetitions, cards)

  console.log(`Operation repeated ${repetitions} times with ${cards} cards is: newindex := ${transform.slope} * oldindex + ${transform.offset}`)

  if (find) {
    console.log(`card ${find} is at index ${run(transform, find, cards)}`)
  } else if (extract) {
    console.log(`card at index ${extract} is ${invert(transform, extract, cards)}`)
  } else {
    let output = []
    for (let i = 0n; i < cards; i++) {
      let newindex = run(transform, i, cards)
      output[newindex] = i
    }
    console.log('cards after transform: ' + output.join(' '))
    let routput = []
    for (let i = 0n; i < cards; i++) {
      let newindex = invert(transform, output[i], cards)
      routput[newindex] = output[i]
    }
    console.log('cards after rev transform: ' + routput.join(' '))
  }

  console.log('')
}

(async function() {
  let inputs = [
    {
      name: "new stack test",
      text: `
deal into new stack
`,
      cards: 10n
    },
    {
      name: "cut 3 test",
      text: `
cut 3
`,
      cards: 10n
    },
    {
      name: "cut -4 test",
      text: `
cut -4
`,
      cards: 10n
    },
    {
      name: "deal inc 3 test",
      text: `
deal with increment 3
`,
      cards: 10n
    },
    {
      name: "test expecting 0 3 6 9 2 5 8 1 4 7",
      text: `
deal with increment 7
deal into new stack
deal into new stack
`,
      cards: 10n
    },
    {
      name: "test expecting 3 0 7 4 1 8 5 2 9 6",
      text: `
cut 6
deal with increment 7
deal into new stack
`,
      cards: 10n
    },
    {
      name: "test expecting 6 3 0 7 4 1 8 5 2 9",
      text: `
deal with increment 7
deal with increment 9
cut -2
`,
      cards: 10n
    },
    {
      name: "test expecting 9 2 5 8 1 4 7 0 3 6",
      text: `
deal into new stack
cut -2
deal with increment 7
cut 8
cut -4
deal with increment 7
cut 3
deal with increment 9
deal with increment 3
cut -1
`,
      cards: 10n
    },
    {
      name: "part 1",
      text: INPUT,
      find: 2019n,
      cards: 10007n
    },
    {
      name: "part 2",
      text: INPUT,
      cards: 119315717514047n,
      repetitions: 101741582076661n,
      extract: 2020n
    }
  ]

  for (let item of inputs) {
    doShuffle(item)
  }

  // BORROWED

  (function() {

    let data = INPUT
    const commands = data.toString().split('\n')
        .map(x => x.trim().split(' ')).map(row => {
            if (row[0] === 'cut') {
                return {
                    command: 'cut',
                    count: BigInt(row[1])
                }
            }
            if (row[1] === 'with') {
                return {
                    command: 'increment',
                    count: BigInt(row[3])
                }
            }

            return {
                command: 'new'
            }
        });

    let deckSize = 119315717514047n
    const forw = new OppositeStack(0n, deckSize);
    const forw2 = new OppositeStack(1n, deckSize);
    const revCommands = commands.reverse();
    execute(forw, revCommands, deckSize);
    execute(forw2, revCommands, deckSize);    
    const diff = forw2.currentPosition - forw.currentPosition % deckSize;
    console.log(`function is:${forw.currentPosition}+x*${diff} mod ${deckSize}`);
    const func = new Func(forw.currentPosition, diff, deckSize);
    const times = 101741582076661n;
    const bitRep = times.toString(2);
    let map = new Map();
    let allFunc = func;
    map.set(0, allFunc);
    for (let i = 1; i < bitRep.length; i++) {
        allFunc = allFunc.composeSelf();
        map.set(i, allFunc.clone());
    }
    var bitRepArr = bitRep.split('').reverse();
    let full = undefined;
    for (let i = 0; i < bitRep.length; i++) {
        if (bitRepArr[i] === '1') {
            if (full === undefined) {
                full = map.get(i).clone();
            } else {
                full = full.compose(map.get(i));
            }
        }
    }
    console.log((full.compute(2020n) + deckSize) % deckSize);

  })()
})()

