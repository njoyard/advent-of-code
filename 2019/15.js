INTCODE = {
  instrs: {
    1:  { name: 'ADD', len: 3, dump: (i, o) => `ADD ${i(1)} + ${i(2)} -> ${o(3)}`, exec: async(c) => c.set(3, c.get(1) + c.get(2)) },
    2:  { name: 'MUL', len: 3, dump: (i, o) => `MUL ${i(1)} * ${i(2)} -> ${o(3)}`, exec: async(c) => c.set(3, c.get(1) * c.get(2)) },
    3:  { name: 'IN',  len: 1, dump: (i, o) => `IN -> ${o(1)}`,                    exec: async(c) => c.set(1, await c.input()) },
    4:  { name: 'OUT', len: 1, dump: (i, o) => `OUT <- ${i(1)}`,                   exec: async(c) => await c.output(c.get(1)) },
    5:  { name: 'JNZ', len: 2, dump: (i, o) => `JNZ ${i(1)} to ${i(2)}`,           exec: async(c) => { if (c.get(1) !== 0) { c.jump(c.get(2)) } } },
    6:  { name: 'JZ',  len: 2, dump: (i, o) => `JZ ${i(1)} to ${i(2)}`,            exec: async(c) => { if (c.get(1) === 0) { c.jump(c.get(2)) } } },
    7:  { name: 'LT',  len: 3, dump: (i, o) => `LT ${i(1)} < ${i(2)} -> ${o(3)}`,  exec: async(c) => c.set(3, c.get(1) < c.get(2) ? 1 : 0) },
    8:  { name: 'EQ',  len: 3, dump: (i, o) => `EQ ${i(1)} = ${i(2)} -> ${o(3)}`,  exec: async(c) => c.set(3, c.get(1) === c.get(2) ? 1 : 0) },
    9:  { name: 'SRB', len: 1, dump: (i, o) => `SRB rb+${i(1)} -> rb`,             exec: async(c) => c.srb(c.get(1)) },
    99: { name: 'HLT', len: 0, dump: (i, o) => `HALT`,                             exec: async(c) => c.halt() }
  },

  postdump: [
    [/^JZ (\d+) to (.*)$/, (_, p1, p2) => Number(p1) ? 'NOP' : `J ${p2}`],
    [/^JNZ (\d+) to (.*)$/, (_, p1, p2) => Number(p1) ? `J ${p2}` : 'NOP']
  ],

  dump(program) {
    let ip = 0
    let dump = []
    while(ip < program.length) {
      let op = program[ip];
      let opcode = op % 100
      let opmodes = [...`000${Math.floor(op / 100)}`].reverse().map(Number)
      let opdef = INTCODE.instrs[opcode]
  
      if (!opdef) {
        dump.push([ip, op, 'DATA?'])
        ip++
        continue
      }

      let rawParams = [...Array(opdef.len).keys()].map(index => program[ip + 1 + index])
  
      let i = (index) => {
        let opmode = opmodes[index - 1]
        let raw = rawParams[index - 1]
  
        if (opmode === 1) {
          // direct
          return `${raw}`
        } else if (opmode === 2) {
          // relative
          raw = raw >= 0 ? `+${raw}` : `${raw}`
          return `@(rb${raw})`
        } else {
          // absolute
          return `@${raw}`
        }
      }
  
      let o = (index) => {
        let opmode = opmodes[index - 1]
        let raw = rawParams[index - 1]
  
        if (opmode === 1) {
          return `<INVALID>`
        } else if (opmode === 2) {
          raw = raw >= 0 ? `+${raw}` : `${raw}`
          return `@(rb${raw})`
        } else {
          return `@${raw}`
        }
      }

      dump.push([ip, op, opdef.dump(i, o)])

      for (let l = 1; l < opdef.len + 1; l++) {
        dump.push([ip+l, program[ip+l], '-'])
      }

      ip += opdef.len + 1
    }

    return dump.map(([ip, op, line]) => {
      let idx = `      @${ip}`
      let raw = `                ${op}`

      for (let [rx, repl] of INTCODE.postdump) {
        line = line.replace(rx, repl)
      }

      return `${idx.substr(idx.length - 6)} ${raw.substr(raw.length - 16)} ${line}`
    })
  },

  async run(program, getInput, setOutput, logLevel = 0, computerID = 'main') {
    function log(level, message) {
      if (level <= logLevel) {
        console.log(`[Computer#${computerID}] ${message}`)
      }
    }
  
    let output
    let computer = {
      ip: 0,
      rb: 0,
      jumped: false,
      halted: false,
  
      srb(delta) {
        log(1, `  * rb += ${delta} => ${computer.rb + delta}`)
        computer.rb += delta
      },
  
      jump(addr) {
        log(1, `  * jump to ${addr}`)
        computer.ip = addr
        computer.jumped = true
      },
  
      halt() {
        log(1, `  * halting`)
        computer.halted = true
      },
  
      exc(what) {
        log(0, `at ${computer.ip}: ${what}`)
        throw new Error(what)
      },
  
      async input() { 
        log(1, `  * awaiting input`)
        let ret = await getInput()
        log(1, `  * got ${ret}`)
        return ret
      },
  
      async output(value) {
        log(1, `  * outputting ${value}`)
        if (setOutput) {
          await setOutput(value)
        } else {
          output = value
        }
      }
    }
  
    while (true) {
      let op = program[computer.ip];
      let opcode = op % 100
      let opmodes = [...`000${Math.floor(op / 100)}`].reverse().map(Number)
      let opdef = INTCODE.instrs[opcode]
  
      if (!opdef) {
        computer.exc(`invalid opcode ${opcode}`)
      }
  
      if (!opdef.halt && !setOutput && output !== undefined && output !== 0) {
        computer.exc(`non-zero output ${output}`)
      }
  
      let rawParams = [...Array(opdef.len).keys()].map(index => program[computer.ip + 1 + index])
  
      log(2, `at ${computer.ip}: opcode ${opdef.name} (${op}${opdef.len ? ': ' + rawParams.join(', ') : ''})`)
  
      computer.get = (index) => {
        let opmode = opmodes[index - 1]
        let raw = rawParams[index - 1]
        let value
  
        if (opmode === 1) {
          // direct
          value = raw
          log(2, `get #${index}: direct ${value}`)
        } else if (opmode === 2) {
          // relative
          value = program[computer.rb + raw]
          log(2, `get #${index}: relative *(${computer.rb}+${raw}) = ${value}`)
        } else {
          // absolute
          value = program[raw]
          log(2, `get #${index}: absolute *(${raw}) = ${value}`)
        }
  
        return value
      }
  
      computer.set = (index, value) => {
        let opmode = opmodes[index - 1]
        let raw = rawParams[index - 1]
        let addr
  
        if (opmode === 1) {
          computer.exc(`cannot write to #${index} with direct mode`)
        } else if (opmode === 2) {
          addr = computer.rb + raw
          log(2, `set #${index} = ${value}: relative ${computer.rb}+${raw} = ${value}`)
        } else {
          addr = raw
          log(2, `set #${index} = ${value}: absolute ${value}`)
        }
  
        program[addr] = value
      }
  
      await opdef.exec(computer)
  
      if (computer.halted) {
        break;
      }
  
      if (!computer.jumped) {
        computer.ip += opdef.len + 1
      }
  
      computer.jumped = false
    }
  
    if (!setOutput) {
      return output
    }
  }
};

