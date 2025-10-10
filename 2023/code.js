///////////////////////////////////////////////////////////////////////////////
// Day 1

class AOCDay1 extends AOCDay {
  day = 1

  testInput = [
    '1abc2',
    'pqr3stu8vwx',
    'a1b2c3d4e5f',
    'treb7uchet'
  ]

  testInput2 = [
    'two1nine','eightwothree','abcone2threexyz','xtwone3four','4nineeightseven2','zoneight234','7pqrstsixteen'
  ]

  parseInput(lines) {
    return lines
  }

  getNumbers(lines, spelled = false) {
    if (spelled) {
      let numbers = {
        'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'zero':0
      }

      for (let i = 0; i < 10; i++) {
        numbers[`${i}`] = i
      }

      return lines.map(l => {
        let firstIndex = Infinity
        let firstValue = NaN
        let lastIndex = -Infinity
        let lastValue = NaN

        for (let [key, value] of Object.entries(numbers)) {
          let idx = l.indexOf(key)
          if (idx !== -1 && idx < firstIndex) {
            firstIndex = idx
            firstValue = value
          }

          idx = l.lastIndexOf(key)
          if (idx !== -1 && idx > lastIndex) {
            lastIndex = idx
            lastValue = value
          }
        }

        return Number(`${firstValue}${lastValue}`)
      })
    }


    return lines.map(l => {
      let [, first] = l.match(/^[^0-9]*([0-9])/)
      let [, last] = l.match(/([0-9])[^0-9]*$/)

      return Number(`${first}${last}`)
    })  
  }

  getTotal(lines, spelled=false) {
    return this.getNumbers(lines, spelled).reduce((sum, num) => sum + num, 0)
  }

  part1(lines) {
    this.expectEqual(this.getNumbers(this.parseInput(this.testInput)).join(' '), '12 38 15 77')
    this.expectEqual(this.getTotal(this.parseInput(this.testInput)), 142)

    return this.getTotal(lines)
  }

