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

  levelPoint(x, y, level, maxLevel = 10, type = 'rect') {
    let color = `hsl(${360 * level/maxLevel}, 100%, 50%)`
    return this.pointAt(x, y, color, type)
  },

  pointAt(x, y, color, type = 'rect') {
    return this.enqueue(() => {
      let {scale, ctx, center: [cx, cy]} = this

      ctx.fillStyle = color

      if (type === 'rect') {
        ctx.fillRect(cx + x*scale, cy + y*scale, scale, scale);
      } else if (type.startsWith('arrow-')) {
        let dir = type.substr(6, 1)

        ctx.translate(cx + (x + 0.5) * scale, cy + (y + 0.5) * scale)

        switch(dir) {
          case 'u':
          case '^':
            ctx.rotate(Math.PI)
            break
          case 'v':
          case 'd':
            break
          case '<':
          case 'l':
            ctx.rotate(Math.PI / 2)
            break
          case '>':
          case 'r':
            ctx.rotate(-Math.PI / 2)
            break
        }
        
        let path = new Path2D()
        path.moveTo(-0.5 * scale, -0.5 * scale)
        path.lineTo(0.5 * scale, -0.5 * scale)
        path.lineTo(0, 0.5 * scale)
        path.closePath()

        ctx.fill(path)
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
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

(async function() {
  let input = await (await fetch('https://adventofcode.com/2019/day/17/input')).text()
  let program = input.split(',').map(Number)

  let colors = {
    scaffold0: '#0000ff',
    scaffold1: '#0044bb',
    intersect: '#8888ff',
    space: '#000008',
    robot: 'orange',
    other: 'green',
    tumbling: 'red'
  }

  let map = []

  function setMap(x, y, value) {
    if (!map[x]) {
      map[x] = []
    }
    map[x][y] = value
  }

  function getMap(x, y) {
    return map[x] && map[x][y]
  }

  VIZ.init({
    scale: 10,
    size: 610,
    center: false,
    immediate: false
  })

  function makeDrawer(drawCharAt, constraints) {
    let curX = 0
    let curY = 0

    let maxX = -Infinity
    let maxY = -Infinity

    let sizeX, sizeY

    if (constraints) {
      [sizeX, sizeY] = constraints
    }

    return{
      maxes() {
        return [maxX, maxY]
      },

      async draw(char) {
        if (char === '\n') {
          curX = 0
          curY++
        } else {
          maxX = Math.max(maxX, curX)
          maxY = Math.max(maxY, curY)
          await drawCharAt(curX, curY, char)

          curX++

          if (constraints) {
            if (curX >= sizeX) {
              curX = 0
              curY++
            }

            if (curY >= sizeY) {
              curY = 0
            }
          }
        }
      }
    }
  }

  let robotX, robotY, robotState
  let p1drawer = makeDrawer(async function(x, y, char) {
    if (char === '#') {
      VIZ.pointAt(x, y, colors[`scaffold${(x + y) % 2}`])
      setMap(x, y, char)
    } else if (char === '.') {
      let star = Math.random() > 0.95
      VIZ.pointAt(x, y, star ? `hsl(${Math.random() * 360}, 10%, ${Math.random()*20}%)` : colors.space)
    } else if (char === '<' || char === '>' || char === 'v' || char === '^' || char === 'X') {
      robotX = x
      robotY = y
      robotState = char

      if (char === 'X') {
        VIZ.pointAt(x, y, colors.tumbling)
      } else {
        VIZ.pointAt(x, y, colors.robot, `arrow-${char}`)
      }
            
      if (char !== 'X') {
        setMap(x, y, '#')
      }
    }
  })

  await INTCODE.run(
    program.slice(),
    async () => {
      throw "No input"
    },
    async (output) => {
      let char = String.fromCharCode(output)
      await p1drawer.draw(char)
    }
  )

  await VIZ.frame()
  console.log('part 1 finished')

  let intersections = []
  let alignment = 0
  let [maxX, maxY] = p1drawer.maxes()

  console.log('maxX', maxX, 'maxY', maxY)
  console.log('robotX', robotX, 'robotY', robotY)

  for (let x = 0; x <= maxX; x++) {
    for (let y = 0; y <= maxY; y++) {
      if (getMap(x, y) === '#' && getMap(x-1, y) === '#'  && getMap(x, y-1) === '#'  && getMap(x+1, y) === '#'  && getMap(x, y+1) === '#') {
        intersections.push([x, y])
        alignment += x * y
        VIZ.pointAt(x, y, colors.intersect)
      }
    }
  }

  await VIZ.frame()
  console.log('part 1 alignment result =', alignment)

  let part2program = program.slice()
  part2program[0] = 2

  /* BUILD MOVEMENT LIST */

  let movementList = []
  let curX = robotX
  let curY = robotY
  let dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]]
  let curDir = dirs['^>v<'.indexOf(robotState)]

  while(true) {
    let curDirIndex = dirs.indexOf(curDir)
    let nextDir
    for (let i = 0; i < 4; i++) {
      if (i === 2) {
        // Never go back
        continue
      }

      let [dx, dy] = dirs[(curDirIndex + i) % 4]

      if (getMap(curX + dx, curY + dy) === '#') {
        nextDir = dirs[(curDirIndex + i) % 4]
        break
      }
    }

    if (!nextDir) {
      break
    }

    if (nextDir === curDir) {
      if (typeof movementList[movementList.length - 1] === 'number') {
        movementList[movementList.length - 1]++
      } else {
        movementList.push(1)
      }

      let [dx, dy] = nextDir
      curX += dx
      curY += dy
    } else {
      let nextDirIndex = dirs.indexOf(nextDir)
      if ((curDirIndex + 1) % 4 === nextDirIndex) {
        movementList.push('R')
      } else {
        movementList.push('L')
      }

      curDir = nextDir
    }
  }

  console.log("MOVEMENTS", movementList.join(','))

  /* Find all parts */

  let parts = new Set()
  let strMvtList = movementList.join('')

  for (let len = 1; len <= 20; len++) {
    for (let start = 0; start < movementList.length - len; start+=2) {
      let pattern = movementList.slice(start, start+len+1)
      parts.add(pattern.join(','))
    }
  }

  /* FIND A COMBINATION THAT WORKS */

  console.log(parts.size, "parts", parts.size * (parts.size - 1) * (parts.size -2), "combinations")

  let partArray = [...parts]
  let routine = null 
  let abc = null
  let count = 0

  for (let a = 0; a < partArray.length; a++) {
    for (let b = a + 1; b < partArray.length; b++) {
      for (let c = b + 1; c < partArray.length; c++) {
        count++
        if (count % 100000 === 0) {
          console.log(`trying combination ${count}`)
        }

        //for (let order of [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]]) {
          //let [A, B, C] = order
          let [A, B, C] = [a, b, c]
          routine = movementList
            .join(',')
            .replace(new RegExp(partArray[A], 'g'), 'A')
            .replace(new RegExp(partArray[B], 'g'), 'B')
            .replace(new RegExp(partArray[C], 'g'), 'C')

          if (routine.match(/^[ABC,]+$/)) {
            abc = [A, B, C]
            break
          }
        //}
        //if (abc) {
        //  break
        //}
      }
      if (abc) {
        break
      }
    }
    if (abc) {
      break
    }
  }

  if (abc) {
    console.log("routine", routine)
    console.log("abc", abc.map(i => partArray[i]))
  } else {
    console.log('not found :(')
    return
  }

  let movementProgram = [
    `${routine}\n`,
    `${partArray[abc[0]]}\n`,
    `${partArray[abc[1]]}\n`,
    `${partArray[abc[2]]}\n`,
    `y\n`
  ].join('')

  let inputProgram = []
  let pendingOutput = ''
  let videoOutputStarted = false
  
  let p2drawer = makeDrawer(async function(x, y, char) {
    if ('<>v^X'.indexOf(char) !== -1) {
      VIZ.pointAt(robotX, robotY, colors[`scaffold${(robotX + robotY) % 2}`])
      robotX = x
      robotY = y

      if (char === 'X') {
        VIZ.pointAt(x, y, colors.tumbling)
      } else {
        VIZ.pointAt(x, y, colors.robot, `arrow-${char}`)
      }

      await VIZ.frame()
    }
  }, [maxX + 1, maxY + 1])

  await INTCODE.run(
    part2program,
    async() => {
      if (inputProgram.length === 0) {
        inputProgram = [...movementProgram]
      }

      let ret = inputProgram.shift().charCodeAt(0)

      if (inputProgram.length === 0) {
        videoOutputStarted = true
      }

      return ret
    },
    async(output) => {
      if (output > 0 && output < 256) {
        let char = String.fromCharCode(output)

        if (videoOutputStarted) {
          if ('<>^vX#.'.indexOf(char) !== -1) {
            await p2drawer.draw(char)
          }
        } else {
          if (char === '\n') {
            if (pendingOutput.length) {
              console.log('OUTPUT LINE:', pendingOutput)
              pendingOutput = ''
            }
          } else {
            pendingOutput += char
          }
        }
      } else {
        console.log('dust', output)
      }
    }
  )

  console.log('part 2 finished')
})()