VIZ = {
  queue: [],

  init(options = {}) {
    if (!this.ctx) {
      options = Object.assign({
        size: 600,
        scale: 4,
        center: true,
        maxfps: 24,
        immediate: true
      }, options)
  
      if (!options.width) {
        options.width = options.size
      }
      if (!options.height) {
        options.height = options.size
      }
      if (options.center === true) {
        options.center = [options.width / 2, options.height / 2]
      } else if (!options.center) {
        options.center = [0, 0]
      }
  
      Object.assign(this, options)

      let canvas = document.createElement('canvas')
      canvas.setAttribute('width', this.size)
      canvas.setAttribute('height', this.size)
      canvas.setAttribute('style', 'position: absolute; top: 1px; left: 1px; z-index: 1000;')
      canvas.addEventListener('click', function() {
        document.body.removeChild(canvas)
      })
      document.body.appendChild(canvas)
      this.ctx = canvas.getContext('2d')

      this.clear()
    }
  },

  enqueue(task) {
    this.init()

    let {immediate, queue} = this
    if (immediate) {
      task();
    } else {
      queue.push(task)
    }
  },

  frame() {
    let viz = this
    let {queue, maxfps}= viz
    let framelen = 1000/maxfps
    
    let frameTasks = [...queue]
    queue.splice(0, queue.length)

    return new Promise(resolve => {
      requestAnimationFrame(() => {
        let wait = Math.max(0, framelen - (Date.now() - (viz.lastframe || 0)))

        setTimeout(() => {
          let task
          while (task = frameTasks.shift()) {
            task()
          }

          viz.lastframe = Date.now()
          resolve()
        }, wait)
      })
    })
  },

  clear() {
    return this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, size, size)
    })
  },

  levelPoint(x, y, level, maxLevel = 10) {
    let color = `hsl(${360 * level/maxLevel}, 100%, 50%)`
    return this.pointAt(x, y, color || 'white')
  },

  pointAt(x, y, color) {
    return this.enqueue(() => {
      let {size, scale, ctx, center: [cx, cy]} = this

      ctx.fillStyle = color
      ctx.fillRect(cx + x*scale, cy + y*scale, scale, scale);
    })
  },

  text(x, y, text, color = 'white', mode = 'source-over') {
    return this.enqueue(() => {
      let {size, scale, ctx, center: [cx, cy] } = this

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillText(text, cx + x*scale, cy + y*scale);
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  vtext(x, y) {
    let prevText = ''
    let prevColor = ''
    let viz = this

    return {
      draw(text, color = 'white') {
        viz.text(x, y, prevText, prevColor, 'difference')
        viz.text(x, y, text, color)
        prevColor = color
        prevText = text
      }
    }
  },

  rect(x, y, w, h, color, mode = 'source-over') {
    return this.enqueue(() => {
      let {size, scale, ctx, center:[cx, cy]} = this

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillRect(cx + x*scale, cy + y*scale, w * scale, h * scale)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invert() {
    return this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'difference'
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invertRect(x, y, w, h) {
    return this.rect(x, y, w, h, 'white', 'difference')
  },

  getPixels() {
    let {ctx, size} = this
    return ctx.getImageData(0, 0, size, size).data
  }
};


function move(x, y, dir) {
  switch(dir) {
    case 1: //north
      return [x, y-1];
    case 2: //south
      return [x, y+1];
    case 3: //east
      return [x+1, y];
    case 4: //west
      return [x-1, y]
    default:
      throw `Incorrect direction for move: ${dir}`
  }
}

function turnLeft(dir) {
  switch(dir) {
    case 1: //north
      return 4
    case 2: //south
      return 3
    case 3: //east
      return 1
    case 4: //west
      return 2
    default:
      throw `Incorrect direction for left turn: ${dir}`
  }
}

function turnRight(dir) {
  switch(dir) {
    case 1: //north
      return 3
    case 2: //south
      return 4
    case 3: //east
      return 2
    case 4: //west
      return 1
    default:
      throw `Incorrect direction for right turn: ${dir}`
  }
}

(async function() {
  let input = await (await fetch('https://adventofcode.com/2019/day/15/input')).text()
  let program = input.split(',').map(Number)

  VIZ.init({
    scale: 16,
    center: true,
    size: 800,
    immediate: true
  })

  let x = 0
  let y = 0
  let oxygenX = null
  let oxygenY = null
  let direction = 1

  let path = ["0,0"]
  let map = new Set(path)

  let colors = {
    droid: 'orange',
    wall: '#444444',
    path: 'white',
    visited: '#888888',
    oxygen: '#8888ff'
  }

  VIZ.pointAt(x, y, colors.droid)
  await VIZ.frame()

  try {
    await INTCODE.run(
      program.slice(),
      // input
      async() => direction,
      // output
      async(state) => {
        if (state === 0) { // hit a wall
          // Paint the wall
          VIZ.pointAt(...move(x, y, direction), colors.wall)
          await VIZ.frame()
          // Turn left
          direction = turnLeft(direction)
        } else { // moved
          let [newX, newY] = move(x, y, direction)

          if (state === 2) {
            if (oxygenX === null) { 
              console.log(`Oxygen found at ${newX},${newY}`)
              console.log(`Path to here is ${path.length} long`)
  
              oxygenX = newX
              oxygenY = newY
            }

            VIZ.pointAt(newX, newY, colors.oxygen)
          } else {
            if (newX !== oxygenX || newY !== oxygenY) {
              VIZ.pointAt(newX, newY, colors.droid)
            }
          }

          // draw path at previous position
          if (x !== oxygenX || y !== oxygenY) {
            VIZ.pointAt(x, y, colors.path)
          }

          x = newX
          y = newY
          
          let pos = `${x},${y}`
          let posIndex = path.indexOf(pos)
          if (posIndex !== -1) {
            // We've been there already, remove the path we've done since then
            for (let prev of path.slice(posIndex + 1)) {
              let [px, py] = prev.split(',').map(Number)
              if (px !== oxygenX || py !== oxygenY) {
                VIZ.pointAt(px, py, colors.visited)
              }
            }
            path.splice(posIndex + 1)
          } else {
            path.push(pos)
          }

          // Add current location to the map
          map.add(pos)

          await VIZ.frame()

          // Turn right
          direction = turnRight(direction)

          if (path.length === 1 && path[0] === "0,0") {
            throw "Exploration finished"
          }
        }
      }
    )
  } catch(e) {
    console.log(e)

    // Initialize places with oxygen and remove them from map
    let oxygenPointers = [[oxygenX, oxygenY]]
    let elapsed = 0
    map.delete(`${oxygenX},${oxygenY}`)

    // Loop while there are places without air on the map
    while (map.size) {
      let pointers = [...oxygenPointers]
      oxygenPointers = []

      // Try to propagate from each pointer in all directions
      for (let [px, py] of pointers) {
        for (let [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          let key = `${px+dx},${py+dy}`

          // If place has no air, fill it and generate a new pointer from there
          if (map.has(key)) {
            VIZ.levelPoint(px+dx, py+dy, elapsed, 400)
            map.delete(key)
            oxygenPointers.push([px+dx, py+dy])
          }
        }
      }

      await VIZ.frame()
      elapsed++
    }

    console.log(`Fully breathable after ${elapsed} minutes`)
  }
}())
