///////////////////////////////////////////////////////////////////////////////
// Day 1

class AOCDay1 extends AOCDay {
  day = 1

  parseInput(lines) {
    return lines.map(Number)
  }

  countIncreases(numbers) {
    let prev = NaN
    let incs = 0
    for (let num of numbers) {
      if (num > prev) incs++
      prev = num
    }
    return incs
  }

  countIncreasesWindowed(numbers) {
    let window = [NaN, NaN, NaN]
    let prev = NaN
    let incs = 0

    for (let num of numbers) {
      window.push(num)
      window.shift()

      let sum = window.reduce((s, v) => s + v, 0)
      if (!isNaN(sum)) {
        if (sum > prev) {
          incs++
        }

        prev = sum
      }
    }
    return incs
  }

  part1(numbers) {
    return this.countIncreases(numbers)
  }

  part2(numbers) {
    return this.countIncreasesWindowed(numbers)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 2

class AOCDay2 extends AOCDay {
  day = 2

  moves = {
    forward: { dx: 1, dy: 0 },
    down: { dx: 0, dy: 1 },
    up: { dx: 0, dy: -1 }
  }

  parseInput(lines) {
    return lines.map(l => {
      let [, cmd, amount] = l.match(/(forward|up|down) (\d+)/)
      let amt = Number(amount)
      let move = this.moves[cmd]

      return { 
        cmd,
        amount: amt,
        move: {
          dx: amt * move.dx,
          dy: amt * move.dy
        }
      }
    })
  }

  async moveSimple(moves, startx, starty) {
    let board = new NDimensionBoard()

    let x = 0
    let y = 0
    for (let { move: { dx, dy } } of moves) {
      board.set('O', x, y)
      x += dx
      y += dy
      board.set('X', x, y)
    }

    await board.draw2D({
      O: { type: 'rect', color: viz.t.gray },
      X: { type: 'rect', color: viz.t.lblue }
    })

    return [x, y]
  } 

  
  async part1(moves) {
    let [x, y] = await this.moveSimple(moves)
    return x * y
  }

  async moveAdvanced(moves) {
    let board = new NDimensionBoard()

    let x = 0
    let y = 0
    let a = 0

    for (let { move: { dx, dy } } of moves) {
      board.set('O', x, y)
      x += dx
      a += dy
      y += a * dx
      board.set('X', x, y)
    }

    /*await board.draw2D({
      O: { type: 'rect', color: viz.t.gray },
      X: { type: 'rect', color: viz.t.lblue }
    })*/

    return [x, y]
  }

  async part2(moves) {
    let [x, y] = await this.moveAdvanced(moves)
    return x * y
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 3

class AOCDay3 extends AOCDay {
  day = 3

  testInput = [
    '00100',
    '11110',
    '10110',
    '10111',
    '10101',
    '01111',
    '00111',
    '11100',
    '10000',
    '11001',
    '00010',
    '01010',
  ]

  parseInput(lines) {
    return lines.map(l => ({
      value: parseInt(l, 2),
      bits: [...l].map(d => Number(d))
    }))
  }

  mostCommon(numbers, startAt = 0, whenEqual = null) {
    let ones = [...Array(numbers[0].bits.length).keys()].map(() => 0)

    for (let number of numbers) {
      for (let i = startAt; i < ones.length; i++) {
        if (number.bits[i] === 1) ones[i]++
      }
    }

    if (whenEqual === null) {
      return ones.map((count) => count > numbers.length / 2 ? 1 : 0)
    } else {
      return ones.map((count) => {
        if (count === numbers.length / 2) return whenEqual
        if (count > numbers.length / 2) return 1
        return 0
      })
    }
  }

  gamma(mcb) {
    return parseInt(mcb.join(''), 2)
  }

  epsilon(mcb) {
    return parseInt(mcb.map(d => 1 - d).join(''), 2)
  }

  power(numbers) {
    let mcb = this.mostCommon(numbers)
    let gamma = this.gamma(mcb)
    let epsilon = this.epsilon(mcb)
    return gamma * epsilon
  }


  part1(numbers) {
    let testInput = this.parseInput(this.testInput)
    let testMcb = this.mostCommon(testInput)
    this.expectEqual(testMcb.join(''), '10110')
    this.expectEqual(this.gamma(testMcb), 22)
    this.expectEqual(this.epsilon(testMcb), 9)
    this.expectEqual(this.power(testInput), 198)
  
    return this.power(numbers)
  }

  find(numbers, mapDigit) {
    let remaining = [...numbers]
    let index = 0

    while (remaining.length > 1) {
      let mcb = this.mostCommon(remaining, index, 1)
      let search = mapDigit(mcb[index])
      remaining = remaining.filter(number => number.bits[index] === search)
      index++
    }

    return remaining[0]
  }

  oxygen(numbers) {
    return this.find(numbers, d => d).value
  }

  co2(numbers) {
    return this.find(numbers, d => 1 - d).value
  }

  part2(numbers) {
    let testInput = this.parseInput(this.testInput)
    this.expectEqual(this.oxygen(testInput), 23)
    this.expectEqual(this.co2(testInput), 10)

    return this.oxygen(numbers) * this.co2(numbers)
  } 
}

///////////////////////////////////////////////////////////////////////////////
// Day 4

class AOCDay4 extends AOCDay {
  day = 4

  testInput = [
    '7,4,9,5,11,17,23,2,0,14,21,24,10,16,13,6,15,25,12,22,18,20,8,19,3,26,1',
    '',
    '22 13 17 11  0',
    ' 8  2 23  4 24',
    '21  9 14 16  7',
    ' 6 10  3 18  5',
    ' 1 12 20 15 19',
    '',
    ' 3 15  0  2 22',
    ' 9 18 13 17  5',
    '19  8  7 25 23',
    '20 11 10 24  4',
    '14 21 16 12  6',
    '',
    '14 21 17 24  4',
    '10 16 15  9 19',
    '18  8 23 26 20',
    '22 11 13  6  5',
    ' 2  0 12  3  7',
  ]

  parseInput(lines) {
    let data = { boards: [] }
    let board = { rows: [] }

    for (let l of lines) {
      if (l === '') continue
      if (!data.numbers) {
        data.numbers = l.split(',').map(Number)
      } else {
        let row = l.trim().split(/\s+/).map(v => ({ value: Number(v), marked: false }))
        board.rows.push(row)
        if (board.rows.length === 5) {
          data.boards.push(board)
          board = { rows: [] }
        }
      }
    }

    for (let board of data.boards) {
      board.cols = [[], [], [], [], []]
      for (let c = 0; c < 5; c++) {
        for (let r = 0; r < 5; r++) {
          board.cols[c][r] = board.rows[r][c]
        }
      }
    }

    return data
  }

  mark(number, board) {
    for (let list of board.rows) {
      for (let item of list) {
        if (item.value === number) {
          item.marked = true
        }
      }
    }

    return board.rows.some(row => row.every(i => i.marked)) || board.cols.some(col => col.every(i => i.marked))
  }

  score(board, lastNumber) {
    return board.rows.reduce((sum, row) => sum + row.reduce((s, i) => s + (i.marked ? 0 : i.value), 0), 0) * lastNumber
  }

  play({ numbers, boards }) {
    for (let number of numbers) {
      for (let board of boards) {
        let wins = this.mark(number, board)
        if (wins) {
          return this.score(board, number)
        }
      }
    }
  }

  part1(data) {
    let testData = this.parseInput(this.testInput)
    this.expectEqual(this.play(testData), 4512)
    return this.play(data)
  }

  lastWinner({ numbers, boards }) {
    let won = new Set()
    for (let number of numbers) {
      for (let board of boards) {
        let wins = this.mark(number, board)
        if (wins) {
          won.add(board)
          if (won.size === boards.length) {
            return this.score(board, number)
          }
        }
      }
    }
  }

  part2(data) {
    let testData = this.parseInput(this.testInput)
    this.expectEqual(this.lastWinner(testData), 1924)
    return this.lastWinner(data)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 5

class AOCDay5 extends AOCDay {
  day = 5

  testInput = [
    '0,9 -> 5,9',
    '8,0 -> 0,8',
    '9,4 -> 3,4',
    '2,2 -> 2,1',
    '7,0 -> 7,4',
    '6,4 -> 2,0',
    '0,9 -> 2,9',
    '3,4 -> 1,4',
    '0,0 -> 8,8',
    '5,5 -> 8,2',
  ]

  parseInput(lines) {
    return lines.map(l => {
      let [, x1, y1, x2, y2] = l.match(/(\d+),(\d+) -> (\d+),(\d+)/).map(Number)
      return {
        x1, x2, y1, y2, dx: x2 - x1, dy: y2 - y1
      }
    })
  }

  async straightOverlaps(lines) {
    let board = new NDimensionBoard()
    
    for (let { x1, y1, x2, y2, dx, dy } of lines.filter(({ dx, dy }) => dx === 0 || dy === 0)) {
      let [ ix, iy ] = [dx, dy].map(x => Math.sign(x))
      let x = x1
      let y = y1

      board.set((board.get(x, y) || 0) + 1, x, y)
      while (x !== x2 || y !== y2) {
        x += ix
        y += iy
        board.set((board.get(x, y) || 0) + 1, x, y)
      }
    }

    await board.draw2D({
      1: { type: 'rect', color: viz.t.gray },
      2: { type: 'rect', color: 'red' },
      3: { type: 'rect', color: 'orange' },
      4: { type: 'rect', color: 'yellow' },
      5: { type: 'rect', color: 'green' },
      6: { type: 'rect', color: 'blue' },
      7: { type: 'rect', color: 'white' }
    })

    return board.count(c => c > 1)
  }

  async part1(data) {
    let testData = this.parseInput(this.testInput)
    this.expectEqual(await this.straightOverlaps(testData), 5) 
    return await this.straightOverlaps(data)
  }

  async overlaps(lines) {
    let board = new NDimensionBoard()
    
    for (let { x1, y1, x2, y2, dx, dy } of lines) {
      let [ ix, iy ] = [dx, dy].map(x => Math.sign(x))
      let x = x1
      let y = y1

      board.set((board.get(x, y) || 0) + 1, x, y)
      while (x !== x2 || y !== y2) {
        x += ix
        y += iy
        board.set((board.get(x, y) || 0) + 1, x, y)
      }
    }

    await board.draw2D({
      1: { type: 'rect', color: '#222' },
      2: { type: 'rect', color: '#444' },
      3: { type: 'rect', color: '#888' },
      4: { type: 'rect', color: '#c44' },
      5: { type: 'rect', color: '#fc4' },
      6: { type: 'rect', color: '#ff4' }
    })

    return board.count(c => c > 1)
  }


  async part2(data) {
    let testData = this.parseInput(this.testInput)
    this.expectEqual(await this.overlaps(testData), 12) 
    return await this.overlaps(data)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 6

class AOCDay6 extends AOCDay {
  day = 6

  testInput = ['3,4,3,1,2']

  parseInput(lines) {
    let ages = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0}

    for (let age of lines[0].split(',').map(Number)) {
      ages[age]++
    }

    return ages
  }

  simulate(fish, days = 1) {
    let ages = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0}

    for (let age = 0; age < 9; age++) {
      if (age === 0) {
        ages[6] += fish[0]
        ages[8] += fish[0]
      } else {
        ages[age - 1] += fish[age]
      }
    }

    if (days === 1) {
      return ages
    } else {
      return this.simulate(ages, days - 1)
    }
  }

  count(fish) {
    return Object.values(fish).reduce((s, v) => s + v, 0)
  }

  part1(ages) {
    let testAges = this.parseInput(this.testInput)

    this.expectEqual(this.count(this.simulate(testAges)), 5)
    this.expectEqual(this.count(this.simulate(testAges, 18)), 26)
    this.expectEqual(this.count(this.simulate(testAges, 80)), 5934)

    return this.count(this.simulate(ages, 80))
  }

  part2(ages) {
    let testAges = this.parseInput(this.testInput)

    this.expectEqual(this.count(this.simulate(testAges, 256)), 26984457539)
    
    return this.count(this.simulate(ages, 256))
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 7

class AOCDay7 extends AOCDay {
  day = 7

  testInput = ['16,1,2,0,4,2,7,1,2,14']

  parseInput(lines) {
    return lines[0].split(',').map(Number)
  }

  getCost(position, crabs, fuelIncrease = false) {
    return crabs.map(k => {
      let distance = Math.abs(k - position)
      return fuelIncrease ? distance * (distance + 1) / 2 : distance
    }).reduce((s, v) => s + v, 0)
  }


  findPosition(crabs, fuelIncrease = false) {
    let min = Math.min(...crabs)
    let max = Math.max(...crabs)

    let minFuel = Infinity
    let minPos = NaN

    for (let i = min; i <= max; i++) {
      let fuel = this.getCost(i, crabs, fuelIncrease)
      if (fuel < minFuel) {
        minFuel = fuel
        minPos = i
      }
    }

    return [minPos, minFuel]
  }

  part1(crabs) {
    let testCrabs = this.parseInput(this.testInput)

    this.expectEqual(this.getCost(2, testCrabs), 37)
    this.expectEqual(this.getCost(1, testCrabs), 41)
    this.expectEqual(this.getCost(3, testCrabs), 39)
    this.expectEqual(this.findPosition(testCrabs), [2, 37])

    return this.findPosition(crabs)[1]
  }

  part2(crabs) {
    let testCrabs = this.parseInput(this.testInput)

    this.expectEqual(this.getCost(2, testCrabs, true), 206)
    this.expectEqual(this.getCost(5, testCrabs, true), 168)
    this.expectEqual(this.findPosition(testCrabs, true), [5, 168])

    return this.findPosition(crabs, true)[1]
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 8

class AOCDay8 extends AOCDay {
  day = 8

  // uppercase are regular wiring, lowercase are remapped wiring

  DIGITS = {
    0: 'ABCEFG',
    1: 'CF',
    2: 'ACDEG',
    3: 'ACDFG',
    4: 'BCDF',
    5: 'ABDFG',
    6: 'ABDEFG',
    7: 'ACF',
    8: 'ABCDEFG',
    9: 'ABCDFG'
  }

  testInputSimple = [
    'acedgfb cdfbe gcdfa fbcad dab cefabd cdfgeb eafb cagedb ab | cdfeb fcadb cdfeb cdbaf'
  ]

  testInput = [
    'be cfbegad cbdgef fgaecd cgeb fdcge agebfd fecdb fabcd edb | fdgacbe cefdb cefbgd gcbe',
    'edbfga begcd cbg gc gcadebf fbgde acbgfd abcde gfcbed gfec | fcgedb cgb dgebacf gc',
    'fgaebd cg bdaec gdafb agbcfd gdcbef bgcad gfac gcb cdgabef | cg cg fdcagb cbg',
    'fbegcd cbd adcefb dageb afcb bc aefdc ecdab fgdeca fcdbega | efabcd cedba gadfec cb',
    'aecbfdg fbg gf bafeg dbefa fcge gcbea fcaegb dgceab fcbdga | gecf egdcabf bgf bfgea',
    'fgeab ca afcebg bdacfeg cfaedg gcfdb baec bfadeg bafgc acf | gebdcfa ecba ca fadegcb',
    'dbcfg fgd bdegcaf fgec aegbdf ecdfab fbedc dacgb gdcebf gf | cefg dcbef fcge gbcadfe',
    'bdfegc cbegaf gecbf dfcage bdacg ed bedf ced adcbefg gebcd | ed bcgafe cdgba cbgef',
    'egadfb cdbfeg cegd fecab cgb gbdefca cg fgcdab egfdb bfceg | gbdfcae bgc cg cgb',
    'gcafb gcf dcaebfg ecagb gf abcdeg gaef cafbge fdbac fegbdc | fgae cfgab fg bagce'
  ]

  get digits() {
    let { DIGITS } = this
    
    if (!this._digits) {
      let digits = {}

      for (let d of Object.keys(DIGITS)) {
        let segments = new Set([...DIGITS[d]])
        let count = segments.size

        digits[d] = {
          segments,
          count,
          uniqueCount: Object.values(DIGITS).filter(s => s.length === count).length === 1
        }
      }

      this._digits = digits
    }

    return this._digits
  }

  parseInput(lines) {
    let sortSegments = (str) => [...str].sort().join('')
    let setify = (str) => new Set([...str])

    return lines.map(line => {
      let [all, used] = line.split(' | ').map(p => p.split(' '))

      return {
        all: all.map(setify),
        used: used.map(setify) 
      }
    })
  }

  findUniqueDigits(all) {
    let digits = {}
    for (let digit of Object.keys(this.digits).filter(d => this.digits[d].uniqueCount)) {
      digits[digit] = all.find(s => s.size === this.digits[digit].count)
    }
    return digits
  }

  countUniqueDigits(lines) {
    let counts = Object.keys(this.digits).filter(d => this.digits[d].uniqueCount).map(d => this.digits[d].count)
    return lines.map(l => [...l.used].filter(u => counts.includes(u.size)).length).reduce((s, v) => s + v, 0)
  }

  part1(lines) {
    let testInputSimple = this.parseInput(this.testInputSimple)
    let testDigitsSimple = this.findUniqueDigits(testInputSimple[0].all)

    this.expectEqual([...testDigitsSimple[7]].sort().join(''), 'abd')
    this.expectEqual([...testDigitsSimple[4]].sort().join(''), 'abef')

    let testInput = this.parseInput(this.testInput)
    this.expectEqual(this.countUniqueDigits(testInput), 26)

    return this.countUniqueDigits(lines)
  }

  findDigits({ all }) {
    let regularSegments = 'ABCDEFG'
    let remapped = 'abcdefg'

    // Find digits that have a unique segment count, that is 1, 4, 7 and 8
    // 8 will not be useful as it just has all segments.
    let digits = this.findUniqueDigits(all)

    // Create initial mapping candidates for segments
    let mapping = {}
    for (let regular of regularSegments) {
      mapping[regular] = new Set(remapped)
    }

    let reduceMapping = () => {
      let changed = true

      while (changed) {
        changed = false

        for (let found of Object.keys(mapping).filter(k => mapping[k].size === 1)) {
          let [remapped] = [...mapping[found]]
          for (let other of Object.keys(mapping).filter(k => k !== found && mapping[k].has(remapped))) {
            mapping[other].delete(remapped)
            changed = true
          }
        }
      }
    }

    // Candidates for C and F are the intersection of 7 an 1
    mapping.C = intersect(digits[1], digits[7])
    mapping.F = intersect(digits[1], digits[7])

    // Only candidate for A is the one that is in 7 but not in 1
    mapping.A = diff(digits[7], digits[1])

    // B, E and F are each present in a unique number of digits, respectively 6, 4 and 9
    for (let [regular, count] of [['B', 6], ['E', 4], ['F', 9]]) {
      let candidates = mapping[regular]

      for (let candidate of candidates) {
        let instances = all.filter(d => d.has(candidate))
        if (instances.length === count) {
          mapping[regular] = new Set([candidate])
          break
        }
      }
    }

    // Remove redundant candidates
    reduceMapping()

    // Now we are missing mappings for D and G, but 4 contains D and not G
    mapping.D = new Set([...mapping.D].filter(s => digits[4].has(s)))
    reduceMapping()

    // Mapping is now complete
    for (let regular of Object.keys(mapping)) {
      mapping[regular] = [...mapping[regular]][0]
    }

    // Generate all digits for this mapping
    return Object.entries(this.digits)
                 .reduce((mappedDigits, [digit, { segments }]) => {
                   mappedDigits[digit] = [...segments].map(s => mapping[s]).sort().join('')
                   return mappedDigits
                 }, {})
  }

  getValue(line) {
    let digits = this.findDigits(line)

    return Number(line.used.map(u => {
      let code = [...u].sort().join('')
      return Object.keys(digits).find(d => digits[d] === code)
    }).join(''))
  }

  getTotal(lines) {
    return lines.map(l => this.getValue(l)).reduce((s, v) => s + v, 0)
  }

  part2(lines) {
    let testInputSimple = this.parseInput(this.testInputSimple)

    this.expectEqual(this.getValue(testInputSimple[0]), 5353)
    this.expectEqual(this.getTotal(testInputSimple), 5353)

    let testInput = this.parseInput(this.testInput)

    this.expectEqual(this.getTotal(testInput), 61229)

    return this.getTotal(lines)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 9

class AOCDay9 extends AOCDay {
  day = 9

  testInput = [
    '2199943210',
    '3987894921',
    '9856789892',
    '8767896789',
    '9899965678'
  ]

  parseInput(lines) {
    let board = new NDimensionBoard()

    lines.forEach((line, rindex) => {
      [...line].forEach((height, cindex) => {
        board.set(Number(height), cindex, rindex)
      })
    })

    return board
  }

  findLowPoints(board) {
    let lowPoints = []

    board.loop((height, ...coords) => {
      let neighbours = board.adjNeighbours(...coords)
      if (neighbours.every(h => h > height)) {
        lowPoints.push(coords)
      }
    })

    return lowPoints
  }

  async totalRiskLevel(board, draw = false) {
    let styles = {
      ...gradientStyles(0, 9, 20, 240),
      'L': { type: 'rect', color: 'red' }
    }

    if (draw) await board.draw2D(styles)

    let lowPoints = this.findLowPoints(board)
    let risk = lowPoints.map((coords) => 1 + board.get(...coords)).reduce((s, v) => s + v, 0)

    if (draw) {
      let restore = []
      for (let c of lowPoints) {
        restore.push([c, board.get(...c)])
        board.set('L', ...c)
      }

      await board.draw2D(styles)

      for (let [c, v] of restore) {
        board.set(v, ...c)
      }
    }

    return risk
  }

  async part1(board) {
    let testBoard = this.parseInput(this.testInput)

    this.expectEqual(this.findLowPoints(testBoard).length, 4)
    this.expectEqual(await this.totalRiskLevel(testBoard), 15)

    return await this.totalRiskLevel(board, true)
  }

  getBasin(board, lowPoint) {
    let closed = new Set()
    let open = [lowPoint]

    while (open.length) {
      let point = open.shift()
      let height = board.get(...point)

      closed.add(point.join(','))
      open.push(...board.adjNeighbourCoords(...point)
                        .filter((p) => !closed.has(p.join(','))
                                       && board.get(...p) !== 9
                                       && board.get(...p) > height))
    }

    return closed
  }

  findBasins(board) {
    let lowPoints = this.findLowPoints(board)
    return lowPoints.map(p => this.getBasin(board, p))
  }

  async largest3BasinsSizeProduct(basins, board, draw = false) {
    let sortedBasins = basins.sort((a, b) => a.size - b.size)
    
    
    if (draw) {
      let styles = {
        ...gradientStyles(0, 9)
      }

      await board.draw2D(styles, 0, true)

      for (let i = 0; i < sortedBasins.length; i++) {
        styles = {
          ...styles,
          ...gradientStyles(10*(i+1), 10*(i+1) + 9, 50, 240 * (1 - i / sortedBasins.length))
        }

        for (let point of sortedBasins[i]) {
          let coords = point.split(',').map(Number)
          board.set(board.get(...coords) + 10 * (i+1), ...coords)
        }

        await board.draw2D(styles, 0, true)
      }
    }

    let result = basins.sort((a, b) => b.size - a.size).slice(0, 3).reduce((p, b) => p * b.size, 1)
    return result
  }
  
  async part2(board) {
    let testBoard = this.parseInput(this.testInput)
    let testBasins = this.findBasins(testBoard)

    this.expectEqual(testBasins.length, 4)
    this.expectEqual(testBasins.map(b => b.size).sort((a, b) => a - b), [3, 9, 9, 14])
    this.expectEqual(await this.largest3BasinsSizeProduct(testBasins, testBoard), 1134)

    return await this.largest3BasinsSizeProduct(this.findBasins(board), board, true)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 10

class AOCDay10 extends AOCDay {
  day = 10

  OPEN = '([{<'
  CLOSE = ')]}>'
  SCORES = [3, 57, 1197, 25137]
  SCORES2 = [1, 2, 3, 4]

  testInput = [
    '[({(<(())[]>[[{[]{<()<>>',
    '[(()[<>])]({[<{<<[]>>(',
    '{([(<{}[<>[]}>{[]{[(<()>',
    '(((({<>}<{<{<>}{[]{[]{}',
    '[[<[([]))<([[{}[[()]]]',
    '[{[{({}]{}}([{[{{{}}([]',
    '{<[[]]>}<{[{[{[]{()[[[]',
    '[<(<(<(<{}))><([]([]()',
    '<{([([[(<>()){}]>(<<{{',
    '<{([{{}}[<[[[<>{}]]]>[]]'
  ]

  parseInput(lines) {
    return lines
  }

  parseLine(line) {
    let { OPEN, CLOSE } = this
    let stack = []

    for (let char of line) {
      if (OPEN.includes(char)) {
        stack.push(char)
      } else if (CLOSE.includes(char)) {
        let cur = stack[stack.length - 1]
        let index = OPEN.indexOf(cur)
        let expect = CLOSE[index]

        if (char === expect) {
          stack.pop()
        } else {
          return { expected: expect, actual: char }
        }
      } else {
        throw new Error(`Invalid char '${char}' in ${line}`)
      }
    }

    return { missing: stack.map(c => CLOSE[OPEN.indexOf(c)]).reverse().join('') }
  }

  getIllegalScore(lines) {
    let { SCORES, CLOSE } = this

    return lines.map(l => {
      let result = this.parseLine(l)
      if (result.actual) {
        let { actual } = result
        return SCORES[CLOSE.indexOf(actual)]
      } else {
        return 0
      }
    }).reduce((s, v) => s + v, 0)
  }

  part1(lines) {
    let { testInput } = this
  
    this.expectEqual(this.parseLine('{([(<{}[<>[]}>{[]{[(<()>'), { expected: ']', actual: '}' })
    this.expectEqual(this.parseLine('[[<[([]))<([[{}[[()]]]'), { expected: ']', actual: ')' })
    this.expectEqual(this.parseLine('[{[{({}]{}}([{[{{{}}([]'), { expected: ')', actual: ']' })
    this.expectEqual(this.parseLine('[<(<(<(<{}))><([]([]()'), { expected: '>', actual: ')' })
    this.expectEqual(this.parseLine('<{([([[(<>()){}]>(<<{{'), { expected: ']', actual: '>' })

    this.expectEqual(this.getIllegalScore(testInput), 26397)

    return this.getIllegalScore(lines)
  }

  getIncompleteScore(lines) {
    let { CLOSE, SCORES2 } = this
    
    let scores = lines.map(l => {
      let result = this.parseLine(l)
      if (result.missing) {
        let score = 0
        for (let char of result.missing) {
          score = score * 5 + SCORES2[CLOSE.indexOf(char)]
        }
        return score
      } else {
        return 0
      }
    }).filter(s => s !== 0).sort((a, b) => a - b)

    return scores[Math.floor(scores.length / 2)]
  }

  part2(lines) {
    let { testInput } = this

    this.expectEqual(this.parseLine('[({(<(())[]>[[{[]{<()<>>'), { missing: '}}]])})]' })
    this.expectEqual(this.parseLine('[(()[<>])]({[<{<<[]>>('), { missing: ')}>]})' })
    this.expectEqual(this.parseLine('(((({<>}<{<{<>}{[]{[]{}'), { missing: '}}>}>))))' })
    this.expectEqual(this.parseLine('{<[[]]>}<{[{[{[]{()[[[]'), { missing: ']]}}]}]}>' })
    this.expectEqual(this.parseLine('<{([{{}}[<[[[<>{}]]]>[]]'), { missing: '])}>' })

    this.expectEqual(this.getIncompleteScore(testInput), 288957)

    return this.getIncompleteScore(lines)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 11

class AOCDay11 extends AOCDay {
  day = 11

  testInput = [
    '5483143223',
    '2745854711',
    '5264556173',
    '6141336146',
    '6357385478',
    '4167524645',
    '2176841721',
    '6882881134',
    '4846848554',
    '5283751526'
  ]

  parseInput(lines) {
    let board = new NDimensionBoard()

    for (let r = 0; r < lines.length; r++) {
      for (let c = 0; c < lines[r].length; c++) {
        board.set(Number(lines[r][c]), c, r)
      }
    }

    return board
  }

  step(board) {
    let flashes = []
    let flashed = new Set()

    // Increase energy
    board.loop((value, x, y) => {
      board.set(value + 1, x, y)
      if (value + 1 > 9) {
        flashes.push(`${x},${y}`)
      }
    })

    // Flash
    while (flashes.length) {
      let flash = flashes.shift()
      let [x, y] = flash.split(',').map(Number)

      //this.log({flash, neighs:board.neighbourCoords(x, y)})

      for (let [nx, ny] of board.neighbourCoords(x, y)) {
        let key = `${nx},${ny}`
        let value = board.get(nx, ny)
        board.set(value + 1, nx, ny)

        if (value + 1 > 9 && !flashed.has(key) && !flashes.includes(key)) {
          flashes.push(key)
        }
      }

      flashed.add(flash)
    }

    // Reset
    for (let flash of flashed) {
      let [x, y] = flash.split(',').map(Number)
      board.set(0, x, y)
    }

    let rows = []
    for (let i = 0; i < 5; i++) {
      let row = ''
      for (let j = 0; j < 5; j++) {
        row += `${board.get(j, i)}`
      }
      rows.push(row)
    }

    //this.log(rows)
    
    return flashed.size
  }

  async steps(board, count) {
    let total = 0
    for (let s = 0; s < count; s++) {
      total += this.step(board)
      await board.draw2D(gradientStyles(0, 9))
    }
    return total
  }

  async part1(board) {
    let testBoard = this.parseInput(this.testInput)

    await testBoard.draw2D(gradientStyles(0, 9))
    this.expectEqual(await this.steps(testBoard, 10), 204)
    this.expectEqual(await this.steps(testBoard, 90), 1656 - 204)

    return await this.steps(board.copy(), 100)
  }

  async getSyncFlash(board) {
    let size = board.count((value) => typeof value === 'number')

    for (let s = 1;; s++) {
      let count = this.step(board)
      await board.draw2D(gradientStyles(0, 9))

      if (count === size) {
        return s
      }
    }
  }

  async part2(board) {
    let testBoard = this.parseInput(this.testInput)

    this.expectEqual(await this.getSyncFlash(testBoard), 195)
    return await this.getSyncFlash(board)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 12

class AOCDay12 extends AOCDay {
  day = 12

  testInputs = [
    [
      'start-A',
      'start-b',
      'A-c',
      'A-b',
      'b-d',
      'A-end',
      'b-end'
    ],
    [
      'dc-end',
      'HN-start',
      'start-kj',
      'dc-start',
      'dc-HN',
      'LN-dc',
      'HN-end',
      'kj-sa',
      'kj-HN',
      'kj-dc'
    ],
    [
      'fs-end',
      'he-DX',
      'fs-he',
      'start-DX',
      'pj-DX',
      'end-zg',
      'zg-sl',
      'zg-pj',
      'pj-he',
      'RW-he',
      'fs-DX',
      'pj-RW',
      'zg-RW',
      'start-pj',
      'he-WI',
      'zg-he',
      'pj-fs',
      'start-RW'
    ]
  ]

  parseInput(lines) {
    return lines.map(l => new Set(l.split('-')))
  }

  findPaths(edges, allowTwice = null) {
    let open = [['start']]
    let closed = []

    while (open.length) {
      let path = open.shift()
      let last = path[path.length - 1]
      let candidates = edges.filter(e => e.has(last))

      for (let c of candidates) {
        let next = [...c].find(n => n !== last)

        if (next === 'end') {
          // finished
          closed.push([...path, next])
        } else {
          if (next.match(/[A-Z]/)) {
            // big cave
            open.push([...path, next])
          } else {
            // small cave
            if (!path.includes(next) || (next === allowTwice && path.filter(n => n === next).length === 1)) {
              open.push([...path, next])
            }
          }
        }
      }
    }

    return closed
  }

  part1(edges) {
    let testEdges = this.testInputs.map(input => this.parseInput(input))
    
    this.expectEqual(this.findPaths(testEdges[0]).length, 10)
    this.expectEqual(this.findPaths(testEdges[1]).length, 19)
    this.expectEqual(this.findPaths(testEdges[2]).length, 226)

    return this.findPaths(edges).length
  }

  countPaths(edges) {
    let allPaths = new Set()

    let smallCaves = [...edges.reduce((all, edge) => {
      for (let e of edge) {
        all.add(e)
      }

      return all
    }, new Set())].filter(n => !n.match(/[A-Z]/) && n !== 'start' && n !== 'end')

    for (let s of smallCaves) {
      let paths = this.findPaths(edges, s)
      for (let p of paths) {
        allPaths.add(p.join(','))
      }
    }

    return allPaths.size
  }

  part2(edges) {
    let testEdges = this.testInputs.map(input => this.parseInput(input))
    
    this.expectEqual(this.countPaths(testEdges[0]), 36)
    this.expectEqual(this.countPaths(testEdges[1]), 103)
    this.expectEqual(this.countPaths(testEdges[2]), 3509)

    return this.countPaths(edges)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 13

class AOCDay13 extends AOCDay {
  day = 13

  testInput = [
    '6,10',
    '0,14',
    '9,10',
    '0,3',
    '10,4',
    '4,11',
    '6,0',
    '6,12',
    '4,1',
    '0,13',
    '10,12',
    '3,4',
    '3,0',
    '8,4',
    '1,10',
    '2,14',
    '8,10',
    '9,0',
    '',
    'fold along y=7',
    'fold along x=5',
  ]

  parseInput(lines) {
    let board = new NDimensionBoard()
    let folds = []

    for (let line of lines) {
      let m = line.match(/(\d+),(\d+)/)
      if (m) {
        board.set(1, Number(m[1]), Number(m[2]))
      }

      m = line.match(/fold along (.)=(\d+)/)
      if (m) {
        folds.push({[m[1]]: Number(m[2])})
      }
    }

    return { board, folds }
  }

  fold(board, fold) {
    let fboard = new NDimensionBoard()
    let [dim] = Object.keys(fold)

    board.loop((value, x, y) => {
      if (value === 1) {
        let coords = { x, y }
        if (coords[dim] > fold[dim]) {
          coords[dim] = 2 * fold[dim] - coords[dim]
        }

        fboard.set(value, coords.x, coords.y)
      }
    })

    return fboard
  }

  async part1({ board, folds }) {
    let { board: testBoard, folds: testFolds } = this.parseInput(this.testInput)
    let testFolded = this.fold(testBoard, testFolds[0])
    this.expectEqual(testFolded.count((x) => x === 1), 17)
    
    return this.fold(board, folds[0]).count((x) => x === 1)
  }

  async part2({ board, folds }) {
    for (let f of folds) {
      board = this.fold(board, f)
      await board.draw2D({ 1: { type:'rect', color:'white' }})
    }

    return 0
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 14

class AOCDay14 extends AOCDay {
  day = 14

  testInput = [
    'NNCB',
    '',
    'BB -> N',
    'BC -> B',
    'BH -> H',
    'BN -> B',
    'CB -> H',
    'CC -> N',
    'CH -> B',
    'CN -> C',
    'HB -> C',
    'HC -> B',
    'HH -> N',
    'HN -> C',
    'NB -> B',
    'NC -> B',
    'NH -> C',
    'NN -> C',
  ]

  parseInput(linesOrig) {
    let lines = [...linesOrig]

    let template = lines.shift()
    lines.shift()

    return {
      template,
      rules: lines.map(l => {
        let [, pair, insert] = l.match(/(..) -> (.)/)
        return { pair, insert }
      }).reduce((rules, { pair, insert }) => Object.assign(rules, { [pair]: insert }), {})
    }
  }

  polymerize(template, rules) {
    for (let index = 0; index < template.length - 1;) {
      let pair = template.slice(index, index + 2)

      if (rules[pair]) {
        template = [...template]
        template.splice(index + 1, 0, rules[pair])
        template = template.join('')
        index+= 2
      } else {
        index++
      }
    }

    return template
  }

  polymerizeMultiple(template, rules, steps) {
    for (let i = 0; i < steps; i++) {
      template = this.polymerize(template, rules)
    }

    return template
  }

  polymerScore(template, rules, steps) {
    let polymer = this.polymerizeMultiple(template, rules, steps)
    let chars = [...new Set(polymer)]
    let counts = chars.map(c => [...polymer].filter(k => k === c).length)
    let maxCount = Math.max(...counts)
    let minCount = Math.min(...counts)

    return maxCount - minCount
  }

  part1({ template, rules }) {
    let { template: testTemplate, rules: testRules } = this.parseInput(this.testInput)

    //this.expectEqual(this.polymerize(testTemplate, testRules), 'NCNBCHB')
    //this.expectEqual(this.polymerize('NCNBCHB', testRules), 'NBCCNBBBCBHCB')
    //this.expectEqual(this.polymerize('NBCCNBBBCBHCB', testRules), 'NBBBCNCCNBBNBNBBCHBHHBCHB')
    //this.expectEqual(this.polymerize('NBBBCNCCNBBNBNBBCHBHHBCHB', testRules), 'NBBNBNBBCCNBCNCCNBBNBBNBBBNBBNBBCBHCBHHNHCBBCBHCB')

    this.expectEqual(this.polymerScore2(testTemplate, testRules, 10), 1588)

    return this.polymerScore2(template, rules, 10)
  }

  polymerScore2(template, rules, steps) {
    let pairs = [...Array(template.length - 1).keys()].map(i => template.slice(i, i+2))
    let pairCounts = [...new Set(pairs)].reduce((counts, pair) => {
      counts[pair] = pairs.filter(p => p === pair).length
      return counts
    }, {})
    let chars = [...template]
    let charCounts = [...new Set(chars)].reduce((counts, char) => {
      counts[char] = chars.filter(c => c === char).length
      return counts
    }, {})

    //this.log({pairCounts, charCounts, rules})

    for (let step = 0; step < steps; step++) {
      let newPairCounts = {...pairCounts}
      let newCharCounts = {...charCounts}

      for (let [pair, char] of Object.entries(rules)) {
        let count = pairCounts[pair]

        if (count) {
          let pair1 = `${pair[0]}${char}`
          let pair2 = `${char}${pair[1]}`

          newPairCounts[pair] = newPairCounts[pair] - count
          newPairCounts[pair1] = (newPairCounts[pair1] || 0) + count
          newPairCounts[pair2] = (newPairCounts[pair2] || 0) + count
          newCharCounts[char] = (newCharCounts[char] || 0) + count
        }
      }

      pairCounts = newPairCounts
      charCounts = newCharCounts

      //this.log({step: step+1, pairCounts, charCounts})
    }

    return Math.max(...Object.values(charCounts)) - Math.min(...Object.values(charCounts))
  }

  part2({ template, rules }) {
    let { template: testTemplate, rules: testRules } = this.parseInput(this.testInput)

    this.expectEqual(this.polymerScore2(testTemplate, testRules, 40), 2188189693529)

    return this.polymerScore2(template, rules, 40)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 15

class AOCDay15 extends AOCDay {
  day = 15

  testInput = [
    '1163751742',
    '1381373672',
    '2136511328',
    '3694931569',
    '7463417111',
    '1319128137',
    '1359912421',
    '3125421639',
    '1293138521',
    '2311944581'
  ]

  parseInput(lines) {
    let board = new NDimensionBoard()

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        board.set(Number(lines[y][x]), x, y)
      }
    }

    return { board, size: lines.length }
  }

  async findLowestRisk(board, size) {
    class PrioQueue {
      constructor() {
        this.entries = []
      }

      get size() {
        return this.entries.length
      }

      add(item, value) {
        let entry = { item, value }
        let index = this.entries.findIndex((e) => e.value > value)

        if (index === -1) {
          this.entries.push(entry)
        } else {
          this.entries.splice(index, 0, entry)
        }
      }

      min() {
        if (this.entries.length === 0) {
          throw new Error('Empty queue')
        }

        return this.entries.shift().item
      }

      decrease(item, value) {
        let entryIndex = this.entries.findIndex((e) => e.item === item)

        if (entryIndex === -1) {
          return this.add(item, value)
        }

        let entry = this.entries[entryIndex]
        entry.value = value

        let newIndex = this.entries.findIndex((e) => e !== entry && e.value > entry.value)

        if (newIndex !== entryIndex) {
          this.entries.splice(entryIndex, 1)

          if (newIndex === -1) {
            this.entries.push(entry)
          } else {
            this.entries.splice(newIndex, 0, entry)
          }
        }
      }
    }

    let K = (x, y) => `${x},${y}`
    let C = (key) => key.split(',').map(Number)

    let risks = {}
    risks[K(0, 0)] = 0

    let queue = new PrioQueue()

    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        let key = K(x, y)

        if (x !== 0 || y !== 0) {
          risks[key] = Infinity
        }

        queue.add(key, risks[key])
      }
    }

    let deltas = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0]
    ]

    while (queue.size > 0) {
      let current = queue.min()
      let [cx, cy] = C(current)

      for (let [dx, dy] of deltas) {
        let nx = cx + dx
        let ny = cy + dy

        if (nx < 0 || nx >= size || ny < 0 || ny >= size) {
          continue
        }

        let neigh = K(nx, ny)
        let newRisk = risks[current] + board.get(nx, ny)

        if (newRisk < risks[neigh]) {
          risks[neigh] = newRisk
          queue.decrease(neigh, newRisk)
        }
      }
    }
    
    return risks[`${size-1},${size-1}`]
  }

  async part1({ board, size }) {
    let { board: testBoard, size: testSize } = this.parseInput(this.testInput)

    this.time('test')
    this.expectEqual(await this.findLowestRisk(testBoard, testSize), 40)
    this.time('test')

    return await this.findLowestRisk(board, size)
  }

  async findLowestRisk5x5(board, size) {
    let bigboard = new NDimensionBoard()

    for (let tx = 0; tx < 5; tx++) {
      for (let ty = 0; ty < 5; ty++) {
        let taxicab = tx + ty

        for (let x = 0; x < size; x++) {
          for (let y = 0; y < size; y++) {
            let value = board.get(x, y)
            let tiledValue = (((value - 1) + taxicab) % 9) + 1
            bigboard.set(tiledValue, tx * size + x, ty * size + y)
          }
        }
      }
    }

    return await this.findLowestRisk(bigboard, size * 5)
  }

  async part2({ board, size }) {
    let { board: testBoard, size: testSize } = this.parseInput(this.testInput)

    this.time('test')
    this.expectEqual(await this.findLowestRisk5x5(testBoard, testSize), 315)
    this.time('test')

    return await this.findLowestRisk5x5(board, size)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 16

class AOCDay16 extends AOCDay {
  day = 16

  parseInput(lines) {
    return this.decodeHex(lines[0])
  }

  decodeHex(hex) {
    function lpad(value, length = 4, char = '0') {
      while (value.length < length) {
        value = `${char}${value}`
      }

      return value
    }

    class BitBuffer {
      constructor(str) {
        this.str = str
        this.reset()
      }

      reset() {
        this.read = 0
        this.bits = [...this.str]
      }

      get(count) {
        let ret = ''
        while (ret.length < count) {
          ret = `${ret}${this.bits.shift()}`
        }

        this.read += count
        return Number(`0b${ret}`)
      }

      decodeLiteral() {
        let groups = []
        let last = false

        while (!last) {
          let value = this.get(5)

          if (!(value & 0b10000)) {
            last = true
          }

          groups.push(lpad((value & 0b1111).toString(2), 4))
        }

        return Number(`0b${groups.join('')}`)
      }

      decodeSubPackets() {
        let lengthTypeId = this.get(1)
        let packets = []

        if (lengthTypeId === 0) {
          let expectedSize = this.get(15)
          let read = this.read

          while (this.read < read + expectedSize) {
            packets.push(this.decodePacket())
          }
        } else {
          let expectedCount = this.get(11)

          while (packets.length < expectedCount) {
            packets.push(this.decodePacket())
          }
        }

        return packets
      }

      decodePacket() {
        let version = this.get(3)
        let type = this.get(3)

        console.log(version, type)

        if (type === 4) {
          return {
            version,
            type,
            literal: this.decodeLiteral()
          }
        } else {
          return {
            version,
            type,
            packets: this.decodeSubPackets()
          }
        }
      }
    }

    return new BitBuffer(
      [...hex].map(hex => `000${Number(`0x${hex}`).toString(2)}`.slice(-4)).join('')
    ).decodePacket()
  }

  versionSum(packet) {
    return (packet.packets || []).reduce((sum, sub) => sum + this.versionSum(sub), packet.version)
  }

  part1(packet) {
    this.expectEqual(this.decodeHex('D2FE28'), {
      version: 6,
      type: 4,
      literal: 2021
    })

    this.expectEqual(this.decodeHex('38006F45291200'), {
      version: 1,
      type: 6,
      packets: [
        {
          version: 6,
          type: 4,
          literal: 10
        },
        {
          version: 2,
          type: 4,
          literal: 20
        }
      ]
    })

    this.expectEqual(this.decodeHex('EE00D40C823060'), {
      version: 7,
      type: 3,
      packets: [
        {
          version: 2,
          type: 4,
          literal: 1
        },
        {
          version: 4,
          type: 4,
          literal: 2
        },
        {
          version: 1,
          type: 4,
          literal: 3
        }
      ]
    })

    this.expectEqual(this.versionSum(this.decodeHex('8A004A801A8002F478')), 16)
    this.expectEqual(this.versionSum(this.decodeHex('620080001611562C8802118E34')), 12)
    this.expectEqual(this.versionSum(this.decodeHex('C0015000016115A2E0802F182340')), 23)
    this.expectEqual(this.versionSum(this.decodeHex('A0016C880162017C3686B18A3D4780')), 31)

    return this.versionSum(packet)
  }

  evaluate({ type, literal, packets }) {
    switch(type) {
      case 0: // sum
        return packets.map(p => this.evaluate(p)).reduce((s, v) => s + v, 0)

      case 1: // product
        return packets.map(p => this.evaluate(p)).reduce((s, v) => s * v, 1)
      
      case 2: // min
        return Math.min(...packets.map(p => this.evaluate(p)))
  
      case 3: // max
        return Math.max(...packets.map(p => this.evaluate(p)))

      case 4:
        return literal

      case 5: // gt
        return this.evaluate(packets[0]) > this.evaluate(packets[1]) ? 1 : 0

      case 6: // lt
        return this.evaluate(packets[0]) < this.evaluate(packets[1]) ? 1 : 0

      case 7: // eq
        return this.evaluate(packets[0]) === this.evaluate(packets[1]) ? 1 : 0
  
      default:
        throw new Error(`Type: ${type}`)
    }
  }

  part2(packet) {
    this.expectEqual(this.evaluate(this.decodeHex('C200B40A82')), 3)
    this.expectEqual(this.evaluate(this.decodeHex('04005AC33890')), 54)
    this.expectEqual(this.evaluate(this.decodeHex('880086C3E88112')), 7)
    this.expectEqual(this.evaluate(this.decodeHex('CE00C43D881120')), 9)
    this.expectEqual(this.evaluate(this.decodeHex('D8005AC2A8F0')), 1)
    this.expectEqual(this.evaluate(this.decodeHex('F600BC2D8F')), 0)
    this.expectEqual(this.evaluate(this.decodeHex('9C005AC2F8F0')), 0)
    this.expectEqual(this.evaluate(this.decodeHex('9C0141080250320F1802104A08')), 1)

    return this.evaluate(packet)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 17

class AOCDay17 extends AOCDay {
  day = 17

  testInput = ['x=20..30, y=-10..-5']

  parseInput(lines) {
    let [, x1, x2, y1, y2] = lines[0].match(/x=(-?\d+)..(-?\d+), y=(-?\d+)..(-?\d+)/).map(Number)
    return { xmin: Math.min(x1, x2), ymin: Math.min(y1, y2), xmax: Math.max(x1, x2), ymax: Math.max(y1, y2) }
  }

  async hits(target, vx, vy, draw = false) {
    let posx = 0
    let posy = 0

    let board = new NDimensionBoard()
    if (draw) {
      for (let x = target.xmin; x <= target.xmax; x++) {
        for (let y = target.ymin; y <= target.ymax; y++) {
          board.set('T', x, -y)
        }
      }

      board.set('S', 0, 0)
    }

    while (posx <= target.xmax && posy >= target.ymin) {
      posx += vx
      posy += vy
      vx = Math.max(0, vx - 1)
      vy = vy - 1

      if (draw) {
        board.set('P', posx, -posy)
      }

      if (target.xmin <= posx && posx <= target.xmax && target.ymin <= posy && posy <= target.ymax) {

        if (draw) {
          await board.draw2D({
            T: { type: 'rect', color: viz.t.lblue },
            S: { type: 'rect', color: viz.t.red },
            P: { type: 'rect', color: viz.t.yellow }
          })
        }
    
        return true
      }
    }

    if (draw) {
      await board.draw2D({
        T: { type: 'rect', color: viz.t.lblue },
        S: { type: 'rect', color: viz.t.red },
        P: { type: 'rect', color: viz.t.yellow }
      })
    }

    return false
  }

  async stats(area) {
    let mag = 300

    let top = 0
    let vel = null
    let count = 0

    for (let vx = 0; vx <= mag; vx++) {
      for (let vy = -mag; vy <= mag; vy++) {
        if (await this.hits(area, vx, vy)) {
          count++

          let vtop = vy * (vy + 1) / 2
          if (vtop > top) {
            top = vtop
            vel = { vx, vy }
          }
        }
      }
    }

    return {
      top,
      vel,
      count
    }
  }

  async part1(area) {
    let testArea = this.parseInput(this.testInput)

    this.expectEqual(await this.hits(testArea, 7, 2), true)
    this.expectEqual(await this.hits(testArea, 6, 3), true)
    this.expectEqual(await this.hits(testArea, 9, 0), true)
    this.expectEqual(await this.hits(testArea, 17, -4), false)

    let testStats = await this.stats(testArea)
    this.expectEqual(testStats.top, 45)

    await this.hits(testArea, testStats.vel.vx, testStats.vel.vy, true)

    let stats = await this.stats(area)
    await this.hits(area, stats.vel.vx, stats.vel.vy, true)

    return stats.top
  }

  async part2(area) {
    let testArea = this.parseInput(this.testInput)

    let testStats = await this.stats(testArea)
    this.expectEqual(testStats.count, 112)

    let stats = await this.stats(area)
    return stats.count
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 18

class AOCDay18 extends AOCDay {
  day = 18
  
  testInputs = [
    [ '[1,1]', '[2,2]', '[3,3]', '[4,4]' ],
    [ '[1,1]', '[2,2]', '[3,3]', '[4,4]', '[5,5]' ],
    [ '[1,1]', '[2,2]', '[3,3]', '[4,4]', '[5,5]', '[6,6]' ],
    [
      '[[[0,[4,5]],[0,0]],[[[4,5],[2,6]],[9,5]]]',
      '[7,[[[3,7],[4,3]],[[6,3],[8,8]]]]',
      '[[2,[[0,8],[3,4]]],[[[6,7],1],[7,[1,6]]]]',
      '[[[[2,4],7],[6,[0,5]]],[[[6,8],[2,8]],[[2,1],[4,5]]]]',
      '[7,[5,[[3,8],[1,4]]]]',
      '[[2,[2,2]],[8,[8,1]]]',
      '[2,9]',
      '[1,[[[9,3],9],[[9,0],[0,7]]]]',
      '[[[5,[7,4]],7],1]',
      '[[[[4,2],2],6],[8,7]]'
    ],
    [
      '[[[0,[5,8]],[[1,7],[9,6]]],[[4,[1,2]],[[1,4],2]]]',
      '[[[5,[2,8]],4],[5,[[9,9],0]]]',
      '[6,[[[6,2],[5,6]],[[7,6],[4,7]]]]',
      '[[[6,[0,7]],[0,9]],[4,[9,[9,0]]]]',
      '[[[7,[6,4]],[3,[1,3]]],[[[5,5],1],9]]',
      '[[6,[[7,3],[3,2]]],[[[3,8],[5,7]],4]]',
      '[[[[5,4],[7,7]],8],[[8,3],8]]',
      '[[9,3],[[9,9],[6,[4,9]]]]',
      '[[2,[[7,7],7]],[[5,8],[[9,3],[0,2]]]]',
      '[[[[5,2],5],[8,[3,7]]],[[5,[7,5]],[4,4]]]'
    ]
  ]

  mag(number) {
    let rec = (value) => {
      if (typeof value === 'number') {
        return value
      } else {
        return 3 * rec(value[0]) + 2 * rec(value[1])
      }
    }

    return rec(JSON.parse(number))
  }

  add(a, b) {
    return this.reduce(`[${a},${b}]`)
  }

  reduce(number) {
    let changed = true
    let reversed = (str) => [...str].reverse().join('')
    
    while (changed) {
      changed = false

      // Find explodes
      let level = 0
      for (let index = 0; index < number.length; index++) {
        if (number[index] === '[') level++
        if (number[index] === ']') level--

        if (level === 5) {
          changed = true
          
          let [, left, right] = number.slice(index).match(/^\[(\d+),(\d+)\]/)
          let [lv, rv] = [left, right].map(Number)
          let pair = `[${left},${right}]`

          let before = reversed(number.slice(0, index))
          let after = number.slice(index + pair.length)

          after = after.replace(/\d+/, (m) => `${Number(m) + rv}`)
          before = before.replace(/\d+/, (m) => reversed(`${Number(reversed(m)) + lv}`))
          
          number = `${reversed(before)}0${after}`
          break
        }
      }

      if (changed) continue

      // Find splits
      let matchSplit = number.match(/(\d{2,})/)
      if (matchSplit) {
        changed = true
        let value = Number(matchSplit[1])
        let result = `[${Math.floor(value / 2)},${Math.ceil(value / 2)}]`
        number = number.replace(new RegExp(matchSplit[1]), result)
      }
    }

    return number
  }

  part1(numbers) {
    let testNumbers = this.testInputs

    let expect = (a, b) => this.expectEqual(a, b)

    this.expectEqual(this.mag('[9,1]'), 29)
    this.expectEqual(this.mag('[1,9]'), 21)
    this.expectEqual(this.mag('[[9,1],[1,9]]'), 129)
    this.expectEqual(this.mag('[[1,2],[[3,4],5]]'), 143)
    this.expectEqual(this.mag('[[[[0,7],4],[[7,8],[6,0]]],[8,1]]'), 1384)
    this.expectEqual(this.mag('[[[[1,1],[2,2]],[3,3]],[4,4]]'), 445)
    this.expectEqual(this.mag('[[[[3,0],[5,3]],[4,4]],[5,5]]'), 791)
    this.expectEqual(this.mag('[[[[5,0],[7,4]],[5,5]],[6,6]]'), 1137)
    this.expectEqual(this.mag('[[[[8,7],[7,7]],[[8,6],[7,7]]],[[[0,7],[6,6]],[8,7]]]'), 3488)

    expect(testNumbers[0].reduce((a, b) => this.add(a, b)), '[[[[1,1],[2,2]],[3,3]],[4,4]]')

    expect(this.reduce('[[[[[9,8],1],2],3],4]'), '[[[[0,9],2],3],4]')
    expect(this.reduce('[7,[6,[5,[4,[3,2]]]]]'), '[7,[6,[5,[7,0]]]]')
    expect(this.reduce('[[6,[5,[4,[3,2]]]],1]'), '[[6,[5,[7,0]]],3]')
    expect(this.reduce('[[3,[2,[1,[7,3]]]],[6,[5,[4,[3,2]]]]]'), '[[3,[2,[8,0]]],[9,[5,[7,0]]]]')

    expect(testNumbers[1].reduce((a, b) => this.add(a, b)), '[[[[3,0],[5,3]],[4,4]],[5,5]]')
    expect(testNumbers[2].reduce((a, b) => this.add(a, b)), '[[[[5,0],[7,4]],[5,5]],[6,6]]')
    expect(testNumbers[3].reduce((a, b) => this.add(a, b)), '[[[[8,7],[7,7]],[[8,6],[7,7]]],[[[0,7],[6,6]],[8,7]]]')
    expect(testNumbers[4].reduce((a, b) => this.add(a, b)), '[[[[6,6],[7,6]],[[7,7],[7,0]]],[[[7,7],[7,7]],[[7,8],[9,9]]]]')

    this.expectEqual(this.mag(testNumbers[4].reduce((a, b) => this.add(a, b))), 4140)

    return this.mag(numbers.reduce((a, b) => this.add(a, b)))
  }

  largestMag(numbers) {
    let largest = { mag: -Infinity }

    for (let a of numbers) {
      for (let b of numbers) {
        if (a === b) continue

        let sumA = this.add(a, b)
        let magA = this.mag(sumA)

        if (magA > largest.mag) {


          largest = {
            a, b, sum: sumA, mag: magA
          }
        }

        let sumB = this.add(b, a)
        let magB = this.mag(sumB)

        if (magB > largest.mag) {
          largest = {
            a: b, b: a, sum: sumB, mag: magB
          }
        }
      }
    }

    return largest
  }

  part2(numbers) {
    let testNumbers = this.testInputs

    this.expectEqual(this.largestMag(testNumbers[4]), {
      a: '[[2,[[7,7],7]],[[5,8],[[9,3],[0,2]]]]',
      b: '[[[0,[5,8]],[[1,7],[9,6]]],[[4,[1,2]],[[1,4],2]]]',
      sum: '[[[[7,8],[6,6]],[[6,0],[7,7]]],[[[7,8],[8,8]],[[7,9],[0,6]]]]',
      mag: 3993
    })

    return this.largestMag(numbers).mag
  } 
}

///////////////////////////////////////////////////////////////////////////////
// Day 19

class AOCDay19 extends AOCDay {
  day = 19

  testInput = [
    '--- scanner 0 ---',
    '404,-588,-901',
    '528,-643,409',
    '-838,591,734',
    '390,-675,-793',
    '-537,-823,-458',
    '-485,-357,347',
    '-345,-311,381',
    '-661,-816,-575',
    '-876,649,763',
    '-618,-824,-621',
    '553,345,-567',
    '474,580,667',
    '-447,-329,318',
    '-584,868,-557',
    '544,-627,-890',
    '564,392,-477',
    '455,729,728',
    '-892,524,684',
    '-689,845,-530',
    '423,-701,434',
    '7,-33,-71',
    '630,319,-379',
    '443,580,662',
    '-789,900,-551',
    '459,-707,401',
    '',
    '--- scanner 1 ---',
    '686,422,578',
    '605,423,415',
    '515,917,-361',
    '-336,658,858',
    '95,138,22',
    '-476,619,847',
    '-340,-569,-846',
    '567,-361,727',
    '-460,603,-452',
    '669,-402,600',
    '729,430,532',
    '-500,-761,534',
    '-322,571,750',
    '-466,-666,-811',
    '-429,-592,574',
    '-355,545,-477',
    '703,-491,-529',
    '-328,-685,520',
    '413,935,-424',
    '-391,539,-444',
    '586,-435,557',
    '-364,-763,-893',
    '807,-499,-711',
    '755,-354,-619',
    '553,889,-390',
    '',
    '--- scanner 2 ---',
    '649,640,665',
    '682,-795,504',
    '-784,533,-524',
    '-644,584,-595',
    '-588,-843,648',
    '-30,6,44',
    '-674,560,763',
    '500,723,-460',
    '609,671,-379',
    '-555,-800,653',
    '-675,-892,-343',
    '697,-426,-610',
    '578,704,681',
    '493,664,-388',
    '-671,-858,530',
    '-667,343,800',
    '571,-461,-707',
    '-138,-166,112',
    '-889,563,-600',
    '646,-828,498',
    '640,759,510',
    '-630,509,768',
    '-681,-892,-333',
    '673,-379,-804',
    '-742,-814,-386',
    '577,-820,562',
    '',
    '--- scanner 3 ---',
    '-589,542,597',
    '605,-692,669',
    '-500,565,-823',
    '-660,373,557',
    '-458,-679,-417',
    '-488,449,543',
    '-626,468,-788',
    '338,-750,-386',
    '528,-832,-391',
    '562,-778,733',
    '-938,-730,414',
    '543,643,-506',
    '-524,371,-870',
    '407,773,750',
    '-104,29,83',
    '378,-903,-323',
    '-778,-728,485',
    '426,699,580',
    '-438,-605,-362',
    '-469,-447,-387',
    '509,732,623',
    '647,635,-688',
    '-868,-804,481',
    '614,-800,639',
    '595,780,-596',
    '',
    '--- scanner 4 ---',
    '727,592,562',
    '-293,-554,779',
    '441,611,-461',
    '-714,465,-776',
    '-743,427,-804',
    '-660,-479,-426',
    '832,-632,460',
    '927,-485,-438',
    '408,393,-506',
    '466,436,-512',
    '110,16,151',
    '-258,-428,682',
    '-393,719,612',
    '-211,-452,876',
    '808,-476,-593',
    '-575,615,604',
    '-485,667,467',
    '-680,325,-822',
    '-627,-443,-432',
    '872,-547,-609',
    '833,512,582',
    '807,604,487',
    '839,-516,451',
    '891,-625,532',
    '-652,-548,-490',
    '30,-46,-14'
  ]

  parseInput(lines) {
    let scanners = []
    let scanner = null

    for (let line of lines) {
      if (line.includes('scanner')) {
        let [, num] = line.match(/scanner (\d+)/)
        scanner = { number: Number(num), beacons: [] }
        scanners.push(scanner)
      }

      if (line.includes(',')) {
        let [, x, y, z] = line.match(/(-?\d+),(-?\d+),(-?\d+)/)
        scanner.beacons.push([x, y, z].map(Number))
      }
    }

    // Compute all square distances between pairs of beacons for each scanner
    for (let scanner of scanners) {
      let distances = []

      for (let ia = 0; ia < scanner.beacons.length; ia++) {
        let a = scanner.beacons[ia]
        for (let ib = ia + 1; ib < scanner.beacons.length; ib++) {
          let b = scanner.beacons[ib]
          distances.push({
            from: ia,
            to: ib,
            value: [0, 1, 2].reduce((s, i) => s + Math.pow(a[i] - b[i], 2), 0)
          })
        }
      }

      scanner.distances = distances
    }

    return scanners
  }

  findOverlaps(scanners) {
    // Find all scanner pairs with at least 66 common interbeacon distances
    // (we need 12 beacons to match, so 12*(12-1)/2 distances)

    let threshold = 66
    let overlaps = []

    for (let ia = 0; ia < scanners.length; ia++) {
      let { distances: da } = scanners[ia]
      for (let ib = ia + 1; ib < scanners.length; ib++) {
        let { distances: db } = scanners[ib]
        let candidates = [...db]
        let common = []

        for (let d of da) {
          let match = candidates.find(c => c.value === d.value)
          if (match) {
            common.push({ value: d.value, a: d, b: match })
            candidates.splice(candidates.indexOf(match), 1)
          }
        }
     
        if (common.length >= threshold) {
          overlaps.push({ scanners: [ia, ib], common })
        }
      }
    }

    return overlaps
  }

  directBases() {
    let axes = [
      ([x, y, z]) => x,
      ([x, y, z]) => y,
      ([x, y, z]) => z,
      ([x, y, z]) => -x,
      ([x, y, z]) => -y,
      ([x, y, z]) => -z
    ]

    let names = ['x', 'y', 'z', '-x', '-y', '-z']

    // Find the 24 direct bases
    let bases = []
    for (let xi = 0; xi < 6; xi++) {
      for (let yi of [...axes.keys()].filter(k => k !== xi)) {
        for (let zi of [...axes.keys()].filter(k => k !== xi && k !== yi)) {
          let [xa, ya, za] = [xi, yi, zi].map(i => axes[i])

          let base = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
          let [bzx, bzy, bzz] = [
            ya(base[0]) * za(base[1]) - ya(base[1]) * za(base[0]),
            za(base[0]) * xa(base[1]) - za(base[1]) * xa(base[0]),
            xa(base[0]) * ya(base[1]) - xa(base[1]) * ya(base[0])
          ]

          if (bzx * xa(base[2]) + bzy * ya(base[2]) + bzz * za(base[2]) !== 1) continue

          bases.push([xa, ya, za, `${names[xi]}, ${names[yi]}, ${names[zi]}`])
        }
      }
    }

    return bases
  }

  countBeacons(scanners, returnOffsets = false) {
    let overlaps = this.findOverlaps(scanners)
    let bases = this.directBases()
    let allBeacons = new Set() // set of absolute `${x},${y},${z}` coords for placed beacons
    let placed = new Set() // set of placed scanner indices
    let offsets = []
    
    let placeScanner = (index, offset, base = null) => {
      let scanner = scanners[index]
      placed.add(index)

      if (!base) {
        base = [
          ([x, y, z]) => x,
          ([x, y, z]) => y,
          ([x, y, z]) => z
        ]
      }

      scanner.pbeacons = []

      for (let b of scanner.beacons) {
        let transformed = [0, 1, 2].map(i => base[i](b) + offset[i])
        let name = transformed.join(',')
        scanner.pbeacons.push(transformed)
        allBeacons.add(name)
      }

      this.log(`placing scanner #${index} at offset ${offset.join(', ')}`)

      scanner.beacons = scanner.pbeacons
      scanner.position = offset
    }

    // Set the first scanner as the reference frame
    placeScanner(0, [0, 0, 0])

    // until all scanners are placed
    while (placed.size < scanners.length) {
      // find one scanner that is not placed and overlaps with a placed scanner
      let toPlace = [...scanners.keys()].find(i => !placed.has(i) && overlaps.find(o => o.scanners.some(oi => placed.has(oi)) && o.scanners.includes(i)))
      let toPlaceS = scanners[toPlace]

      // find one scanner that is placed and overlaps with toPlace
      let ref = [...scanners.keys()].find(i => i !== toPlace && placed.has(i) && overlaps.find(o => o.scanners.includes(toPlace) && o.scanners.includes(i)))
      let refS = scanners[ref]

      this.log(`placing scanner ${toPlace} relative to scanner ${ref}`)

      // Take beacon pairs from the first common distance
      let { scanners: oscanners, common: [ovl] } = overlaps.find(o => o.scanners.includes(toPlace) && o.scanners.includes(ref))

      let ra, rb, t0, t1
      if (ref === oscanners[0]) {
        ra = refS.beacons[ovl.a.from]
        rb = refS.beacons[ovl.a.to]
        t0 = toPlaceS.beacons[ovl.b.from]
        t1 = toPlaceS.beacons[ovl.b.to]
      } else {
        ra = refS.beacons[ovl.b.from]
        rb = refS.beacons[ovl.b.to]
        t0 = toPlaceS.beacons[ovl.a.from]
        t1 = toPlaceS.beacons[ovl.a.to]
      }

      // Find the base and offset with which [ra,rb] match either [t0,t1] or [t1,t0] (too lazy to product vector to only check one)
      let candidates = []
      for (let base of bases) {
        for (let [ta, tb] of [[t0, t1], [t1, t0]]) {
          // place ta at ra
          let offset = [0, 1, 2].map(i => ra[i] - base[i](ta))

          // does tb match rb ?
          if ([0, 1, 2].every(i => base[i](tb) + offset[i] === rb[i])) {
            candidates.push({ base, offset })
          }
        }
      }

      if (candidates.length > 1) {
        throw new Error('too many candidates')
      }

      placeScanner(toPlace, candidates[0].offset, candidates[0].base)
    }

    return returnOffsets ? offsets : allBeacons.size
  }

  async part1(scanners) {
    let testScanners = this.parseInput(this.testInput)
    this.expectEqual(this.countBeacons(testScanners), 79)
    return this.countBeacons(scanners)
  }

  maxManhattan(scanners, countBeacons = false) {
    if (countBeacons) this.countBeacons(scanners)
    let max = -Infinity

    for (let a of scanners) {
      for (let b of scanners) {
        let md = [0, 1, 2].map(i => Math.abs(a.position[i] - b.position[i])).reduce((sum, value) => sum + value, 0)
        if (md > max) max = md
      }
    }

    return max
  }

  async part2(scanners) {
    let testScanners = this.parseInput(this.testInput)
    this.expectEqual(this.maxManhattan(testScanners, true), 3621)
    return this.maxManhattan(scanners, false)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 20

class AOCDay20 extends AOCDay {
  day = 20

  testInput = [
    '..#.#..#####.#.#.#.###.##.....###.##.#..###.####..#####..#....#..#..##..###..######.###...####..#..#####..##..#.#####...##.#.#..#.##..#.#......#.###.######.###.####...#.##.##..#..#..#####.....#.#....###..#.##......#.....#..#..#..##..#...##.######.####.####.#.#...#.......#..#.#.#...####.##.#......#..#...##.#.##..#...##.#.##..###.#......#.#.......#.#.#.####.###.##...#.....####.#..#..#.##.#....##..#.####....##...##..#...#......#.#.......#.......##..####..#...#.#.#...##..#.#..###..#####........#..####......#..#',
    '',
    '#..#.',
    '#....',
    '##..#',
    '..#..',
    '..###'
  ]

  parseInput(lines) {
    let [algorithm, , ...data] = lines

    let board = new NDimensionBoard()
    let y = 0 
    for (let line of data) {
      let x = 0
      for (let char of line) {
        board.set(char === '#' ? 1 : 0, x, y)
        x++
      }
      y++
    }

    return { board, algorithm: [...algorithm.replace(/#/g, '1').replace(/\./g, '0')].map(Number) }
  }

  delay = 500
  style = {
    1: { type: 'rect', color: viz.t.white }
  }

  async enhance(board, algorithm, background = 0) {
    let updates = []

    board.loop((value, x, y) => {
      let data = ''

      for (let dy of [-1, 0, 1]) {
        for (let dx of [-1, 0, 1]) {
          let neighbour = board.get(x + dx, y + dy)
          if (neighbour === undefined) neighbour = background

          data = `${data}${neighbour}`
        }
      }

      let newValue = algorithm[Number(`0b${data}`)]

      if (newValue !== value) {
        updates.push([newValue, x, y])
      }
    }, 2)

    for (let [value, x, y] of updates) {
      board.set(value, x, y)
    }

    await board.draw2D(this.style, this.delay)
  }

  async Nhance(board, algorithm, iterations) {
    let background = 0
    let toggles = algorithm[0] === 1

    await board.draw2D(this.style, this.delay)
    while (iterations > 0) {
      await this.enhance(board, algorithm, background)
      iterations--

      if (toggles) {
        background = 1 - background
      }
    }
  }

  count(board) {
    return board.count(v => v === 1)
  }

  async do({ board, algorithm }, iterations, delay, expect) {
    let { board: testBoard, algorithm: testAlgorithm } = this.parseInput(this.testInput)
    
    this.delay = delay

    await this.Nhance(testBoard, testAlgorithm, iterations)
    this.expectEqual(this.count(testBoard), expect)

    let b = board.copy()
    await this.Nhance(b, algorithm, iterations)
    return this.count(b)
  }

  async part1({ board, algorithm }) {
    return await this.do({ board, algorithm }, 2, 500, 35)
  }

  async part2({ board, algorithm }) {
    return await this.do({ board, algorithm }, 50, 0, 3351)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 21

class AOCDay21 extends AOCDay {
  day = 21

  getInput() {
    return [8, 3]
  }

  play(positions) {
    let scores = [0, 0]
    let player = 0
    let rolls = 0

    let dieValue = 0
    function die() {
      rolls++
      dieValue = dieValue + 1
      if (dieValue > 100) dieValue = 1
      return dieValue
    }

    while (scores.every(s => s < 1000)) {
      let position = positions[player] - 1
      position = (position + die() + die() + die()) % 10
      scores[player] += position + 1
      positions[player] = position + 1

      player = 1 - player
    }

    return { rolls, scores, positions }
  }

  async part1() {
    let testResult = this.play([4, 8])

    function p1r(r) {
      return Math.min(...r.scores) * r.rolls
    }
    
    this.expectEqual(testResult, { rolls: 993, scores: [1000, 745], positions: [10, 3] })
    this.expectEqual(p1r(testResult), 739785)

    return p1r(this.play([8, 3]))
  }

  quantum(positions) {
    // universe: <next player>,<p1 pos>,<p1 score>,<p2 pos>,<p2 score>
    let start = `0,${positions[0] - 1},0,${positions[1] - 1},0`
    let open = { [start]: 1 }
    let wins = [0, 0]

    let die = {}
    for (let d1 of [1, 2, 3]) {
      for (let d2 of [1, 2, 3]) {
        for (let d3 of [1, 2, 3]) {
          let sum = d1 + d2 + d3
          die[sum] = (die[sum] || 0) + 1
        }
      }
    }

    while (Object.keys(open).length) {
      let universe = Object.keys(open)[0]
      let count = open[universe]
      delete open[universe]

      let [player, p1, s1, p2, s2] = universe.split(',').map(Number)

      for (let [sum, diecount] of Object.entries(die)) {
        let positions = [p1, p2]
        let scores = [s1, s2]

        positions[player] = (positions[player] + Number(sum)) % 10
        scores[player] += positions[player] + 1

        if (scores[player] >= 21) {
          wins[player] += count * diecount
        } else {
          let spawn = `${1 - player},${positions[0]},${scores[0]},${positions[1]},${scores[1]}`
          open[spawn] = (open[spawn] || 0) + count * diecount
        }
      }
    }

    return wins
  }

  async part2() {
    this.expectEqual(this.quantum([4, 8]), [444356092776315, 341960390180808])
    return this.quantum([8, 3])
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 22

class AOCDay22 extends AOCDay {
  day = 22

  testInput1 = [
    'on x=10..12,y=10..12,z=10..12',
    'on x=11..13,y=11..13,z=11..13',
    'off x=9..11,y=9..11,z=9..11',
    'on x=10..10,y=10..10,z=10..10',
  ]

  testInput2 = [
    'on x=-20..26,y=-36..17,z=-47..7',
    'on x=-20..33,y=-21..23,z=-26..28',
    'on x=-22..28,y=-29..23,z=-38..16',
    'on x=-46..7,y=-6..46,z=-50..-1',
    'on x=-49..1,y=-3..46,z=-24..28',
    'on x=2..47,y=-22..22,z=-23..27',
    'on x=-27..23,y=-28..26,z=-21..29',
    'on x=-39..5,y=-6..47,z=-3..44',
    'on x=-30..21,y=-8..43,z=-13..34',
    'on x=-22..26,y=-27..20,z=-29..19',
    'off x=-48..-32,y=26..41,z=-47..-37',
    'on x=-12..35,y=6..50,z=-50..-2',
    'off x=-48..-32,y=-32..-16,z=-15..-5',
    'on x=-18..26,y=-33..15,z=-7..46',
    'off x=-40..-22,y=-38..-28,z=23..41',
    'on x=-16..35,y=-41..10,z=-47..6',
    'off x=-32..-23,y=11..30,z=-14..3',
    'on x=-49..-5,y=-3..45,z=-29..18',
    'off x=18..30,y=-20..-8,z=-3..13',
    'on x=-41..9,y=-7..43,z=-33..15',
    'on x=-54112..-39298,y=-85059..-49293,z=-27449..7877',
    'on x=967..23432,y=45373..81175,z=27513..53682',
  ]

  testInput3 = [
    'on x=-5..47,y=-31..22,z=-19..33',
    'on x=-44..5,y=-27..21,z=-14..35',
    'on x=-49..-1,y=-11..42,z=-10..38',
    'on x=-20..34,y=-40..6,z=-44..1',
    'off x=26..39,y=40..50,z=-2..11',
    'on x=-41..5,y=-41..6,z=-36..8',
    'off x=-43..-33,y=-45..-28,z=7..25',
    'on x=-33..15,y=-32..19,z=-34..11',
    'off x=35..47,y=-46..-34,z=-11..5',
    'on x=-14..36,y=-6..44,z=-16..29',
    'on x=-57795..-6158,y=29564..72030,z=20435..90618',
    'on x=36731..105352,y=-21140..28532,z=16094..90401',
    'on x=30999..107136,y=-53464..15513,z=8553..71215',
    'on x=13528..83982,y=-99403..-27377,z=-24141..23996',
    'on x=-72682..-12347,y=18159..111354,z=7391..80950',
    'on x=-1060..80757,y=-65301..-20884,z=-103788..-16709',
    'on x=-83015..-9461,y=-72160..-8347,z=-81239..-26856',
    'on x=-52752..22273,y=-49450..9096,z=54442..119054',
    'on x=-29982..40483,y=-108474..-28371,z=-24328..38471',
    'on x=-4958..62750,y=40422..118853,z=-7672..65583',
    'on x=55694..108686,y=-43367..46958,z=-26781..48729',
    'on x=-98497..-18186,y=-63569..3412,z=1232..88485',
    'on x=-726..56291,y=-62629..13224,z=18033..85226',
    'on x=-110886..-34664,y=-81338..-8658,z=8914..63723',
    'on x=-55829..24974,y=-16897..54165,z=-121762..-28058',
    'on x=-65152..-11147,y=22489..91432,z=-58782..1780',
    'on x=-120100..-32970,y=-46592..27473,z=-11695..61039',
    'on x=-18631..37533,y=-124565..-50804,z=-35667..28308',
    'on x=-57817..18248,y=49321..117703,z=5745..55881',
    'on x=14781..98692,y=-1341..70827,z=15753..70151',
    'on x=-34419..55919,y=-19626..40991,z=39015..114138',
    'on x=-60785..11593,y=-56135..2999,z=-95368..-26915',
    'on x=-32178..58085,y=17647..101866,z=-91405..-8878',
    'on x=-53655..12091,y=50097..105568,z=-75335..-4862',
    'on x=-111166..-40997,y=-71714..2688,z=5609..50954',
    'on x=-16602..70118,y=-98693..-44401,z=5197..76897',
    'on x=16383..101554,y=4615..83635,z=-44907..18747',
    'off x=-95822..-15171,y=-19987..48940,z=10804..104439',
    'on x=-89813..-14614,y=16069..88491,z=-3297..45228',
    'on x=41075..99376,y=-20427..49978,z=-52012..13762',
    'on x=-21330..50085,y=-17944..62733,z=-112280..-30197',
    'on x=-16478..35915,y=36008..118594,z=-7885..47086',
    'off x=-98156..-27851,y=-49952..43171,z=-99005..-8456',
    'off x=2032..69770,y=-71013..4824,z=7471..94418',
    'on x=43670..120875,y=-42068..12382,z=-24787..38892',
    'off x=37514..111226,y=-45862..25743,z=-16714..54663',
    'off x=25699..97951,y=-30668..59918,z=-15349..69697',
    'off x=-44271..17935,y=-9516..60759,z=49131..112598',
    'on x=-61695..-5813,y=40978..94975,z=8655..80240',
    'off x=-101086..-9439,y=-7088..67543,z=33935..83858',
    'off x=18020..114017,y=-48931..32606,z=21474..89843',
    'off x=-77139..10506,y=-89994..-18797,z=-80..59318',
    'off x=8476..79288,y=-75520..11602,z=-96624..-24783',
    'on x=-47488..-1262,y=24338..100707,z=16292..72967',
    'off x=-84341..13987,y=2429..92914,z=-90671..-1318',
    'off x=-37810..49457,y=-71013..-7894,z=-105357..-13188',
    'off x=-27365..46395,y=31009..98017,z=15428..76570',
    'off x=-70369..-16548,y=22648..78696,z=-1892..86821',
    'on x=-53470..21291,y=-120233..-33476,z=-44150..38147',
    'off x=-93533..-4276,y=-16170..68771,z=-104985..-24507',
  ]
  parseInput(lines) {
    return lines.map((line) => {
      let [, state, xmin, xmax, ymin, ymax, zmin, zmax] = line.match(/(on|off) x=(-?\d+)\.\.(-?\d+),y=(-?\d+)\.\.(-?\d+),z=(-?\d+)\.\.(-?\d+)/)
      
      return {
        on: state === 'on' ? true : false,
        xmin: Number(xmin),
        xmax: Number(xmax),
        ymin: Number(ymin),
        ymax: Number(ymax),
        zmin: Number(zmin),
        zmax: Number(zmax)
      }
    })
  }

  countPart1(steps) {
    // filter steps with |coords| <= 50
    steps = steps.filter(
      ({ xmin, xmax, ymin, ymax, zmin, zmax }) =>
        [xmin, xmax, ymin, ymax, zmin, zmax].every(value => Math.abs(value) <= 50)
    )

    let oncells = new Set()

    for (let step of steps) {
      let { on, xmin, xmax, ymin, ymax, zmin, zmax } = step
      
      for (let x = xmin; x <= xmax; x++) {
        for (let y = ymin; y <= ymax; y++) {
          for (let z = zmin; z <= zmax; z++) {
            let key = `${x},${y},${z}`
            if (on) {
              oncells.add(key)
            } else {
              oncells.delete(key)
            }
          }
        }
      }
    }

    return oncells.size
  }

  part1(steps) {
    let testSteps1 = this.parseInput(this.testInput1)
    this.expectEqual(this.countPart1(testSteps1), 39)

    let testSteps2 = this.parseInput(this.testInput2)
    this.expectEqual(this.countPart1(testSteps2), 590784)
    
    return this.countPart1(steps)
  }

  countPart2(steps, limit = Infinity) {
    let intersection = (a, b) => {
      let inter = {
        on: !b.on,
        xmin: Math.max(a.xmin, b.xmin),
        xmax: Math.min(a.xmax, b.xmax),
        ymin: Math.max(a.ymin, b.ymin),
        ymax: Math.min(a.ymax, b.ymax),
        zmin: Math.max(a.zmin, b.zmin),
        zmax: Math.min(a.zmax, b.zmax),
      }

      if (inter.xmin > inter.xmax || inter.ymin > inter.ymax || inter.zmin > inter.zmax) {
        return null
      }

      return inter
    }
    
    // contains a list of cuboids either turned on or off
    let reactor = []
    for (let step of steps) {
      let { xmin, xmax, ymin, ymax, zmin, zmax } = step
      if ([xmin, xmax, ymin, ymax, zmin, zmax].some(value => Math.abs(value) > limit)) {
        continue
      }

      // turn on: add the cuboid to the reactor
      let add = []
      if (step.on) {
        add = [step]
      }

      // remove the intersection with any existing cuboid from the reactor (add it with on = false)
      for (let element of reactor) {
        let inter = intersection(step, element)
        if (inter) {
          add.push(inter)
        }
      }

      reactor.push(...add)
    }

    return reactor.reduce(
      (count, { on, xmin, xmax, ymin, ymax, zmin, zmax }) =>
        count + (on ? 1 : -1) * (xmax - xmin + 1) * (ymax - ymin + 1) * (zmax - zmin + 1),
      0
    )
  }

  part2(steps) {
    let testSteps1 = this.parseInput(this.testInput1)
    this.expectEqual(this.countPart2(testSteps1, 50), 39)

    let testSteps2 = this.parseInput(this.testInput2)
    this.expectEqual(this.countPart2(testSteps2, 50), 590784)

    let testSteps3 = this.parseInput(this.testInput3)
    this.expectEqual(this.countPart2(testSteps3), 2758514936282235)

    this.expectEqual(this.countPart2(steps, 50), 588120)

    return this.countPart2(steps)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 23

class AOCDay23 extends AOCDay {
  day = 23

  testInput = [
    '#############',
    '#...........#',
    '###B#C#B#D###',
    '  #A#D#C#A#',
    '  #########',
  ]

  parseInput(lines) {
    let [,, l1, l2] = lines
    
    return [[l1, l2], [l1, '  #D#C#B#A#', '  #D#B#A#C#', l2]].map((lines) => {
      let state = { a: [], b: [], c: [], d: [] }

      lines.forEach((line, index) => {
        let [, , a, b, c, d] = line.toLowerCase().match(/^(##|  )#(.)#(.)#(.)#(.)#/)
        state[a].push(`a${index + 1}`)
        state[b].push(`b${index + 1}`)
        state[c].push(`c${index + 1}`)
        state[d].push(`d${index + 1}`)
      })

      return this.encodeState(state)
    })
  }

  // h1 h2 h3 h4 h5 h6 h7 h8 h9 ha hb
  //       a1    b1    c1    d1
  //       a2    b2    c2    d2

  burrow1 = {
    h1: ['h2'],
    h2: ['h1', 'h2'],
    h3: ['h2', 'h4', 'a1'],
    h4: ['h3', 'h5'],
    h5: ['h4', 'h6', 'b1'],
    h6: ['h5', 'h7'],
    h7: ['h6', 'h8', 'c1'],
    h8: ['h7', 'h9'],
    h9: ['h8', 'ha', 'd1'],
    ha: ['h9', 'hb'],
    hb: ['ha'],
    a1: ['h3', 'a2'],
    a2: ['a1'],
    b1: ['h5', 'b2'],
    b2: ['b1'],
    c1: ['h7', 'c2'],
    c2: ['c1'],
    d1: ['h9', 'd2'],
    d2: ['d1']
  }

  costs = {
    a: 1,
    b: 10,
    c: 100,
    d: 1000
  }

  decodeState(state) {
    let decoded = {}
    for (let tpos of state.split(';')) {
      let [type, positions] = tpos.split('=')
      decoded[type] = positions.split(',')
    }
    return decoded
  }

  encodeState(state) {
    return Object.entries(state).map(([type, positions]) => `${type}=${positions.sort().join(',')}`).join(';')
  }

  // Find all paths from a hallway spot where we can stop to a room spot,
  // and all paths from a room spot to a hallway spot we can stop at
  findPaths(burrow) {
    let paths = {}

    // hallway spots where we can stop (ie. have no connection with a room)
    let hallways = Object.keys(burrow).filter(k => k[0] === 'h' && burrow[k].every(h => h[0] === 'h'))

    // room spots
    let rooms = Object.keys(burrow).filter(k => k[0] !== 'h')

    for (let room of rooms) {
      paths[room] = []

      let [type, rindex] = [...room]
      rindex = Number(rindex)

      // hallway cell above room
      let aboveRoom = Object.keys(burrow).find(k => k[0] === 'h' && burrow[k].includes(`${type}1`))
      let [, aindex] = [...aboveRoom]
      aindex = Number(aindex)

      // exit to hallway
      let exit = []
      for (let i = rindex; i >= 1; i--) {
        exit.push(`${type}${i}`)
      }
      exit.push(aboveRoom)

      // enter into room
      let enter = [...exit].reverse()

      for (let hallway of hallways) {
        paths[hallway] = paths[hallway] || []

        let [, hindex] = [...hallway]
        hindex = Number(`0x${hindex}`)

        // path from aboveRoom to hallway
        let toHallway = []
        if (aindex < hindex) {
          for (let i = aindex + 1; i <= hindex; i++) {
            toHallway.push(`h${i.toString(16)}`)
          }
        } else if (aindex > hindex) {
          for (let i = aindex - 1; i >= hindex; i--) {
            toHallway.push(`h${i.toString(16)}`)
          }
        }

        // path from hallway to aboveRoom
        let fromHallway = [...toHallway].reverse()

        paths[hallway].push([...fromHallway, ...enter])
        paths[room].push([...exit, ...toHallway])
      }
    }

    return paths
  }

  // Find all possible states following a starting state, with their associated cost
  nextStates(state, paths) {
    let states = []
    let decoded = this.decodeState(state)

    for (let [type, positions] of Object.entries(decoded)) {
      let moveCost = this.costs[type]

      for (let position of positions) {
        // are we already in the correct room?
        if (position[0] === type) {
          // is every spot below in the room occupied by someone of the same type?
          let rindex = Number(position[1])
          let below = []
          for (let index = rindex + 1; paths[`${type}${index}`]; index++) {
            below.push(`${type}${index}`)
          }
          if (below.every(pos => positions.includes(pos))) {
            continue
          }
        }

        let possiblePaths = paths[position]
          .filter((path) => {
            let [, ...rest] = path

            // Reject paths that are not completely free
            if (rest.some(spot => state.includes(spot))) {
              return false
            }

            let end = rest.pop()

            // Accept any path that goes to the hallway
            if (end[0] === 'h') {
              return true
            }

            // Reject any path that goes to a room of a different type
            if (end[0] !== type) {
              return false
            }

            // We're left with paths to a room of the correct type,
            // Reject those where spots below are not all occupied by correctly placed buddies
            let rindex = Number(end[1])
            let below = []
            for (let index = rindex + 1; paths[`${type}${index}`]; index++) {
              below.push(`${type}${index}`)
            }
            if (!below.every(pos => positions.includes(pos))) {
              return false
            }

            // and accept all that remains
            return true
          })

        for (let path of possiblePaths) {
          let cost = moveCost * (path.length - 1)
          let end = path[path.length - 1]
          let nextPositions = [...positions]
          nextPositions.splice(nextPositions.indexOf(position), 1, end)

          let nextState = this.encodeState(Object.assign(
            {},
            decoded,
            { [type]: nextPositions }
          ))

          states.push([cost, nextState])
        }
      }
    }

    return states
  }

  // Heuristic function for A*
  // Estimate the cost to goal as being the sum of the minimum goal cost for each amphipod    
  estimateCost(burrow, paths, state) {
    let decoded = this.decodeState(state)
    let total = 0

    for (let [type, positions] of Object.entries(decoded)) {
      let moveCost = this.costs[type]

      for (let position of positions) {
        let goals = Object.keys(burrow).filter(k => k[0] === type)
        
        if (goals.includes(position)) {
          // Already placed correctly, cost is 0
          // TODO: maybe look at spots below for a better heuristic?
          continue
        }

        let minSteps = Infinity

        if (position[0] === 'h') {
          for (let goal of goals) {
            let path = paths[position].find(p => p[p.length - 1] === goal)
            minSteps = Math.min(minSteps, path.length - 1)
          }
        } else {
          let intermediates = Object.keys(burrow).filter(k => k[0] === 'h' && burrow[k].every(h => h[0] === 'h'))
          for (let goal of goals) {
            for (let hallway of intermediates) {
              let path1 = paths[position].find(p => p[p.length - 1] === hallway)
              let path2 = paths[hallway].find(p => p[p.length - 1] === goal)
              minSteps = Math.min(minSteps, path1.length + path2.length - 2)
            }
          }
        }

        total += minSteps * moveCost
      }
    }

    return total
  }

  reconstructSequence(prev, state, gScore) {
    let sequence = [state]
    let costs = [gScore[state]]
    while (state in prev) {
      state = prev[state]
      sequence.unshift(state)
      costs.unshift(gScore[state])
    }
    return [sequence, costs]
  }

  findMinEnergy(start, goal, burrow) {
    let paths = this.findPaths(burrow)

    let heuristic = (state) => this.estimateCost(burrow, paths, state)
    
    let open = new Set([start])
    let prev = {}
    let gScore = { [start]: 0 }
    let fScore = { [start]: heuristic(start) }

    let count = 0

    while (open.size) {
      count++

      let lowestFScore = Infinity
      let current = null

      for (let item of open) {
        let itemFScore = item in fScore ? fScore[item] : Infinity
        if (itemFScore < lowestFScore) {
          lowestFScore = itemFScore
          current = item
        }
      }

      if (!current) debugger
      

      if (current === goal) {
        return { cost: gScore[goal], sequence: this.reconstructSequence(prev, current, gScore) }
      }

      open.delete(current)
      let nextStates = this.nextStates(current, paths)

      for (let [cost, neighbour] of nextStates) {
        let tentative = (current in gScore ? gScore[current] : Infinity) + cost
        if (tentative < (neighbour in gScore ? gScore[neighbour] : Infinity)) {
          prev[neighbour] = current
          gScore[neighbour] = tentative
          fScore[neighbour] = tentative + heuristic(neighbour)
          open.add(neighbour)
        }
      }
    }

    return { cost: "FAILED !", sequence: [] }
  }

  renderBurrow1(state, costs) {
    if (Array.isArray(state)) {
      let renders = state.map(s => this.renderBurrow1(s))
      let headers = costs.map(c => `${c}            `.substr(0, 13))
      return [
        headers.join(' '),
        ...(
          [0, 1, 2, 3, 4, 5].map(line => renders.map(r => r.split('\n')[line]).join(' '))
        )
      ].join('\n')
    } else {
      let decoded = this.decodeState(state)
      let spot = (id) => {
        let type = Object.keys(decoded).find(k => decoded[k].includes(id))
        return type ? type.toUpperCase() : '.'
      }

      return [
        '#############',
        `#${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'a', 'b'].map(i => spot(`h${i}`)).join('')}#`,
        `###${spot('a1')}#${spot('b1')}#${spot('c1')}#${spot('d1')}###`,
        `  #${spot('a2')}#${spot('b2')}#${spot('c2')}#${spot('d2')}#  `,
        `  #########  `,
        ''
      ].join('\n')
    }
  }

  part1([startState]) {
    {
      let [startState] = this.parseInput(this.testInput)
      let { cost, sequence: [seq, costs] } = this.findMinEnergy(startState, 'a=a1,a2;b=b1,b2;c=c1,c2;d=d1,d2', this.burrow1)

      this.log(this.renderBurrow1(seq, costs))

      this.expectEqual(cost, 12521)
    }

    {
      let { cost, sequence: [seq, costs] } = this.findMinEnergy(startState, 'a=a1,a2;b=b1,b2;c=c1,c2;d=d1,d2', this.burrow1)

      this.log(this.renderBurrow1(seq, costs))

      return cost
    }
  }

  // h1 h2 h3 h4 h5 h6 h7 h8 h9 ha hb
  //       a1    b1    c1    d1
  //       a2    b2    c2    d2
  //       a3    b3    c3    d3
  //       a4    b4    c4    d4

  burrow2 = {
    h1: ['h2'],
    h2: ['h1', 'h2'],
    h3: ['h2', 'h4', 'a1'],
    h4: ['h3', 'h5'],
    h5: ['h4', 'h6', 'b1'],
    h6: ['h5', 'h7'],
    h7: ['h6', 'h8', 'c1'],
    h8: ['h7', 'h9'],
    h9: ['h8', 'ha', 'd1'],
    ha: ['h9', 'hb'],
    hb: ['ha'],
    a1: ['h3', 'a2'],
    a2: ['a1', 'a3'],
    a3: ['a2', 'a4'],
    a4: ['a3'],
    b1: ['h5', 'b2'],
    b2: ['b1', 'b3'],
    b3: ['b2', 'b4'],
    b4: ['b3'],
    c1: ['h7', 'c2'],
    c2: ['c1', 'c3'],
    c3: ['c2', 'c4'],
    c4: ['c3'],
    d1: ['h9', 'd2'],
    d2: ['d1', 'd3'],
    d3: ['d2', 'd4'],
    d4: ['d3'],
  }

  renderBurrow2(state, costs) {
    if (Array.isArray(state)) {
      let renders = state.map(s => this.renderBurrow1(s))
      let headers = costs.map(c => `${c}            `.substr(0, 13))
      return [
        headers.join(' '),
        ...(
          [0, 1, 2, 3, 4, 5, 6, 7].map(line => renders.map(r => r.split('\n')[line]).join(' '))
        )
      ].join('\n')
    } else {
      let decoded = this.decodeState(state)
      let spot = (id) => {
        let type = Object.keys(decoded).find(k => decoded[k].includes(id))
        return type ? type.toUpperCase() : '.'
      }

      return [
        '#############',
        `#${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'a', 'b'].map(i => spot(`h${i}`)).join('')}#`,
        `###${spot('a1')}#${spot('b1')}#${spot('c1')}#${spot('d1')}###`,
        `  #${spot('a2')}#${spot('b2')}#${spot('c2')}#${spot('d2')}#  `,
        `  #${spot('a3')}#${spot('b3')}#${spot('c3')}#${spot('d3')}#  `,
        `  #${spot('a4')}#${spot('b4')}#${spot('c4')}#${spot('d4')}#  `,
        '  #########  ',
        ''
      ].join('\n')
    }
  }

  part2([, startState]) {
    {
      let [, startState] = this.parseInput(this.testInput)
      let { cost, sequence: [seq, costs] } = this.findMinEnergy(startState, 'a=a1,a2,a3,a4;b=b1,b2,b3,b4;c=c1,c2,c3,c4;d=d1,d2,d3,d4', this.burrow2)

      this.log(this.renderBurrow2(seq, costs))

      this.expectEqual(cost, 44169)
    }

    {
      let { cost, sequence: [seq, costs] } = this.findMinEnergy(startState, 'a=a1,a2,a3,a4;b=b1,b2,b3,b4;c=c1,c2,c3,c4;d=d1,d2,d3,d4', this.burrow2)

      this.log(this.renderBurrow2(seq, costs))

      return cost
    }
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 24

class AOCDay24 extends AOCDay {
  day = 24

  parseInput(lines) {
    class ALU {
      constructor(lines) {
        this.program = lines.map((line) => {
          let [, op, dest, arg] = line.match(/(\w{3}) ([^ ]+)(?: ([^ ]+))?/)
          let num = Number(arg)
          let isNumeric = !isNaN(num)
          
          switch (op) {
            case 'inp':
              return (alu) => { alu.input(dest) /*; alu.debug(line) */ }
            case 'add':
              if (isNumeric)
                return (alu) => { alu[dest] += num /*; alu.debug(line) */ }
              else
                return (alu) => { alu[dest] += alu[arg] /*; alu.debug(line) */ }
            case 'mul':
              if (isNumeric)
                return (alu) => { alu[dest] *= num /*; alu.debug(line) */ }
              else
                return (alu) => { alu[dest] *= alu[arg] /*; alu.debug(line) */ }
            case 'div':
              if (isNumeric)
                return (alu) => { alu[dest] = Math.trunc(alu[dest] / num) /*; alu.debug(line) */ }
              else
                return (alu) => { alu[dest] = Math.trunc(alu[dest] / alu[arg]) /*; alu.debug(line) */ }
            case 'mod':
              if (isNumeric)
                return (alu) => { alu[dest] = alu[dest] % num /*; alu.debug(line) */ }
              else
                return (alu) => { alu[dest] = alu[dest] % alu[arg] /*; alu.debug(line) */ }
            case 'eql':
              if (isNumeric)
                return (alu) => { alu[dest] = (alu[dest] === num) ? 1 : 0 /*; alu.debug(line) */ }
              else
                return (alu) => { alu[dest] = (alu[dest] === alu[arg]) ? 1 : 0 /*; alu.debug(line) */ }
            default:
              throw new Error('Invalid opcode:', line)
          }
        })

        this.z = this.x = this.y = this.w = 0
        this.ip = 0
        this.pendingInput = []
      }

      debug(line) {
        // console.log(this.ip, line, 'w=', this.w, 'x=', this.x, 'y=', this.y, 'z=', this.z)
      }

      input(dest) {
        if (this.pendingInput.length) {
          this[dest] = this.pendingInput.shift()
        } else {
          throw 'Missing input'
        }
      }
      
      run(input) {
        if (input) {
          this.pendingInput.push(input)
        }

        while (this.ip < this.program.length) {
          let next = this.program[this.ip]
          next(this)

          this.ip++
        }
      }
    }

    return new ALU(lines)
  }

  async part1(alu) {
    let digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].reverse()
    let size = 0

    let ip = alu.ip
    let zvalues = new Map()
    zvalues.set(0, [0, 0])

    let last = performance.now()
    while (size < 14) {
      let nextIP = null
      let currentValues = zvalues
      zvalues = new Map()

      for (let [z, [currentMax, currentMin]] of currentValues.entries()) {
        for (let digit of digits) {
          alu.z = z
          alu.ip = ip

          try {
            alu.run(digit)
          } catch(e) {
            if (e !== 'Missing input') throw e
          }

          nextIP = alu.ip

          let result = alu.z
          let resultMax = currentMax * 10 + digit
          let resultMin = currentMin * 10 + digit

          if (zvalues.has(result)) {
            let [runningMax, runningMin] = zvalues.get(result)

            resultMax = Math.max(resultMax, runningMax)
            resultMin = Math.min(resultMin, runningMin)
          }

          zvalues.set(result, [resultMax, resultMin])
        }
      }
      
      ip = nextIP
      size++
      let now = performance.now()
      this.log(`Finished with ${size} digits, ${zvalues.size} Z values after ${(now - last) / 1000}s`)
      last = now
      await new Promise(r => setTimeout(r, 0))
    }

    if (zvalues.has(0)) {
      return zvalues.get(0)
    }

    return 'NoT F0uNd X|'
  }
}


///////////////////////////////////////////////////////////////////////////////
// Day 25

class AOCDay25 extends AOCDay {
  day = 25

  testInput = [
    'v...>>.vv>',
    '.vv>>.vv..',
    '>>.>v>...v',
    '>>v>>.>.v.',
    'v>v.vv.v..',
    '>.>>..v...',
    '.vv..>.>v.',
    'v.v..>>v.v',
    '....v..v.>'
  ]

  parseInput(lines) {
    class Cucumbers {
      constructor(lines) {
        this.height = lines.length
        this.width = lines[0].length

        this.right = []
        this.down = []

        this.board = new NDimensionBoard()
        for (let y = 0; y < this.height; y++) {
          for (let x = 0; x < this.width; x++) {
            let content = lines[y][x]

            if (content === '>') this.right.push([x, y])
            if (content === 'v') this.down.push([x, y])

            this.board.set(lines[y][x], x, y)
          }
        }
      }

      async draw() {
        await this.board.draw2D({
          '.': { type: 'rect', color: '#000' },
          '>': { type: 'arrow->', color: '#8d8' },
          'v': { type: 'arrow-v', color: '#88d' }
        })
      }

      async step(draw = false) {
        let rmove = []
        let rstay = []
        for (let [x, y] of this.right) {
          let nx = (x + 1) % this.width

          if (this.board.get(nx, y) === '.') {
            rmove.push([x, y, nx])
          } else {
            rstay.push([x, y])
          }
        }

        this.right = rstay
        for (let [x, y, nx] of rmove) {
          this.board.set('.', x, y)
          this.board.set('>', nx, y)
          this.right.push([nx, y])
        }

        let dmove = []
        let dstay = []
        for (let [x, y] of this.down) {
          let ny = (y + 1) % this.height

          if (this.board.get(x, ny) === '.') {
            dmove.push([x, y, ny])
          } else {
            dstay.push([x, y])
          }
        }

        this.down = dstay
        for (let [x, y, ny] of dmove) {
          this.board.set('.', x, y)
          this.board.set('v', x, ny)
          this.down.push([x, ny])
        }

        if (draw) {
          await this.draw()
        }

        return rmove.length + dmove.length
      }
    }

    return new Cucumbers(lines)
  }

  async part1(cucu) {
    let testcucu = this.parseInput(this.testInput)

    await testcucu.draw()
    for (let i = 0; ; i++) {
      let moved = await testcucu.step(true)
      await new Promise(r => setTimeout(r, 100))

      if (!moved) {
        this.expectEqual(i + 1, 58)
        break
      }
    }

    await cucu.draw()
    for (let i = 0; ; i++) {
      let moved = await cucu.step(i % 10 === 0)
      
      if (!moved) {
        return i + 1
      }
    }
  }

  async part2() {
    return 'MERRY X MAS !!!!!'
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
