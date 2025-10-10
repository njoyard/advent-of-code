// Day-Specific Classes

class Day18Trench {
  dirs = {
    'U': [0, -1],
    'D': [0, 1],
    'L': [-1, 0],
    'R': [1, 0]
  }

  constructor(instructions) {
    this.instructions = instructions
  }

  dig(instructions, log) {
    let x = 0
    let y = 0

    class Board {
      constructor() {
        this.list = []
      }

      put(rowset) {
        let rowsets = [rowset]

        while (rowsets.length) {
          let next = rowsets.shift()
          
          let firstIntersect = this.list.findIndex(
            (rs) => Math.max(rs.from, next.from) <= Math.min(rs.to, next.to)
          )
          
          if (firstIntersect === -1) {
            // No intersection, insert next in the correct place
            let firstAfter = this.list.findIndex(
              (rs) => rs.from > next.to
            )

            if (firstAfter === -1) {
              this.list.push(next)
            } else {
              this.list.splice(firstAfter, 0, next)
            }
          } else {
            let existing = this.list[firstIntersect]
            let split = []
            
            if (next.from < existing.from) {
              // Next starts before existing, push a before part of next
              split.push(new RowSet(next.from, existing.from - 1, next.boundaries))
            }

            if (existing.from < next.from) {
              // Existing starts before next, push a before part of existing
              split.push(new RowSet(existing.from, next.from - 1, existing.boundaries))
            }

            // Overlapping part
            let overlapping = new RowSet(
              Math.max(next.from, existing.from),
              Math.min(next.to, existing.to),
              existing.boundaries
            )

            for (let b of next.boundaries) {
              overlapping.put(b)
            }

            split.push(overlapping)

            if (existing.to > next.to) {
              // Existing ends after next, push an after part of existing
              split.push(new RowSet(next.to + 1, existing.to, existing.boundaries))
            }

            if (next.to > existing.to) {
              // Next ends after existing, repeat the process with the remaining part
              rowsets.push(new RowSet(existing.to + 1, next.to, next.boundaries))
            }

            // Replace the first intersecting rowset with spit result
            this.list.splice(firstIntersect, 1, ...split)
          }
        }
      }

      get() {
        return this.list.shift()
      }

      get size() {
        return this.list.length
      }

      toString() {
        return this.list.map(rs => `${rs}`).join('\n')
      }
    }

    class RowSet {
      constructor(y, ey, boundaries = []) {
        this.from = Math.min(y, ey)
        this.to = Math.max(y, ey)
        this.boundaries = [...boundaries]
      }

      get span() {
        return this.to - this.from + 1
      }

      put(boundary) {
        let index = this.boundaries.findIndex(b => {
          if (b.at === boundary.at) return b instanceof HBoundary 
          if (b.at > boundary.at) return true
          return false
        })

        if (index === -1) this.boundaries.push(boundary)
        else this.boundaries.splice(index, 0, boundary)
      }

      get() {
        return this.boundaries.shift()
      }

      peek() {
        return this.boundaries[0]
      }

      get size() {
        return this.boundaries.length
      }

      toString() {
        return `[y = ${this.from} → ${this.to}] ` + this.boundaries.map(b => `${b}`).join(' ')
      }
    }

    class HBoundary {
      constructor(dir, x, ex) {
        this.dir = dir
        this.start = Math.min(x, ex)
        this.end = Math.max(x, ex)
      }

      get at() {
        return this.start
      }

      get span() {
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

      get at() {
        return this.x
      }

      toString() {
        return `${this.x}${this.dir === 'U' ? '↑' : '↓'}`
      }
    }

    let board = new Board()

    for (let { d, n } of instructions) {
      let [dx, dy] = this.dirs[d]

      let ex = x + n * dx
      let ey = y + n * dy

      let boundary = y === ey
        ? new HBoundary(d, x, ex)
        : new VBoundary(d, x)

      let rs = new RowSet(y, ey, [boundary])

      board.put(rs)

      x = ex
      y = ey
    }

    if (log) {
      log('------- Final  Board -------')
      log(board.toString())
      log('------ Computing Size ------')
    }

    let total = 0
    while (board.size) {
      let rs = board.get()
      let size = 0
      let inside = false
      let prev = null

      if (log) log(`${rs} (${rs.span} rows)`)

      while (rs.size) {
        let next = rs.get()

        if (rs.peek() instanceof HBoundary) {
          let start = next
          let segment = rs.get()
          let end = rs.get()

          size += segment.span

          let intiles = ''
          if (inside) {
            intiles = ` + ${start.at - prev.at - 1} inside`
            size += start.at - prev.at - 1
          }

          let switchinfo = ''
          if (log && start.dir === end.dir) {
            switchinfo = `switch to ${inside ? 'outside' : 'inside'}, `
          }

          if (log) log(`  segment ${start} ${segment} ${end} (${inside ? 'was inside' : 'was outside'}): ${switchinfo}add ${segment.span}${intiles}`)

          if (start.dir === end.dir) {
            inside = !inside
          }

          prev = end
        } else {
          if (inside) {
            if (log) log(`  boundary ${next} (was inside): switch to outside, add ${next.at - prev.at}`)
            size += next.at - prev.at
          } else {
            if (log) log(`  boundary ${next} (was outside): switch to inside, add 1`)
            size++
          }

          inside = !inside
          prev = next
        }

      }

      total += size * rs.span
    }

    return total
  }

  digPart1(log) {
    return this.dig(this.instructions.map(i => ({ d: i.d, n: i.n })), log)
  }

  digPart2(log) {
    return this.dig(this.instructions.map(i => ({ d: i.swapd, n: i.swapn })), log)
  }
}