VIZ = {
  scale: 4,
  size: 600,
  center: true,
  interval: 30,
  queue: Promise.resolve(),

  init() {
    if (!this.ctx) {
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
    this.queue = this.queue
      .then(() => new Promise(resolve => setTimeout(resolve, this.interval)))
      .then(task)
  },

  clear() {
    this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, size, size)
    })
  },

  levelPoint(x, y, level) {
    let colors = ['blue', 'green', 'lime', 'yellow', 'orange', 'red', 'purple', 'pink']
    this.pointAt(x, y, colors[level] || 'white')
  },

  pointAt(x, y, color) {
    this.enqueue(() => {
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x * scale
      let cy = (center ? size / 2 : 0) + y * scale

      ctx.fillStyle = color
      ctx.fillRect(cx - (center ? scale / 2: 0), cy - (center ? scale / 2 : 0), scale, scale);
    })
  },

  rect(x, y, w, h, color, mode = 'source-over') {
    this.enqueue(() => {
      let {size, scale, ctx, center} = this
      let cx = (center ? size / 2 : 0) + x
      let cy = (center ? size / 2 : 0) + y

      ctx.globalCompositeOperation = mode
      ctx.fillStyle = color
      ctx.fillRect(cx, cy, w * scale, h * scale)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invert() {
    this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'difference'
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'source-over'
    })
  },

  invertRect(x, y, w, h) {
    this.rect(x, y, w, h, 'white', 'difference')
  },

  async getPixels() {
    let {queue, ctx, size} = this
    await queue
    return ctx.getImageData(0, 0, size, size).data
  }
};

INTCODE = {
  1:  { name: 'ADD', len: 3, exec: async(c) => c.set(3, c.get(1) + c.get(2)) },
  2:  { name: 'MUL', len: 3, exec: async(c) => c.set(3, c.get(1) * c.get(2)) },
  3:  { name: 'IN',  len: 1, exec: async(c) => c.set(1, await c.input()) },
  4:  { name: 'OUT', len: 1, exec: async(c) => c.output(c.get(1)) },
  5:  { name: 'JNZ', len: 2, exec: async(c) => { if (c.get(1) !== 0) { c.jump(c.get(2)) } } },
  6:  { name: 'JZ',  len: 2, exec: async(c) => { if (c.get(1) === 0) { c.jump(c.get(2)) } } },
  7:  { name: 'LT',  len: 3, exec: async(c) => c.set(3, c.get(1) < c.get(2) ? 1 : 0) },
  8:  { name: 'EQ',  len: 3, exec: async(c) => c.set(3, c.get(1) === c.get(2) ? 1 : 0) },
  9:  { name: 'SRB', len: 1, exec: async(c) => c.srb(c.get(1)) },
  99: { name: 'HLT', len: 0, exec: async(c) => c.halt() }
}

async function runIntCode(program, getInput, setOutput, logLevel = 0, computerID = 'main') {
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

    output(value) {
      log(1, `  * outputting ${value}`)
      if (setOutput) {
        setOutput(value)
      } else {
        output = value
      }
    }
  }

  while (true) {
    let op = program[computer.ip];
    let opcode = op % 100
    let opmodes = [...`000${Math.floor(op / 100)}`].reverse().map(Number)
    let opdef = INTCODE[opcode]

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

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/11/input')
  let input = await resp.text()
  let program = input.split(/,/g).map(Number)

  let minX = 0, minY = 0
  let maxX = 0, maxY = 0
  let x = 0
  let y = 0
  let dir = 0 // top
  let whitePanels = ['0,0']
  let painted = new Set()
  let awaitingColor = true

  function currentIsWhite() {
    let cur = `${x},${y}`
    return whitePanels.indexOf(cur) !== -1
  }

  function paint(color) {
    let cur = `${x},${y}`
    let isWhite = currentIsWhite()

    if (color === 1 && !isWhite) {
      VIZ.pointAt(x, y, 'white')
      whitePanels.push(cur)
    } else if(color === 0 && isWhite) {
      VIZ.pointAt(x, y, 'blue')
      whitePanels.splice(whitePanels.indexOf(cur), 1)
    }

    painted.add(cur)
  }

  function move(direction) {
    if (direction === 0) {
      dir = (dir + 3) % 4
    } else {
      dir = (dir + 5) % 4
    }

    if (dir === 0) y--
    if (dir === 1) x++
    if (dir === 2) y++
    if (dir === 3) x--

    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minY = Math.min(minY, y)
    maxY = Math.max(maxY, y)
  }

  await runIntCode(
    program,
    async function() {
      return currentIsWhite() ? 1 : 0;
    },
    function(data) {
      if (awaitingColor) {
        paint(data)
      } else {
        move(data)
      }

      awaitingColor = !awaitingColor
    }
  )
})()
