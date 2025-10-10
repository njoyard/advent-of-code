VIZ = {
  queue: [],
  layers: [],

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
      
      canvas.addEventListener('contextmenu', (e) => {
        document.body.removeChild(canvas)
        this.killed = true
        e.preventDefault()
      })

      canvas.addEventListener('click', ({ layerX, layerY }) => {
        let x = Math.floor(layerX / this.scale)
        let y = Math.floor(layerY / this.scale)

        if (this.annotations[`${x},${y}`]) {
          console.log(`Annotation at ${x},${y}`, this.annotations[`${x},${y}`])
        }
      })

      document.body.appendChild(canvas)
      this.ctx = canvas.getContext('2d')

      this.clear()
    }
  },

  enqueue(task) {
    if (this.killed) throw 'viz was killed'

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
    this.layers = []
    this.annotations = {}

    return this.enqueue(() => {
      let {size, ctx} = this
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, size, size)
    })
  },

  clearLayer(layer) {
    for (let key of Object.keys(this.layers[layer] || {})) {
      let [x, y] = key.split(',').map(Number)
      this.at(x, y, { layer, type: 'clear' })
    }
  },

  at(x, y, options = {}) {
    let { layer, color, type } = Object.assign({
      layer: 0,
      color: 'white',
      type: 'rect'
    }, options)

    if (typeof color === 'number') {
      color = `hsl(${360 * color}, 100%, 50%)`
    }

    return this.enqueue(() => {
      let {scale, ctx, center: [cx, cy], layers} = this

      if (!layers[layer]) {
        layers[layer] = {}
      }

      let layerKey = `${x},${y}`

      if (type === 'clear') {
        delete layers[layer][layerKey]
        layer = 0
      } else {
        layers[layer][layerKey] = { color, type }
      }

      while (layers[layer]) {
        let item = layers[layer][layerKey]
        if (item) {
          let { color, type } = item
          
          ctx.fillStyle = color

          if (type === 'rect') {
            ctx.fillRect(cx + x*scale, cy + y*scale, scale, scale);
          } else if (type === 'circle') {
            let path = new Path2D()
            path.ellipse(cx + (x + 0.5) * scale, cy + (y + 0.5) * scale, 0.5*scale, 0.5*scale, 0, 0, 2*Math.PI)
            ctx.fill(path)
          } else if (type === 'dot') {
            ctx.fillRect(cx + (x+0.3)*scale, cy + (y+0.3)*scale, 0.4*scale, 0.4*scale)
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
        }

        layer++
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

(async function() {
  let input = await (await fetch('https://adventofcode.com/2019/day/19/input')).text()
  let program = input.split(',').map(Number)


  VIZ.init({
    immediate: false,
    center: false,
    size: 2000,
    scale: 1
  })

  let data = []
  async function isPulling(x, y) {
    let key = `${x},${y}`

    if (!(key in data)) {
      let sentX = false
      pulling = null

      await INTCODE.run(
        program.slice(),
        async() => {
          if (sentX) {
            return y
          } else {
            sentX = true
            return x
          }
        },
        async (output) => {
          pulling = output ? true : false
          VIZ.at(x, y, {color: output ? 'white' : 'red'})
        }
      )

      data[key] = pulling
    }

    return data[key]
  }

  let size = 100

  async function findPull(x, y, direction, pulling) {
    while (true) {
      if ((await isPulling(x, y)) === pulling) {
        return y
      }

      y += direction
    }
  }

  async function fitsAt(minX) {
    let maxX = minX + size - 1
    let minY = await findPull(maxX, 0, 1, true)
    let maxY = minY + size - 1

    let pulls = await isPulling(minX, maxY)

    if (pulls) {
      let bottom = await findPull(minX, maxY, 1, false)
      await VIZ.frame()
      console.log(`x=[${minX},${maxX}], y=[${minY},${maxY}] fits, bottom at ${bottom} (distance ${bottom - (maxY + 1)})`)
      return bottom - (maxY + 1)
    } else {
      let bottom = await findPull(minX, maxY, -1, true)
      await VIZ.frame()
      console.log(`x=[${minX},${maxX}], y=[${minY},${maxY}] does NOT fit, bottom at ${bottom} (distance ${bottom - (maxY + 1)})`)
      return bottom - maxY
    }
  }

  async function bisect(minValue, maxValue, check) { 
    let value

    while (true) {
      value = Math.min(maxValue, Math.max(minValue, Math.floor((maxValue + minValue) / 2)))
      console.log(`bisect [${minValue} -> ${maxValue}] at ${value}`)
      
      let distance = await check(value)

      if (distance === 0) {
        return value
      } else if (distance > 0) {
        maxValue = value
      } else {
        minValue = value
      }
    }
  }

  let matchingX = await bisect(1000, 1600, (v) => fitsAt(v))
  let matchingY = await findPull(matchingX + size - 1, 0, 1, true)
  console.log('match at x=', matchingX, 'y=', matchingY)

  let lastFit
  for (let delta = 0; delta < 20; delta++) {
    let fits = await fitsAt(matchingX - delta)
    console.log(`at delta=${delta}, fits = ${fits}`)
    if (fits === 0) lastFit = matchingX -delta
  }

  matchingY = await findPull(lastFit + size - 1, 0, 1, true)
  console.log('match at x=', lastFit, 'y=', matchingY, 'result=', lastFit*10000 + matchingY)

  // 15090773 !!!!!
})() 
