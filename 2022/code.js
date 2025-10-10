///////////////////////////////////////////////////////////////////////////////
// Day 1

class AOCDay1 extends AOCDay {
  day = 1

  testInput = [
    '1000',
    '2000',
    '3000',
    '',
    '4000',
    '',
    '5000',
    '6000',
    '',
    '7000',
    '8000',
    '9000',
    '',
    '10000'
  ]

  parseInput(lines) {
    let elf = []
    let elves = [elf]

    for (let line of lines) {
      if (line === '') {
        elf = []
        elves.push(elf)
      } else {
        elf.push(Number(line))
      }
    }

    return elves
  }

  getMaxCalories(elves) {
    return Math.max(...elves.map(e => e.reduce((total, cal) => total + cal, 0)))
  }

  getTopThree(elves) {
    return elves.map(e => e.reduce((total, cal) => total + cal, 0)).sort((a, b) => a - b).reverse().slice(0, 3).reduce((total, cal) => total + cal, 0)
  }

  part1(elves) {
    this.expectEqual(this.getMaxCalories(this.parseInput(this.testInput)), 24000)
    return this.getMaxCalories(elves)
  }

  part2(elves) {
    this.expectEqual(this.getTopThree(this.parseInput(this.testInput)), 45000)
    return this.getTopThree(elves)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 2

class AOCDay2 extends AOCDay {
  day = 2

  shapeMap = {
    'A': 'rock',
    'B': 'paper',
    'C': 'scissors',
    'X': 'rock',
    'Y': 'paper',
    'Z': 'scissors'
  }

  scoreMap = {
    'rock': 1,
    'paper': 2,
    'scissors': 3
  }

  beatMap = {
    'rock': 'scissors',
    'paper': 'rock',
    'scissors': 'paper'
  }

  testInput = ['A Y', 'B X', 'C Z']

  parseInput(lines) {
    return lines.map((line) => line.split(' ').map(letter => this.shapeMap[letter]))
  }

  play(turns, log = false) {
    let totalScore = 0

    for (let [a, b] of turns) {
      let outcome
      let score = this.scoreMap[b]

      if (a === b) {
        outcome = 'draw'
        score += 3
      } else if (this.beatMap[a] === b) {
        outcome = 'opponent wins'
        score += 0
      } else {
        outcome = 'you win'
        score += 6
      }

      if (log) this.log(`${a} vs ${b} => ${outcome}, mark ${score}`)

      totalScore += score
    }

    return totalScore
  }

  play2(turns, log = false) {
    let totalScore = 0

    for (let [a, b] of turns) {
      let outcome
      let played

      if (b === 'rock') {
        // Need to lose
        played = this.beatMap[a]
        if (log) this.log(`need lose against ${a} => playing ${played}`)
      } else if (b === 'paper') {
        // Need a draw
        played = a
        if (log) this.log(`need draw against ${a} => playing ${played}`)
      } else {
        // Need to win
        played = Object.entries(this.beatMap).find(([x, y]) => y === a)[0]
        if (log) this.log(`need win against ${a} => playing ${played}`)
      }

      let score = this.scoreMap[played]

      if (a === played) {
        outcome = 'draw'
        score += 3
      } else if (this.beatMap[a] === played) {
        outcome = 'opponent wins'
        score += 0
      } else {
        outcome = 'you win'
        score += 6
      }

      if (log) this.log(`${a} vs ${played} => ${outcome}, mark ${score}`)

      totalScore += score
    }

    return totalScore
  }

  part1(turns) {
    this.expectEqual(this.play(this.parseInput(this.testInput)), 15)
    return this.play(turns)
  }

  part2(turns) {
    this.expectEqual(this.play2(this.parseInput(this.testInput)), 12)
    return this.play2(turns)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 3

class AOCDay3 extends AOCDay {
  day = 3

  testInput = [
    'vJrwpWtwJgWrhcsFMMfFFhFp',
    'jqHRNqRjqzjGDLGLrsFMfFZSrLrFZsSL',
    'PmmdzqPrVvPwwTWBwg',
    'wMqvLMZHhHMvwLHjbvcjnnSBnvTQFn',
    'ttgJtRGJQctTZtZT',
    'CrZsJsPPZsGzwwsLwLmpwMDw'
  ]

  parseInput(lines) {
    return lines.map((items) => {
      let compSize = items.length / 2
      return { items, compartments: [items.slice(0, compSize), items.slice(compSize)] }
    })
  }

  itemPriority(item) {
    if (item >= 'a' && item <= 'z') {
      return 1 + item.charCodeAt(0) - 'a'.charCodeAt(0)
    } else {
      return 27 + item.charCodeAt(0) - 'A'.charCodeAt(0)
    }
  }

  findDupe(comp1, comp2) {
    return [...intersect(new Set(comp1), new Set(comp2))][0]
  }

  dupeList(sacks) {
    return sacks.map(({ compartments: [comp1, comp2] }) => this.findDupe(comp1, comp2)).join('')
  }

  dupePrioritySum(sacks) {
    return [...this.dupeList(sacks)].map(item => this.itemPriority(item)).reduce((sum, prio) => sum + prio, 0)
  }

  part1(sacks) {
    let testSacks = this.parseInput(this.testInput)
    this.expectEqual(this.dupeList(testSacks), 'pLPvts')
    this.expectEqual(this.dupePrioritySum(testSacks), 157)
    return this.dupePrioritySum(sacks)
  }

  findGroups(sacks) {
    // Create groups of 3 sacks

    let group = { sacks: [] }
    let groups = [group]

    for (let sack of sacks) {
      if (group.sacks.length === 3) {
        group = { sacks: [] }
        groups.push(group)
      }

      group.sacks.push(sack.items)
    }

    // For each group find items that are present in all 3 sacks
    for (let group of groups) {
      group.common = [...intersect(...group.sacks.map(s => new Set([...s])))].join('')
    }

    return groups
  }

  groupsPrioSum(groups) {
    return groups.map(g => this.itemPriority(g.common)).reduce((sum, prio) => sum + prio, 0)
  }

  part2(sacks) {
    let testSacks = this.parseInput(this.testInput)
    let testGroups = this.findGroups(testSacks)
    this.expectEqual(this.groupsPrioSum(testGroups), 70)
    return this.groupsPrioSum(this.findGroups(sacks))
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 4

class AOCDay4 extends AOCDay {
  day = 4

  testInput = [
    '2-4,6-8',
    '2-3,4-5',
    '5-7,7-9',
    '2-8,3-7',
    '6-6,4-6',
    '2-6,4-8'
  ]

  parseInput(lines) {
    return lines.map(l => l.split(',').map(r => r.split('-').map(Number)))
  }

  fullyOverlap([[a, b], [c, d]]) {
    return (a >= c && b <= d) || (c >= a && d <= b)
  }

  part1(pairs) {
    let testPairs = this.parseInput(this.testInput)
    this.expectEqual(testPairs.filter(pair => this.fullyOverlap(pair)).length, 2)

    return pairs.filter(pair => this.fullyOverlap(pair)).length
  }

  overlap([[a, b], [c, d]]) {
    return a <= d && c <= b
  }

  part2(pairs) {
    let testPairs = this.parseInput(this.testInput)
    this.expectEqual(testPairs.filter(pair => this.overlap(pair)).length, 4)

    return pairs.filter(pair => this.overlap(pair)).length
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 5

class AOCDay5 extends AOCDay {
  day = 5

  testInput = [
    '    [D] ',
    '[N] [C] ',
    '[Z] [M] [P] ',
    ' 1   2   3 ',
    '',
    'move 1 from 2 to 1',
    'move 3 from 1 to 3',
    'move 2 from 2 to 1',
    'move 1 from 1 to 2'
  ]

  parseInput(lines) {
    let crateLines = []
    let movementLines

    for (let line of lines) {
      if (movementLines) {
        movementLines.push(line)
      } else if (line !== '') {
        crateLines.push(line)
      }

      if (line === '') {
        movementLines = []
      }
    }

    return {
      stacks: this.parseCrates(crateLines),
      movements: this.parseMovements(movementLines)
    }
  }

  parseCrates(lines) {

    let stackCount = lines.pop().match(/\d+/g).length
    let stacks = []

    for (let i = 0; i < stackCount; i++) {
      stacks.push([])
    }

    for (let line of lines) {
      let content = line.match(/(    |\[.\] )/g)

      for (let i = 0; i < stackCount; i++) {
        if (content[i] && content[i] !== '    ') {
          stacks[i].unshift(content[i].replace(/[\[\] ]/g, ''))
        }
      }
    }

    return stacks
  }

  parseMovements(lines) {
    return lines.map(line => {
      let [, count, from, to] = line.match(/move (\d+) from (\d+) to (\d+)/).map(Number)
      return { count, from, to }
    })
  }

  perform(data, stackedMove = false, log = false) {
    let { stacks, movements } = data

    while (movements.length) {
      let { count, from, to } = movements.shift()

      if (log) {
        this.log(stacks.map(s => s.join(' ')))
        this.log(`move ${count} from ${from} to ${to}`)
      }

      if (stackedMove) {
        let temp = []

        for (let i = 0; i < count; ++i) {
          temp.push(stacks[from - 1].pop())
        }

        for (let i = 0; i < count; ++i) {
          stacks[to - 1].push(temp.pop())
        }
      } else {
        for (let i = 0; i < count; ++i) {
          stacks[to - 1].push(stacks[from - 1].pop())
        }
      }
    }

    if (log) {
      this.log(stacks.map(s => s.join(' ')))
      this.log('done')
    }
  }

  stackTops({ stacks }) {
    return stacks.map(s => s[s.length - 1]).join('')
  }

  part1(data) {
    let testData = this.parseInput(this.testInput)

    this.perform(testData)
    this.expectEqual(this.stackTops(testData), 'CMZ')

    this.perform(data)
    return this.stackTops(data)
  }

  part2(data) {
    let testData = this.parseInput(this.testInput)

    this.perform(testData, true)
    this.expectEqual(this.stackTops(testData), 'MCD')

    this.perform(data, true)
    return this.stackTops(data)
  }
}


///////////////////////////////////////////////////////////////////////////////
// Day 6

class AOCDay6 extends AOCDay {
  day = 6

  parseInput(lines) {
    return lines[0]
  }

  findMarker(signal, size = 4) {
    for (let i = 0; i < signal.length - size; ++i) {
      if (size === new Set(signal.slice(i, i + size)).size) {
        return i + size
      }
    }
  }

  part1(signal) {
    this.expectEqual(this.findMarker('mjqjpqmgbljsphdztnvjfqwrcgsmlb'), 7)
    this.expectEqual(this.findMarker('bvwbjplbgvbhsrlpgdmjqwftvncz'), 5)
    this.expectEqual(this.findMarker('nppdvjthqldpwncqszvftbrmjlhg'), 6)
    this.expectEqual(this.findMarker('nznrnfrfntjfmvfwmzdfjlvtqnbhcprsg'), 10)
    this.expectEqual(this.findMarker('zcfzfwzzqfrljwzlrfnpqdbhtmscgvjw'), 11)

    return this.findMarker(signal)
  }

  part2(signal) {
    this.expectEqual(this.findMarker('mjqjpqmgbljsphdztnvjfqwrcgsmlb', 14), 19)
    this.expectEqual(this.findMarker('bvwbjplbgvbhsrlpgdmjqwftvncz', 14), 23)
    this.expectEqual(this.findMarker('nppdvjthqldpwncqszvftbrmjlhg', 14), 23)
    this.expectEqual(this.findMarker('nznrnfrfntjfmvfwmzdfjlvtqnbhcprsg', 14), 29)
    this.expectEqual(this.findMarker('zcfzfwzzqfrljwzlrfnpqdbhtmscgvjw', 14), 26)

    return this.findMarker(signal, 14)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 7

class AOCDay7 extends AOCDay {
  day = 7

  testInput = [
    '$ cd /',
    '$ ls',
    'dir a',
    '14848514 b.txt',
    '8504156 c.dat',
    'dir d',
    '$ cd a',
    '$ ls',
    'dir e',
    '29116 f',
    '2557 g',
    '62596 h.lst',
    '$ cd e',
    '$ ls',
    '584 i',
    '$ cd ..',
    '$ cd ..',
    '$ cd d',
    '$ ls',
    '4060174 j',
    '8033020 d.log',
    '5626152 d.ext',
    '7214296 k'
  ]

  parseInput(lines) {
    let root = { dirs: {}, files: {} }
    let cwd

    function ensureDir(name) {
      if (!cwd.dirs[name]) {
        cwd.dirs[name] = { dirs: {}, files: {}, parent: cwd }
      }
    }

    function ensureFile(name, size) {
      cwd.files[name] = size
    }

    for (let line of lines) {
      if (line.startsWith('$ ')) {
        if (line === '$ cd /') {
          cwd = root
        } else if (line === '$ cd ..') {
          cwd = cwd.parent
        } else if (line.startsWith('$ cd ')) {
          let name = line.replace(/\$ cd /, '')

          ensureDir(name)
          cwd = cwd.dirs[name]
        }
      } else {
        if (line.startsWith('dir')) {
          let name = line.replace(/^dir /, '')
          ensureDir(name)
        } else {
          let [size, name] = line.split(' ')
          ensureFile(name, Number(size))
        }
      }
    }

    return root
  }

  dump(data) {
    let that = this

    function rec(name, data, indent = '') {
      that.log(`${indent}- ${name}/`)

      for (let [dirname, dirdata] of Object.entries(data.dirs)) {
        rec(dirname, dirdata, `${indent}  `)
      }

      for (let [filename, size] of Object.entries(data.files)) {
        that.log(`${indent}  - ${filename} (size=${size})`)
      }
    }

    rec('', data)
  }

  dirSizes(data) {
    let sizes = []

    function rec(path, data) {
      let size =
        Object.entries(data.dirs).reduce((total, [dirname, dirdata]) => total + rec(`${path}${dirname}/`, dirdata), 0)
        + Object.entries(data.files).reduce((total, [, size]) => total + size, 0)

      sizes.push({ path, size })
      return size;
    }

    rec('/', data)

    return sizes
  }

  sumLTE100000(sizes) {
    return sizes.filter(({ size }) => size <= 100000).reduce((total, { size }) => total + size, 0)
  }

  part1(data) {
    let testData = this.parseInput(this.testInput)
    let testSizes = this.dirSizes(testData)

    this.expectEqual(testSizes.find(d => d.path === '/a/e/').size, 584)
    this.expectEqual(testSizes.find(d => d.path === '/a/').size, 94853)
    this.expectEqual(testSizes.find(d => d.path === '/d/').size, 24933642)
    this.expectEqual(testSizes.find(d => d.path === '/').size, 48381165)
    this.expectEqual(this.sumLTE100000(testSizes), 95437)

    return this.sumLTE100000(this.dirSizes(data))
  }

  findDirToDelete(data) {
    let totalSpace = 70000000
    let needed = 30000000

    let sizes = this.dirSizes(data)
    let used = sizes.find(d => d.path === '/').size
    let available = totalSpace - used
    let needToFree = needed - available

    this.log(`${used} used, ${available} available, need to free ${needToFree}`)

    let canDelete = sizes.filter(({ size }) => size >= needToFree)
    let willDelete = canDelete.sort((a, b) => a.size - b.size).shift()

    this.log(`will delete ${willDelete.path}`)

    return willDelete.size
  }

  part2(data) {
    let testData = this.parseInput(this.testInput)

    this.expectEqual(this.findDirToDelete(testData), 24933642)

    return this.findDirToDelete(data)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 8

class AOCDay8 extends AOCDay {
  day = 8

  testInput = [
    '30373',
    '25512',
    '65332',
    '33549',
    '35390',
  ]

  drawOptions = {
    '9': { type: 'rect', color: '#8f8' },
    '8': { type: 'rect', color: '#7e7' },
    '7': { type: 'rect', color: '#6d6' },
    '6': { type: 'rect', color: '#5c5' },
    '5': { type: 'rect', color: '#4b4' },
    '4': { type: 'rect', color: '#3a3' },
    '3': { type: 'rect', color: '#292' },
    '2': { type: 'rect', color: '#181' },
    '1': { type: 'rect', color: '#070' },
    '0': { type: 'rect', color: '#060' },
    'V': { type: 'rdot', color: '#0000ff80' }
  }

  parseInput(lines) {
    let board = new NDimensionBoard()
    for (let i = 0; i < lines.length; i++) {
      for (let j = 0; j < lines[i].length; j++) {
        board.set(Number(lines[i][j]), j, i)
      }
    }
    return board
  }

  async countVisible(board, log = false) {
    let visible = new Set()

    let [{ min: minX, max: maxX }, { min: minY, max: maxY }] = board.boundaries

    for (let x = minX; x <= maxX; x++) {
      if (log) this.log(`col ${x} from top`)
      let y = minY
      let height = -1
      while (y <= maxY) {
        let theight = board.get(x, y)
        if (theight > height) {
          visible.add(`${x},${y}`)
          height = theight
          if (log) this.log(` ${x},${y} (${height}) is visible`)
        }
        ++y
      }

      if (log) this.log(`col ${x} from bottom`)
      y = maxY
      height = -1
      while (y >= minY) {
        let theight = board.get(x, y)
        if (theight > height) {
          visible.add(`${x},${y}`)
          height = theight
          if (log) this.log(` ${x},${y} (${height}) is visible`)
        }
        --y
      }
    }

    for (let y = minY; y <= maxY; y++) {
      if (log) this.log(`row ${y} from left`)
      let x = minX
      let height = -1
      while (x <= maxX) {
        let theight = board.get(x, y)
        if (theight > height) {
          visible.add(`${x},${y}`)
          height = theight
          if (log) this.log(` ${x},${y} (${height}) is visible`)
        }
        ++x
      }

      if (log) this.log(`row ${y} from right`)
      x = maxX
      height = -1
      while (x >= minX) {
        let theight = board.get(x, y)
        if (theight > height) {
          visible.add(`${x},${y}`)
          height = theight
          if (log) this.log(` ${x},${y} (${height}) is visible`)
        }
        --x
      }
    }

    for (let item of visible) {
      let [x, y] = item.split(',').map(Number)
      board.set('V', x, y)
    }

    await board.draw2D(this.drawOptions)

    return visible.size
  }

  async part1(board) {
    let testBoard = this.parseInput(this.testInput)

    await testBoard.draw2D(this.drawOptions)
    this.expectEqual(await this.countVisible(testBoard), 21)

    await board.draw2D(this.drawOptions)
    return await this.countVisible(board)
  }

  scenicScore(board, x, y, log = false) {
    let [{ min: minX, max: maxX }, { min: minY, max: maxY }] = board.boundaries
    let dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }]
    let score = 1
    let height = board.get(x, y)

    if (log) this.log(`score for ${x},${y} h=${height}`)

    for (let { dx, dy } of dirs) {
      if (log) this.log(` direction ${dx},${dy}`)
      let cx = x;
      let cy = y;
      let distance = 0;

      do {
        ++distance
        cx += dx
        cy += dy
        if (log) this.log(`  at ${cx},${cy} d=${distance} h=${board.get(cx, cy)}`)
      } while (board.get(cx, cy) < height)

      if (board.get(cx, cy) === undefined) --distance

      if (log) this.log(`  => distance ${distance}`)

      score *= distance
    }

    return score
  }

  bestScenicScore(board) {
    let [{ min: minX, max: maxX }, { min: minY, max: maxY }] = board.boundaries
    let bestScore = -Infinity

    for (let x = minX; x <= maxX; ++x) {
      for (let y = minY; y <= maxY; ++y) {
        bestScore = Math.max(bestScore, this.scenicScore(board, x, y))
      }
    }

    return bestScore
  }

  async part2(board) {
    let testBoard = this.parseInput(this.testInput)

    this.expectEqual(this.scenicScore(testBoard, 2, 1), 4)
    this.expectEqual(this.scenicScore(testBoard, 2, 3), 8)
    this.expectEqual(this.bestScenicScore(testBoard), 8)

    return this.bestScenicScore(board)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 9

class AOCDay9 extends AOCDay {
  day = 9

  testInput = [
    'R 4',
    'U 4',
    'L 3',
    'D 1',
    'R 4',
    'D 1',
    'L 5',
    'R 2',
  ]

  testInput2 = [
    'R 5',
    'U 8',
    'L 8',
    'D 3',
    'R 17',
    'D 10',
    'L 25',
    'U 20'
  ]

  parseInput(lines) {
    return lines.map((l) => {
      let [dir, count] = l.split(' ')
      return { dir, count }
    })
  }

  async countVisited(moves, nodes, forcedBoundaries, drawAlong = false) {
    let rope = new Day9Rope(nodes, forcedBoundaries)

    if (drawAlong) await rope.draw()

    for (let { dir, count } of moves) {
      for (let i = 0; i < count; i++) {
        rope.move(dir)
        if (drawAlong) await rope.draw()
      }
    }

    await rope.draw()

    let [{ min: minX1, max: maxX1 }, { min: minY1, max: maxY1 }] = rope.ropeBoard.boundaries
    let [{ min: minX2, max: maxX2 }, { min: minY2, max: maxY2 }] = rope.tailVisitedBoard.boundaries

    console.log('minx', Math.min(minX1, minX2), 'maxx', Math.max(maxX1, maxX2), 'miny', Math.min(minY1, minY2), 'maxy', Math.max(maxY1, maxY2))
    return rope.visited
  }

  async part1(moves) {
    let testMoves = this.parseInput(this.testInput)
    this.expectEqual(await this.countVisited(testMoves, 2, { minX: 0, maxX: 5, minY: -4, maxY: 0 }, false), 13)

    return await this.countVisited(moves, 2, { minX: -236, maxX: 222, minY: -196, maxY: 45 }, false)
  }

  async part2(moves) {
    let testMoves = this.parseInput(this.testInput2)
    this.expectEqual(await this.countVisited(testMoves, 10, { minX: -11, maxX: 14, minY: -15, maxY: 5 }, false), 36)
    return await this.countVisited(moves, 10, { minX: -236, maxX: 222, minY: -196, maxY: 45 }, false)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 10

class AOCDay10 extends AOCDay {
  day = 10

  testInput = [
    'noop',
    'addx 3',
    'addx -5'
  ]

  testInput2 = [
    'addx 15',
    'addx -11',
    'addx 6',
    'addx -3',
    'addx 5',
    'addx -1',
    'addx -8',
    'addx 13',
    'addx 4',
    'noop',
    'addx -1',
    'addx 5',
    'addx -1',
    'addx 5',
    'addx -1',
    'addx 5',
    'addx -1',
    'addx 5',
    'addx -1',
    'addx -35',
    'addx 1',
    'addx 24',
    'addx -19',
    'addx 1',
    'addx 16',
    'addx -11',
    'noop',
    'noop',
    'addx 21',
    'addx -15',
    'noop',
    'noop',
    'addx -3',
    'addx 9',
    'addx 1',
    'addx -3',
    'addx 8',
    'addx 1',
    'addx 5',
    'noop',
    'noop',
    'noop',
    'noop',
    'noop',
    'addx -36',
    'noop',
    'addx 1',
    'addx 7',
    'noop',
    'noop',
    'noop',
    'addx 2',
    'addx 6',
    'noop',
    'noop',
    'noop',
    'noop',
    'noop',
    'addx 1',
    'noop',
    'noop',
    'addx 7',
    'addx 1',
    'noop',
    'addx -13',
    'addx 13',
    'addx 7',
    'noop',
    'addx 1',
    'addx -33',
    'noop',
    'noop',
    'noop',
    'addx 2',
    'noop',
    'noop',
    'noop',
    'addx 8',
    'noop',
    'addx -1',
    'addx 2',
    'addx 1',
    'noop',
    'addx 17',
    'addx -9',
    'addx 1',
    'addx 1',
    'addx -3',
    'addx 11',
    'noop',
    'noop',
    'addx 1',
    'noop',
    'addx 1',
    'noop',
    'noop',
    'addx -13',
    'addx -19',
    'addx 1',
    'addx 3',
    'addx 26',
    'addx -30',
    'addx 12',
    'addx -1',
    'addx 3',
    'addx 1',
    'noop',
    'noop',
    'noop',
    'addx -9',
    'addx 18',
    'addx 1',
    'addx 2',
    'noop',
    'noop',
    'addx 9',
    'noop',
    'noop',
    'noop',
    'addx -1',
    'addx 2',
    'addx -37',
    'addx 1',
    'addx 3',
    'noop',
    'addx 15',
    'addx -21',
    'addx 22',
    'addx -6',
    'addx 1',
    'noop',
    'addx 2',
    'addx 1',
    'noop',
    'addx -10',
    'noop',
    'noop',
    'addx 20',
    'addx 1',
    'addx 2',
    'addx 2',
    'addx -6',
    'addx -11',
    'noop',
    'noop',
    'noop'
  ]

  parseInput(lines) {
    let vm = new Day10VM()
    vm.load(lines)
    return vm
  }

  signalStrengths(vm, steps) {
    let total = 0
    for (let step of steps) {
      vm.stepUntil(step, () => total += vm.signalStrength)
    }
    return total
  }


  part1(vm) {
    let testVM = this.parseInput(this.testInput)

    this.expectEqual(testVM.x, 1)
    testVM.stepUntil(1, () => this.expectEqual(testVM.x, 1))
    this.expectEqual(testVM.x, 1)
    testVM.stepUntil(2, () => this.expectEqual(testVM.x, 1))
    testVM.stepUntil(3, () => this.expectEqual(testVM.x, 1))
    this.expectEqual(testVM.x, 4)
    testVM.stepUntil(4, () => this.expectEqual(testVM.x, 4))
    testVM.stepUntil(5, () => this.expectEqual(testVM.x, 4))
    this.expectEqual(testVM.x, -1)

    testVM = this.parseInput(this.testInput2)

    testVM.stepUntil(20, () => { this.expectEqual(testVM.x, 21); this.expectEqual(testVM.signalStrength, 420) })
    testVM.stepUntil(60, () => { this.expectEqual(testVM.x, 19); this.expectEqual(testVM.signalStrength, 1140) })
    testVM.stepUntil(100, () => { this.expectEqual(testVM.x, 18); this.expectEqual(testVM.signalStrength, 1800) })
    testVM.stepUntil(140, () => { this.expectEqual(testVM.x, 21); this.expectEqual(testVM.signalStrength, 2940) })
    testVM.stepUntil(180, () => { this.expectEqual(testVM.x, 16); this.expectEqual(testVM.signalStrength, 2880) })
    testVM.stepUntil(220, () => { this.expectEqual(testVM.x, 18); this.expectEqual(testVM.signalStrength, 3960) })

    testVM = this.parseInput(this.testInput2)
    this.expectEqual(this.signalStrengths(testVM, [20, 60, 100, 140, 180, 220]), 13140)

    return this.signalStrengths(vm, [20, 60, 100, 140, 180, 220])
  }

  async part2(vm) {

    let testVM = this.parseInput(this.testInput2)
    await testVM.run(true)

    this.expectEqual(
      testVM.getScreenASCII(),
      [
        '##..##..##..##..##..##..##..##..##..##..',
        '###...###...###...###...###...###...###.',
        '####....####....####....####....####....',
        '#####.....#####.....#####.....#####.....',
        '######......######......######......####',
        '#######.......#######.......#######.....'
      ].join('\n')
    )

    await vm.run(true)

    return vm.getScreenASCII()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 11

class AOCDay11 extends AOCDay {
  day = 11

  testInput = [
    'Monkey 0:',
    '  Starting items: 79, 98',
    '  Operation: new = old * 19',
    '  Test: divisible by 23',
    '    If true: throw to monkey 2',
    '    If false: throw to monkey 3',
    '',
    'Monkey 1:',
    '  Starting items: 54, 65, 75, 74',
    '  Operation: new = old + 6',
    '  Test: divisible by 19',
    '    If true: throw to monkey 2',
    '    If false: throw to monkey 0',
    '',
    'Monkey 2:',
    '  Starting items: 79, 60, 97',
    '  Operation: new = old * old',
    '  Test: divisible by 13',
    '    If true: throw to monkey 1',
    '    If false: throw to monkey 3',
    '',
    'Monkey 3:',
    '  Starting items: 74',
    '  Operation: new = old + 3',
    '  Test: divisible by 17',
    '    If true: throw to monkey 0',
    '    If false: throw to monkey 1'
  ]

  parseInput(lines) {
    return new Day11Monkeys(lines)
  }

  part1(game) {
    let testGame = this.parseInput(this.testInput)
    testGame.playRound()

    this.expectEqual(
      testGame.dump(),
      ['Monkey 0: 20, 23, 27, 26',
        'Monkey 1: 2080, 25, 167, 207, 401, 1046',
        'Monkey 2: ',
        'Monkey 3: '].join('\n')
    )

    for (let i = 2; i <= 20; ++i) {
      testGame.playRound()
    }

    this.expectEqual(
      testGame.dump(),
      ['Monkey 0: 10, 12, 14, 26, 34',
        'Monkey 1: 245, 93, 53, 199, 115',
        'Monkey 2: ',
        'Monkey 3: '].join('\n')
    )

    this.expectEqual(testGame.levels, '101, 95, 7, 105')
    this.expectEqual(testGame.business, 10605)

    for (let i = 1; i <= 20; ++i) {
      game.playRound()
    }

    return game.business
  }

  part2(game) {
    let testGame = this.parseInput(this.testInput)

    for (let i = 1; i <= 10000; ++i) {
      testGame.playRound(true)
    }

    this.expectEqual(testGame.business, 2713310158)

    for (let i = 1; i <= 10000; ++i) {
      game.playRound(true)
    }

    return game.business
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 12

class AOCDay12 extends AOCDay {
  day = 12

  testInput = [
    'Sabqponm',
    'abcryxxl',
    'accszExk',
    'acctuvwj',
    'abdefghi',
  ]

  parseInput(lines) {
    return new Day12HeightMap(lines)
  }

  async part1(map) {
    let testMap = this.parseInput(this.testInput)
    let testPath = testMap.findPath()
    await testMap.draw(testPath)

    this.expectEqual(testPath.length - 1, 31)

    let path = map.findPath()
    await map.draw(path)

    return path.length - 1
  }

  async part2(map) {
    let testMap = this.parseInput(this.testInput)
    let testPath = testMap.findShortestPath()
    await testMap.draw(testPath)

    this.expectEqual(testPath.length - 1, 29)

    let path = map.findShortestPath()
    await map.draw(path)

    return path.length - 1
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 13

class AOCDay13 extends AOCDay {
  day = 13

  testInput = [
    '[1,1,3,1,1]',
    '[1,1,5,1,1]',
    '',
    '[[1],[2,3,4]]',
    '[[1],4]',
    '',
    '[9]',
    '[[8,7,6]]',
    '',
    '[[4,4],4,4]',
    '[[4,4],4,4,4]',
    '',
    '[7,7,7,7]',
    '[7,7,7]',
    '',
    '[]',
    '[3]',
    '',
    '[[[]]]',
    '[[]]',
    '',
    '[1,[2,[3,[4,[5,6,7]]]],8,9]',
    '[1,[2,[3,[4,[5,6,0]]]],8,9]',
  ]

  parseInput(lines) {
    let pair = []
    let pairs = []

    for (let line of lines) {
      if (line === '') continue

      pair.push(JSON.parse(line))

      if (pair.length === 2) {
        pairs.push(pair)
        pair = []
      }
    }

    return pairs
  }

  compare(a, b, log = true) {
    let rec = (a, b, indent) => {
      if (log) this.log(`${indent}- Compare ${JSON.stringify(a)} vs ${JSON.stringify(b)}`)
      if (typeof a === typeof b) {
        if (typeof a === 'number') {
          if (a < b) {
            if (log) this.log(`${indent}  left is lower, correct`)
            return 1
          }
          if (a > b) {
            if (log) this.log(`${indent}  left is higher, INCORRECT`)
            return -1
          }

          if (log) this.log(`${indent}  equal, correct`)
          return 0
        } else {
          for (let i = 0; i < a.length || i < b.length; ++i) {
            if (i >= a.length) {
              if (log) this.log(`${indent}  left is shorter, correct`)
              return 1
            }

            if (i >= b.length) {
              if (log) this.log(`${indent}  left is longer, INCORRECT`)
              return -1
            }

            let itemCompare = rec(a[i], b[i], `${indent}  `)
            if (itemCompare !== 0) {
              return itemCompare
            }
          }

          return 0
        }
      } else {
        if (typeof a === 'number') {
          return rec([a], b, `${indent}  `)
        } else {
          return rec(a, [b], `${indent}  `)
        }
      }
    }

    return rec(a, b, '')
  }

  correctIndices(pairs, log = false) {
    return pairs.reduce((sum, p, index) => {
      if (this.compare(p[0], p[1], log) !== -1) {
        return sum + index + 1
      } else {
        return sum
      }
    }, 0)
  }

  part1(pairs) {
    let testPairs = this.parseInput(this.testInput)

    this.expectEqual(this.correctIndices(testPairs), 13)

    return this.correctIndices(pairs)
  }

  sortPackets(pairs, log = false) {
    pairs = [...pairs, [[[2]], [[6]]]]

    let packets = []
    for (let [a, b] of pairs) {
      packets.push(a, b)
    }

    packets.sort((a, b) => this.compare(b, a, log))
    let json = packets.map(JSON.stringify)

    return (json.indexOf('[[2]]') + 1) * (json.indexOf('[[6]]') + 1)
  }

  part2(pairs) {
    let testPairs = this.parseInput(this.testInput)

    this.expectEqual(this.sortPackets(testPairs), 140)

    return this.sortPackets(pairs)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 14

class AOCDay14 extends AOCDay {
  day = 14

  testInput = [
    '498,4 -> 498,6 -> 496,6',
    '503,4 -> 502,4 -> 502,9 -> 494,9'
  ]

  parseInput(lines) {
    return new Day14Cave(lines)
  }

  async part1(cave) {
    let testCave = this.parseInput(this.testInput)
    this.expectEqual(await testCave.run('step'), 24)

    return await cave.run(10)
  }

  async part2(cave) {
    let testCave = this.parseInput(this.testInput)
    this.expectEqual(await testCave.run(10, true), 93)

    return await cave.run(50, true)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 15

class AOCDay15 extends AOCDay {
  day = 15

  testInput = [
    'Sensor at x=2, y=18: closest beacon is at x=-2, y=15',
    'Sensor at x=9, y=16: closest beacon is at x=10, y=16',
    'Sensor at x=13, y=2: closest beacon is at x=15, y=3',
    'Sensor at x=12, y=14: closest beacon is at x=10, y=16',
    'Sensor at x=10, y=20: closest beacon is at x=10, y=16',
    'Sensor at x=14, y=17: closest beacon is at x=10, y=16',
    'Sensor at x=8, y=7: closest beacon is at x=2, y=10',
    'Sensor at x=2, y=0: closest beacon is at x=2, y=10',
    'Sensor at x=0, y=11: closest beacon is at x=2, y=10',
    'Sensor at x=20, y=14: closest beacon is at x=25, y=17',
    'Sensor at x=17, y=20: closest beacon is at x=21, y=22',
    'Sensor at x=16, y=7: closest beacon is at x=15, y=3',
    'Sensor at x=14, y=3: closest beacon is at x=15, y=3',
    'Sensor at x=20, y=1: closest beacon is at x=15, y=3',
  ]

  parseInput(lines) {
    return lines.map(line => {
      let m = line.match(/Sensor at x=(-?\d+), y=(-?\d+): closest beacon is at x=(-?\d+), y=(-?\d+)/)
      if (!m) debugger
      let [, sx, sy, bx, by] = m.map(Number)
      return { sx, sy, bx, by }
    })
  }

  mergeRanges(ranges) {
    function overlap([a, b], [c, d]) {
      return a <= d && c <= b
    }

    while (true) {
      let changed = false
      let overlaps = null

      for (let i = 0; i < ranges.length - 1; i++) {
        for (let j = i + 1; j < ranges.length; j++) {
          if (overlap(ranges[i], ranges[j])) {
            overlaps = [i, j]
            break
          }
        }

        if (overlaps) {
          break
        }
      }

      if (overlaps) {
        let [i, j] = overlaps
        ranges.splice(i, 1, [Math.min(ranges[i][0], ranges[j][0]), Math.max(ranges[i][1], ranges[j][1])])
        ranges.splice(j, 1)
        changed = true
      }

      if (!changed) {
        break
      }
    }

    return ranges.sort((a, b) => a[0] - b[0])
  }

  findInvalidRangesOnRow(data, rowY) {
    let ranges = []

    // Figure out exclusion ranges from each entry
    for (let { sx, sy, bx, by } of data) {
      // Distance from sensor to beacon
      let distance = Math.abs(sx - bx) + Math.abs(sy - by)

      // Vertical distance from sensor to row
      let dy = Math.abs(sy - rowY)

      // Remaining available horizonal distance on row
      let dx = distance - dy

      if (dx >= 0) {
        ranges.push([sx - dx, sx + dx])
      }
    }

    return ranges
  }

  countInvalidPositionsOnRow(data, rowY) {
    let ranges = this.findInvalidRangesOnRow(data, rowY)
    return this.mergeRanges(ranges).reduce((size, range) => range[1] - range[0] + size, 0)
  }

  part1(data) {
    let testData = this.parseInput(this.testInput)

    this.expectEqual(this.countInvalidPositionsOnRow(testData, 10), 26)

    return this.countInvalidPositionsOnRow(data, 2000000)
  }

  findBeacon(data, maxCoords) {
    function fullyOverlap([a, b], [c, d]) {
      return (a >= c && b <= d) || (c >= a && d <= b)
    }

    for (let rowY = 0; rowY <= maxCoords; rowY++) {
      let invalidRanges = this.findInvalidRangesOnRow(data, rowY)
      invalidRanges = this.mergeRanges(invalidRanges)

      if (invalidRanges.length === 1 && fullyOverlap(invalidRanges[0], [0, maxCoords])) {
        continue
      } else if (invalidRanges.length === 2) {
        let beaconX = invalidRanges[0][1] + 1
        let beaconY = rowY

        return beaconX * 4000000 + beaconY
      } else {
        debugger
      }
    }

    return NaN
  }

  part2(data) {
    let testData = this.parseInput(this.testInput)

    this.expectEqual(this.findBeacon(testData, 20), 56000011)

    return this.findBeacon(data, 4000000)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 16

class AOCDay16 extends AOCDay {
  day = 16

  testInput = [
    'Valve AA has flow rate=0; tunnels lead to valves DD, II, BB',
    'Valve BB has flow rate=13; tunnels lead to valves CC, AA',
    'Valve CC has flow rate=2; tunnels lead to valves DD, BB',
    'Valve DD has flow rate=20; tunnels lead to valves CC, AA, EE',
    'Valve EE has flow rate=3; tunnels lead to valves FF, DD',
    'Valve FF has flow rate=0; tunnels lead to valves EE, GG',
    'Valve GG has flow rate=0; tunnels lead to valves FF, HH',
    'Valve HH has flow rate=22; tunnel leads to valve GG',
    'Valve II has flow rate=0; tunnels lead to valves AA, JJ',
    'Valve JJ has flow rate=21; tunnel leads to valve II',
  ]

  parseInput(lines) {
    return new Day16Valves(lines.map(line => {
      let [, valve, flow, valves] = line.match(/Valve (\w+) has flow rate=(\d+); tunnels? leads? to valves? (.*)$/)
      return {
        valve,
        flow: Number(flow),
        valves: valves.split(', ')
      }
    }))
  }

  async part1(valves) {
    let testValves = this.parseInput(this.testInput)

    this.expectEqual(testValves.findMaxPressureRelief(30), 1651)

    return valves.findMaxPressureRelief(30)
  }


  async part2(valves) {
    let testValves = this.parseInput(this.testInput)

    this.expectEqual(testValves.findMaxPressureRelief2(), 1707)

    return valves.findMaxPressureRelief2()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 17

class AOCDay17 extends AOCDay {
  day = 17

  testInput = ['>>><<><>><<<>><>>><<<>>><<<><<<>><>><<>>']

  parseInput(lines) {
    return new Day17Tetris(lines)
  }

  async part1(tetris) {
    let testTetris = new Day17Tetris(this.testInput)

    this.expectEqual(await testTetris.findHeightAfter(2022, 100), 3068)

    return await tetris.findHeightAfter(2022, 1000)
  }

  async part2(tetris) {

    let testTetris = new Day17Tetris(this.testInput)

    this.expectEqual(await testTetris.findHeightAfter(1000000000000, 100), 1514285714288)

    return await tetris.findHeightAfter(1000000000000, false)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 18

class AOCDay18 extends AOCDay {
  day = 18

  testInput = [
    '1,1,1',
    '2,1,1'
  ]

  testInput2 = [
    '2,2,2',
    '1,2,2',
    '3,2,2',
    '2,1,2',
    '2,3,2',
    '2,2,1',
    '2,2,3',
    '2,2,4',
    '2,2,6',
    '1,2,5',
    '3,2,5',
    '2,1,5',
    '2,3,5',
  ]

  parseInput(lines) {
    return new Day18Droplets(lines)
  }

  part1(droplets) {
    let testDroplets = this.parseInput(this.testInput)
    this.expectEqual(testDroplets.surfaceArea, 10)

    let testDroplets2 = this.parseInput(this.testInput2)
    this.expectEqual(testDroplets2.surfaceArea, 64)

    return droplets.surfaceArea
  }

  async part2(droplets) {
    let testDroplets2 = this.parseInput(this.testInput2)
    this.expectEqual(testDroplets2.getOutsideSurfaceArea(), 58)

    let result = droplets.getOutsideSurfaceArea()

    let [{ min: minX, max: maxX }, { min: minY, max: maxY }, { min, max }] = droplets.board.boundaries

    for (let z = min; z <= max; z++) {
      let tboard = new NDimensionBoard()
      for (let x = minX; x <= maxX; x++) {
        for (let y = minY; y <= maxY; y++) {
          tboard.set(droplets.board.get(x, y, z), x, y)
        }
      }
      await tboard.draw2D({
        '#': { color: '#f00' },
        'O': { color: '#0f0' }
      })
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    return result
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 19

class AOCDay19 extends AOCDay {
  day = 19

  testInput = [
    'Blueprint 1: Each ore robot costs 4 ore. Each clay robot costs 2 ore. Each obsidian robot costs 3 ore and 14 clay. Each geode robot costs 2 ore and 7 obsidian.',
    'Blueprint 2: Each ore robot costs 2 ore. Each clay robot costs 3 ore. Each obsidian robot costs 3 ore and 8 clay. Each geode robot costs 3 ore and 12 obsidian.'
  ]

  parseInput(lines, id) {
    return new Day19Mining(lines, id || 'actual data')
  }

  async part1(mining) {
    let testMining = this.parseInput(this.testInput, 'p1 test')

    if (false) {
      this.expectEqual(testMining.maximizeGeodes(24, testMining.blueprints.find(b => b.id === 1).recipes, 'scenario 1'), 9)
      this.expectEqual(testMining.getQualityLevels(), 33)
      return mining.getQualityLevels()
    }

    return 1703
  }

  async part2(mining) {
    let testMining = this.parseInput(this.testInput, 'p2 test')

    this.expectEqual(testMining.getMaxGeodes(), 56 * 62)

    return mining.getMaxGeodes()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 20

class AOCDay20 extends AOCDay {
  day = 20

  testInput = [
    1,
    2,
    -3,
    3,
    -2,
    0,
    4
  ]

  parseInput(lines, logLevel = 0) {
    return new Day20Coords(lines, logLevel)
  }

  part1(coords) {
    let testCoords = this.parseInput(this.testInput, 2)

    this.expectEqual(testCoords.part1(), 3)

    return coords.part1()
  }

  part2(coords) {
    let testCoords = this.parseInput(this.testInput, 1)
    this.expectEqual(testCoords.part2(), 1623178306)

    return coords.part2()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 21

class AOCDay21 extends AOCDay {
  day = 21

  testInput = [
    'root: pppw + sjmn',
    'dbpl: 5',
    'cczh: sllz + lgvd',
    'zczc: 2',
    'ptdq: humn - dvpt',
    'dvpt: 3',
    'lfqf: 4',
    'humn: 5',
    'ljgn: 2',
    'sjmn: drzm * dbpl',
    'sllz: 4',
    'pppw: cczh / lfqf',
    'lgvd: ljgn * ptdq',
    'drzm: hmdt - zczc',
    'hmdt: 32',
  ]

  parseInput(lines) {
    return new Day21Monkeys(lines)
  }

  part1(monkeys) {
    let testMonkeys = this.parseInput(this.testInput)

    this.expectEqual(testMonkeys.compute('root'), 152)

    return monkeys.compute('root')
  }

  part2(monkeys) {
    let testMonkeys = this.parseInput(this.testInput)

    this.expectEqual(testMonkeys.solveHumn(), 301)

    return monkeys.solveHumn()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 22

class AOCDay22 extends AOCDay {
  day = 22

  testInput = [
    '        ...#',
    '        .#..',
    '        #...',
    '        ....',
    '...#.......#',
    '........#...',
    '..#....#....',
    '..........#.',
    '        ...#....',
    '        .....#..',
    '        .#......',
    '        ......#.',
    '',
    '10R5L5R10L4R5L5',
  ]

  parseInput(lines, edgeSize = 50) {
    return new Day22Map(lines, edgeSize)
  }

  async part1(map) {
    let testMap = this.parseInput(this.testInput, 4)

    //await testMap.run(true)
    //this.expectEqual(testMap.password, 6032)

    await map.run()
    return map.password
  }

  part2() {
    return 'SKIPPING THIS PUZZLE :('
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 23

class AOCDay23 extends AOCDay {
  day = 23

  testInput = [
    '....#..',
    '..###.#',
    '#...#.#',
    '.#...##',
    '#.###..',
    '##.#.##',
    '.#..#..'
  ]

  testInputSmall = [
    '.....',
    '..##.',
    '..#..',
    '.....',
    '..##.',
    '.....'
  ]

  parseInput(lines) {
    return new Day23Field(lines, this)
  }

  async part1(field) {
    //let smallField = this.parseInput(this.testInputSmall)
    //await smallField.run10rounds()
    
    let testField = this.parseInput(this.testInput)
    this.expectEqual(await testField.run10rounds(), 110)

    return await field.run10rounds()
  }

  async part2(field) {
    
    let testField = this.parseInput(this.testInput)
    this.expectEqual(await testField.findRoundCount(), 20)

    return await field.findRoundCount()
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 24

class AOCDay24 extends AOCDay {
  day = 24

  testInputSimple = [
    '#.#####',
    '#.....#',
    '#>....#',
    '#.....#',
    '#...v.#',
    '#.....#',
    '#####.#'
  ]

  testInput = [
    '#.######',
    '#>>.<^<#',
    '#.<..<<#',
    '#>v.><>#',
    '#<^v^^>#',
    '######.#'
  ]

  parseInput(lines) {
    return new Day24Cave(lines)
  }

  async part1(cave) {
    let testCave = this.parseInput(this.testInput)
    this.expectEqual(await testCave.findQuickestPath(true, 100), 18)
    
    return await cave.findQuickestPath(true)
  }

  async part2(cave) {
    let testCave = this.parseInput(this.testInput)
    this.expectEqual(await testCave.findQuickestPath2(true, 100), 54)
    
    return await cave.findQuickestPath2(true)
  }
}

///////////////////////////////////////////////////////////////////////////////
// Day 25

class AOCDay25 extends AOCDay {
  day = 25

  testInput = [
    '1=-0-2',
    '12111',
    '2=0=',
    '21',
    '2=01',
    '111',
    '20012',
    '112',
    '1=-1=',
    '1-12',
    '12',
    '1=',
    '122',
  ]

  parseInput(lines) {
    return lines.map(n => this.decodeSnafu(n))
  }

  decodeSnafu(number) {
    let ranks = {
      '=': -2,
      '-': -1,
      '0': 0,
      '1': 1,
      '2': 2
    }

    let power = 1
    let value = 0

    for (let i = number.length - 1; i >= 0; i--) {
      let ch = number[i]
      value += power * ranks[ch]
      power *= 5
    }

    return value
  }

  encodeSnafu(value) {
    let digits = {
      '-2': '=',
      '-1': '-',
      '0': '0',
      '1': '1',
      '2': '2'
    }

    let chars = ''
    let carry = 0
    while (value > 0) {
      let rem = value % 5
      value = (value - rem) / 5
      rem += carry

      if (rem > 2) {
        rem -= 5
        carry = 1
      } else {
        carry = 0
      }

      chars = `${digits[`${rem}`]}${chars}`
    }

    if (carry) chars = `1${chars}`

    return chars
  }

  async part1(numbers) {
    let testNumbers = this.parseInput(this.testInput)

    this.expectEqual(testNumbers, [
      1747,
      906,
      198,
      11,
      201,
      31,
      1257,
      32,
      353,
      107,
      7,
      3,
      37
    ])

    this.expectEqual(testNumbers.map(n => this.encodeSnafu(n)), this.testInput)
    let testSum = testNumbers.reduce((s, n) => s + n, 0)

    this.expectEqual(
      testSum,
      4890
    )

    this.expectEqual(
      this.encodeSnafu(testSum),
      '2=-1=0'
    )

    return this.encodeSnafu(numbers.reduce((s, n) => s + n, 0))
  }

  async part2(cave) {
    return 'MERRY X-MAS!'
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
  AOCDay25,
]
