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

  async ascii(program, inputLines, outputValue, echo, logLevel = 0, computerID = 'main') {
    let inputBuffer
    let outputBuffer = ''
    let echoBuffer = ''

    await INTCODE.run(
      program,
      async() => {
        if (!inputBuffer) {
          inputBuffer = inputLines.shift()

          if (!inputBuffer) {
            throw "no input"
          }

          inputBuffer = [...inputBuffer]
        }

        if (inputBuffer.length) {
          let char = inputBuffer.shift()
          echoBuffer += char
          return char.charCodeAt(0)
        } else {
          inputBuffer = null
          if (echo) await echo(echoBuffer)
          echoBuffer = ''
          return 10 // NL
        }
      },
      async(output) => {
        if (output > 127) {
          await outputValue(output)
        } else if (output === 10) {
          await outputValue(outputBuffer)
          outputBuffer = ''
        } else {
          outputBuffer += String.fromCharCode(output)
        }
      },
      logLevel,
      computerID
    )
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
  let input = await (await fetch('https://adventofcode.com/2019/day/23/input')).text()
  let program = input.split(',').map(Number)

  let inputQueues = {}
  let idleCounts = {}

  let addresses = [...Array(50).keys()]
  let nat = null
  let lastNatY = null

  function checkIdle() {
    if (nat && Math.min(...Object.values(idleCounts)) > 1) {
      let [x, y] = nat
      console.error(`Network idle, sending [${x}, ${y}] to @0 ${lastNatY ? `deltaY=${lastNatY-y}` : ''}`)
      
      nat = null

      if (y === lastNatY) {
        console.warn('Double Y sent by nat: ' + y)
      }

      lastNatY = y
      inputQueues[0].push(x, y)
    }
  }

  addresses.forEach((address) => {
    inputQueues[address] = [address]
    idleCounts[address] = 0
  })

  addresses.forEach((address) => {
    let outputQueue = []

    INTCODE.run(
      program.slice(),
      async() => {
        if (inputQueues[address].length) {
          return inputQueues[address].shift()
        } else {
          idleCounts[address]++
          checkIdle()
          return -1
        }
      },
      async(value) => {
        outputQueue.push(value)

        if (outputQueue.length === 3) {
          let [addr, x, y] = outputQueue.splice(0, 3)
          idleCounts[address] = 0

          if (addr === 255) {
            console.info(`NAT value: [${x}, ${y}]`)
            nat = [x, y]
          } else if (addr < 0 || addr > 49) {
            console.error(`Ignoring message for ${addr}: x=${x}, y=${y}`)
          } else {
            inputQueues[addr].push(x, y)
          }
        }
      }
    )
  })
})()