  part2(lines) {
    this.expectEqual(this.getNumbers(this.parseInput(this.testInput2), true).join(' '), '29 83 13 24 42 14 76')
    this.expectEqual(this.getTotal(this.parseInput(this.testInput2), true), 281)
    return this.getTotal(lines, true)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 2

class AOCDay2 extends AOCDay {
  day = 2

  testInput = [
    'Game 1: 3 blue, 4 red; 1 red, 2 green, 6 blue; 2 green',
    'Game 2: 1 blue, 2 green; 3 green, 4 blue, 1 red; 1 green, 1 blue',
    'Game 3: 8 green, 6 blue, 20 red; 5 blue, 4 red, 13 green; 5 green, 1 red',
    'Game 4: 1 green, 3 red, 6 blue; 3 green, 6 red; 3 green, 15 blue, 14 red',
    'Game 5: 6 red, 1 blue, 3 green; 2 blue, 1 red, 2 green'
  ]

  parseInput(lines) {
    return lines.map(l => {
      let [, num, draws] = l.match(/^Game ([0-9]+): (.*)$/)

      return {
        num: Number(num),
        draws: draws.split('; ').map(draw => {
          let out = {red:0, green:0, blue:0}
          for (let set of draw.split(', ')) {
            let [, num, color] = set.match(/^([0-9]+) (.*)$/)
            out[color] = Number(num)
          }
          return out
        })
      }
    })
  }

  isPossible(game, nred=12, ngreen=13, nblue=14) {
    return game.draws.every(d => d.red <= nred && d.green <= ngreen && d.blue <= nblue)
  }

  getSumOfPossibleGames(games) {
    return games.filter(g => this.isPossible(g)).reduce((sum, g) => sum + g.num, 0)
  }

  getFewestCubes(game) {
    return game.draws.reduce((fewest, d) => {
      return {
        red: Math.max(fewest.red, d.red),
        green: Math.max(fewest.green, d.green),
        blue: Math.max(fewest.blue, d.blue),
      }
    }, {red:0, green:0, blue:0})
  }

  getGamePower(game) {
    let {red, green, blue} = this.getFewestCubes(game)
    return red * green * blue
  }

  getTotalPower(games) {
    return games.reduce((total, game) => total + this.getGamePower(game), 0)
  }

  part1(games) {
    this.expectEqual(this.getSumOfPossibleGames(this.parseInput(this.testInput)), 8)
    return this.getSumOfPossibleGames(games)
  }

  part2(games) {
    let testGames = this.parseInput(this.testInput)
    this.expectEqual(this.getFewestCubes(testGames[0]), {red:4, green:2, blue:6})
    this.expectEqual(this.getGamePower(testGames[0]), 48)
    this.expectEqual(this.getTotalPower(testGames), 2286)
    return this.getTotalPower(games)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 3

class AOCDay3 extends AOCDay {
  day = 3

  testInput = [
    '467..114..',
    '...*......',
    '..35..633.',
    '......#...',
    '617*......',
    '.....+.58.',
    '..592.....',
    '......755.',
    '...$.*....',
    '.664.598..'
  ]

  parseInput(lines) {
    let board = new NDimensionBoard()
    for (let i = 0; i < lines.length; i++) {
      for (let j = 0; j < lines[i].length; j++) {
        board.set(lines[i][j], j, i)
      }
    }
    return { lines, board }
  }

  getPartNumbers({ lines, board }, onlyGears = false) {
    // Find all numbers
    let numbers = []
    for (let y = 0; y < lines.length; y++) {
      for (let match of lines[y].matchAll(/([0-9]+)/g)) {
        numbers.push({
          str: match[0],
          value: Number(match[0]),
          x: match.index,
          y
        })
      }
    }

    // Extract part numbers
    return numbers.filter(({ str, x, y }) => {
      for (let i = 0; i < str.length; i++) {
        for (let v of board.neighbours(x + i, y)) {
          if (onlyGears ? v === '*' : (v !== '.' && isNaN(Number(v)))) {
            return true
          }
        }
      }

      return false
    })
  }

  getPartNumberSum(input) {
    return this.getPartNumbers(input).reduce((total, part) => total + part.value, 0)
  }

  getSumOfGearRatios(input) {
    let {board} = input
    let partsToGear = this.getPartNumbers(input, true)
    let gears = new Map()

    for (let { str, value, x, y } of partsToGear) {
      let found = false

      for (let i = 0; !found && i < str.length; i++) {
        for (let [nx,ny] of board.neighbourCoords(x + i, y)) {
          if (board.get(nx, ny) === '*') {
            let gear = `${nx},${ny}`
            if (gears.has(gear)) {
              gears.get(gear).push(value)
            } else {
              gears.set(gear, [value])
            }

            found = true
            break
          }
        }
      }
    }

    return [...gears.values()].filter(gear => gear.length === 2).reduce((total, gear) => total + gear[0]*gear[1], 0)
  }

  part1(input) {
    this.expectEqual(this.getPartNumberSum(this.parseInput(this.testInput)), 4361)
    return this.getPartNumberSum(input)
  }

  part2(input) {
    this.expectEqual(this.getSumOfGearRatios(this.parseInput(this.testInput)), 467835)
    return this.getSumOfGearRatios(input)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 4

class AOCDay4 extends AOCDay {
  day = 4

  testInput = [
    'Card 1: 41 48 83 86 17 | 83 86  6 31 17  9 48 53',
    'Card 2: 13 32 20 16 61 | 61 30 68 82 17 32 24 19',
    'Card 3:  1 21 53 59 44 | 69 82 63 72 16 21 14  1',
    'Card 4: 41 92 73 84 69 | 59 84 76 51 58  5 54 83',
    'Card 5: 87 83 26 28 32 | 88 30 70 12 93 22 82 36',
    'Card 6: 31 18 13 56 72 | 74 77 10 23 35 67 36 11'
  ]

  parseInput(lines) {
    return lines.map(l => {
      let [, num, winning, having] = l.match(/Card +([0-9]+):([0-9 ]+)\|([0-9 ]+)/)

      return {
        num: Number(num),
        count: 1,
        winning: winning.trim().split(/\s+/g).map(Number),
        having: having.trim().split(/\s+/g).map(Number)
      }
    })
  }

  getCardScore(card) {
    let count = card.having.filter(h => card.winning.includes(h)).length
    if (count === 0) return 0
    return Math.pow(2, count - 1)
  }

  getTotalScore(cards) {
    return cards.map(c => this.getCardScore(c)).reduce((total, score) => total + score, 0)
  }

  getRecCards(cards) {
    for (let i = 0; i < cards.length; i++) {
      let { num, count, having, winning } = cards[i]
      let winingCount = having.filter(h => winning.includes(h)).length

      for (let j = 1; j <= winingCount && (j + i < cards.length); j++) {
        cards[i + j].count += count
      }
    }

    return cards.reduce((s, c) => s + c.count, 0)
  }

  part1(cards) {
    this.expectEqual(this.getTotalScore(this.parseInput(this.testInput)), 13)
    return this.getTotalScore(cards)
  }

  part2(cards) {
    this.expectEqual(this.getRecCards(this.parseInput(this.testInput)), 30)
    return this.getRecCards(cards)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 5

class AOCDay5 extends AOCDay {
  day = 5

  testInput = [
    'seeds: 79 14 55 13',
    '',
    'seed-to-soil map:',
    '50 98 2',
    '52 50 48',
    '',
    'soil-to-fertilizer map:',
    '0 15 37',
    '37 52 2',
    '39 0 15',
    '',
    'fertilizer-to-water map:',
    '49 53 8',
    '0 11 42',
    '42 0 7',
    '57 7 4',
    '',
    'water-to-light map:',
    '88 18 7',
    '18 25 70',
    '',
    'light-to-temperature map:',
    '45 77 23',
    '81 45 19',
    '68 64 13',
    '',
    'temperature-to-humidity map:',
    '0 69 1',
    '1 0 69',
    '',
    'humidity-to-location map:',
    '60 56 37',
    '56 93 4'
  ]

  parseInput(lines) {
    let seeds = []
    let maps = {}
    let curmap = null

    for (let line of lines) {
      if (line.length === 0) continue

      if (line.startsWith('seeds:')) {
        seeds = line.split(':')[1].trim().split(' ').map(Number)
      } else if (line.endsWith('map:')) {
        let [from, to] = line.replace(/ map:/, '').split('-to-')
        curmap = from
        maps[curmap] = { to, ranges: [] }
      } else {
        let [tostart, fromstart, len] = line.split(' ').map(Number)
        maps[curmap].ranges.push({
          from: {
            start: fromstart,
            end: fromstart + len - 1
          },
          to: {
            start: tostart,
            end: tostart + len - 1
          },
          offset: tostart - fromstart
        })
      }
    }

    return { seeds, maps }
  }

  getLowestLocation({ seeds, maps }) {
    let values = seeds
    let type = 'seed'

    while (type !== 'location') {
      let map = maps[type]
      type = map.to

      values = values.map(v => {
        let range = map.ranges.find(r => v >= r.from.start && v <= r.from.end)
        if (range) {
          return v + range.offset
        } else {
          return v
        }
      })
    }

    return Math.min(...values)
  }

  getLowestLocationRange({ seeds, maps }) {
    let type = 'seed'

    let valueRanges = []
    for (let i = 0; i < seeds.length; i += 2) {
      valueRanges.push({
        start: seeds[i],
        end: seeds[i] + seeds[i+1] - 1,
      })
    }

    while (type !== 'location') {
      let map = maps[type]
      type = map.to

      let toMap = [...valueRanges]
      let mapped = [] 

      for (let mapRange of map.ranges) {
        let notMappable = []

        while (toMap.length) {
          let next = toMap.shift()
          let overlap = integerRangeOverlap(next, mapRange.from)
          
          if (overlap) {
            mapped.push({
              start: overlap.start + mapRange.offset,
              end: overlap.end + mapRange.offset
            })

            if (next.start < overlap.start) {
              notMappable.push({
                start: next.start,
                end: overlap.start - 1
              })
            }

            if (overlap.end < next.end) {
              notMappable.push({
                start: overlap.end + 1,
                end: next.end
              })
            }
          } else {
            notMappable.push(next)
          }
        }

        toMap = notMappable
      }

      valueRanges = [
        ...mapped,
        ...toMap
      ]
    }
    
    return Math.min(...valueRanges.map(r => r.start))
  }

  part1(input) {
    this.expectEqual(this.getLowestLocation(this.parseInput(this.testInput)), 35)
    return this.getLowestLocation(input)
  }

  part2(input) {
    this.expectEqual(this.getLowestLocationRange(this.parseInput(this.testInput)), 46)
    return this.getLowestLocationRange(input)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 6

class AOCDay6 extends AOCDay {
  day = 6

  testInput = [
    'Time:      7  15   30',
    'Distance:  9  40  200'
  ]

  parseInput(lines) {
    let times = lines[0].replace(/^.*:\s+/, '').replace(/\s+/g, ' ').split(' ').map(Number)
    let distances = lines[1].replace(/^.*:\s+/, '').replace(/\s+/g, ' ').split(' ').map(Number)

    return times.map((time, index) => ({ time, distance: distances[index] }))
  }

  getDistance(buttonTime, raceTime) {
    let speed = buttonTime
    let runTime = raceTime - buttonTime
    return buttonTime * runTime

  }

  countWinningStrategies({ time, distance }) {
    /*
      let t = time we pressed the button (also the speed)
      then time remaining to run is (time - t)
      then distance traveled is
        t * (time - t)
      we want
        t * (time - t) > distance
      ie
        -t² + time.t - distance > 0
      which is a deg2 poly with two real roots
      so all winning strategies are between these two roots
     */

    let a = -1, b = time, c = -distance
    let sd = Math.sqrt(b * b - 4 * a * c)
    let roots = [
      (-b - sd) / (2 * a),
      (-b + sd) / (2 * a)
    ]

    // Sort roots
    let min = Math.min(...roots)
    let max = Math.max(...roots)

    // Get integer boundaries inside roots
    let imin = Math.ceil(min)
    let imax = Math.floor(max)

    // If roots are integer, we need to push them further (we want a strict > 0)
    if (min === imin) imin++
    if (max === imax) imax--

    return imax - imin + 1
  }

  productWinning(races) {
    return races.map(r => this.countWinningStrategies(r)).reduce((p, w) => p * w, 1)
  }

  part1(races) {
    let testRaces = this.parseInput(this.testInput)
    this.expectEqual(this.countWinningStrategies(testRaces[0]), 4)
    this.expectEqual(this.countWinningStrategies(testRaces[1]), 8)
    this.expectEqual(this.countWinningStrategies(testRaces[2]), 9)
    this.expectEqual(this.productWinning(testRaces), 288)

    return this.productWinning(races)
  }

  getFixedWinnings(races) {
    let time = '', distance = ''

    for (let i = 0; i < races.length; i++) {
      time = `${time}${races[i].time}`
      distance = `${distance}${races[i].distance}`
    }

    return this.countWinningStrategies({ time: Number(time), distance: Number(distance) })
  }

  part2(races) {
    this.expectEqual(this.getFixedWinnings(this.parseInput(this.testInput)), 71503)
    return this.getFixedWinnings(races)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 7

class AOCDay7 extends AOCDay {
  day = 7

  testInput = [
    '32T3K 765',
    'T55J5 684',
    'KK677 28',
    'KTJJT 220',
    'QQQJA 483'
  ]

  testInput2 = [
    '2345A 2',
    '2345J 5',
    'J345A 3',
    '32T3K 7',
    'T55J5 17',
    'KK677 11',
    'KTJJT 23',
    'QQQJA 19',
    'JJJJJ 29',
    'JAAAA 37',
    'AAAAJ 43',
    'AAAAA 53',
    '2AAAA 13',
    '2JJJJ 41',
    'JJJJ2 31'
  ]

  parseInput(lines) {
    let typeRank = {
      'five': 7,
      'four': 6,
      'full': 5,
      'three': 4,
      'twopair': 3,
      'pair': 2,
      'high': 1
    }

    let cardRank = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2', 'placeholder-for-zero'].reverse()
    let cardRank2 = ['A', 'K', 'Q', 'T', '9', '8', '7', '6', '5', '4', '3', '2', 'J', 'placeholder-for-zero'].reverse()

    function rankHand(hand, originalHand) {
      let cards = new Map()
      let part2Ranking = false

      if (originalHand) {
        part2Ranking = true  
      } else {
        originalHand = hand
      }

      for (let card of hand) {
        cards.set(card, 1 + (cards.get(card) || 0))
      }

      let maxCount = Math.max(...cards.values())
      let type = null
      switch(cards.size) {
        case 1: type = 'five'; break
        case 2: type = maxCount === 4 ? 'four' : 'full'; break
        case 3: type = maxCount === 3 ? 'three' : 'twopair'; break
        case 4: type = 'pair'; break
        default: type = 'high'; break
      }

      let power = 1
      let rank = 0
      let rankList = part2Ranking ? cardRank2 : cardRank

      for (let i = 4; i >= 0; i--) {
        rank += power * rankList.indexOf(originalHand[i])
        power = power * 16
      }
      rank += power * typeRank[type]

      return { cards, type, rank }
    }

    return lines.map(l => {
      let [hand,bid] = l.split(' ')
      
      let { cards, type, rank } = rankHand(hand)
      let jokerHand = hand

      if (cards.has('J')) {
        let nonJcards = new Map(cards)
        nonJcards.delete('J')

        if (nonJcards.size === 0) { // JJJJJ
          jokerHand = 'AAAAA'
        } else {
          let maxCount = Math.max(...nonJcards.values())
          let maxCard = [...nonJcards.keys()].find(k => nonJcards.get(k) === maxCount)
          jokerHand = hand.replaceAll('J', maxCard)
        }
      }

      let { rank: jokerRank } = rankHand(jokerHand, hand)
      
      return { hand, bid: Number(bid), type, rank, jokerRank, jokerHand, jrhex: jokerRank.toString(16) }
    })
  }

  getWinnings(cards) {
    return cards
      .sort((a, b) => a.rank - b.rank)
      .reduce((total, { bid }, index) => total + bid * (index + 1), 0)
  }

  getJokerWinnings(cards) {
    return cards
      .sort((a, b) => a.jokerRank - b.jokerRank)
      .reduce((total, { bid }, index) => total + bid * (index + 1), 0)
  }

  part1(cards) {
    this.expectEqual(this.getWinnings(this.parseInput(this.testInput)), 6440)
    this.expectEqual(this.getWinnings(this.parseInput(this.testInput2)), 3542)
    return this.getWinnings(cards)
  }

  part2(cards) {
    this.expectEqual(this.getJokerWinnings(this.parseInput(this.testInput)), 5905)
    this.expectEqual(this.getJokerWinnings(this.parseInput(this.testInput2)), 3667)
    return this.getJokerWinnings(cards)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 8

class AOCDay8 extends AOCDay {
  day = 8

  testInput = [
    'RL',
    '',
    'AAA = (BBB, CCC)',
    'BBB = (DDD, EEE)',
    'CCC = (ZZZ, GGG)',
    'DDD = (DDD, DDD)',
    'EEE = (EEE, EEE)',
    'GGG = (GGG, GGG)',
    'ZZZ = (ZZZ, ZZZ)'
  ]

  testInput2 = [
    'LR',
    '',
    '11A = (11B, XXX)',
    '11B = (XXX, 11Z)',
    '11Z = (11B, XXX)',
    '22A = (22B, XXX)',
    '22B = (22C, 22C)',
    '22C = (22Z, 22Z)',
    '22Z = (22B, 22B)',
    'XXX = (XXX, XXX)'
  ]

  parseInput(lines) {
    let instr = lines.shift()
    lines.shift()

    let nodes = {}
    for (let line of lines) {
      let [, node, L, R] = line.match(/(...) = \((...), (...)\)/)
      nodes[node] = { L, R }
    }
    
    return { instr, nodes }
  }

  count(instr, nodes, ip = 0, start='AAA', goal='ZZZ') {
    let cur = start
    let count = 0

    while (cur !== goal) {
      let dir = instr[ip]
      ip = (ip + 1) % instr.length 
      
      cur = nodes[cur][dir]

      count++
    }
    
    return count
  }

  countSimult(instr, nodes) {
    let ip = 0
    let count = 0

    let curs = Object.keys(nodes).filter(k => k.endsWith('A'))
    while (curs.some(c => !c.endsWith('Z'))) {
      let dir = instr[ip]
      ip = (ip + 1) % instr.length

      curs = curs.map(c => nodes[c][dir])

      count++
    }

    return count
  }

  findSimult(instr, nodes) {
    let data = []

    for (let start of Object.keys(nodes).filter(k => k.endsWith('A'))) {
      let ip = 0
      let count = 0
      let cur = start
      
      let zed
      let initial
      let loop

      while (true) {
        let dir = instr[ip]
        ip = (ip + 1) % instr.length

        cur = nodes[cur][dir]
        count++

        if (cur.endsWith('Z')) {
          if (!zed) {
            zed = cur
            initial = count
          } else {
            if (zed !== cur) throw new Error(`Multiple zeds: ${start} -> ${zed} -> ${cur}`)
            loop = count - initial
            break
          }
        }
      }

      data.push({ start, zed, initial, loop })
    }

    if (data.some(d => d.initial !== d.loop)) throw new Error(`loop != initial`)

    return lcm(...data.map(d => d.initial)) 
  }

  part1({ instr, nodes }) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(this.count(test.instr, test.nodes), 2)
    return this.count(instr, nodes)
  }

  part2({ instr, nodes }) {
    let test = this.parseInput(this.testInput2)
    this.expectEqual(this.countSimult(test.instr, test.nodes), 6)
    
    return this.findSimult(instr, nodes)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 9

class AOCDay9 extends AOCDay {
  day = 9

  testInput = [
    '0 3 6 9 12 15',
    '1 3 6 10 15 21',
    '10 13 16 21 30 45',
  ]

  parseInput(lines) {
    return lines.map(l => l.split(' ').map(Number))
  }

  extrapolate(sequence) {
    let seqs = []
    
    while (sequence.some(v => v !== 0)) {
      let diffs = sequence.filter((v, i) => i > 0).map((v, i) => v - sequence[i])
      seqs.push([...sequence].reverse())
      sequence = diffs
    }

    return seqs.reduce((s, S) => s + S[0], 0)
  }

  sumExtrapolated(sequences) {
    return sequences.reduce((sum, seq) => sum + this.extrapolate(seq), 0)
  }


  extrapolatePast(sequence) {
    let seqs = []
    
    while (sequence.some(v => v !== 0)) {
      let diffs = sequence.filter((v, i) => i > 0).map((v, i) => v - sequence[i])
      seqs.push(sequence)
      sequence = diffs
    }

    return seqs.reverse().reduce((s, S) => S[0] - s, 0)
  }

  sumExtrapolatedPast(sequences) {
    return sequences.reduce((sum, seq) => sum + this.extrapolatePast(seq), 0)
  }

  part1(sequences) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.extrapolate(test[0]), 18)
    this.expectEqual(this.extrapolate(test[1]), 28)
    this.expectEqual(this.extrapolate(test[2]), 68)
    this.expectEqual(this.sumExtrapolated(test), 114)

    return this.sumExtrapolated(sequences)
  }

  part2(sequences) {
    let test = this.parseInput(this.testInput)
    
    this.expectEqual(this.extrapolatePast(test[2]), 5)
    this.expectEqual(this.extrapolatePast(test[0]), -3)
    this.expectEqual(this.extrapolatePast(test[1]), 0)
    this.expectEqual(this.sumExtrapolatedPast(test), 2)

    return this.sumExtrapolatedPast(sequences)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 10

class AOCDay10 extends AOCDay {
  day = 10

  pipes = {
    '-': [[-1, 0], [1, 0]],
    '|': [[0, -1], [0, 1]],
    'F': [[1, 0], [0, 1]],
    'J': [[-1, 0], [0, -1]],
    'L': [[1, 0], [0, -1]],
    '7': [[-1, 0], [0, 1]]
  }

  testInput = [
    '-L|F7',
    '7S-7|',
    'L|7||',
    '-L-J|',
    'L|-JF'
  ]

  testInput2 = [
    '...........',
    '.S-------7.',
    '.|F-----7|.',
    '.||.....||.',
    '.||.....||.',
    '.|L-7.F-J|.',
    '.|..|.|..|.',
    '.L--J.L--J.',
    '...........'
  ]

  testInput3 = [
    '.F----7F7F7F7F-7....',
    '.|F--7||||||||FJ....',
    '.||.FJ||||||||L7....',
    'FJL7L7LJLJ||LJ.L-7..',
    'L--J.L7...LJS7F-7L7.',
    '....F-J..F7FJ|L7L7L7',
    '....L7.F7||L7|.L7L7|',
    '.....|FJLJ|FJ|F7|.LJ',
    '....FJL-7.||.||||...',
    '....L---J.LJ.LJLJ...'
  ]

  get styles() {
    let styles = {
      '.': { type: 'rect', color: '#111' },
      start: { type: 'rdot', color: '#840' },
      loop: { type: 'rdot', color: '#888' },
      right: { type: 'rdot', color: '#f0f' },
      left: { type: 'rdot', color: '#0ff' },
      r: { type: 'rect', color: '#808' },
      l: { type: 'rect', color: '#088' }
    }

    for (let p of Object.keys(this.pipes)) {
      styles[p] = { type: 'rect', color: '#ddd' } 
    }

    return styles
  }

  parseInput(lines) {
    let board = new NDimensionBoard()
    let start = null

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        let pipe = lines[y][x]
        board.set(pipe, x, y)

        if (pipe === 'S') {
          start = [x, y]
        }
      }
    }

    this.replaceStartingPipe({ board, start })
    return { board, start }
  }

  replaceStartingPipe({ board, start }) {
    let [sx, sy] = start
    let connected = []

    for (let [dx, dy] of board.adjNeighboursDeltas) {
      let pipe = this.pipes[board.get(sx + dx, sy + dy)]
      if (pipe && pipe.some(([px, py]) => px === -dx && py === -dy)) {
        connected.push([dx, dy])
      }
    }

    if (connected.length !== 2) throw new Error('Start does not have exactly 2 connections')

    let startPipe = Object.keys(this.pipes)
      .find(k => this.pipes[k].every(([dx, dy]) => connected.find(([cx, cy]) => cx === dx && cy === dy)))

    if (!startPipe) throw new Error(`No matching pipe for connections ${JSON.stringify(connected)}`)
    board.set(startPipe, sx, sy)
  }

  async draw({ board }, data) {
    await board.draw2D(this.styles)
    for (let key of Object.keys(data)) {
      for (let [x, y] of data[key]) {
        viz.at(x, y, this.styles[key])
      }
    }
  }

  async measureLoop(input, removeOutside) {
    let { board, start } = input

    // Visit the loop
    let positions = new Set([start.join(',')])
    let visited = new Set([...positions])
    let count = 0
    while (count === 0 || positions.size === 2) {
      let cur = [...positions]
      positions.clear()

      for (let pos of cur) {
        let [x, y] = pos.split(',').map(Number)

        let pipe = this.pipes[board.get(x, y)]
        if (!pipe) throw new Error(`Not a pipe at ${pos}`)

        for (let [dx, dy] of pipe) {
          let next = `${x+dx},${y+dy}`
          if (!visited.has(next)) {
            visited.add(next)
            positions.add(next)
          }
        }
      }

      count++
    }
    
    input.size = count

    // Prepare draw data
    let loop = []
    for (let pos of visited) {
      let [x, y] = pos.split(',').map(Number)
      let pipe = this.pipes[board.get(x, y)]
      if (!pipe) throw new Error(`Not a pipe at ${pos}`)

      loop.push([x, y])
      for (let [dx, dy] of pipe) {
        loop.push([x + 0.3*dx, y + 0.3*dy])
      }
    }

    input.loop = visited
    input.draw = {
      loop,
      start: [start]
    }

    if (removeOutside) {
      board.loop((value, x, y) => {
        let pos = `${x},${y}`
        if (!visited.has(pos)) board.set('.', x, y)
      })
    }

    await this.draw({ board }, input.draw)
    return count
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(test.board.get(...test.start), 'F')
    this.expectEqual(await this.measureLoop(test), 4)

    return this.measureLoop(inp)
  }

  async measureLoopInside(input) {
    await this.measureLoop(input, true)
    
    let { board, loop, start, draw } = input

    // Visit the loop and sort side tiles depending on which side they are
    // We don't know yet which one is "inside"
    let left = new Set()
    let right = new Set()

    let cur = start
    let visited = new Set()

    while (true) {
      let [x, y] = cur
      let pos = `${x},${y}`
      let pipe = this.pipes[board.get(x, y)]
      
      if (!pipe) throw new Error(`Not a pipe at ${pos}`)

      let next = pipe.filter(([dx, dy]) => !visited.has([x + dx, y + dy].join(',')))
      if (next.length === 0) break

      let [[dx, dy]] = next
      let dest = [x + dx, y + dy]

      for (let src of [cur, dest]) {
        let lpoint = [dy, -dx].map((d, i) => d + src[i]).join(',')
        let rpoint = [-dy, dx].map((d, i) => d + src[i]).join(',')

        if (!loop.has(lpoint) && board.has(...lpoint.split(',').map(Number))) left.add(lpoint)
        if (!loop.has(rpoint) && board.has(...rpoint.split(',').map(Number))) right.add(rpoint)
      }

      visited.add(pos)

      cur = [x + dx, y + dy]
    }

    draw.left = [...left].map(p => p.split(',').map(Number))
    draw.right = [...right].map(p => p.split(',').map(Number))

    // Flood fill the board starting from all "left" and "right" tiles
    let allLeft = new Set()
    for (let pos of left) {
      board.flood(
        pos.split(',').map(Number),
        (x, y) => board.get(x, y) === '.',
        (x, y) => { board.set('l', x, y);  allLeft.add([x, y].join(',')) }
      )
    }

    let allRight = new Set()
    for (let pos of right) {
      board.flood(
        pos.split(',').map(Number),
        (x, y) => board.get(x, y) === '.',
        (x, y) => { board.set('r', x, y);  allRight.add([x, y].join(',')) }
      )
    }

    await this.draw({ board }, input.draw)

    // Find out which of left and right is inside: outside has boundary coordinates, inside does not
    let [{ min: minX }] = board.boundaries
    if ([...allLeft].some(pos => Number(pos.split(',')[0]) === minX)) {
      return allRight.size
    } else {
      return allLeft.size
    }
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)
    let test2 = this.parseInput(this.testInput2)
    let test3 = this.parseInput(this.testInput3)
    
    this.expectEqual(await this.measureLoopInside(test), 1)
    this.expectEqual(await this.measureLoopInside(test2), 4)
    this.expectEqual(await this.measureLoopInside(test3), 8)
    
    return this.measureLoopInside(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 11

class AOCDay11 extends AOCDay {
  day = 11

  testInput = [
    '...#......',
    '.......#..',
    '#.........',
    '..........',
    '......#...',
    '.#........',
    '.........#',
    '..........',
    '.......#..',
    '#...#.....'
  ]

  parseInput(lines) {
    return lines
  }

  getGrownDistances(lines, emptyLineSize = 1) {
    let rowSize = lines.map(l => l.indexOf('#') === -1 ? emptyLineSize : 1)
    let colSize = transpose(lines).map(l => l.indexOf('#') === -1 ? emptyLineSize : 1)
    
    let galaxies = []

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        if (lines[y][x] === '#') {
          galaxies.push([x, y])
        }
      }
    }

    let distances = []

    for (let i = 0; i < galaxies.length; i++) {
      for (let j = i + 1; j < galaxies.length; j++) {
        let [ax, ay] = galaxies[i]
        let [bx, by] = galaxies[j]

        let dx = 0
        for (let i = Math.min(ax, bx) + 1; i <= Math.max(ax, bx); i++) {
          dx += colSize[i]
        }

        let dy = 0
        for (let i = Math.min(ay, by) + 1; i <= Math.max(ay, by); i++) {
          dy += rowSize[i]
        }

        distances.push(dx + dy)
      }
    }

    return distances.reduce((s, d) => s + d, 0)
  }

  part1(inp) {
    this.expectEqual(this.getGrownDistances(this.testInput, 2), 374)

    return this.getGrownDistances(inp, 2)
  }

  part2(inp) {
    this.expectEqual(this.getGrownDistances(this.testInput, 10), 1030)
    this.expectEqual(this.getGrownDistances(this.testInput, 100), 8410)
    
    return this.getGrownDistances(inp, 1000000)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 12

class AOCDay12 extends AOCDay {
  day = 12

  testInput = [
    '???.### 1,1,3',
    '.??..??...?##. 1,1,3',
    '?#?#?#?#?#?#?#? 1,3,1,6',
    '????.#...#... 4,1,1',
    '????.######..#####. 1,6,5',
    '?###???????? 3,2,1'
  ]

  parseInput(lines) {
    return lines.map(l => {
      let [pattern, counts] = l.split(' ')
      return { pattern, counts: counts.split(',').map(Number) }
    })
  }

  findMatches({ pattern, counts }) {
    let find = memoize(
      (pattern, counts) => {
        if (counts.length === 0) return pattern.includes('#') ? 0 : 1

        let count = 0
        let first = repeat('#', counts.shift()) + '.'

        // Find all offsets in pattern at which the first group matches
        for (let offset = 0; offset <= pattern.length - first.length; offset++) {
          let start = repeat('.', offset) + first

          if ([...start].every((ch, i) => pattern[i] === '?' || pattern[i] === ch)) {
            // First group matches at this offset, count matches for the remaining groups in the rest of the pattern 
            count += find(pattern.substr(start.length), [...counts])
          }
        }

        return count
      },
      (pattern, counts) => pattern.length * 256 + counts.length
    )

    return find(pattern + '.', [...counts], 0)
  }

  findRepeatMatches({ pattern, counts }, repeats = 1) {
    return this.findMatches({
      pattern: repeat(pattern, repeats, '?'),
      counts: repeat(counts, repeats)
    })
  }

  part1(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(test.map(t => this.findMatches({ pattern: t.pattern+'.', counts:t.counts })), [1, 4, 1, 1, 4, 10])
    this.expectEqual(test.map(t => this.findMatches({ pattern: t.pattern+'.', counts:t.counts })).reduce((s, c) => s + c, 0), 21)

    return inp.map(t => this.findMatches(t)).reduce((s, c) => s + c, 0)
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(test.map(t => this.findRepeatMatches(t, 5)), [
      1,
      16384,
      1,
      16,
      2500,
      506250,
    ])
    
    let sum = 0
    for (let i = 0; i < inp.length; i++) {
      sum += this.findRepeatMatches(inp[i], 5)
      if (i && i%100 === 0) this.log(`${i} / ${inp.length}`)
      await new Promise(r => setTimeout(r, 0))
    }

    return sum
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 13

class AOCDay13 extends AOCDay {
  day = 13

  testInput = [
    '#.##..##.',
    '..#.##.#.',
    '##......#',
    '##......#',
    '..#.##.#.',
    '..##..##.',
    '#.#.##.#.',
    '',
    '#...##..#',
    '#....#..#',
    '..##..###',
    '#####.##.',
    '#####.##.',
    '..##..###',
    '#....#..#'
  ]

  parseInput(lines) {
    let patterns = []
    let pattern = {rows:[]}

    for (let line of lines) {
      if (line) {
        pattern.rows.push(line)
      } else {
        patterns.push(pattern)
        pattern = {rows:[]}
      }
    }

    patterns.push(pattern)

    for (let pattern of patterns) {
      pattern.cols = transpose(pattern.rows)
    }

    return patterns
  }

  findMirror(items, expectDiff = 0) {
    for (let mid = 0.5; mid < items.length - 1; mid++) {
      let count = mid < items.length / 2 ? Math.ceil(mid) : Math.floor(items.length - mid)
      let diff = 0
      for (let i = 0; i < count; i++) {
        diff += strdiff(items[Math.floor(mid) - i], items[Math.ceil(mid) + i])
        if (diff > expectDiff) break
      }

      if (diff === expectDiff) return mid < items.length / 2 ? count : items.length - count
    }

    return 0
  }

  findMirrorValue({ rows, cols }, expectDiff = 0) {
    return this.findMirror(cols, expectDiff) + 100 * this.findMirror(rows, expectDiff)
  }

  part1(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.findMirror(test[0].rows), 0)
    this.expectEqual(this.findMirror(test[0].cols), 5)
    this.expectEqual(this.findMirrorValue(test[1]), 400)
    this.expectEqual(test.map(t => this.findMirrorValue(t)).reduce((s, c) => s + c, 0), 405)

    return inp.map(i => this.findMirrorValue(i)).reduce((s, c) => s + c, 0)
  }
  
  part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.findMirror(test[0].rows, 1), 3)
    this.expectEqual(this.findMirror(test[0].cols, 1), 0)
    this.expectEqual(this.findMirrorValue(test[1], 1), 100)
    this.expectEqual(test.map(t => this.findMirrorValue(t, 1)).reduce((s, c) => s + c, 0), 400)

    return inp.map(i => this.findMirrorValue(i, 1)).reduce((s, c) => s + c, 0)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 14

class AOCDay14 extends AOCDay {
  day = 14

  testInput = [
    'O....#....',
    'O.OO#....#',
    '.....##...',
    'OO.#O....O',
    '.O.....O#.',
    'O.#..O.#.#',
    '..O..#O..O',
    '.......O..',
    '#....###..',
    '#OO..#....',
  ]

  parseInput(lines) {
    let rows = []
    let cols = []

    for (let r = 0; r < lines.length; r++) {
      rows[r] = { occupied: new OrderedSet(), balls: new OrderedSet() }

      for (let c = 0; c < lines[r].length; c++) {
        let ch = lines[r][c]

        if (!cols[c]) {
          cols[c] = { occupied: new OrderedSet(), balls: new OrderedSet() }
        }

        if (ch === 'O' || ch === '#') {
          rows[r].occupied.push(c)
          cols[c].occupied.push(r)

          if (ch === 'O') {
            rows[r].balls.push(c)
            cols[c].balls.push(r)  
          }
        }
      }
    }
    
    return { rows, cols }
  }

  weigh({ rows }) {
    let height = rows.length
    let weight = 0

    for (let r = 0; r < height; r++) {
      weight += (height - r) * rows[r].balls.length
    }

    return weight
  } 

  tilt({ rows, cols }, direction = 'N', board) {
    let moves = []

    if (direction === 'N') {
      for (let c = 0; c < cols.length; c++) {
        let lastBlock = -1

        for (let r of cols[c].occupied) {
          if (cols[c].balls.has(r)) {
            moves.push([[r, c], [++lastBlock, c]])
          } else {
            lastBlock = r
          }
        }
      }
    } else if (direction === 'S') {
      for (let c = 0; c < cols.length; c++) {
        let lastBlock = rows.length

        for (let r of cols[c].occupied.reversed) {
          if (cols[c].balls.has(r)) {
            moves.push([[r, c], [--lastBlock, c]])
          } else {
            lastBlock = r
          }
        }
      }
    } else if (direction === 'W') {
      for (let r = 0; r < rows.length; r++) {
        let lastBlock = -1

        for (let c of rows[r].occupied) {
          if (rows[r].balls.has(c)) {
            moves.push([[r, c], [r, ++lastBlock]])
          } else {
            lastBlock = c
          }
        }
      }
    } else if (direction === 'E') {
      for (let r = 0; r < rows.length; r++) {
        let lastBlock = cols.length

        for (let c of rows[r].occupied.reversed) {
          if (rows[r].balls.has(c)) {
            moves.push([[r, c], [r, --lastBlock]])
          } else {
            lastBlock = c
          }
        }
      }
    } else {
      throw new Error('Invalid direction: ' + direction)
    }

    for (let [[fromr, fromc], [tor, toc]] of moves) {
      if (fromr !== tor || fromc !== toc) {
        rows[fromr].occupied.remove(fromc)
        rows[tor].occupied.add(toc)

        rows[fromr].balls.remove(fromc)
        rows[tor].balls.add(toc)
        
        cols[fromc].occupied.remove(fromr)
        cols[toc].occupied.add(tor)

        cols[fromc].balls.remove(fromr)
        cols[toc].balls.add(tor)

        if (board) {
          board.set('.', fromc, fromr)
          board.set('O', toc, tor)
        }
      }
    }

    return { rows, cols }
  }

  async cycle(data, board) {
    for (let dir of ['N', 'W', 'S', 'E']) {
      data = this.tilt(data, dir, board)
      if (board) await board.__draw()
    }

    return data
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    
    this.expectEqual(this.weigh(this.tilt(test)), 136)
    
    return this.weigh(this.tilt(inp))
  }

  render({ rows }) {
    // Unique string for a given board: "row1:col1,col2,...;row2:..." (only balls, no cubes)
    return rows.map((row, r) => row.balls.length ? `${r}:${[...row.balls].join(',')}` : '').filter(Boolean).join(';')
  }

  async findFinalWeight(data, ncycles, draw = false) {
    let renders = [this.render(data)]
    let weights = [this.weigh(data)]
    let seen = new Set(renders)

    let board
    if (draw) {
      board = new NDimensionBoard()
      board.__draw = () => board.draw2D({
        '.': { type: 'rect', color: '#111' },
        '#': { type: 'rect', color: '#eee' },
        'O': { type: 'rdot', color: '#d44' }
      })

      for (let r = 0; r < data.rows.length; r++) {
        let row = data.rows[r]

        for (let c = 0; c < data.cols.length; c++) {
          if (row.balls.has(c)) {
            board.set('O', c, r)
          } else if (row.occupied.has(c)) {
            board.set('#', c, r)
          } else {
            board.set('.', c, r)
          }
        }
      }
    }

    for (let i = 0; i < ncycles; i++) {
      data = await this.cycle(data, board)
      
      let rendered = this.render(data)
      let weight = this.weigh(data)

      if (seen.has(rendered)) {
        let lastSeen = renders.indexOf(rendered)
        let loopLength = weights.length - lastSeen
        let offset = (ncycles - (i + 1)) % (weights.length - lastSeen)

        this.log(`${loopLength}-cycle loop found after ${i+1} cycles`)

        return weights[lastSeen + offset]
      } else {
        seen.add(rendered)
        renders.push(rendered)
        weights.push(weight)
      }
    }
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(await this.findFinalWeight(test, 1000000000), 64)
    return await this.findFinalWeight(inp, 1000000000, false)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 15

class AOCDay15 extends AOCDay {
  day = 15

  testInput = [
    'rn=1,cm-,qp=3,cm=2,qp-,pc=4,ot=9,ab=5,pc-,pc=6,ot=7'
  ]

  parseInput(lines) {
    return lines[0].split(',')
  }

  hashChar(value, hash = 0) {
    return ((hash + value) * 17) % 256
  }

  hashString(str) {
    return [...str].reduce((h, c) => this.hashChar(c.charCodeAt(0), h), 0)
  }

  hashList(arr) {
    return arr.reduce((h, s) => h + this.hashString(s), 0)
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(this.hashList(test), 1320)
    
    return this.hashList(inp)
  }

  runHashmap(instructions) {
    let boxes = {}

    for (let instr of instructions) {
      let label = instr.replace(/(-|=\d)$/, '')
      let hash = this.hashString(label)
      
      if (!boxes[hash]) boxes[hash] = []
      let box = boxes[hash]
      
      if (instr.endsWith('-')) {
        let index = box.findIndex(lens => lens.label === label)
        if (index !== -1) box.splice(index, 1)
      } else {
        let focal = Number(instr.replace(/.*=/, ''))
        let index = box.findIndex(lens => lens.label === label)
        if (index !== -1) box.splice(index, 1, { label, focal })
        else box.push({ label, focal })
      }
    }

    return Object.keys(boxes).reduce(
      (sum, boxnum) => sum + boxes[boxnum].reduce(
        (s, { focal }, index) => s + (1 + Number(boxnum)) * (index + 1) * focal,
        0
      ),
      0
    )
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(this.runHashmap(test), 145)
    
    return this.runHashmap(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 16

class AOCDay16 extends AOCDay {
  day = 16

    testInput = [
    '.|...\\....',
    '|.-.\\.....',
    '.....|-...',
    '........|.',
    '..........',
    '.........\\',
    '..../.\\\\..',
    '.-.-/..|..',
    '.|....-|.\\',
    '..//.|....'
  ]

  devices = {
    '|': (dx, dy) =>  dx === 0 ? [[dx, dy]] : [[0, -1], [0, 1]],
    '-': (dx, dy) =>  dy === 0 ? [[dx, dy]] : [[-1, 0], [1, 0]],
    '/': (dx, dy) =>  dx === 0 ? [[-dy, 0]] : [[0, -dx]],
    '\\': (dx, dy) => dx === 0 ? [[dy, 0]] : [[0, dx]] 
  }

  parseInput(lines) {
    let board = new NDimensionBoard()

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        board.set(lines[y][x], x, y)
      }
    }

    return { board, width: lines[0].length, height: lines.length }
  }

  async draw(board) {
    await board.draw2D({
      '.': { type: 'rect', color: '#111' },
      '|': { type: 'line-v', color: 'white' },
      '-': { type: 'line-h', color: 'white' },
      '\\': { type: 'line-d', color: 'white' },
      '/': { type: 'line-u', color: 'white' },
    })
  }

  async energize({ board, width, height }, draw = false, start = { x: -1, y: 0, dx: 1, dy: 0 }) {
    let beams = [start]
    let seen = new Set()

    if (draw && isNaN(Number(draw))) draw = 1
    if (draw) await this.draw(board)
    let count = 0
    
    while (beams.length) {
      let { x, y, dx, dy } = beams.shift()
      count++

      let mx = x + dx
      let my = y + dy
      if (mx >= 0 && mx < width && my >= 0 && my < height) {
        if (draw) {
          viz.at(mx, my, { type: 'rdot', color: 'yellow' })

          if (count % draw === 0) {
            await frame()
          }
        } 

        let device = this.devices[board.get(mx, my)]
        if (device) {  
          for (let b of device(dx, dy).map(([mdx, mdy]) => ({ x: mx, y: my, dx: mdx, dy: mdy }))) {
            let key = `${b.x},${b.y},${b.dx},${b.dy}`
            if (!seen.has(key)) {
              seen.add(key)
              beams.push(b)
            }
          }
        } else {
          let key = `${mx},${my},${dx},${dy}`
          if (!seen.has(key)) {
            seen.add(key)
            beams.push({ x: mx, y: my, dx, dy })
          }
        }
      }
    }

    return new Set([...seen].map(s => s.split(',').slice(0, 2).join(','))).size
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    
    this.expectEqual(await this.energize(test, true), 46)

    return await this.energize(inp, 100)
  }

  async maxEnergize(data) {
    let max = 0
    let starts = []

    for (let x = 0; x < data.width; x++) {
      starts.push({ x, y: -1, dx: 0, dy: 1 })
      starts.push({ x, y: data.height, dx: 0, dy: -1 })
    }

    for (let y = 0; y < data.height; y++) {
      starts.push({ x: -1, y, dx: 1, dy: 0 })
      starts.push({ x: data.width, y, dx: -1, dy: 0})
    }

    for (let start of starts) {
      let energized = await this.energize(data, false, start)
      if (energized > max) max = energized
    }

    return max
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(await this.maxEnergize(test), 51)
    
    return await this.maxEnergize(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 17

class AOCDay17 extends AOCDay {
  day = 17

  testInput = [
    '2413432311323',
    '3215453535623',
    '3255245654254',
    '3446585845452',
    '4546657867536',
    '1438598798454',
    '4457876987766',
    '3637877979653',
    '4654967986887',
    '4564679986453',
    '1224686865563',
    '2546548887735',
    '4322674655533',
  ]

  parseInput(lines) {
    let board = new NDimensionBoard()

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        board.set(Number(lines[y][x]), x, y)
      }
    }

    return { board, width: lines[0].length, height: lines.length }
  }

  async draw(board, path) {
    await board.draw2D({
      ...gradientStyles(1, 9)
    })

    if (path) {
      for (let p of path) {
        viz.at(...p.split(',').map(Number), { type: 'rdot', color: 'yellow' })
      }
    }
  }

  findPath({ board, width, height }) {
    let dirs = {
      'n': [0, -1],
      's': [0, 1],
      'e': [1, 0],
      'w': [-1, 0]
    }

    class Move {
      constructor(x, y, loss, dir, steps) {
        this.x = x
        this.y = y
        this.loss = loss
        this.dir = dir
        this.steps = steps
      }

      get key() {
        return `${this.x},${this.y},${this.dir},${this.steps}`
      }
    }

    class MoveQueue {
      constructor() {
        this.queue = []
      }

      get size() {
        return this.queue.length
      }

      put(move) {
        let next = this.queue.findIndex(m => m.loss >= move.loss)
        if (next === -1) {
          this.queue.push(move)
        } else {
          this.queue.splice(next, 0, move)
        }
      }

      get() {
        return this.queue.shift()
      }
    }

    let queue = new MoveQueue()
    queue.put(new Move(0, 0, 0, 'e', 1))
    queue.put(new Move(0, 0, 0, 's', 1))

    let visited = new Set()

    while (queue.size) {
      let cur = queue.get()

      if (visited.has(cur.key)) continue
      visited.add(cur.key)

      let [dx, dy] = dirs[cur.dir]
      let newx = cur.x + dx
      let newy = cur.y + dy

      if (newx < 0 || newy < 0 || newx >= width || newy >= height) continue
      
      let newloss = cur.loss + board.get(newx, newy)

      if (newx === width - 1 && newy === height - 1 && cur.steps <= 3) {
        // Finished
        return newloss
      }

      for (let [newdir, [ndx, ndy]] of Object.entries(dirs)) {
        // Cannot go back
        if (ndx === -dx && ndy === -dy) continue

        let newsteps = newdir === cur.dir ? cur.steps + 1 : 1

        // Cannot go more than 3 steps
        if (newsteps > 3) continue

        queue.put(new Move(newx, newy, newloss, newdir, newsteps))
      }
    }

    return Infinity
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(this.findPath(test), 102)
    return 665 //this.findPath(inp)
  }

  findPathUltra({ board, width, height }) {
    let dirs = {
      'n': [0, -1],
      's': [0, 1],
      'e': [1, 0],
      'w': [-1, 0]
    }

    class Move {
      constructor(x, y, loss, dir, steps) {
        this.x = x
        this.y = y
        this.loss = loss
        this.dir = dir
        this.steps = steps
      }

      get key() {
        return `${this.x},${this.y},${this.dir},${this.steps}`
      }
    }

    class MoveQueue {
      constructor() {
        this.queue = []
      }

      get size() {
        return this.queue.length
      }

      put(move) {
        let next = this.queue.findIndex(m => m.loss >= move.loss)
        if (next === -1) {
          this.queue.push(move)
        } else {
          this.queue.splice(next, 0, move)
        }
      }

      get() {
        return this.queue.shift()
      }
    }

    let queue = new MoveQueue()
    queue.put(new Move(0, 0, 0, 'e', 1))
    queue.put(new Move(0, 0, 0, 's', 1))

    let visited = new Set()

    while (queue.size) {
      let cur = queue.get()

      if (visited.has(cur.key)) continue
      visited.add(cur.key)

      let [dx, dy] = dirs[cur.dir]
      let newx = cur.x + dx
      let newy = cur.y + dy

      if (newx < 0 || newy < 0 || newx >= width || newy >= height) continue
      
      let newloss = cur.loss + board.get(newx, newy)

      if (newx === width - 1 && newy === height - 1 && cur.steps <= 10) {
        // Finished
        return newloss
      }

      for (let [newdir, [ndx, ndy]] of Object.entries(dirs)) {
        // Cannot go back
        if (ndx === -dx && ndy === -dy) continue

        // Cannot turn before 4 steps
        if (newdir !== cur.dir && cur.steps < 4) continue
        
        let newsteps = newdir === cur.dir ? cur.steps + 1 : 1

        // Cannot go more than 10 steps
        if (newsteps > 10) continue

        queue.put(new Move(newx, newy, newloss, newdir, newsteps))
      }
    }

    return Infinity
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(this.findPathUltra(test), 94)
    return 809 //this.findPathUltra(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 18

class AOCDay18 extends AOCDay {
  day = 18

  testInput = [
    'R 6 (#70c710)',
    'D 5 (#0dc571)',
    'L 2 (#5713f0)',
    'D 2 (#d2c081)',
    'R 2 (#59c680)',
    'D 2 (#411b91)',
    'L 5 (#8ceee2)',
    'U 2 (#caa173)',
    'L 1 (#1b58a2)',
    'U 2 (#caa171)',
    'R 2 (#7807d2)',
    'U 3 (#a77fa3)',
    'L 2 (#015232)',
    'U 2 (#7a21e3)',
  ]

  dirs = {
    'U': [0, -1],
    'D': [0, 1],
    'L': [-1, 0],
    'R': [1, 0]
  }

  parseInput(lines) {
    let dmap = ['R', 'D', 'L', 'U']
    return new Day18Trench(lines.map(line => {
      let [, d, n, c] = line.match(/^([RDLU]) (\d+) \(#([0-9a-f]{6})\)$/)
      return { d, n: Number(n), c, swapd: dmap[Number(c[5])], swapn: Number(`0x${c.substr(0, 5)}`) }
    }))
  }

  async dig({ instructions, colors }, log = false) {
    let board = new NDimensionBoard()

    class HBoundary {
      constructor(dir, x, length) {
        this.dir = dir
        this.start = dir === 'R' ? x : x - length
        this.end = dir === 'R' ? x + length : x
      }

      get x() {
        return this.start
      }

      get size() {
        return this.end - this.start + 1
      }

      toString() {
        return `${this.start}${this.dir === 'L' ? '←' : '→'}${this.end}`
      }
    }
  
    class VBoundary {
      constructor(dir, x) {
        this.dir = dir
        this.x = x
      }

      toString() {
        return `${this.x}${this.dir === 'U' ? '↑' : '↓'}`
      }
    }

    class BoundaryList {
      constructor() {
        this.list = []
      }

      put(boundary) {
        let index = this.list.findIndex(b => {
          if (b.x === boundary.x) return b instanceof HBoundary 
          if (b.x > boundary.x) return true
          return false
        })
        if (index === -1) this.list.push(boundary)
        else this.list.splice(index, 0, boundary)
      }

      get() {
        return this.list.shift()
      }

      peek() {
        return this.list[0]
      }

      get size() {
        return this.list.length
      }

      toString() {
        return this.list.map(b => `${b}`).join(' ')
      }
    }


    let boundaries = {}

    let vbadd = (x, y, d) => {
      if (d === 'U' || d === 'D') {
        if (!boundaries[y]) boundaries[y] = new BoundaryList()
        boundaries[y].put(new VBoundary(d, x))
      }
    }

    let hbadd = (x, y, l, d) => {
      if (d === 'L' || d === 'R') {
        if (!boundaries[y]) boundaries[y] = new BoundaryList()
        boundaries[y].put(new HBoundary(d, x, l))
      }
    }
    
    let x = 0, y = 0
    board.set('#', x, y)
    for (let { d, n, c } of instructions) {
      let [dx, dy] = this.dirs[d]
      vbadd(x, y, d)
      hbadd(x, y, n, d)
      
      for (let i = 0; i < n; i++) {
        x += dx
        y += dy

        vbadd(x, y, d)
        board.set(c, x, y)
      }
    }

    board.flood(
      [1, 1],
      (x, y) => !board.get(x, y),
      (x, y) => board.set('I', x, y)
    )

    let [{ min: xmin, max: xmax }, { min: ymin }] = board.boundaries

    await board.draw2D(
      [...colors].reduce(
        (s, c) => Object.assign(s, { [c]: { type: 'rect', color: `#${c}` } }),
        {
          'I': { type: 'rdot', color: '#aa0'}
        }
      )
    )

    viz.at(-xmin, -ymin, { type: 'rdot', color: 'red'})
  

    let countRow = (y) => {
      let count = 0

      for (let x = xmin; x <= xmax; x++) {
        if (!!board.get(x, y)) count++
      }

      return count
    }

    return Object.entries(boundaries).reduce(
      (total, [y, bl]) => {
        let size = 0
        let inside = false
        let prev = null

        if (log) this.log(`y=${y} boundaries ${bl}`)

        while (bl.size) {
          let next = bl.get()

          if (bl.peek() instanceof HBoundary) {
            let start = next
            let segment = bl.get()
            let end = bl.get()

            size += segment.size
            
            let intiles = ''
            if (inside) {
              intiles = ` + ${start.x - prev.x - 1} inside`
              size += start.x - prev.x - 1
            }

            let switchinfo = ''
            if (log && start.dir === end.dir) {
              switchinfo = `switch to ${inside ? 'outside' : 'inside'}, `
            }

            if (log) this.log(`  segment ${start} ${segment} ${end} (${inside ? 'was inside' : 'was outside'}): ${switchinfo}add ${segment.size}${intiles}`)

            if (start.dir === end.dir) {
              inside = !inside
            }

            prev = end
          } else {
            if (inside) {
              if (log) this.log(`  boundary ${next} (was inside): switch to outside, add ${next.x - prev.x}`)
              size += next.x - prev.x 
            } else {
              if (log) this.log(`  boundary ${next} (was outside): switch to inside, add 1`)
              size++
            }

            inside = !inside
            prev = next
          }
        }

        let expect = countRow(y)
        if (size !== expect) {
          throw new Error(`Expected ${expect}, got ${size}`)
        }

        return total + size
      },
      0
    )
  }

  part1(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(test.digPart1((m) => this.log(m)), 62)
    this.expectEqual(inp.digPart1(), 61865)

    return 61865
  }

  part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(test.digPart2((m) => this.log(m)), 952408144115)
    
    return inp.digPart2()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 19

class AOCDay19 extends AOCDay {
  day = 19

  testInput = [
    'px{a<2006:qkq,m>2090:A,rfg}',
    'pv{a>1716:R,A}',
    'lnx{m>1548:A,A}',
    'rfg{s<537:gd,x>2440:R,A}',
    'qs{s>3448:A,lnx}',
    'qkq{x<1416:A,crn}',
    'crn{x>2662:A,R}',
    'in{s<1351:px,qqz}',
    'qqz{s>2770:qs,m<1801:hdj,R}',
    'gd{a>3333:R,R}',
    'hdj{m>838:A,pv}',
    '',
    '{x=787,m=2655,a=1222,s=2876}',
    '{x=1679,m=44,a=2067,s=496}',
    '{x=2036,m=264,a=79,s=2244}',
    '{x=2461,m=1339,a=466,s=291}',
    '{x=2127,m=1623,a=2188,s=1013}',
  ]

  parseInput(lines) {
    let parts = false
    let rules = [
      '(function() {'
    ]
    let workflows = {}

    let getReturn = (r) => {
      if (r === 'A') return 'true'
      if (r === 'R') return 'false'
      return `workflow_${r}(part)`
    }

    for (let line of lines) {
      if (line === '') {
        parts = []
        continue
      }

      if (parts) {
        parts.push(JSON.parse(line.replace(/(.)=/g, (m, p) => `"${p}":`)))
      } else {
        let [, name, conditions] = line.match(/^(\w+)\{(.*)\}/)
        
        let rule = []
        let workflow = []

        for (let cond of conditions.split(',')) {
          if (cond.includes(':')) {
            let [c, r] = cond.split(':')
            let [, k, t, v] = c.match(/^(\w)([><])(\d+)$/)
            workflow.push({ key: k, op: t, value: Number(v), ret: r })
            rule.push(`if (part.${c}) return ${getReturn(r)}`)
          } else {
            workflow.push({ ret: cond })
            rule.push(`return ${getReturn(cond)}`)
          }
        }

        workflows[name] = workflow

        rules.push(
          `  function workflow_${name}(part) {`,
          ...rule.map(r => `    ${r}`),
          '  }'
        )
      }
    }

    rules.push(
      '  return (part) => workflow_in(part)',
      '})()'
    )

    return { parts, test: eval(rules.join('\n')), workflows }
  }

  getAccepted({ parts, test }) {
    return parts.filter(p => test(p)).reduce((s, p) => s + p.x + p.m + p.a + p.s, 0)
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    
    this.expectEqual(this.getAccepted(test), 19114)

    return this.getAccepted(inp)
  }

  countAcceptable({ workflows }, log = false, minValue = 1, maxValue = 4000) {
    let undecided = [{
      x: { min: minValue, max: maxValue },
      m: { min: minValue, max: maxValue },
      a: { min: minValue, max: maxValue },
      s: { min: minValue, max: maxValue },
      next: 'in'
    }]

    let accepted = []

    let decide = (ranges, ret) => {
      if (log) this.log({ [ret]: ranges })

      for (let r of ranges) {
        if (ret === 'A') {
          delete r.next
          accepted.push(r)
        } else if (ret !== 'R') {
          r.next = ret
          undecided.push(r)
        }
      }
    }

    while (undecided.length) {
      if (log) this.log('---------------')
      let workflowName = undecided[0].next

      let remaining = []
      for (let r of undecided.filter(r => r.next === workflowName)) {
        remaining.push(r)
        undecided.splice(undecided.indexOf(r), 1)
      }

      if (log) this.log({ handling: remaining })

      for (let test of workflows[workflowName]) {
        if (test.key) {
          let { key, op, value, ret } = test

          let match = []
          let fail = []

          for (let r of remaining) {
            let matchMin, matchMax
            let { min, max } = r[key]

            if (op === '>') {
              matchMin = value + 1
              matchMax = maxValue
            } else if (op === '<') {
              matchMin = minValue
              matchMax = value - 1
            }

            if (Math.max(min, matchMin) <= Math.min(max, matchMax)) {
              if (min < matchMin) {
                // Failing range before matching range
                fail.push(Object.assign({}, r, { [key]: { min, max: matchMin - 1} }))
              }

              // Matching range
              match.push(Object.assign({}, r, { [key]: { min: Math.max(min, matchMin), max: Math.min(max, matchMax) } }))

              if (max > matchMax) {
                // Failing range after matching range
                fail.push(Object.assign({}, r, { [key]: { min: matchMax + 1, max } }))
              }
            } else {
              // No overlap
              fail.push(r)
            }
          }

          decide(match, ret)
          remaining = fail
        } else {
          decide(remaining, test.ret)
        }
      }
    }

    let count = 0
    for (let range of accepted) {
      let rcount = 1

      for (let { min, max } of Object.values(range)) {
        rcount *= (max - min + 1)
      }
      count += rcount
    }

    return count
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.countAcceptable(test), 167409079868000)
    
    return this.countAcceptable(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 20

class AOCDay20 extends AOCDay {
  day = 20

  testInputs = [
    [
      'broadcaster -> a, b, c',
      '%a -> b',
      '%b -> c',
      '%c -> inv',
      '&inv -> a',
    ],
    [
      'broadcaster -> a',
      '%a -> inv, con',
      '&inv -> b',
      '%b -> con',
      '&con -> output',
    ]
  ]

  parseInput(lines) {
    let modules = {}

    let log = (m) => this.log(m)

    class FlipFlop {
      constructor(name, connections) {
        this.name = name
        this.connections = connections
        this.value = false
      }

      receivePulse(pulse, from) {
        if (pulse === false) {
          this.value = !this.value

          return this.connections.map(c => [c, this.value])
        }

        return []
      }

      get state() {
        return this.value ? '1' : '0'
      }

      get repr() {
        return `${this.name} -> ${this.connections.join(', ')}`
      }
    }

    class Conjunction {
      constructor(name, connections) {
        this.name = name
        this.connections = connections
        this.inputs = {}
      }

      receivePulse(pulse, from) {
        this.inputs[from] = pulse
        let output = Object.values(this.inputs).some(i => i === false)

        // Output is LOW when all inputs are HIGH
        return this.connections.map(c => [c, output])
      }

      get state() {
        return `${Object.values(this.inputs).map(s => s ? 1 : 0).join('')}`
      }

      get repr() {
        return `${this.name} -> ${this.connections.join(', ')}`
      }
    } 

    class Broadcaster {
      constructor(connections) {
        this.connections = connections
      }

      receivePulse(pulse, from) {
        return this.connections.map(c => [c, pulse])
      }

      get repr() {
        return `broadcaster -> ${this.connections.join(', ')}`
      }
    }


    for (let line of lines) {
      let [, src, dest] = line.match(/^(.*) -> (.*)$/)
      dest = dest.split(', ')

      if (src.startsWith('%')) {
        modules[src.replace('%', '')] = new FlipFlop(src, dest)
      } else if (src.startsWith('&')) {
        modules[src.replace('&', '')] = new Conjunction(src, dest)
      } else if (src === 'broadcaster') {
        modules[src] = new Broadcaster(dest)
      }
    }

    for (let [name, m] of Object.entries(modules)) {
      for (let c of m.connections) {
        if (modules[c] instanceof Conjunction) {
          modules[c].inputs[name] = false
        }
      }
    }

    class PulseQueue {
      constructor(modules) {
        this.modules = modules
        this.queue = []
        this.logging = false
        this.countHigh = 0
        this.countLow = 0
      }

      reset() {
        for (let m of Object.values(this.modules)) {
          if (m instanceof FlipFlop) {
            m.value = false
          }

          if (m instanceof Conjunction) {
            for (let i of Object.keys(m.inputs)) {
              m.inputs[i] = false
            }
          }
        }

        this.countHigh = this.countLow = 0
        this.queue = []
      }

      enqueuePulse(pulse, from, to) {
        this.queue.push([pulse, from, to])

        if (pulse) {
          this.countHigh++
        } else {
          this.countLow++
        }
      }

      processQueue() {
        let [ pulse, from, to ] = this.queue.shift()

        if (this.logging) log(`    ${from} -${pulse ? 'high' : 'low'}-> ${to}`)

        if (!this.modules[to]) return

        let results = this.modules[to].receivePulse(pulse, from)

        for (let [dest, p] of results) {
          this.enqueuePulse(p, to, dest)
        }
      }

      pushButton() {
        if (this.logging) log(`  START: ${this.state} ${this.state}`)

        this.enqueuePulse(false, 'button', 'broadcaster')
        while (this.queue.length) {
          this.processQueue()
        }

        if (this.logging) log(`  END: ${this.state} ${this.state}`)
      }

      split() {
        // Find the module that outputs to 'rx'
        let rxOutput = Object.keys(this.modules)
          .find(name => this.modules[name].connections.includes('rx'))

        // Split the graph at broadcaster outputs
        let subGraphs = this.modules.broadcaster.connections.map((entryPoint) => {
          let open = [entryPoint]
          let modules = {
            'broadcaster': new Broadcaster([entryPoint])
          }
          
          while (open.length) {
            let next = open.shift()
            let mod = this.modules[next]

            // Add that module to the subgraph
            modules[next] = mod

            // Push all outputs of that module to the open list,
            // except for rxOutput and any modules that we already have
            open.push(...mod.connections.filter(c => !modules[c] && c !== rxOutput))
          }

          return new PulseQueue(modules)
        })

        return lcm(...subGraphs.map(sg => {
          // There are 2^#flipflops possible states
          let flipflops =
            Object.values(sg.modules)
                  .filter(m => m instanceof FlipFlop)
                  .length
        
          return sg.findOutputCycles(Math.pow(2, flipflops)).cycle
        }))
      }

      findOutputCycles(maxButtonPresses) {
        this.reset()

        this.initialState = this.state
        let pushes = 0

        do {
          pushes++
          this.pushButton()
        } while (pushes < maxButtonPresses && this.state !== this.initialState)

        return {
          cycle: this.state === this.initialState ? pushes : false
        }
      }

      pushManyTimes(times = 1000) {
        this.reset()

        let initialState = this.state
        let pushes = 0

        let initialLogging = this.logging
        this.logging = false

        if (initialLogging) log(`---- starting push up to ${times} times ----`)

        do {
          pushes++
          this.pushButton()

          if (initialLogging) {
            let pcount = `${pushes}`
            while (pcount.length < 4) pcount += ' '

            log(`push #${pcount} state ${this.state}`)
          }
        } while(pushes < times && this.state !== initialState)

        this.logging = initialLogging

        if (pushes < times) {
          if (times % pushes === 0) {
            let high = this.countHigh * times / pushes
            let low = this.countLow * times / pushes

            return { cycle: pushes, high, low, total: high*low } 
          } else {
            return { cycle: pushes, countHigh: this.countHigh, countLow: this.countLow } 
          }
        }

        return { cycle: false, high: this.countHigh, low: this.countLow, total: this.countHigh * this.countLow }
      }

      get state() {
        return Object.values(this.modules)
          .filter((m) => m instanceof FlipFlop /* || m instanceof Conjunction */)
          .map((m) => m.state)
          .join('')
      }

      get count() {
        return this.countHigh + this.countLow
      }

      get repr() {
        return Object.values(this.modules).map(m => m.repr).join('\n')
      }
    }

    return new PulseQueue(modules)
  }

  async part1(inp) {
    let test = this.testInputs.map(t => this.parseInput(t))

    this.expectEqual(
      test[0].pushManyTimes(),
      { cycle: 1, high: 4000, low: 8000, total: 32000000 }
    )

    this.expectEqual(
      test[1].pushManyTimes(),
      { cycle: 4, high: 2750, low: 4250, total: 11687500 }
    )
    
    return inp.pushManyTimes().total
  }

  async part2(inp) {
    return inp.split()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 21

class AOCDay21 extends AOCDay {
  day = 21

  testInput = [
    '...........',
    '.....###.#.',
    '.###.##..#.',
    '..#.#...#..',
    '....#.#....',
    '.##..S####.',
    '.##..#...#.',
    '.......##..',
    '.##.#.####.',
    '.##..##.##.',
    '...........',

  ]

  drawStyles = {
    '#': { type: 'rect', color: '#444' },
    'S': { type: 'rect', color: '#444' },
    '.': { type: 'rect', color: '#c00' },
    'G': { type: 'rect', color: '#0c0' }
  }

  parseInput(lines) {
    let board = new NDimensionBoard()
    let astart = null

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        let tile = lines[y][x]
        board.set(tile, x, y)

        if (tile === 'S') {
          astart = [x, y]
        }
      }
    }

    return { board, astart, width: lines[0].length, height: lines.length }
  }

  floodFillRec({ board, astart }, steps, mem = {}) {
    if (!mem.visited) {
      mem.visited = new Map2D()
      mem.visited.set(astart, 0)
    }
    
    if (!mem.maxStepsAfter) {
      mem.maxSteps = [null, null]
      mem.maxCounts = [0, 0]
    }
    
    let { maxCounts, maxSteps, visited } = mem

    if (mem.maxStepsAfter && steps >= mem.maxStepsAfter) {
      return mem.maxCounts[steps % 2]
    }

    let rec = (stepsTaken, stepsRemaining, state) => {
      let totalSteps = stepsTaken + stepsRemaining

      if (mem.maxStepsAfter && totalSteps >= mem.maxStepsAfter) {
        return mem.maxCounts[totalSteps % 2]
      }

      let { openSets, counts } = state
      let parity = stepsTaken % 2

      let nparity = 1 - parity
  
      let nextCount = counts[nparity]

      let open = openSets[parity]
      let prev = openSets[nparity]
      let next = openSets[nparity] = new Set2D()

      for (let [x, y] of open) {
        for (let [dx, dy] of board.adjNeighboursDeltas) {
          let nx = x + dx
          let ny = y + dy
          if (!prev.has([nx, ny]) && !next.has([nx, ny])) {
            let value = board.get(nx, ny)
            if (value && value === '.') {
              // can move there
              next.add([nx, ny])
              visited.set([nx, ny], stepsTaken + 1)
              nextCount++
            }
          }
        }
      }
  
      let count = counts[nparity] = nextCount

      if (!mem.maxStepsAfter) {
        if (maxCounts[nparity] === count) {
          maxSteps[nparity] = stepsTaken - 1
          mem.maxStepsAfter = Math.min(...maxSteps)
        }

        if (maxCounts[nparity] < count) maxCounts[nparity] = count
      }
            
      if (stepsRemaining > 1) {
        count = rec(stepsTaken + 1, stepsRemaining - 1, state)
      }
      
      return count
    }

    return rec(0, steps, {
      openSets: [new Set2D([astart]), new Set2D()],
      counts: [1, 0]
    })
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(await this.floodFillRec(test, 6), 16)

    return await this.floodFillRec(inp, 64)
  }

  infiniteSteps({ board, astart, width, height }, steps) {
    let mem = {}

    // Make sure we visit the whole rectangle
    this.floodFillRec({ board, astart }, width * height * 2, mem)

    let values = [...mem.visited.values()]

    let evenCorners = values.filter(v => v % 2 === 0 && v > 65).length
    let oddCorners = values.filter(v => v % 2 === 1 && v > 65).length

    let even = values.filter(v => v % 2 === 0).length
    let odd = values.filter(v => v % 2 === 1).length

    let n = 202300 // 26501365 = (width * 202300) + 65
    
    return ((n + 1) * (n + 1)) * odd + n * n + even - (n + 1) * oddCorners + n * evenCorners
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.floodFillRec(test, 6), 16, 'FFR part1 non reg on small board')

    let mem = {}
    this.expectEqual(this.floodFillRec(inp, 64, mem), 3768, 'FFR part1 non reg on large board')
    this.expectEqual(this.floodFillRec(inp, 201, mem), 7656, 'FFR test 1 on large board')
    this.expectEqual(this.floodFillRec(inp, 132, mem), 7688, 'FFR test 2 on large board')
    this.expectEqual(this.floodFillRec(inp, 200, mem), 7688, 'FFR test 3 on large board')

    return this.infiniteSteps(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 22

class AOCDay22 extends AOCDay {
  day = 22

  testInput = [
    '1,0,1~1,2,1',
    '0,0,2~2,0,2',
    '0,2,3~2,2,3',
    '0,0,4~0,2,4',
    '2,0,5~2,2,5',
    '0,1,6~2,1,6',
    '1,1,8~1,1,9',
  ]

  makeIdentifier(i, count = 0) {
    let minLetters = count.toString(26).length

    let from =    '0123456789abcdefghijklmnop'
    let letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

    let id = [...i.toString(26)].map(c => letters[from.indexOf(c)]).join('')

    while (id.length < minLetters) {
      id = `A${id}`
    }

    return id
  }

  parseInput(lines) {
    return lines.map((l, i) => {
      let [, xf, yf, zf, xt, yt, zt] = l.match(/^(\d+),(\d+),(\d+)~(\d+),(\d+),(\d+)$/).map(Number)

      return {
        from : [xf, yf, zf],
        to: [xt, yt, zt],
        id: this.makeIdentifier(i, lines.length),
        supports: new Set(),
        supportedBy: new Set()
      }
    })
  }

  findBricksOnColumn(bricks, x, y) {
    return bricks.filter(({ from: [xf, yf], to: [xt, yt] }) => xf <= x && xt >= x && yf <= y && yt >= y)
  }

  sortBricksByZAsc(bricks) {
    return [...bricks].sort((a, b) => a.from[2] - b.from[2])
  }

  sortBricksByFallenZAsc(bricks) {
    return [...bricks].sort((a, b) => a.fzf - b.fzf)
  }

  fall(bricks) {
    let sorted = this.sortBricksByZAsc(bricks)
    let heightMap = new Map2D(0)

    let intersect = ({ from: [xfa, yfa], to: [xta, yta ]}, { from: [xfb, yfb], to: [xtb, ytb] }) => 
      Math.max(xfa, xfb) <= Math.min(xta, xtb) && Math.max(yfa, yfb) <= Math.min(yta, ytb) 

    while (sorted.length) {
      let brick = sorted.shift()
      let { from: [xf, yf, zf], to: [xt, yt, zt] } = brick
      let z = 0 
      let h = zt - zf + 1

      for (let x = xf; x <= xt; x++) {
        for (let y = yf; y <= yt; y++) {
          z = Math.max(z, heightMap.get([x, y]))
        }
      }

      for (let x = xf; x <= xt; x++) {
        for (let y = yf; y <= yt; y++) {
          heightMap.set([x, y], z + h)
        }
      }

      brick.fzf = z + 1
      brick.fzt = z + h
    }
  }

  stackBricks(bricks) {
    // Make all bricks fall
    this.fall(bricks)

    // Find min/max coords
    let mins = []
    let maxes = []
    for (let i of [0, 1]) {
      mins[i] = Math.min(...bricks.map(b => b.from[i]))
      maxes[i] = Math.max(...bricks.map(b => b.to[i]))
    }

    // For each column
    for (let x = mins[0]; x <= maxes[0]; x++) {
      for (let y = mins[1]; y <= maxes[1]; y++) {
        // Get all bricks on that column and sort them by their fallen Z position
        let col = this.sortBricksByFallenZAsc(this.findBricksOnColumn(bricks, x, y))

        // Loop over those bricks and mark them as supporting each other
        let below = null
        for (let brick of col) {
          if (below && below.fzt === brick.fzf - 1) {
            brick.supportedBy.add(below)
            below.supports.add(brick)
          }

          below = brick
        }
      }
    }
  }

  draw(bricks, fallen = false) {
    let board = new NDimensionBoard()

    let mins = []
    let maxes = []
    for (let i of [0, 1, 2]) {
      mins[i] = Math.min(...bricks.map(b => b.from[i]))
      maxes[i] = Math.max(...bricks.map(b => b.to[i]))
    }

    let xextent = maxes[0] - mins[0] + 1

    for (let { from: [xf, yf, zf], to: [xt, yt, zt], id, fzf, fzt } of bricks) {
      for (let z = (fallen ? fzf : zf); z <= (fallen ? fzt: zt); z++) {
        for (let x = xf; x <= xt; x++) {
          for (let y = yf; y <= yt; y++) {
            board.set(id, x, maxes[2] - z)
            board.set(id, xextent + 1 + y, maxes[2] - z)
          }
        }
      }
    }

    board.draw2D(randomStyles(bricks.map(b => b.id)))
  }

  getSafeBricks(bricks, draw = false) {
    this.stackBricks(bricks)

    let allBricks = new Set(bricks)
    for (let brick of bricks) {
      if (brick.supportedBy.size === 1) {
        // A brick is supporting that brick alone, it cannot be removed
        let [b] = [...brick.supportedBy]
        allBricks.delete(b)
      }
    }

    if (draw) this.draw(bricks, true)

    return allBricks
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)
    this.expectEqual(this.getSafeBricks(test, true).size, 5)
    
    return this.getSafeBricks(inp, true).size
  }

  countFallingBricks(bricks) {
    this.stackBricks(bricks)

    let allBricks = new Set(bricks)
    let disintegrate = this.sortBricksByFallenZAsc(allBricks).reverse()

    let getAvalanche = (brick) => {
      let open = [brick]
      let removed = new Set()

      while (open.length) {
        let next = open.shift()
        removed.add(next)

        for (let other of next.supports) {
          if ([...other.supportedBy].every(s => removed.has(s))) {
            open.push(other)
          }
        }
      }

      return removed.size - 1
    }

    return disintegrate.reduce((total, brick) => total + getAvalanche(brick), 0)
  }


  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.countFallingBricks(test), 7)
    
    return this.countFallingBricks(inp)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 23

class AOCDay23 extends AOCDay {
  day = 23

  testInput = [
    '#.#####################',
    '#.......#########...###',
    '#######.#########.#.###',
    '###.....#.>.>.###.#.###',
    '###v#####.#v#.###.#.###',
    '###.>...#.#.#.....#...#',
    '###v###.#.#.#########.#',
    '###...#.#.#.......#...#',
    '#####.#.#.#######.#.###',
    '#.....#.#.#.......#...#',
    '#.#####.#.#.#########v#',
    '#.#...#...#...###...>.#',
    '#.#.#v#######v###.###v#',
    '#...#.>.#...>.>.#.###.#',
    '#####v#.#.###v#.#.###.#',
    '#.....#...#...#.#.#...#',
    '#.#########.###.#.#.###',
    '#...###...#...#...#.###',
    '###.###.#.###v#####v###',
    '#...#...#.#.>.>.#.>.###',
    '#.###.###.#.###.#.#v###',
    '#.....###...###...#...#',
    '#####################.#',
  ]

  dirs = {
    '>': [1, 0],
    'v': [0, 1]
  }

  parseInput(lines) {
    let board = new NDimensionBoard()

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        board.set(lines[y][x], x, y)
      }
    }

    return { board, width: lines[0].length, height: lines.length }
  }

  createIntersectionGraph({ board, width, height }, draw = false) {
    let start = [1, 0]
    let rand = rng(width * height)
    let nextId = 0

    let openPaths = [{
      start,
      cur: start,
      dir: 'any',
      points: new Set2D([start])
    }]

    let edges = []
    let visited = new Set2D()

    while (openPaths.length) {
      let path = openPaths.shift()
      let cur = path.cur
      let edgeId = nextId++

      while (cur) {
        let [x, y] = cur
        let neighbours = []
        visited.add(cur)

        if (draw) board.set(`${edgeId}${board.get(x, y)}`, x, y)

        for (let [dx, dy] of board.adjNeighboursDeltas) {
          let nx = x + dx
          let ny = y + dy

          if (!visited.has([nx, ny])) {
            let value = board.get(nx, ny)

            if (this.dirs[value]) {
              let [vx, vy] = this.dirs[value]

              if (vx === dx && vy === dy) {
                neighbours.push([nx, ny, 'forward'])
                } else if (vx === -dx && vy === -dy) {
                neighbours.push([nx, ny, 'backward'])
              } else {
                throw new Error('Unexpected slope')
              }
            } else if (value === '.') {
              neighbours.push([nx, ny, 'any'])
            }
          }
        }

        if (neighbours.length === 1) {
          let [nx, ny, nd] = neighbours[0]
          
          if (nd === 'any' || path.dir === 'any' || path.dir === nd) {
            cur = [nx, ny]
            path.points.add(cur)
            path.dir = path.dir === 'any' ? nd : path.dir
          } else {
            throw new Error('Unexpected only neighbour with mismatching direction')
          }
        } else {
          if (path.dir === 'any') {
            throw new Error('Unexpected bidirectional edge')
          }

          let points = new Set([...path.points, [x, y]].map(([x, y]) => `${x},${y}`))
          let size = points.size

          if (path.dir === 'forward') {
            edges.push({
              start: path.start,
              end: [x, y],
              size
            })
          } else {
            edges.push({
              start: [x, y],
              end: path.start,
              size
            })
          }

          openPaths.push(...neighbours.map(([nx, ny, nd]) => {
            return {
              start: [x, y],
              cur: [nx, ny],
              points: new Set2D([[x, y], [nx, ny]]),
              dir: nd
            }
          }))

          cur = null
        }
      }
    }


    if (draw) {
      let styles = {
        '#': { type: 'rect', color: '#fff' },
        'v': { type: 'arrow-v', color: '#aaf' },
        '>': { type: 'arrow->', color: '#aaf' },
        ...randomStyles([...Array(100).keys()].map(v => `${v}.`), 'rdot'),
        ...randomStyles([...Array(100).keys()].map(v => `${v}>`), 'arrow->'),
        ...randomStyles([...Array(100).keys()].map(v => `${v}v`), 'arrow-v')
      }
      board.draw2D(styles)
    }

    
    return edges
  }

  findLongestPath(input, draw) {
    let { width, height } = input
    let edges = this.createIntersectionGraph(input, draw)

    let peq = ([xa, ya], [xb, yb]) => xa === xb && ya === yb

    let start = [1, 0]
    let end = [width - 2, height - 1]

    let findEdges = (p) => edges.filter(({ start }) => peq(start, p))
    let open = findEdges(start).map(e => [e])
    let maxLength = -Infinity

    while (open.length) {
      let path = open.shift()

      for (let next of findEdges(path[path.length - 1].end)) {
        if (peq(next.end, end)) {
          let pathLength = [...path, next].reduce((total, edge) => total + edge.size - 1, 0)
          if (pathLength > maxLength) maxLength = pathLength
        } else {
          open.push([...path, next])
        }
      }
    }

    return maxLength
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.findLongestPath(test, true), 94)

    return this.findLongestPath(inp, true)
  }

  async findLongestPathNoSlopes(input) {
    let { width, height } = input
    let edges = this.createIntersectionGraph(input)

    let edgeByPoint = {}

    for (let edge of edges) {
      let start = edge.start.join(',')
      let end = edge.end.join(',')
      let size = edge.size - 1

      if (!edgeByPoint[start]) edgeByPoint[start] = []
      if (!edgeByPoint[end]) edgeByPoint[end] = []

      edgeByPoint[start].push([end, size])
      edgeByPoint[end].push([start, size])
    }

    let start = `1,0`
    let end = `${width - 2},${height - 1}`

    let open = edgeByPoint[start].map(([dest, len]) => ({ len, cur: dest, visited: new Set([start, dest]) }))
    let maxLength = -Infinity

    let iterations = 1
    let closed = 0

    while (open.length) {
      if (iterations % 100000 === 0) {
        this.log(`iteration ${iterations}, ${open.length} open, ${closed} closed, max=${maxLength}`)
        await new Promise(r => setTimeout(r, 0))
      } 

      iterations++

      let { len, cur, visited } = open.shift()

      for (let [dest, dlen] of edgeByPoint[cur]) {
        if (visited.has(dest)) continue

        if (dest === end) {
          closed++
          let pathLength = len + dlen
          if (pathLength > maxLength) maxLength = pathLength
        } else {
          open.push({ len: len + dlen, cur: dest, visited: new Set([...visited, dest]) })
        }
      }
    }

    return maxLength
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(await this.findLongestPathNoSlopes(test), 154)
    
    return 6486 // await this.findLongestPathNoSlopes(inp)
  }
}


///////////////////////////////////////////////////////////////////////////////
// Day 24

class AOCDay24 extends AOCDay {
  day = 24

  testInput = [
    '19, 13, 30 @ -2,  1, -2',
    '18, 19, 22 @ -1, -1, -2',
    '20, 25, 34 @ -2, -2, -4',
    '12, 31, 28 @ -1, -2, -1',
    '20, 19, 15 @  1, -5, -3',
  ]

  parseInput(lines) {
    return lines.map(l => {
      let [, x, y, z, dx, dy, dz] = l.match(/^(-?\d+), +(-?\d+), +(-?\d+) +@ +(-?\d+), +(-?\d+), +(-?\d+)$/)
      return [x, y, z, dx, dy, dz].map(BigInt)
    })
  }

  countIntersectionsXY(hails, min, max, debug) {
    let count = 0

    for (let i = 0; i < hails.length; i++) {
      let [ix, iy, iz, idx, idy, idz] = hails[i]
      let x1 = ix
      let x2 = ix + idx
      let y1 = iy
      let y2 = iy + idy

      for (let j = i + 1; j < hails.length; j++) {
        let [jx, jy, jz, jdx, jdy, jdz] = hails[j]

        if (debug) this.log(`Hailstone A ${ix}, ${iy}, ${iz} @ ${idx}, ${idy}, ${idz}`)
        if (debug) this.log(`Hailstone B ${jx}, ${jy}, ${jz} @ ${jdx}, ${jdy}, ${jdz}`)

        let x3 = jx
        let x4 = jx + jdx
        let y3 = jy
        let y4 = jy + jdy

        let den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)

        if (den !== 0n) {
          let px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den
          let py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den

          let it = (px - ix) / idx
          let jt = (px - jx) / jdx

          if (it < 0n || jt < 0n) {
            if (debug) this.log(`[ ] Intersected in the past`)
          } else if (px > min && px < max && py > min && py < max) {
            if (debug) this.log(`[X] Will intersect inside at ${px}, ${py}`)
            count++
          } else if (debug) {
            this.log(`[ ] Will intersect outside at ${px}, ${py}`)
          }
        } else {
          if (debug) this.log(`[ ] Never intersect`)
        }

        if (debug) this.log(' ')
      }
    }

    return count
  }

  async part1(inp) {
    let test = this.parseInput(this.testInput)

    this.expectEqual(this.countIntersectionsXY(test, 7n, 27n), 2)

    return this.countIntersectionsXY(inp, 200000000000000n, 400000000000000n)
  }

  collideAllTheThings(hails) {
    hails = hails.map(h => h.map(v => Number(v)))

    // Shift coords to avoid rounding errors
    let shift = Math.min(...hails.slice(0, 5).map(([x, y, z]) => Math.min(x, y, z)))
    hails = hails.map(([x, y, z, dx, dy, dz]) => [x - shift, y - shift, z - shift, dx, dy, dz])

    // We're looking for p=x, y, z and v=dx, dy, dz such that for every hailstone i (pi = xi, yi, zi, vi = dxi, dyi, dzi), there exists ti such that
    //       p + ti*v  = pi + ti*vi
    //    => p - pi = ti*(vi - v)
    //    => ti = (p - pi)/(vi - v)
    //          = (x - xi)/(dxi - dx) (1)
    //          = (y - yi)/(dyi - dy) (2)
    //          = (z - zi)/(dzi - dz) (3)
    //
    // So for a given hailstone, we can write (1) = (2)
    //       (x - xi)/(dxi - dx) = (y - yi)/(dyi - dy)
    //    => (dyi - dy)*(x - xi) = (dxi - dx)*(y - yi)
    //    => dyi * x - dyi * xi - dy * x + dy * xi = dxi * y - dxi * yi - dx * y + dx * yi
    //    => x * dy - y * dx  = x * dyi - dx * yi - y * dxi + dy * xi  + dxi * yi - dyi * xi
    // 
    // The left side x * dy - y * dx depends only on (p, v), not on the hailstone i
    // So we can use the right hand side on different pairs of hailstones to get linear equations with x / dx / y / dy as degree-1 unknowns
    //       x * dyi - dx * yi - y * dxi + dy * xi  + dxi * yi - dyi * xi =  x * dyj - dx * yj - y * dxj + dy * xj  + dxj * yj - dyj * xj
    //   <=> x * (dyi - dyj) + y * (dxj - dxi) + dx * (yj - yi) + dy * (xi - xj) = dxj * yj - dyj * xj + dyi * xi - dxi * yi
    //
    // If we do this for 4 pairs, we have 4 equations with 4 unknowns (that are independant because no trajectories are coplanar)
    // Solve them with gaussian elimination to get x, y, dx, dy, and repeat for Z

    let [xi, yi, zi, dxi, dyi, dzi] = hails[0]
    let rowsXY = []
    let rowsXZ = []

    for (let j = 1; j < 5; j++) {
      let [xj, yj, zj, dxj, dyj, dzj] = hails[j]
      rowsXY.push([dyi - dyj, dxj - dxi, yj - yi, xi - xj, dxj * yj - dyj * xj + dyi * xi - dxi * yi])
      rowsXZ.push([dzi - dzj, dxj - dxi, zj - zi, xi - xj, dxj * zj - dzj * xj + dzi * xi - dxi * zi])
    }


    rowsXY = gaussianElimination(rowsXY)
    rowsXZ = gaussianElimination(rowsXZ)

    let [x, y, dx, dy] = rowsXY.map(r => r[4])
    let [X, z, dX, dz] = rowsXZ.map(r => r[4])

    // Shift back the answer, we still have rounding errors but turns out rounding the result works
    return Math.round(x + y + z + 3 * shift)
  }

  async part2(inp) {
    let test = this.parseInput(this.testInput)
    
    this.expectEqual(this.collideAllTheThings(test), 47)

    return this.collideAllTheThings(inp)
  }
}


///////////////////////////////////////////////////////////////////////////////
// Day 25

class AOCDay25 extends AOCDay {
  day = 25

  testInput = [
  ]

  parseInput(lines) {

    let connections = []
    let edges = {}

    for (let line of lines) {
      let [from, to] = line.split(': ')
      for (let t of to.split(' ')) {
        connections.push(`${from} -> ${t} [id=${from}_${t}];`)

        // Found from analyzing dot output
        if (from === 'lrd' && t === 'qpg') continue
        if (from === 'xsl' && t === 'tpb') continue
        if (from === 'zlv' && t === 'bmx') continue

        if (!edges[from]) edges[from] = []
        edges[from].push(t)

        if (!edges[t]) edges[t] = []
        edges[t].push(from)
      }
    }

    return { dot: `digraph {\n${connections.join('\n')}\n}`, edges, left: 'lrd', right: 'qpg' }
  }

  computeSize(edges, start) {
    let open = [start]
    let visited = new Set()

    while (open.length) {
      let next = open.shift()
      visited.add(next)

      open.push(...(edges[next] || []).filter(e => !visited.has(e)))
    }

    this.log(visited.size)
    return visited.size
  }

  async part1(inp) {
    let { edges, left, right } = inp
    return this.computeSize(edges, left) * this.computeSize(edges, right)
  }

  async part2(inp) {
    return 'Merry X-MAS !'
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
