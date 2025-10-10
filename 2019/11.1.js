

INTCODE = {
  1:  { name: 'ADD', len: 3, writes: 3,     exec: c => c.get(1) + c.get(2) },
  2:  { name: 'MUL', len: 3, writes: 3,     exec: c => c.get(1) * c.get(2) },
  3:  { name: 'IN',  len: 1, writes: 1,     exec: c => c.input() },
  4:  { name: 'OUT', len: 1, writes: 'out', exec: c => c.get(1) },
  5:  { name: 'JNZ', len: 2,                exec: c => { if (c.get(1) !== 0) { c.jump(c.get(2)) } } },
  6:  { name: 'JZ',  len: 2,                exec: c => { if (c.get(1) === 0) { c.jump(c.get(2)) } } },
  7:  { name: 'LT',  len: 3, writes: 3,     exec: c => c.get(1) < c.get(2) ? 1 : 0 },
  8:  { name: 'EQ',  len: 3, writes: 3,     exec: c => c.get(1) === c.get(2) ? 1 : 0 },
  9:  { name: 'SRB', len: 1,                exec: c => c.srb(c.get(1)) },
  99: { name: 'HLT', len: 0,                exec: c => c.halt() }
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

    let params = rawParams.map((raw, index) => {
      let opmode = opmodes[index]
      let isOutput = opdef.writes - 1 === index
      let value

      if (isOutput) {
        if (opmode === 1) {
          computer.exc(`output parameter ${index} has direct mode`)
        } else if (opmode === 2) {
          value = computer.rb + raw
          log(2, `#${index+1} output: relative ${computer.rb}+${raw} = ${value}`)
        } else {
          value = raw
          log(2, `#${index+1} output: absolute ${value}`)
        }
      } else {
        if (opmode === 1) {
          // direct
          value = raw
          log(2, `#${index+1} input: direct ${value}`)
        } else if (opmode === 2) {
          // relative
          value = program[computer.rb + raw]
          log(2, `#${index+1} input: relative *(${computer.rb}+${raw}) = ${value}`)
        } else {
          // absolute
          value = program[raw]
          log(2, `#${index+1} input: absolute *(${raw}) = ${value}`)
        }
      }

      return { raw, value }
    })

    computer.get = (index) => params[index - 1].value
    let result = await opdef.exec(computer)

    if (computer.halted) {
      break;
    }

    if (typeof result !== 'undefined') {
      log(2, `result ${result}`)

      if (opdef.writes === 'out') {
        log(2, `writing to output`)
        if (setOutput) {
          setOutput(result)
        } else {
          output = result
        }
      } else if (typeof opdef.writes === 'number') {
        log(2, `writing to ${params[opdef.writes - 1].value} (#${opdef.writes})`)
        program[params[opdef.writes - 1].value] = result
      }
    } else if (typeof opdef.writes !== 'undefined') {
      computer.exc(`expecting result, got undefined`)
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

  let x = 0
  let y = 0
  let dir = 0 // top
  let whitePanels = []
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
      whitePanels.push(cur)
    } else if(color === 0 && isWhite) {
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

  console.log(`painted ${painted.size} panels at least once`)
})()
