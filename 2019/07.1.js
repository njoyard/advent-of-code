
function runProgram(program, getInput) {
  let ip = 0
  let output

  function decodeOp() {
    let op = program[ip]
    return {
      opcode: op % 100,
      opmodes: [...`000${Math.floor(op / 100)}`].reverse().map(Number)
    }
  }

  function getOperand(index, opmodes) {
    let operand = program[ip + 1 + index]
    if (!opmodes[index]) operand = program[operand]
    return operand
  }

  while(true) {
    let end = false
    let { opcode, opmodes } = decodeOp()
    if (opcode !== 99 && output !== undefined && output !== 0) {
      throw new Error(`at ${ip}: non-zero output ${output}`)
    }
    switch(opcode) {
      case 1: // add: ip+3 := ip+1 + ip+2 
        program[program[ip+3]] = getOperand(0, opmodes) + getOperand(1, opmodes)
        ip += 4
        break
      case 2: // mul: ip+3 := ip+1 + ip+2 
        program[program[ip+3]] = getOperand(0, opmodes) * getOperand(1, opmodes)
        ip += 4
        break
      case 3: // input: ip+1 := input
        program[program[ip+1]] = getInput()
        ip += 2
        break
      case 4: // output: output := ip+1
        output = getOperand(0, opmodes);
        ip += 2
        break
      case 5: // jnz: if (ip+1 != 0) sp := ip+2
        if (getOperand(0, opmodes) != 0) {
          ip = getOperand(1, opmodes)
        } else {
          ip += 3
        }
        break
      case 6: // jz: if (ip+1 == 0) sp := ip+2
        if (getOperand(0, opmodes) == 0) {
          ip = getOperand(1, opmodes)
        } else {
          ip += 3
        }
        break
      case 7: // lt: ip+3 := ip+1 < ip+2 ? 1 : 0
        if (getOperand(0, opmodes) < getOperand(1, opmodes)) {
          program[program[ip+3]] = 1
        } else {
          program[program[ip+3]] = 0
        }
        ip += 4
        break
      case 8: // eq: ip+3 := ip+1 == ip+2 ? 1 : 0
        if (getOperand(0, opmodes) === getOperand(1, opmodes)) {
          program[program[ip+3]] = 1
        } else {
          program[program[ip+3]] = 0
        }
        ip += 4
        break
      case 99: // halt
        end = true
        break
      default:
        throw new Error(`at ${ip}: unknown opcode ${opcode}`)
    }
    if (end) {
      break
    }
  }
  return output
}

function runAmplifier(id, program, phase, signal) {
  let inputs = [phase, signal]
  let output = runProgram(program, () => {
    if (inputs.length) {
      return inputs.shift()
    } else {
      throw new Error(`amplifier ${id}: inputs drained`)
    }
  })
  return output
}

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/7/input')
  let input = await resp.text()
  let program = input.split(/,/g).map(Number)

  let maxThrust = -Infinity
  let maxPhases = []

  let minPhase = 0
  let maxPhase = 4

  for (let phaseA = minPhase; phaseA <= maxPhase; phaseA++) {
    for (let phaseB = minPhase; phaseB <= maxPhase; phaseB++) {
      for (let phaseC = minPhase; phaseC <= maxPhase; phaseC++) {
        for (let phaseD = minPhase; phaseD <= maxPhase; phaseD++) {
          for (let phaseE = minPhase; phaseE <= maxPhase; phaseE++) {
            if ((new Set([phaseA, phaseB, phaseC, phaseD, phaseE])).size !== 5) continue

            let ampA = runAmplifier('A', program.slice(), phaseA, 0)
            let ampB = runAmplifier('B', program.slice(), phaseB, ampA)
            let ampC = runAmplifier('C', program.slice(), phaseC, ampB)
            let ampD = runAmplifier('D', program.slice(), phaseD, ampC)
            let ampE = runAmplifier('E', program.slice(), phaseE, ampD)
            let thrust = ampE
            if (thrust > maxThrust) {
              maxThrust = thrust
              maxPhases = [phaseA, phaseB, phaseC, phaseD, phaseE]
            }
          } 
        } 
      } 
    }
  }

  console.log('max thrust=', maxThrust)
  console.log('max phases=', maxPhases.join(', '))
})()
