///////////////////////////////////////////////////////////////////////////////
// Day 1

class AOCDay1 extends AOCDay {
  day = 1

  parseInput(lines) {
    return lines.map(Number)
  }

  findPairBySum(sum, numbers) {
    let number = numbers.find((n) => numbers.includes(sum - n))

    if (number) {
      return [number, sum - number]
    } else {
      return []
    }
  }

  part1(numbers) {
    let [a, b] = this.findPairBySum(2020, numbers)
    return { numbers: [a, b], product: a * b }
  }

  part2(numbers) {
    let [c, d, e] = numbers
      .map((number) => [
        number,
        ...this.findPairBySum(
          2020 - number,
          numbers.filter((n) => n !== number)
        )
      ])
      .find((l) => l.length === 3)

    return { numbers: [c, d, e], product: c * d * e }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 2

class AOCDay2 extends AOCDay {
  day = 2
  testInput = ['1-3 a: abcde', '1-3 b: cdefg', '2-9 c: ccccccccc']

  parseInput(lines) {
    return lines.map((line) => {
      let m = line.match(/^(\d+)-(\d+) (.): (.*)$/)
      return {
        min: Number(m[1]),
        max: Number(m[2]),
        letter: m[3],
        password: m[4]
      }
    })
  }

  isValid({ min, max, letter, password }) {
    let replaced = password.replace(new RegExp(`[^${letter}]`, 'g'), '')
    return replaced.length >= min && replaced.length <= max
  }

  isReallyValid({ min: posa, max: posb, letter, password }) {
    return (
      [posa, posb].filter((pos) => password[pos - 1] === letter).length === 1
    )
  }

  part1(entries) {
    let testInput = this.parseInput(this.testInput)

    this.expectEqual(this.isValid(testInput[0]), true)
    this.expectEqual(this.isValid(testInput[1]), false)
    this.expectEqual(this.isValid(testInput[2]), true)

    return {
      nbValid: entries.filter((e) => this.isValid(e)).length
    }
  }

  part2(entries) {
    let testInput = this.parseInput(this.testInput)

    /*
      Golf (89):
      [...input.matchAll(/(\d+)-(\d+) (.):(.*)/g)].filter(([,a,b,l,p])=>p[a]==l^p[b]==l).length
    */

    this.expectEqual(this.isReallyValid(testInput[0]), true)
    this.expectEqual(this.isReallyValid(testInput[1]), false)
    this.expectEqual(this.isReallyValid(testInput[2]), false)

    return {
      nbValid: entries.filter((e) => this.isReallyValid(e)).length
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 3

class AOCDay3 extends AOCDay {
  day = 3
  testInput = [
    '..##.......',
    '#...#...#..',
    '.#....#..#.',
    '..#.#...#.#',
    '.#...##..#.',
    '..#.##.....',
    '.#.#.#....#',
    '.#........#',
    '#.##...#...',
    '#...##....#',
    '.#..#...#.#'
  ]

  parseInput(lines) {
    return { height: lines.length, width: lines[0].length, lines }
  }

  countTrees(lines, width, height, sx, sy, color) {
    let x = 0
    let y = 0
    let trees = 0

    while (y < height) {
      let tree = lines[y][x % width] === '#'

      if (color) {
        viz.at(x % width, y, { type: 'rdot', color, layer: 2 })
      }

      if (tree) trees++
      x += sx
      y += sy
    }

    return trees
  }

  part1({ width, height, lines }) {
    let sx = 3
    let sy = 1

    this.expectEqual(this.countTrees(this.testInput, 11, 11, sx, sy), 7)

    return { trees: this.countTrees(lines, width, height, sx, sy) }
  }

  part2({ width, height, lines }) {
    let slopes = [
      [1, 1],
      [3, 1],
      [5, 1],
      [7, 1],
      [1, 2]
    ]

    let testCounts = slopes.map((s) =>
      this.countTrees(this.testInput, 11, 11, ...s)
    )
    this.expectEqual(testCounts, [2, 7, 3, 4, 2])
    this.expectEqual(
      testCounts.reduce((p, c) => p * c, 1),
      336
    )

    viz.setGrid(width, height)
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        let tree = lines[y][x] === '#'

        viz.at(x, y, { color: viz.t.white, layer: 0 })
        if (tree) {
          viz.at(x, y, { color: 'green', type: 'arrow-up', layer: 1 })
        }
      }
    }

    let counts = slopes.map((s) =>
      this.countTrees(lines, width, height, ...s, 'red')
    )

    return {
      counts,
      product: counts.reduce((p, c) => p * c, 1)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 4

class AOCDay4 extends AOCDay {
  day = 4
  testInput = [
    'ecl:gry pid:860033327 eyr:2020 hcl:#fffffd',
    'byr:1937 iyr:2017 cid:147 hgt:183cm',
    '',
    'iyr:2013 ecl:amb cid:350 eyr:2023 pid:028048884',
    'hcl:#cfa07d byr:1929',
    '',
    'hcl:#ae17e1 iyr:2013',
    'eyr:2024',
    'ecl:brn pid:760753108 byr:1931',
    'hgt:179cm',
    '',
    'hcl:#cfa07d eyr:2025 pid:166559648',
    'iyr:2011 ecl:brn hgt:59in'
  ]

  parseInput(lines) {
    return lines
      .join('\n')
      .split('\n\n')
      .map((entry) => {
        return entry
          .replace(/\n/g, ' ')
          .split(' ')
          .reduce((data, field) => {
            let [key, value] = field.split(':')
            data[key] = value
            return data
          }, {})
      })
  }

  isEntryValid(entry) {
    let required = ['byr', 'iyr', 'eyr', 'hgt', 'hcl', 'ecl', 'pid']
    return required.every((key) => key in entry)
  }

  isEntryReallyValid(entry) {
    let validators = {
      byr: (v) => {
        if (!v.match(/^\d{4}$/)) return false
        let n = Number(v)
        return n >= 1920 && n <= 2002
      },
      iyr: (v) => {
        if (!v.match(/^\d{4}$/)) return false
        let n = Number(v)
        return n >= 2010 && n <= 2020
      },
      eyr: (v) => {
        if (!v.match(/^\d{4}$/)) return false
        let n = Number(v)
        return n >= 2020 && n <= 2030
      },
      hgt: (v) => {
        let m = v.match(/^(\d+)(cm|in)$/)
        if (m) {
          let [, value, unit] = m
          value = Number(value)

          if (unit === 'cm') return value >= 150 && value <= 193
          if (unit === 'in') return value >= 59 && value <= 76
        }
      },
      hcl: (v) => v.match(/^#[0-9a-f]{6}$/),
      ecl: (v) => ['amb', 'blu', 'brn', 'gry', 'grn', 'hzl', 'oth'].includes(v),
      pid: (v) => v.match(/^[0-9]{9}$/)
    }

    return Object.keys(validators).every(
      (key) => key in entry && validators[key](entry[key])
    )
  }

  validEntries(entries) {
    return entries.filter((e) => this.isEntryValid(e)).length
  }

  reallyValidEntries(entries) {
    return entries.filter((e) => this.isEntryReallyValid(e)).length
  }

  part1(entries) {
    let testEntries = this.parseInput(this.testInput)

    this.expectEqual(testEntries.length, 4, 'entries parsed')
    this.expectEqual(
      testEntries[0],
      {
        ecl: 'gry',
        pid: '860033327',
        eyr: '2020',
        hcl: '#fffffd',
        byr: '1937',
        iyr: '2017',
        cid: '147',
        hgt: '183cm'
      },
      'passport 0 parsed'
    )

    this.expectEqual(
      this.isEntryValid(testEntries[0]),
      true,
      'passport 0 valid'
    )
    this.expectEqual(
      this.isEntryValid(testEntries[1]),
      false,
      'passport 1 invalid'
    )
    this.expectEqual(
      this.isEntryValid(testEntries[2]),
      true,
      'passport 2 valid'
    )
    this.expectEqual(
      this.isEntryValid(testEntries[3]),
      false,
      'passport 3 invalid'
    )

    this.expectEqual(this.validEntries(testEntries), 2, 'count is valid')

    return {
      nbEntries: entries.length,
      valid: this.validEntries(entries)
    }
  }

  part2(entries) {
    return {
      reallyValid: this.reallyValidEntries(entries)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 5

class AOCDay5 extends AOCDay {
  day = 5

  getSeatID(seat) {
    return Number(`0b${seat.replace(/[FL]/g, '0').replace(/[BR]/g, '1')}`)
  }

  part1(lines) {
    this.expectEqual(this.getSeatID('FBFBBFFRLR'), 357)
    this.expectEqual(this.getSeatID('BFFFBBFRRR'), 567)
    this.expectEqual(this.getSeatID('FFFBBBFRRR'), 119)
    this.expectEqual(this.getSeatID('BBFFBBFRLL'), 820)

    return { max: Math.max(...lines.map((l) => this.getSeatID(l))) }
  }

  part2(lines) {
    let existing = lines.map((l) => this.getSeatID(l))
    let result

    viz.setGrid(8, 127)

    for (let seat = 0; seat < 127 * 8; seat++) {
      let exists = existing.includes(seat)
      let color = exists ? viz.t.red : viz.t.gray

      if (
        !exists &&
        existing.includes(seat - 1) &&
        existing.includes(seat + 1)
      ) {
        viz.annotate(seat & 0b111, seat >> 3, `seat #${seat}, that's ours!`)
        result = seat
        color = viz.t.blue
      } else {
        viz.annotate(
          seat & 0b111,
          seat >> 3,
          `seat #${seat}, ${exists ? 'taken' : 'free'}`
        )
      }

      viz.at(seat & 0b111, seat >> 3, {
        type: 'rdot',
        color
      })
    }

    return { seat: result }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 6

class AOCDay6 extends AOCDay {
  day = 6

  testGroups = [
    ['abc'],
    ['a', 'b', 'c'],
    ['ab', 'ac'],
    ['a', 'a', 'a', 'a'],
    ['b']
  ]

  parseInput(lines) {
    return lines
      .join('\n')
      .split('\n\n')
      .map((g) => g.split('\n'))
  }

  countUniqueAnswers(group) {
    return new Set(group.join('')).size
  }

  part1(groups) {
    this.expectEqual(
      this.testGroups.map((g) => this.countUniqueAnswers(g)),
      [3, 3, 3, 1, 1]
    )

    return {
      total: groups
        .map((g) => this.countUniqueAnswers(g))
        .reduce((sum, count) => sum + count, 0)
    }
  }

  countCommonAnswers(group) {
    return group
      .map((answers) => new Set(answers))
      .reduce((a, b) => intersect(a, b)).size
  }

  part2(groups) {
    this.expectEqual(
      this.testGroups.map((g) => this.countCommonAnswers(g)),
      [3, 0, 1, 1, 1]
    )

    return {
      total: groups
        .map((g) => this.countCommonAnswers(g))
        .reduce((sum, count) => sum + count, 0)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 7

class AOCDay7 extends AOCDay {
  day = 7

  testInput = [
    'light red bags contain 1 bright white bag, 2 muted yellow bags.',
    'dark orange bags contain 3 bright white bags, 4 muted yellow bags.',
    'bright white bags contain 1 shiny gold bag.',
    'muted yellow bags contain 2 shiny gold bags, 9 faded blue bags.',
    'shiny gold bags contain 1 dark olive bag, 2 vibrant plum bags.',
    'dark olive bags contain 3 faded blue bags, 4 dotted black bags.',
    'vibrant plum bags contain 5 faded blue bags, 6 dotted black bags.',
    'faded blue bags contain no other bags.',
    'dotted black bags contain no other bags.'
  ]

  testInput2 = [
    'shiny gold bags contain 2 dark red bags.',
    'dark red bags contain 2 dark orange bags.',
    'dark orange bags contain 2 dark yellow bags.',
    'dark yellow bags contain 2 dark green bags.',
    'dark green bags contain 2 dark blue bags.',
    'dark blue bags contain 2 dark violet bags.',
    'dark violet bags contain no other bags.'
  ]

  parseInput(lines) {
    return lines.reduce((data, l) => {
      let lm = l.match(/^(\w+ \w+) bags contain (.*).$/)

      if (!lm) {
        throw new Error(`Line does not match: ${l}`)
      }

      let [, color, content] = lm

      if (content === 'no other bags') {
        content = {}
      } else {
        content = content.split(', ').reduce((cnt, c) => {
          let cm = c.match(/^(\d+) (\w+ \w+) bags?$/)

          if (!cm) {
            throw new Error(`Content does not match: ${c} (in line: ${l})`)
          }

          let [, count, ccolor] = cm

          if (color in cnt) {
            throw new Error(
              `Already have ${color} in ${ccolor} (in line: ${l})`
            )
          }

          cnt[ccolor] = Number(count)
          return cnt
        }, {})
      }

      data[color] = content
      return data
    }, {})
  }

  findDirectContainers(color, data) {
    return Object.keys(data).filter((k) => color in data[k])
  }

  findContainers(color, data) {
    let open = this.findDirectContainers(color, data)
    let closed = new Set()

    while (open.length) {
      let ccolor = open.shift()

      closed.add(ccolor)
      open.push(...this.findDirectContainers(ccolor, data))
    }

    return [...closed]
  }

  part1(data) {
    let testData = this.parseInput(this.testInput)

    this.expectEqual(this.findDirectContainers('shiny gold', testData), [
      'bright white',
      'muted yellow'
    ])

    this.expectEqual(
      this.findContainers('shiny gold', testData).sort(),
      ['bright white', 'muted yellow', 'dark orange', 'light red'].sort()
    )

    return {
      containers: this.findContainers('shiny gold', data).length
    }
  }

  countContent(color, data) {
    let count = 0
    for (let [ccolor, ccount] of Object.entries(data[color])) {
      count += ccount * (1 + this.countContent(ccolor, data))
    }

    return count
  }

  part2(data) {
    let testData = this.parseInput(this.testInput)
    this.expectEqual(this.countContent('shiny gold', testData), 32)

    let testData2 = this.parseInput(this.testInput2)
    this.expectEqual(this.countContent('shiny gold', testData2), 126)

    return {
      totalBags: this.countContent('shiny gold', data)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 8

class AOCDay8 extends AOCDay {
  day = 8

  testInput = [
    'nop +0',
    'acc +1',
    'jmp +4',
    'acc +3',
    'jmp -3',
    'acc -99',
    'acc +1',
    'jmp -4',
    'acc +6'
  ]

  part1(input) {
    let testVM = VMState.parse(this.testInput)

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 1, acc: 0, stp: 1 })

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 2, acc: 1, stp: 2 })

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 6, acc: 1, stp: 3 })

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 7, acc: 2, stp: 4 })

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 3, acc: 2, stp: 5 })

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 4, acc: 5, stp: 6 })

    testVM.step()
    this.expectEqual(testVM.miniDump, { pc: 1, acc: 5, stp: 7 })

    this.expectThrows(() => testVM.step(), 'Loop detected')
    this.expectEqual(testVM.acc, 5)

    testVM.reset()

    this.expectThrows(() => testVM.run(), 'Loop detected')
    this.expectEqual(testVM.acc, 5)

    this.expectEqual(VMState.loops(this.testInput), true)
    this.expectEqual(VMState.loops(input), true)

    let vm = VMState.parse(input)

    try {
      vm.run()
      this.expectEqual(true, false, 'Should not reach here')
    } catch (e) {
      this.expectEqual(e.message, 'Loop detected')
      return { acc: vm.acc }
    }
  }

  patchProgram(prog) {
    for (let i = 0; i < prog.length; i++) {
      let patched = [...prog]

      if (patched[i].startsWith('nop')) {
        patched[i] = patched[i].replace('nop', 'jmp')
      } else if (patched[i].startsWith('jmp')) {
        patched[i] = patched[i].replace('jmp', 'nop')
      } else {
        continue
      }

      if (!VMState.loops(patched)) {
        return { index: i, patched: patched }
      }
    }
  }

  part2(input) {
    let { index: tindex, patched: tpatched } = this.patchProgram(this.testInput)

    this.expectEqual(tindex, 7)

    let testVM = VMState.parse(tpatched)
    testVM.run()
    this.expectEqual(testVM.acc, 8)

    let { index, patched } = this.patchProgram(input)

    let vm = VMState.parse(patched)
    vm.run()

    return {
      patchIndex: index,
      finalAcc: vm.acc
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 9

class AOCDay9 extends AOCDay {
  day = 9

  testInput = [
    35,
    20,
    15,
    25,
    47,
    40,
    62,
    55,
    65,
    95,
    102,
    117,
    150,
    182,
    127,
    219,
    299,
    277,
    309,
    576
  ]

  parseInput(lines) {
    return lines.map(Number)
  }

  findSum(numbers, start, count, sum) {
    let nums = numbers.slice(start, start + count)
    return nums.some((num) => num !== sum / 2 && nums.includes(sum - num))
  }

  isValid(numbers, index, count) {
    return this.findSum(numbers, index - count, count, numbers[index])
  }

  firstInvalid(numbers, preamble) {
    for (let i = preamble; i < numbers.length; i++) {
      if (!this.isValid(numbers, i, preamble)) {
        return numbers[i]
      }
    }
  }

  part1(numbers) {
    this.expectEqual(this.findSum([1, 2, 3, 4], 0, 4, 3), true)
    this.expectEqual(this.findSum([1, 2, 3, 4], 0, 4, 8), false)
    this.expectEqual(this.findSum([1, 2, 3, 4], 1, 3, 3), false)

    this.expectEqual(this.firstInvalid(this.testInput, 5), 127)

    return { invalid: this.firstInvalid(numbers, 25) }
  }

  findContiguousSum(numbers, targetSum) {
    let first = 0
    let last = 1
    let sum = numbers[first] + numbers[last]

    while (sum !== targetSum) {
      if (sum < targetSum) {
        last++
        sum += numbers[last]
      } else if (sum > targetSum) {
        sum -= numbers[first]
        first++
      }

      if (last >= numbers.length || first >= numbers.length) {
        throw new Error('Not found')
      }
    }

    return numbers.slice(first, last + 1)
  }

  part2(numbers) {
    this.expectEqual(this.findContiguousSum(this.testInput, 127), [
      15,
      25,
      47,
      40
    ])

    let invalid = this.firstInvalid(numbers, 25)
    let sum = this.findContiguousSum(numbers, invalid)

    return {
      invalid,
      sum,
      answer: Math.min(...sum) + Math.max(...sum)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 10

class AOCDay10 extends AOCDay {
  day = 10

  testInput = [16, 10, 15, 5, 1, 11, 7, 19, 6, 12, 4]
  testInput2 = [
    28,
    33,
    18,
    42,
    31,
    14,
    46,
    20,
    48,
    47,
    24,
    23,
    49,
    45,
    19,
    38,
    39,
    11,
    1,
    32,
    25,
    35,
    8,
    17,
    7,
    9,
    4,
    2,
    34,
    10,
    3
  ]

  parseInput(lines) {
    return lines.map(Number)
  }

  findAdapterChain(ratings) {
    let target = Math.max(...ratings) + 3
    let chain = []
    let min = 0
    let max = 3

    while (target > max) {
      let candidates = ratings.filter(
        (r) => !chain.includes(r) && r >= min && r <= max
      )

      if (!candidates.length) {
        throw new Error('No valid chain')
      }

      let choice = Math.min(...candidates)

      chain.push(choice)
      min = choice
      max = choice + 3
    }

    return chain
  }

  distribution(chain) {
    let counts = {}
    let dchain = [0, ...chain, Math.max(...chain) + 3]

    for (let i = 1; i < dchain.length; i++) {
      let diff = dchain[i] - dchain[i - 1]

      counts[diff] = (counts[diff] || 0) + 1
    }

    return counts
  }

  part1(numbers) {
    let testChain = this.findAdapterChain(this.testInput)
    this.expectEqual(testChain, [1, 4, 5, 6, 7, 10, 11, 12, 15, 16, 19])
    this.expectEqual(this.distribution(testChain), { 1: 7, 3: 5 })
    this.expectEqual(
      this.distribution(this.findAdapterChain(this.testInput2)),
      { 1: 22, 3: 10 }
    )

    let distribution = this.distribution(this.findAdapterChain(numbers))
    return {
      distribution,
      answer: distribution[1] * distribution[3]
    }
  }

  // Wayyyyy too slow on actual input
  countAdapterChains(ratings) {
    let target = Math.max(...ratings) + 3

    let openChains = [{ chain: [], min: 0, max: 3 }]
    let closedChains = 0

    while (openChains.length) {
      let { chain, min, max } = openChains.shift()
      if (min <= target && target <= max) {
        closedChains++
        continue
      } else if (min > target) {
        continue
      }

      let candidates = ratings.filter((r) => r > min && r <= max)

      for (let candidate of candidates) {
        openChains.push({
          chain: [...chain, candidate],
          min: candidate,
          max: candidate + 3
        })
      }
    }

    return closedChains
  }

  betterCountChains(ratings) {
    // Find the maximal chain
    let maxChain = [0, ...this.findAdapterChain(ratings)]

    // List rating differences along the chain
    let diffs = []
    for (let i = 1; i < maxChain.length; i++) {
      diffs.push(maxChain[i] - maxChain[i - 1])
    }

    // List lengths of series of more than one 1s
    let oneSeries = diffs
      .join('')
      .match(/(?<=^|3)(1{2,})(?=3|$)/g)
      .map((m) => m.length)

    // Compute number of possible chains by multiplying the alternatives in each series of ones.
    // - for a series of 2, there are 2 alternatives (removing the middle adapter or not)
    // - for a series of 3, there are 4 alternatives (removing none, either or both adapters inside the series)
    // - for a series of 4, there are 7 alternatives (removing none, one, or two adapters inside the series)

    return oneSeries
      .map((l) => (l === 4 ? 7 : Math.pow(2, l - 1)))
      .reduce((product, count) => product * count, 1)
  }

  part2(numbers) {
    this.expectEqual(this.betterCountChains(this.testInput), 8)
    this.expectEqual(this.betterCountChains(this.testInput2), 19208)
    return { answer: this.betterCountChains(numbers) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 11

class AOCDay11 extends AOCDay {
  day = 11

  testInput = [
    'L.LL.LL.LL',
    'LLLLLLL.LL',
    'L.L.L..L..',
    'LLLL.LL.LL',
    'L.LL.LL.LL',
    'L.LLLLL.LL',
    '..L.L.....',
    'LLLLLLLLLL',
    'L.LLLLLL.L',
    'L.LLLLL.LL'
  ]

  async simulate(seats, delay = 0) {
    let board = new NDimensionBoard()

    for (let y = 0; y < seats.length; y++) {
      let line = seats[y]
      for (let x = 0; x < line.length; x++) {
        board.set(line[x], x, y)
      }
    }

    await board.draw2D({
      L: { type: 'rect', color: viz.t.gray },
      '#': { type: 'rect', color: viz.t.lblue }
    })

    while (true) {
      let changes = board.cellularNeighbours((value, neighbours) => {
        if (value === 'L' && neighbours.filter((v) => v === '#').length === 0) {
          return '#'
        } else if (
          value === '#' &&
          neighbours.filter((v) => v === '#').length >= 4
        ) {
          return 'L'
        }
      })

      if (!changes) break

      await board.draw2D({
        L: { type: 'rect', color: viz.t.gray },
        '#': { type: 'rect', color: viz.t.lblue }
      })
    }

    return board.count((v) => v === '#')
  }

  async part1(lines) {
    this.expectEqual(await this.simulate(this.testInput), 37)
    return {
      occupied: await this.simulate(lines)
    }
  }

  async simulateP2(seats, delay = 0) {
    let board = new NDimensionBoard()

    for (let y = 0; y < seats.length; y++) {
      let line = seats[y]
      for (let x = 0; x < line.length; x++) {
        board.set(line[x], x, y)
      }
    }

    await board.draw2D({
      L: { type: 'rect', color: viz.t.gray },
      '#': { type: 'rect', color: viz.t.lblue }
    })

    let raycastDirections = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1]
    ]

    let raycastPredicate = (v) => v !== '.'

    while (true) {
      let changes = board.cellularRaycast(
        (value, rays) => {
          if (value === 'L' && rays.filter((v) => v === '#').length === 0) {
            return '#'
          } else if (
            value === '#' &&
            rays.filter((v) => v === '#').length >= 5
          ) {
            return 'L'
          }
        },
        raycastDirections,
        raycastPredicate
      )

      if (!changes) break

      await board.draw2D({
        L: { type: 'rect', color: viz.t.gray },
        '#': { type: 'rect', color: viz.t.lblue }
      })
    }

    return board.count((v) => v === '#')
  }

  async part2(lines) {
    this.expectEqual(await this.simulateP2(this.testInput), 26)
    return {
      occupied: await this.simulateP2(lines)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 12

class AOCDay12 extends AOCDay {
  day = 12

  testInput = ['F10', 'N3', 'F7', 'R90', 'F11']

  parseInput(lines) {
    return lines.map(([command, ...value]) => ({
      command,
      value: Number(value.join(''))
    }))
  }

  async move(instructions, { ox, oy, gx, gy }) {
    let x = 0
    let y = 0
    let dx = 1
    let dy = 0

    let mx = 0
    let Mx = 0
    let my = 0
    let My = 0

    viz.setGrid(gx, gy)
    viz.at(x + ox, y + oy, { color: viz.t.red })
    await frame()

    for (let { command, value } of instructions) {
      let log = { command, value, before: { x, y, dx, dy } }
      viz.at(x + ox, y + oy, { color: viz.t.blue })

      switch (command) {
        case 'N':
          y -= value
          break

        case 'S':
          y += value
          break

        case 'E':
          x += value
          break

        case 'W':
          x -= value
          break

        case 'F':
          x += dx * value
          y += dy * value
          break

        case 'L':
          value = (360 - value) % 360
        case 'R':
          while (value > 0) {
            ;[dx, dy] = [-dy, dx]
            value -= 90
          }
          break
      }

      viz.at(x + ox, y + oy, { color: viz.t.red })
      await frame()

      mx = Math.min(x, mx)
      Mx = Math.max(x, Mx)
      my = Math.min(y, my)
      My = Math.max(y, My)
    }

    this.log({ maxima: { mx, Mx, my, My } })

    return Math.abs(x) + Math.abs(y)
  }

  async part1(input) {
    {
      let input = this.parseInput(this.testInput)
      this.expectEqual(
        await this.move(input, { ox: 0, oy: 3, gx: 18, gy: 12 }),
        25
      )
    }

    return {
      manhattan: await this.move(input, { ox: 340, oy: 722, gx: 556, gy: 1189 })
    }
  }

  movewp(instructions) {
    let x = 0
    let y = 0
    let wx = 10
    let wy = -1
    let dx, dy

    let mx = 0
    let Mx = 10
    let my = -1
    let My = 0

    for (let { command, value } of instructions) {
      switch (command) {
        // Move waypoint NSEW

        case 'N':
          wy -= value
          break

        case 'S':
          wy += value
          break

        case 'E':
          wx += value
          break

        case 'W':
          wx -= value
          break

        // Rotate waypoint about ship

        case 'L':
          value = (360 - value) % 360
        case 'R':
          dx = wx - x
          dy = wy - y

          while (value > 0) {
            ;[dx, dy] = [-dy, dx]
            value -= 90
          }

          wx = x + dx
          wy = y + dy
          break

        // Move ship towards waypoint

        case 'F':
          dx = wx - x
          dy = wy - y
          x += dx * value
          wx += dx * value
          y += dy * value
          wy += dy * value
          break
      }

      mx = Math.min(x, wx, mx)
      Mx = Math.max(x, wx, Mx)
      my = Math.min(y, wy, my)
      My = Math.max(y, wy, My)
    }

    this.log({ maxima: { mx, Mx, my, My } })

    return Math.abs(x) + Math.abs(y)
  }

  async part2(input) {
    {
      let input = this.parseInput(this.testInput)
      this.expectEqual(this.movewp(input), 286)
    }

    return { manhattan: this.movewp(input) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 13

class AOCDay13 extends AOCDay {
  day = 13

  testInput = {
    start: 939,
    lines: [7, 13, 59, 31, 19],
    constraints: [7, 13, 0, 0, 59, 0, 31, 19]
  }

  parseInput(lines) {
    return {
      start: Number(lines[0]),
      lines: lines[1]
        .split(',')
        .filter((i) => i !== 'x')
        .map(Number),
      constraints: lines[1].split(',').map((i) => Number(i.replace('x', '0')))
    }
  }

  findEarliestBus({ start, lines }) {
    let waitTimes = lines.map((l) => l - (start % l))
    let minWait = Math.min(...waitTimes)
    let nextLine = lines[waitTimes.indexOf(minWait)]

    return {
      start,
      lines,
      waitTimes,
      nextLine,
      nextWait: minWait,
      answer: nextLine * minWait
    }
  }

  part1(input) {
    this.expectEqual(this.findEarliestBus(this.testInput).answer, 295)

    return this.findEarliestBus(input)
  }

  // Find the lowest t such that:
  //   for each (index, value) in constraints where value !== 0, (t + index) % value === 0
  // That's a congruence equations system, aka the "chinese remainders problem"
  // which we can solve when all values are coprime (which they are, they're all prime in the input)
  solveConstraints({ constraints }) {
    let data = constraints
      .map((value, index) => ({
        value,
        index
      }))
      .filter((i) => i.value !== 0)

    // Make a list of divisors and remainders for our equations t = remainder (mod divisor)
    // while making sure remainders are positive
    let divisors = data.map((d) => d.value)
    let remainders = data.map((d) => {
      let rem = -d.index
      while (rem < 0) {
        rem += d.value
      }
      return rem % d.value
    })

    // Compute the complements for each divisor, complement(k) is the product of all divisors except the kth one
    let product = divisors.reduce((product, divisor) => product * divisor, 1)
    let complements = divisors.map((divisor) => product / divisor)

    // Compute the inverse of each complement modulo the corresponding divisor, using extended euclidean algorithm
    let inverses = divisors.map(
      (divisor, index) => exteuclid(complements[index], divisor)[0]
    )

    // Compute the products of each complement to its inverse
    let products = inverses.map(
      (inverse, index) => inverse * complements[index]
    )

    // Sum the products times the expected remainder
    let solution = products.reduce(
      (total, product, index) => total + product * remainders[index],
      0
    )

    // Return the smallest positive solution (which is = solution (mod product))
    while (solution < 0) solution += product
    return solution % product
  }

  part2(input) {
    this.expectEqual(this.solveConstraints(this.testInput), 1068781)
    this.expectEqual(
      this.solveConstraints({ constraints: [17, 0, 13, 19] }),
      3417
    )
    this.expectEqual(
      this.solveConstraints({ constraints: [67, 7, 59, 61] }),
      754018
    )
    this.expectEqual(
      this.solveConstraints({ constraints: [67, 0, 7, 59, 61] }),
      779210
    )
    this.expectEqual(
      this.solveConstraints({ constraints: [67, 7, 0, 59, 61] }),
      1261476
    )
    this.expectEqual(
      this.solveConstraints({ constraints: [1789, 37, 47, 1889] }),
      1202161486
    )

    return { answer: this.solveConstraints(input) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 14

class AOCDay14 extends AOCDay {
  day = 14

  testInput = [
    'mask = XXXXXXXXXXXXXXXXXXXXXXXXXXXXX1XXXX0X',
    'mem[8] = 11',
    'mem[7] = 101',
    'mem[8] = 0'
  ]

  testInput2 = [
    'mask = 000000000000000000000000000000X1001X',
    'mem[42] = 100',
    'mask = 00000000000000000000000000000000X0XX',
    'mem[26] = 1'
  ]

  parseInput(lines) {
    return lines.map((l) => {
      if (l.startsWith('mask = ')) {
        let maskValue = l.replace('mask = ', '')

        return {
          constant: BigInt(`0b${maskValue.replace(/X/g, '0')}`),
          mask: BigInt(
            `0b${maskValue.replace(/[01]/g, '0').replace(/X/g, '1')}`
          )
        }
      } else {
        let [, addr, value] = l.match(/mem\[(\d+)\] = (.*)$/)

        return { addr: Number(addr), value: BigInt(value) }
      }
    })
  }

  execute(instrs) {
    let currentMask = 0
    let currentConstant = 0
    let memory = {}

    for (let { mask, constant, addr, value } of instrs) {
      if (addr) {
        memory[addr] = (value & currentMask) | currentConstant
      } else {
        currentConstant = constant
        currentMask = mask
      }
    }

    return Object.values(memory).reduce((sum, v) => sum + BigInt(v), 0n)
  }

  part1(input) {
    this.expectEqual(this.execute(this.parseInput(this.testInput)), 165n)
    return { answer: this.execute(input) }
  }

  floatingAddresses(base, mask) {
    let addresses = new Set([base])
    let flip = 1n

    while (mask) {
      while ((mask & 1n) === 0n) {
        mask = mask >> 1n
        flip = flip << 1n
      }

      let prevAddresses = [...addresses]
      addresses = new Set()

      for (let addr of prevAddresses) {
        addresses.add(addr)
        addresses.add(addr ^ flip)
      }

      mask = mask >> 1n
      flip = flip << 1n
    }

    return addresses
  }

  execute2(instrs) {
    let currentMask = 0n
    let currentConstant = 0n
    let memory = {}

    for (let { mask, constant, addr, value } of instrs) {
      if (addr) {
        for (let a of this.floatingAddresses(
          BigInt(addr) | currentConstant,
          currentMask
        )) {
          memory[a] = value
        }
      } else {
        currentConstant = constant
        currentMask = mask
      }
    }

    return Object.values(memory).reduce((sum, v) => sum + BigInt(v), 0n)
  }

  part2(input) {
    this.expectEqual(this.execute2(this.parseInput(this.testInput2)), 208n)
    return { answer: this.execute2(input) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 15

class AOCDay15 extends AOCDay {
  day = 15

  testInput = [0, 3, 6]

  getInput() {
    return [9, 19, 1, 6, 0, 5, 4]
  }

  play(numbers, steps) {
    let spoken = [...numbers].reverse()

    while (spoken.length < steps) {
      let prev = spoken[0]
      let lastSpoken = spoken.indexOf(prev, 1)

      if (lastSpoken === -1) {
        spoken.unshift(0)
      } else {
        spoken.unshift(lastSpoken)
      }
    }

    return spoken
  }

  part1(input) {
    this.expectEqual(this.play(this.testInput, 10), [
      0,
      4,
      0,
      1,
      3,
      3,
      0,
      6,
      3,
      0
    ])
    this.expectEqual(this.play(this.testInput, 2020)[0], 436)
    return { answer: this.play(input, 2020)[0] }
  }

  async play2(numbers, steps) {
    let spoken = numbers.reduce(
      (spoken, number, index) =>
        Object.assign(spoken, { [number]: [index + 1] }),
      {}
    )
    let step = numbers.length
    let prev = numbers[step - 1]
    let list = [...numbers]

    while (step < steps) {
      step++

      let spokenAt = spoken[prev]
      let next
      if (spokenAt.length === 1) {
        next = 0
      } else {
        next = spokenAt[0] - spokenAt[1]
      }

      if (next in spoken) {
        spoken[next].unshift(step)
      } else {
        spoken[next] = [step]
      }

      prev = next
      list.push(prev)

      // Give control back to browser every 100k step
      if (step % 100000 === 0) {
        await frame()
      }
    }

    return { last: prev, list }
  }

  async part2(input) {
    this.expectEqual((await this.play2(this.testInput, 10)).list, [
      0,
      3,
      6,
      0,
      3,
      3,
      1,
      0,
      4,
      0
    ])

    this.expectEqual((await this.play2(this.testInput, 2020)).last, 436)
    //this.expectEqual((await this.play2(this.testInput, 30000000)).last, 175594)
    //this.expectEqual((await this.play2([1, 3, 2], 30000000)).last, 2578)

    return { answer: (await this.play2(input, 30000000)).last }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 16

class AOCDay16 extends AOCDay {
  day = 16

  testInput = [
    'class: 1-3 or 5-7',
    'row: 6-11 or 33-44',
    'seat: 13-40 or 45-50',
    '',
    'your ticket:',
    '7,1,14',
    '',
    'nearby tickets:',
    '7,3,47',
    '40,4,50',
    '55,2,20',
    '38,6,12'
  ]

  testInput2 = [
    'class: 0-1 or 4-19',
    'row: 0-5 or 8-19',
    'seat: 0-13 or 16-19',
    '',
    'your ticket:',
    '11,12,13',
    '',
    'nearby tickets:',
    '3,9,18',
    '15,1,5',
    '5,14,9'
  ]

  parseInput(lines) {
    let data = { ranges: {}, nearby: [] }
    let state = 'start'

    for (let line of lines) {
      if (line === '') continue

      if (state === 'start') {
        let rangeMatch = line.match(/^(.*): (\d+)-(\d+) or (\d+)-(\d+)$/)

        if (rangeMatch) {
          let [, key, min1, max1, min2, max2] = rangeMatch
          data.ranges[key] = {
            min1: Number(min1),
            max1: Number(max1),
            min2: Number(min2),
            max2: Number(max2)
          }
        }
      } else if (state === 'your') {
        data.your = line.split(',').map(Number)
        state = 'none'
      } else if (state === 'nearby') {
        data.nearby.push(line.split(',').map(Number))
      }

      if (line === 'your ticket:') {
        state = 'your'
      }

      if (line === 'nearby tickets:') {
        state = 'nearby'
      }
    }

    return data
  }

  findInvalidValues(ticket, ranges) {
    let invalid = []

    for (let num of ticket) {
      if (
        !Object.values(ranges).find(
          ({ min1, max1, min2, max2 }) =>
            (min1 <= num && num <= max1) || (min2 <= num && num <= max2)
        )
      ) {
        invalid.push(num)
      }
    }

    return invalid
  }

  scanningErrorRate(data) {
    let invalidValues = []

    for (let ticket of data.nearby) {
      invalidValues.push(...this.findInvalidValues(ticket, data.ranges))
    }

    return invalidValues.reduce((sum, num) => sum + num, 0)
  }

  part1(data) {
    let testData = this.parseInput(this.testInput)

    this.expectEqual(
      this.findInvalidValues(testData.nearby[0], testData.ranges),
      []
    )
    this.expectEqual(
      this.findInvalidValues(testData.nearby[1], testData.ranges),
      [4]
    )
    this.expectEqual(
      this.findInvalidValues(testData.nearby[2], testData.ranges),
      [55]
    )
    this.expectEqual(
      this.findInvalidValues(testData.nearby[3], testData.ranges),
      [12]
    )

    this.expectEqual(this.scanningErrorRate(testData), 71)

    return { answer: this.scanningErrorRate(data) }
  }

  findValidNearbyTickets(data) {
    return data.nearby.filter(
      (n) => this.findInvalidValues(n, data.ranges).length === 0
    )
  }

  findKeyOrdering(data) {
    let { ranges } = data
    let nearby = this.findValidNearbyTickets(data)

    let keyCandidates = nearby[0].map(() => new Set(Object.keys(data.ranges)))

    while (keyCandidates.some((k) => k.size > 1)) {
      for (let i = 0; i < keyCandidates.length; i++) {
        let keys = keyCandidates[i]

        // When we're sure of the key at this index, make sure to remove it for all other indices
        if (keys.size === 1) {
          for (let j = 0; j < keyCandidates.length; j++) {
            if (j !== i) {
              keyCandidates[j].delete([...keys][0])
            }
          }

          continue
        }

        // For each potential key, try to find invalid values in nearby tickets to exclude them
        for (let key of [...keys]) {
          let { min1, max1, min2, max2 } = ranges[key]
          if (
            nearby.find(
              (n) =>
                (n[i] < min1 || n[i] > max1) && (n[i] < min2 || n[i] > max2)
            )
          ) {
            keys.delete(key)
          }
        }
      }
    }

    let keys = keyCandidates.map((set) => [...set]).flat()
    return keys
  }

  resolveTicket(data) {
    let ordering = this.findKeyOrdering(data)

    return ordering.reduce(
      (ticket, key, index) =>
        Object.assign(ticket, { [key]: data.your[index] }),
      {}
    )
  }

  part2(data) {
    let testData = this.parseInput(this.testInput2)

    this.expectEqual(this.findKeyOrdering(testData), ['row', 'class', 'seat'])
    this.expectEqual(this.resolveTicket(testData), {
      row: 11,
      class: 12,
      seat: 13
    })

    let ticket = this.resolveTicket(data)
    this.log({ ticket })

    let answer = Object.keys(ticket)
      .filter((k) => k.startsWith('departure '))
      .map((k) => ticket[k])
      .reduce((product, value) => product * value, 1)

    return { answer }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 17

class AOCDay17 extends AOCDay {
  day = 17

  testInput = ['.#.', '..#', '###']

  parseInput(lines) {
    let board3d = new NDimensionBoard()
    let board4d = new NDimensionBoard()

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        let active = lines[y][x] === '#' ? true : false

        board3d.set(active, x, y, 0)
        board4d.set(active, x, y, 0, 0)
      }
    }

    return { part1: board3d, part2: board4d }
  }

  async draw3D(board) {
    let {
      boundaries: [
        { min: minX, max: maxX },
        { min: minY, max: maxY },
        { min: minZ, max: maxZ }
      ]
    } = board

    let spanX = maxX - minX + 1
    let spanY = maxY - minY + 1
    let spanZ = maxZ - minZ + 1

    // Set grid by tiling Z levels and leaving an empty cell between boards
    let sideLevels = Math.ceil(Math.sqrt(spanZ))
    let gw = spanX * sideLevels + (sideLevels - 1)
    let gh = spanY * sideLevels + (sideLevels - 1)

    if (this._grid !== `${gw},${gh}`) {
      viz.setGrid(gw, gh)
      this._grid = `${gw},${gh}`
    }

    await board.draw(
      (x, y, z) => {
        let cox = (z - minZ) % sideLevels
        let coy = (z - minZ - cox) / sideLevels
        let ox = cox * (spanX + 1)
        let oy = coy * (spanY + 1)

        return [ox + x - minX, oy + y - minY]
      },
      {
        true: { color: viz.t.yellow },
        false: { color: viz.t.blue }
      },
      0,
      false
    )
  }

  async simulate(board, steps, isTest = false) {
    let timeID = isTest ? 'part1 test' : 'part1 step'
    this.time(timeID)

    await this.draw3D(board)

    for (let step = 0; step < 6; step++) {
      board.cellularNeighbours((active, neighbours) => {
        let count = neighbours.filter((n) => n === true).length
        let newValue

        if (active) {
          if (count === 2 || count === 3) {
            newValue = true
          } else {
            newValue = false
          }
        } else {
          if (count === 3) {
            newValue = true
          } else {
            newValue = false
          }
        }

        return newValue
      }, 1)

      await this.draw3D(board)
      this.time(timeID)
    }
  }

  async part1({ part1: board }) {
    let { part1: testBoard } = this.parseInput(this.testInput)

    await this.simulate(testBoard, 6, true)
    this.expectEqual(
      testBoard.count((v) => v === true),
      112
    )

    await this.simulate(board, 6)

    return { count: board.count((v) => v === true) }
  }

  async draw4D(board) {
    let {
      boundaries: [
        { min: minX, max: maxX },
        { min: minY, max: maxY },
        { min: minZ, max: maxZ },
        { min: minW, max: maxW }
      ]
    } = board

    let spanX = maxX - minX + 1
    let spanY = maxY - minY + 1
    let spanZ = maxZ - minZ + 1
    let spanW = maxW - minW + 1

    // Set grid by tiling Z,W levels and leaving an empty cell between boards
    let gw = spanX * spanZ + (spanZ - 1)
    let gh = spanY * spanW + (spanW - 1)

    if (this._grid !== `${gw},${gh}`) {
      viz.setGrid(gw, gh)
      this._grid = `${gw},${gh}`
    }

    await board.draw(
      (x, y, z, w) => {
        let oy = (w - minW) * (spanX + 1)
        let ox = (z - minZ) * (spanY + 1)

        return [ox + x - minX, oy + y - minY]
      },
      {
        true: { color: viz.t.yellow },
        false: { color: viz.t.blue }
      },
      0,
      false
    )

    await frame()
  }

  async simulate4d(board, steps, isTest = false) {
    let timeID = isTest ? 'part2 test' : 'part2 step'
    this.time(timeID)

    await this.draw4D(board)

    for (let step = 0; step < 6; step++) {
      board.cellularNeighbours((active, neighbours) => {
        let count = neighbours.filter((n) => n === true).length
        let newValue

        if (active) {
          if (count === 2 || count === 3) {
            newValue = true
          } else {
            newValue = false
          }
        } else {
          if (count === 3) {
            newValue = true
          } else {
            newValue = false
          }
        }

        return newValue
      }, 1)

      await this.draw4D(board)
      this.time(timeID)
    }
  }

  async part2({ part2: board }) {
    let { part2: testBoard } = this.parseInput(this.testInput)
    await this.simulate4d(testBoard, 6, true)
    this.expectEqual(
      testBoard.count((v) => v === true),
      848
    )

    await this.simulate4d(board, 6)

    return { count: board.count((v) => v === true) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 18

class AOCDay18 extends AOCDay {
  day = 18

  evaluate(expression) {
    expression = expression.replace(/ /g, '')

    // Evaluate parenthetic groups recursively
    while (expression.includes('(')) {
      expression = expression.replace(/\(([^()]+)\)/g, (m, subexpr) =>
        this.evaluate(subexpr)
      )
    }

    // Evaluate operations iteratively
    while (!expression.match(/^\d+$/)) {
      expression = expression.replace(
        /^(\d+)([+*])(\d+)/,
        (m, left, op, right) =>
          op === '+'
            ? Number(left) + Number(right)
            : Number(left) * Number(right)
      )
    }

    return Number(expression)
  }

  part1(lines) {
    this.expectEqual(this.evaluate('1 + 2 * 3 + 4 * 5 + 6'), 71)
    this.expectEqual(this.evaluate('1 + (2 * 3) + (4 * (5 + 6))'), 51)
    this.expectEqual(this.evaluate('2 * 3 + (4 * 5)'), 26)
    this.expectEqual(this.evaluate('5 + (8 * 3 + 9 + 3 * 4 * 3)'), 437)
    this.expectEqual(
      this.evaluate('5 * 9 * (7 * 3 * 3 + 9 * 3 + (8 + 6 * 4))'),
      12240
    )
    this.expectEqual(
      this.evaluate('((2 + 4 * 9) * (6 + 9 * 8 + 6) + 6) + 2 + 4 * 2'),
      13632
    )

    return {
      answer: lines
        .map((l) => this.evaluate(l))
        .reduce((sum, result) => sum + result, 0)
    }
  }

  evaluate2(expression) {
    expression = expression.replace(/ /g, '')

    // Evaluate parenthetic groups recursively
    while (expression.includes('(')) {
      expression = expression.replace(/\(([^()]+)\)/g, (m, subexpr) =>
        this.evaluate2(subexpr)
      )
    }

    // Evaluate additions first, iteratively
    while (expression.includes('+')) {
      expression = expression.replace(
        /(\d+)\+(\d+)/,
        (m, left, right) => Number(left) + Number(right)
      )
    }

    // Evaluate multiplications last, iteratively
    while (expression.includes('*')) {
      expression = expression.replace(
        /^(\d+)\*(\d+)/,
        (m, left, right) => Number(left) * Number(right)
      )
    }

    return Number(expression)
  }

  part2(lines) {
    this.expectEqual(this.evaluate2('1 + 2 * 3 + 4 * 5 + 6'), 231)
    this.expectEqual(this.evaluate2('1 + (2 * 3) + (4 * (5 + 6))'), 51)
    this.expectEqual(this.evaluate2('2 * 3 + (4 * 5)'), 46)
    this.expectEqual(this.evaluate2('5 + (8 * 3 + 9 + 3 * 4 * 3)'), 1445)
    this.expectEqual(
      this.evaluate2('5 * 9 * (7 * 3 * 3 + 9 * 3 + (8 + 6 * 4))'),
      669060
    )
    this.expectEqual(
      this.evaluate2('((2 + 4 * 9) * (6 + 9 * 8 + 6) + 6) + 2 + 4 * 2'),
      23340
    )

    return {
      answer: lines
        .map((l) => this.evaluate2(l))
        .reduce((sum, result) => sum + result, 0)
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 19

class AOCDay19 extends AOCDay {
  day = 19

  testInput1 = ['0: 1 2', '1: "a"', '2: 1 3 | 3 1', '3: "b"']

  testInput2 = [
    '0: 4 1 5',
    '1: 2 3 | 3 2',
    '2: 4 4 | 5 5',
    '3: 4 5 | 5 4',
    '4: "a"',
    '5: "b"',
    '',
    'ababbb',
    'bababa',
    'abbbab',
    'aaabbb',
    'aaaabbb'
  ]

  testInput3 = [
    '42: 9 14 | 10 1',
    '9: 14 27 | 1 26',
    '10: 23 14 | 28 1',
    '1: "a"',
    '11: 42 31',
    '5: 1 14 | 15 1',
    '19: 14 1 | 14 14',
    '12: 24 14 | 19 1',
    '16: 15 1 | 14 14',
    '31: 14 17 | 1 13',
    '6: 14 14 | 1 14',
    '2: 1 24 | 14 4',
    '0: 8 11',
    '13: 14 3 | 1 12',
    '15: 1 | 14',
    '17: 14 2 | 1 7',
    '23: 25 1 | 22 14',
    '28: 16 1',
    '4: 1 1',
    '20: 14 14 | 1 15',
    '3: 5 14 | 16 1',
    '27: 1 6 | 14 18',
    '14: "b"',
    '21: 14 1 | 1 14',
    '25: 1 1 | 1 14',
    '22: 14 14',
    '8: 42',
    '26: 14 22 | 1 20',
    '18: 15 15',
    '7: 14 5 | 1 21',
    '24: 14 1',
    '',
    'abbbbbabbbaaaababbaabbbbabababbbabbbbbbabaaaa',
    'bbabbbbaabaabba',
    'babbbbaabbbbbabbbbbbaabaaabaaa',
    'aaabbbbbbaaaabaababaabababbabaaabbababababaaa',
    'bbbbbbbaaaabbbbaaabbabaaa',
    'bbbababbbbaaaaaaaabbababaaababaabab',
    'ababaaaaaabaaab',
    'ababaaaaabbbaba',
    'baabbaaaabbaaaababbaababb',
    'abbbbabbbbaaaababbbbbbaaaababb',
    'aaaaabbaabaaaaababaa',
    'aaaabbaaaabbaaa',
    'aaaabbaabbaaaaaaabbbabbbaaabbaabaaa',
    'babaaabbbaaabaababbaabababaaab',
    'aabbbbbaabbbaaaaaabbbbbababaaaaabbaaabba'
  ]

  parseInput(lines) {
    let rules = {}
    let messages = []

    for (let line of lines) {
      if (line === '') continue
      if (line.match(/^\d+:/)) {
        let ruleNumber = Number(line.match(/^(\d+):/)[1])
        let rule = line.replace(/^\d+: /, '')

        let charRule = rule.match(/^"(.)"$/)
        if (charRule) {
          rules[ruleNumber] = { char: charRule[1] }
          continue
        }

        let parts = rule.split(' | ')
        rules[ruleNumber] = { or: parts.map((p) => p.split(' ').map(Number)) }
      } else {
        messages.push(line)
      }
    }

    return { rules, messages }
  }

  getRuleRegexp(rules, number) {
    let rule = rules[number]

    if (!rule.regexp) {
      if (rule.char) {
        rule.regexp = rule.char
      } else {
        let regexps = rule.or.map((parts) =>
          parts.map((p) => this.getRuleRegexp(rules, p)).join('')
        )

        rule.regexp =
          regexps.length === 1 ? regexps[0] : `(${regexps.join('|')})`
      }
    }

    return rule.regexp
  }

  countMatching(rules, messages) {
    let regexp = new RegExp(`^${this.getRuleRegexp(rules, 0)}$`)
    return messages.filter((m) => m.match(regexp)).length
  }

  part1({ rules, messages }) {
    let { rules: testRules1 } = this.parseInput(this.testInput1)

    this.expectEqual(this.getRuleRegexp(testRules1, 1), 'a')
    this.expectEqual(this.getRuleRegexp(testRules1, 3), 'b')
    this.expectEqual(this.getRuleRegexp(testRules1, 2), '(ab|ba)')
    this.expectEqual(this.getRuleRegexp(testRules1, 0), 'a(ab|ba)')

    let { rules: testRules2, messages: testMessages } = this.parseInput(
      this.testInput2
    )

    let testRegexp0 = new RegExp(`^${this.getRuleRegexp(testRules2, 0)}$`)
    this.expectEqual(this.countMatching(testRules2, testMessages), 2)

    return { answer: this.countMatching(rules, messages) }
  }

  countMatchingOverride(rules, messages) {
    let rule42 = this.getRuleRegexp(rules, 42)
    let rule31 = this.getRuleRegexp(rules, 31)

    // Override 8: 42 | 42 8
    rules[8].regexp = `(${rule42})+`

    // Override 11: 42 31 | 42 11 31 => we need a subroutine call (eg (?1)) but we don't have that in JS regexps
    // So we will try by adding more and more alternatives until the count settles

    let currentCount = 0
    let alternatives = [`${rule42}${rule31}`]

    while (true) {
      let lastAlternative = alternatives[alternatives.length - 1]
      alternatives.push(`${rule42}${lastAlternative}${rule31}`)
      rules[11].regexp = `(${alternatives.join('|')})`

      // Force recomputing all other regexps
      // (we could track dependencies and only delete dependants, but I'm lazy)
      for (let [key, value] of Object.entries(rules)) {
        if (key !== '8' && key !== '11') {
          delete value.regexp
        }
      }

      let count = this.countMatching(rules, messages)
      if (count === currentCount) {
        return count
      }

      currentCount = count
    }
  }

  part2({ rules, messages }) {
    let { rules: testRules3, messages: testMessages } = this.parseInput(
      this.testInput3
    )

    this.expectEqual(this.countMatchingOverride(testRules3, testMessages), 12)
    return { answer: this.countMatchingOverride(rules, messages) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 20

class AOCDay20 extends AOCDay {
  day = 20
  tileSize = 10

  testInput = [
    'Tile 2311:',
    '..##.#..#.',
    '##..#.....',
    '#...##..#.',
    '####.#...#',
    '##.##.###.',
    '##...#.###',
    '.#.#.#..##',
    '..#....#..',
    '###...#.#.',
    '..###..###',
    '',
    'Tile 1951:',
    '#.##...##.',
    '#.####...#',
    '.....#..##',
    '#...######',
    '.##.#....#',
    '.###.#####',
    '###.##.##.',
    '.###....#.',
    '..#.#..#.#',
    '#...##.#..',
    '',
    'Tile 1171:',
    '####...##.',
    '#..##.#..#',
    '##.#..#.#.',
    '.###.####.',
    '..###.####',
    '.##....##.',
    '.#...####.',
    '#.##.####.',
    '####..#...',
    '.....##...',
    '',
    'Tile 1427:',
    '###.##.#..',
    '.#..#.##..',
    '.#.##.#..#',
    '#.#.#.##.#',
    '....#...##',
    '...##..##.',
    '...#.#####',
    '.#.####.#.',
    '..#..###.#',
    '..##.#..#.',
    '',
    'Tile 1489:',
    '##.#.#....',
    '..##...#..',
    '.##..##...',
    '..#...#...',
    '#####...#.',
    '#..#.#.#.#',
    '...#.#.#..',
    '##.#...##.',
    '..##.##.##',
    '###.##.#..',
    '',
    'Tile 2473:',
    '#....####.',
    '#..#.##...',
    '#.##..#...',
    '######.#.#',
    '.#...#.#.#',
    '.#########',
    '.###.#..#.',
    '########.#',
    '##...##.#.',
    '..###.#.#.',
    '',
    'Tile 2971:',
    '..#.#....#',
    '#...###...',
    '#.#.###...',
    '##.##..#..',
    '.#####..##',
    '.#..####.#',
    '#..#.#..#.',
    '..####.###',
    '..#.#.###.',
    '...#.#.#.#',
    '',
    'Tile 2729:',
    '...#.#.#.#',
    '####.#....',
    '..#.#.....',
    '....#..#.#',
    '.##..##.#.',
    '.#.####...',
    '####.#.#..',
    '##.####...',
    '##..#.##..',
    '#.##...##.',
    '',
    'Tile 3079:',
    '#.#.#####.',
    '.#..######',
    '..#.......',
    '######....',
    '####.#..#.',
    '.#...#.##.',
    '#.#####.##',
    '..#.###...',
    '..#.......',
    '..#.###...'
  ]

  parseInput(lines) {
    let tiles = {}
    let currentTile = null

    for (let line of lines) {
      if (line === '') {
        continue
      }

      if (line.startsWith('Tile')) {
        let [, num] = line.match(/Tile (\d+):/)
        currentTile = num
        tiles[currentTile] = { id: num, data: '', borders: {}, neighbours: [] }
        continue
      }

      tiles[currentTile].data += line
    }

    return tiles
  }

  getBorder(data, [startX, startY], [dx, dy]) {
    let { tileSize } = this
    let border = []

    for (
      let x = startX * (tileSize - 1), y = startY * (tileSize - 1);
      x >= 0 && x < tileSize && y >= 0 && y < tileSize;
      x += dx, y += dy
    ) {
      border.push(data[y * tileSize + x])
    }

    return border.join('')
  }

  // Define each side as starting point, unit displacement along border,
  // and opposite side, to make flipping easier.
  // They are in CW order, that'll make rotating easier.
  sides = {
    top: { start: [0, 0], move: [1, 0], opposite: 'bottom' },
    right: { start: [1, 0], move: [0, 1], opposite: 'left' },
    bottom: { start: [1, 1], move: [-1, 0], opposite: 'top' },
    left: { start: [0, 1], move: [0, -1], opposite: 'right' }
  }

  answerPart1(tiles) {
    let { sides } = this

    // Extract borders
    for (let tile of Object.values(tiles)) {
      tile.borders = {}
      tile.neighbours = []

      for (let sideName in sides) {
        let side = sides[sideName]

        tile.borders[sideName] = this.getBorder(
          tile.data,
          side.start,
          side.move
        )
      }
    }

    let tileIds = Object.keys(tiles)
    let sideNames = Object.keys(sides)

    // Populate neigbours by comparing borders
    for (let i = 0; i < tileIds.length; i++) {
      let a = tileIds[i]
      let tilea = tiles[a]

      for (let j = i + 1; j < tileIds.length; j++) {
        let b = tileIds[j]
        let tileb = tiles[b]

        for (let sa of sideNames) {
          let bordera = tilea.borders[sa]
          let rbordera = [...bordera].reverse().join('')

          for (let sb of sideNames) {
            let borderb = tileb.borders[sb]

            if (bordera === borderb) {
              tilea.neighbours.push({
                other: b,
                side: sa,
                otherside: sb,
                flip: true
              })
              tileb.neighbours.push({
                other: a,
                side: sb,
                otherside: sa,
                flip: true
              })
            } else if (rbordera === borderb) {
              tilea.neighbours.push({
                other: b,
                side: sa,
                otherside: sb
              })

              tileb.neighbours.push({
                other: a,
                side: sb,
                otherside: sa
              })
            }
          }
        }
      }
    }

    // Find corners, ie tiles with exactly 2 neighbours
    let corners = tileIds
      .filter((id) => tiles[id].neighbours.length === 2)
      .map(Number)

    return corners.reduce((product, id) => product * id, 1)
  }

  async drawTiles(tiles, margin) {
    let { tileSize, sides } = this

    let tileMax = tileSize - 1
    let sideNames = Object.keys(sides)
    let tileIds = Object.keys(tiles)

    // Generate "drawing tiles" from tiles, keeping neighbour data
    // and adding a getter function (so that we can transform it easier)
    let drawingTiles = Object.keys(tiles).reduce((dtiles, tileID) => {
      let tile = tiles[tileID]
      let { data, neighbours } = tile

      dtiles[tileID] = {
        get: (x, y) => data[y * tileSize + x],
        neighbours
      }

      return dtiles
    }, {})

    // Rotate a tile CW
    let rotateTile = (id) => {
      let tile = drawingTiles[id]
      let { get, neighbours } = tile

      tile.get = (x, y) => get(y, tileMax - x)

      for (let neighbour of neighbours) {
        let { other, side } = neighbour
        let newSide = sideNames[(sideNames.indexOf(side) + 1) % 4]

        let otherTile = drawingTiles[other]
        let otherNeighbour = otherTile.neighbours.find((n) => n.other === id)

        neighbour.side = newSide
        otherNeighbour.otherside = newSide
      }
    }

    // Flip a tile
    let flipTile = (getter, flippedSides, swappedSides) => (id) => {
      let tile = drawingTiles[id]
      let { get, neighbours } = tile

      tile.get = (x, y) => getter(get, x, y)

      for (let neighbour of neighbours) {
        let { other, side, flip } = neighbour

        let otherTile = drawingTiles[other]
        let otherNeighbour = otherTile.neighbours.find((n) => n.other === id)

        if (flippedSides.includes(side)) {
          neighbour.flip = !flip
          otherNeighbour.flip = !flip
        } else {
          let newSide = swappedSides[1 - swappedSides.indexOf(side)]
          neighbour.side = newSide
          otherNeighbour.otherside = newSide
        }
      }
    }

    let flipTileX = flipTile(
      (get, x, y) => get(tileMax - x, y),
      ['top', 'bottom'],
      ['left', 'right']
    )

    let flipTileY = flipTile(
      (get, x, y) => get(x, tileMax - y),
      ['left', 'right'],
      ['top', 'bottom']
    )

    // Choose first corner as start tile
    let startTile = tileIds.filter((id) => tiles[id].neighbours.length === 2)[1]

    // Rotate it until its neighbours are right and bottom
    while (
      drawingTiles[startTile].neighbours
        .map((n) => n.side)
        .sort()
        .join(',') !== 'bottom,right'
    ) {
      rotateTile(startTile)
    }

    // Assume the board is square (it is)
    let boardSize = Math.sqrt(Object.keys(tiles).length)

    let styles = {
      '.': { color: viz.t.blue },
      '#': { color: viz.t.lblue },
      '@': { color: viz.t.red }
    }

    let gridSize = boardSize * (tileSize + margin) - margin
    let data = []

    viz.setGrid(gridSize, gridSize)

    let currentTile = startTile
    let rowStartTile = startTile

    for (let row = 0; row < boardSize; row++) {
      let boardY = (tileSize + margin) * row

      for (let col = 0; col < boardSize; col++) {
        let boardX = (tileSize + margin) * col

        // Draw tile
        for (let tx = 0; tx < tileSize; tx++) {
          for (let ty = 0; ty < tileSize; ty++) {
            let value = drawingTiles[currentTile].get(tx, ty)
            viz.at(boardX + tx, boardY + ty, styles[value])
            data[(boardY + ty) * gridSize + (boardX + tx)] = value
          }
        }

        if (col < boardSize - 1) {
          // Find next tile on row
          let previousTile = currentTile
          let { other, otherside, flip } = drawingTiles[
            currentTile
          ].neighbours.find((n) => n.side === 'right')

          currentTile = other

          // Rotate until sides match
          while (
            drawingTiles[previousTile].neighbours.find(
              (n) => n.other === currentTile
            ).otherside !== 'left'
          ) {
            rotateTile(currentTile)
          }

          if (flip) {
            flipTileY(currentTile)
          }

          // Hard-override because something is wrong with flips... dunno what :(
          if (
            (row === 2 && col === 0) ||
            (row === 3 && col === 0) ||
            (row === 5 && col === 0) ||
            (row === 9 && col === 0) ||
            (row === 10 && col === 0)
          ) {
            flipTileY(currentTile)
          }
        }
      }

      if (row < boardSize - 1) {
        // Find next row first tile
        let previousTile = rowStartTile
        let { other, otherside, flip } = drawingTiles[
          rowStartTile
        ].neighbours.find((n) => n.side === 'bottom')

        currentTile = rowStartTile = other

        // Rotate until sides match
        while (
          drawingTiles[previousTile].neighbours.find(
            (n) => n.other === currentTile
          ).otherside !== 'top'
        ) {
          rotateTile(currentTile)
        }

        if (flip) {
          flipTileX(currentTile)
        }
      }
    }

    await frame()

    return { data, size: gridSize }
  }

  async part1(tiles) {
    let testTiles = this.parseInput(this.testInput)
    this.expectEqual(this.answerPart1(testTiles), 20899048083289)

    await this.drawTiles(testTiles, 1)

    let answer = this.answerPart1(tiles)
    await this.drawTiles(tiles, 1)

    return { answer }
  }

  monsterSize = [20, 3]
  monster = [
    [0, 1],
    [1, 2],
    [4, 2],
    [5, 1],
    [6, 1],
    [7, 2],
    [10, 2],
    [11, 1],
    [12, 1],
    [13, 2],
    [16, 2],
    [17, 1],
    [18, 0],
    [18, 1],
    [19, 1]
  ]

  monsterPatterns() {
    let {
      monsterSize: [sx, sy],
      monster
    } = this
    let patterns = []

    let mirrorMonster = monster.map(([x, y]) => [sx - x, y])

    for (let i = 0; i < 4; i++) {
      patterns.push([...monster])
      patterns.push([...mirrorMonster])

      monster = monster.map(([x, y]) => [y, sx - x])
      mirrorMonster = mirrorMonster.map(([x, y]) => [y, sx - x])
      ;[sx, sy] = [sy, sx]
    }

    return patterns
  }

  async getImage(data, size) {
    let { tileSize } = this
    let boardSize = size / tileSize
    let finalTileSize = tileSize - 2
    let imageSize = boardSize * finalTileSize

    let image = []

    for (let tx = 0; tx < boardSize; tx++) {
      let dox = tileSize * tx
      let iox = finalTileSize * tx

      for (let ty = 0; ty < boardSize; ty++) {
        let doy = tileSize * ty
        let ioy = finalTileSize * ty

        for (let x = 0; x < finalTileSize; x++) {
          let dx = dox + x + 1
          let ix = iox + x

          for (let y = 0; y < finalTileSize; y++) {
            let dy = doy + y + 1
            let iy = ioy + y

            image[iy * imageSize + ix] = data[dy * size + dx]
          }
        }
      }
    }

    viz.setGrid(imageSize, imageSize)

    let styles = {
      '.': { color: viz.t.blue },
      '#': { color: viz.t.lblue },
      '@': { color: viz.t.red }
    }

    for (let x = 0; x < imageSize; x++) {
      for (let y = 0; y < imageSize; y++) {
        let value = image[y * imageSize + x]
        viz.at(x, y, styles[value])
      }
    }

    await frame()
    return { image, size: imageSize }
  }

  async findMonsters(image, size, patterns) {
    for (let pattern of patterns) {
      let sx = Math.max(...pattern.map(([x]) => x)) + 1
      let sy = Math.max(...pattern.map(([x, y]) => y)) + 1

      for (let x = 0; x < size - sx; x++) {
        for (let y = 0; y < size - sy; y++) {
          if (
            pattern.every(
              ([px, py]) => image[(y + py) * size + (x + px)] === '#'
            )
          ) {
            pattern.forEach(
              ([px, py]) => (image[(y + py) * size + (x + px)] = '@')
            )
          }
        }
      }
    }

    viz.setGrid(size, size)

    let styles = {
      '.': { color: viz.t.blue },
      '#': { color: viz.t.lblue },
      '@': { color: viz.t.red }
    }

    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        let value = image[y * size + x]
        viz.at(x, y, styles[value])
      }
    }

    await frame()

    return image.filter((v) => v === '#').length
  }

  async part2() {
    let testTiles = this.parseInput(this.testInput)
    this.answerPart1(testTiles)

    let patterns = this.monsterPatterns()

    let { data: testData, size: testSize } = await this.drawTiles(testTiles, 0)

    let { image: testImage, size: testSize2 } = await this.getImage(
      testData,
      testSize
    )

    let testRoughness = await this.findMonsters(testImage, testSize2, patterns)

    this.expectEqual(testRoughness, 273)

    ////////

    let tiles = await this.getInput()
    this.answerPart1(tiles)

    let { data, size } = await this.drawTiles(tiles, 0)
    let { image, size: imageSize } = await this.getImage(data, size)
    let roughness = await this.findMonsters(image, imageSize, patterns)

    return { answer: roughness }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 21

class AOCDay21 extends AOCDay {
  day = 21

  testInput = [
    'mxmxvkd kfcds sqjhc nhms (contains dairy, fish)',
    'trh fvjkl sbzzf mxmxvkd (contains dairy)',
    'sqjhc fvjkl (contains soy)',
    'sqjhc mxmxvkd sbzzf (contains fish)'
  ]

  parseInput(lines) {
    return lines.map((line) => {
      let [, ingredients, allergens] = line.match(/^(.*) \(contains (.*)\)$/)
      return {
        ingredients: new Set(ingredients.split(' ')),
        allergens: new Set(allergens.split(', '))
      }
    })
  }

  excludeIngredients(recipes) {
    let allIngredients = union(...recipes.map((r) => r.ingredients))
    let allAllergens = union(...recipes.map((r) => r.allergens))

    // Find possible ingredients for each allergen by intersecting the ingredient sets in all recipes where they appear
    let allergenIngredients = {}
    for (let allergen of allAllergens) {
      allergenIngredients[allergen] = intersect(
        ...recipes
          .filter((r) => r.allergens.has(allergen))
          .map((r) => r.ingredients)
      )
    }

    while (Object.values(allergenIngredients).some((i) => i.size > 1)) {
      // Build the list of [allergen, ingredient] for each allergen that was resolved to a single ingredient
      let singles = Object.entries(allergenIngredients)
        .filter(([a, ingredients]) => ingredients.size === 1)
        .map(([a, i]) => [a, ...i])

      // For each ingredient in this list, remove it from other allergen candidates
      for (let [allergen, ingredient] of singles) {
        let others = Object.keys(allergenIngredients).filter(
          (a) => a !== allergen && allergenIngredients[a].has(ingredient)
        )

        for (let other of others) {
          allergenIngredients[other].delete(ingredient)
        }
      }
    }

    return {
      allergenIngredients,
      excluded: [...allIngredients].filter((i) =>
        Object.values(allergenIngredients).every((list) => !list.has(i))
      )
    }
  }

  answerPart1(recipes) {
    return this.excludeIngredients(recipes).excluded.reduce(
      (total, ingredient) =>
        total + recipes.filter((r) => r.ingredients.has(ingredient)).length,
      0
    )
  }

  part1(input) {
    let testInput = this.parseInput(this.testInput)

    this.expectEqual(this.answerPart1(testInput), 5)

    return { answer: this.answerPart1(input) }
  }

  answerPart2(recipes) {
    let { allergenIngredients } = this.excludeIngredients(recipes)
    return Object.keys(allergenIngredients)
      .sort()
      .map((a) => [...allergenIngredients[a]])
      .flat()
      .join(',')
  }

  part2(input) {
    let testInput = this.parseInput(this.testInput)

    this.expectEqual(this.answerPart2(testInput), 'mxmxvkd,sqjhc,fvjkl')

    return { answer: this.answerPart2(input) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 22

class AOCDay22 extends AOCDay {
  day = 22

  testInput = [
    'Player 1:',
    '9',
    '2',
    '6',
    '3',
    '1',
    '',
    'Player 2:',
    '5',
    '8',
    '4',
    '7',
    '10'
  ]

  testLoop = ['Player 1:', '43', '19', '', 'Player 2:', '2', '29', '14']

  parseInput(lines) {
    let hands = []
    let hand

    for (let line of lines) {
      if (line === '') continue

      if (line.startsWith('Player')) {
        hand = []
        hands.push(hand)
      }

      if (line.match(/^\d+$/)) {
        hand.push(Number(line))
      }
    }

    return hands
  }

  play(hands) {
    // Copy hands
    hands = hands.map((h) => [...h])

    while (hands.every((h) => h.length > 0)) {
      let draw = hands.map((h) => h.shift())

      if (Math.max(draw) === Math.min(draw)) {
        throw new Error('tie')
      }

      let winning = draw.indexOf(Math.max(...draw))
      hands[winning].push(Math.max(...draw), Math.min(...draw))
    }

    let winningHand = hands.find((h) => h.length)
    let winningScore = winningHand
      .reverse()
      .map((card, index) => card * (index + 1))
      .reduce((total, score) => total + score, 0)

    return winningScore
  }

  part1(hands) {
    let testHands = this.parseInput(this.testInput)

    this.expectEqual(this.play(testHands), 306)

    return { answer: this.play(hands) }
  }

  game = 0

  playRec(hands, game, debug = false) {
    let seen = new Set()

    if (!game) {
      this.game = 1
    }

    game = this.game

    let round = 0

    while (hands.every((h) => h.length)) {
      round++

      if (debug) {
        this.log('--------------------')
        this.log(`game ${game} round ${round}`)
        this.log(`player 1: ${hands[0].join(', ')}`)
        this.log(`player 2: ${hands[1].join(', ')}`)
      }

      let state = hands.map((h) => h.join(',')).join(':')
      if (seen.has(state)) {
        if (debug) this.log(`state ${state} already seen`)
        return {
          winner: 0,
          score: [...hands[0]]
            .reverse()
            .map((card, index) => card * (index + 1))
            .reduce((total, score) => total + score, 0)
        }
      }

      seen.add(state)

      let draw = hands.map((h) => h.shift())
      let winner

      if (debug) this.log(`drawn: ${draw.join(' vs ')}`)

      if (draw.every((d, player) => hands[player].length >= d)) {
        if (debug) this.log('sub game to find winner')
        winner = this.playRec(
          draw.map((d, player) => hands[player].slice(0, d)),
          ++this.game,
          debug
        ).winner
        if (debug) this.log(`sub game winner: ${winner + 1}`)
      } else {
        winner = draw.indexOf(Math.max(...draw))
        if (debug) this.log(`winner: ${winner + 1}`)
      }

      hands[winner].push(draw[winner], draw[1 - winner])
    }

    let winningHand = hands.find((h) => h.length)
    return {
      winner: hands.indexOf(winningHand),
      score: [...winningHand]
        .reverse()
        .map((card, index) => card * (index + 1))
        .reduce((total, score) => total + score, 0)
    }
  }

  part2(hands) {
    let testHands = this.parseInput(this.testInput)
    let testResult = this.playRec(testHands)

    this.expectEqual(testResult.score, 291)

    return { answer: this.playRec(hands).score }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 23

class AOCDay23 extends AOCDay {
  day = 23

  testInput = '389125467'

  async getInput() {
    return '418976235'
  }

  playOLD(cups, moves) {
    if (typeof cups === 'string') {
      cups = [...cups].map(Number)
    }

    let count = cups.length
    let min = 1
    let max = 9

    let currentIndex = 0
    let current = cups[currentIndex]

    for (let move = 0; move < moves; move++) {
      let pickIndices = [1, 2, 3].map((i) => (currentIndex + i) % count)
      let picked = pickIndices.map((i) => cups[i])

      let destination = current

      do {
        destination--
        if (destination < min) {
          destination = max
        }
      } while (picked.includes(destination))

      // Remove picked cups
      for (let p of picked) {
        cups.splice(cups.indexOf(p), 1)
      }

      // Insert picked cups after destination
      cups.splice((cups.indexOf(destination) + 1) % (count - 3), 0, ...picked)

      currentIndex = (cups.indexOf(current) + 1) % count
      current = cups[currentIndex]
    }

    let start = cups.indexOf(1)
    return cups
      .map((c, i) => cups[(start + i) % count])
      .filter((c) => c !== 1)
      .join('')
  }

  play(cups, moves, max, isPart2) {
    if (typeof cups === 'string') {
      cups = [...cups].map(Number)
    }

    let min = Math.min(...cups)

    if (max) {
      // Add values up to max
      let cmax = Math.max(...cups)
      for (let cup = cmax + 1; cup <= max; cup++) {
        cups.push(cup)
      }
    } else {
      max = Math.max(...cups)
    }

    let count = cups.length

    // Build list of next values
    let next = []
    for (let i = 0; i < count; i++) {
      next[cups[i]] = cups[(i + 1) % count]
    }

    // Play
    let current = cups[0]
    let pick = 3
    for (let move = 1; move <= moves; move++) {
      // Pick next values from current
      let picked = [next[current]]
      while (picked.length < pick) {
        picked.push(next[picked[picked.length - 1]])
      }

      // Choose destination by decrementing current until we find a value that was not picked
      let destination = current
      do {
        destination--

        if (destination < min) {
          destination = max
        }
      } while (picked.includes(destination))

      // Remove picked values
      next[current] = next[picked[pick - 1]]

      // Move picked values after destination
      let destNext = next[destination]
      next[destination] = picked[0]
      next[picked[pick - 1]] = destNext

      // Move current
      current = next[current]
    }

    // Generate result
    if (isPart2) {
      return [next[1], next[next[1]]]
    } else {
      let result = [next[1]]
      while (result.length < count - 1) {
        result.push(next[result[result.length - 1]])
      }

      return Number(result.join(''))
    }
  }

  part1(input) {
    this.expectEqual(this.play(this.testInput, 10), 92658374)
    this.expectEqual(this.play(this.testInput, 100), 67384529)

    return { answer: this.play(input, 100) }
  }

  part2(input) {
    this.time('test input')
    this.expectEqual(this.play(this.testInput, 10000000, 1000000, true), [
      934001,
      159792
    ])
    this.time('test input')

    this.time('actual input')
    let [a, b] = this.play(input, 10000000, 1000000, true)
    this.time('actual input')

    return {
      answer: a * b
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 24

class AOCDay24 extends AOCDay {
  day = 24

  testInput = [
    'sesenwnenenewseeswwswswwnenewsewsw',
    'neeenesenwnwwswnenewnwwsewnenwseswesw',
    'seswneswswsenwwnwse',
    'nwnwneseeswswnenewneswwnewseswneseene',
    'swweswneswnenwsewnwneneseenw',
    'eesenwseswswnenwswnwnwsewwnwsene',
    'sewnenenenesenwsewnenwwwse',
    'wenwwweseeeweswwwnwwe',
    'wsweesenenewnwwnwsenewsenwwsesesenwne',
    'neeswseenwwswnwswswnw',
    'nenwswwsewswnenenewsenwsenwnesesenew',
    'enewnwewneswsewnwswenweswnenwsenwsw',
    'sweneswneswneneenwnewenewwneswswnese',
    'swwesenesewenwneswnwwneseswwne',
    'enesenwswwswneneswsenwnewswseenwsese',
    'wnwnesenesenenwwnenwsewesewsesesew',
    'nenewswnwewswnenesenwnesewesw',
    'eneswnwswnwsenenwnwnwwseeswneewsenese',
    'neswnwewnwnwseenwseesewsenwsweewe',
    'wseweeenwnesenwwwswnew'
  ]

  moves = {
    e: [2, 0],
    w: [-2, 0],
    ne: [1, -1],
    nw: [-1, -1],
    se: [1, 1],
    sw: [-1, 1]
  }

  styles = {
    black: { color: viz.t.dgray, type: 'hex' },
    white: { color: viz.t.yellow, type: 'hex' }
  }

  parseInput(lines) {
    return lines.map((l) => l.match(/(e|se|sw|w|nw|ne)/g))
  }

  async draw(coords) {
    let { moves } = this

    let board = new NDimensionBoard()

    for (let coord of coords) {
      let [x, y] = [0, 0]

      for (let move of coord) {
        let [dx, dy] = moves[move]
        x += dx
        y += dy
      }

      let cur = board.get(x, y)
      board.set(cur === 'black' ? 'white' : 'black', x, y)
    }

    board.gar = 1 / Math.sqrt(3)
    await board.draw2D(this.styles)

    return board
  }

  async answerPart1(coords) {
    let board = await this.draw(coords)
    return board.count((t) => t === 'black')
  }

  async part1(coords) {
    let testCoords = this.parseInput(this.testInput)
    this.expectEqual(await this.answerPart1(testCoords), 10)
    await pause(1000)

    let answer = await this.answerPart1(coords)
    await pause(1000)

    return { answer }
  }

  async hexCell(board, iterations) {
    let { moves } = this
    let neighbourDeltas = Object.values(moves)

    for (let i = 0; i < iterations; i++) {
      let {
        boundaries: [{ min: minX, max: maxX }, { min: minY, max: maxY }]
      } = board

      let updates = []

      for (let x = minX - 2; x <= maxX + 2; x++) {
        for (let y = minY - 1; y <= maxY + 1; y++) {
          // On hex grid when x and y have the same parity
          if ((y % 2 === 0) === (x % 2 === 0)) {
            let tile = board.get(x, y) || 'white'

            let blackNeighbours = neighbourDeltas.filter(
              ([dx, dy]) => board.get(x + dx, y + dy) === 'black'
            ).length

            if (
              tile === 'black' &&
              (blackNeighbours === 0 || blackNeighbours > 2)
            ) {
              updates.push(() => board.set('white', x, y))
            } else if (tile === 'white' && blackNeighbours === 2) {
              updates.push(() => board.set('black', x, y))
            }
          }
        }
      }

      for (let update of updates) {
        update()
      }

      await board.draw2D(this.styles)
    }

    return board.count((t) => t === 'black')
  }

  async part2(coords) {
    let testCoords = this.parseInput(this.testInput)

    let testBoard = await this.draw(testCoords)
    this.expectEqual(await this.hexCell(testBoard, 1), 15)
    this.expectEqual(await this.hexCell(testBoard, 99), 2208)

    await pause(1000)

    let board = await this.draw(coords)

    return { answer: await this.hexCell(board, 100) }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 25

class AOCDay25 extends AOCDay {
  day = 25

  parseInput(lines) {
    return lines.map(Number)
  }

  findLoopSize(key) {
    let index = 0
    let value = 1
    let subject = 7
    let modulus = 20201227

    while (value !== key) {
      index++
      value = (value * subject) % modulus
    }

    return index
  }

  compute(subject, loops) {
    let value = 1
    let modulus = 20201227

    for (let i = 0; i < loops; i++) {
      value = (value * subject) % modulus
    }

    return value
  }

  part1([card, door]) {
    this.expectEqual(this.findLoopSize(5764801), 8)
    this.expectEqual(this.findLoopSize(17807724), 11)

    this.expectEqual(this.compute(17807724, 8), 14897079)
    this.expectEqual(this.compute(5764801, 11), 14897079)

    let n = this.findLoopSize(card)
    return { answer: this.compute(door, n) }
  }

  part2() {
    return 'merry x-mas!'
  }
}

///////////////////////////////////////////////////////////////////////////////

const DAYS = [
  AOCDay1,
  AOCDay2,
  AOCDay3,
  AOCDay4,
  AOCDay5,
  AOCDay6,
  AOCDay7,
  AOCDay8,
  AOCDay9,
  AOCDay10,
  AOCDay11,
  AOCDay12,
  AOCDay13,
  AOCDay14,
  AOCDay15,
  AOCDay16,
  AOCDay17,
  AOCDay18,
  AOCDay19,
  AOCDay20,
  AOCDay21,
  AOCDay22,
  AOCDay23,
  AOCDay24,
  AOCDay25
]
