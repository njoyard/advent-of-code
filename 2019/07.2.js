

async function runProgram(program, getInput, setOutput) {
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
        program[program[ip+1]] = await getInput()
        ip += 2
        break
      case 4: // output: output := ip+1
        output = getOperand(0, opmodes)
        setOutput(output)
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

async function runAmplifiers(program, phases) {
  let count = phases.length
  let pendingInputs = phases.map((phase, index) => index === 0 ? [phase, 0] : [phase])

  function wait() {
    return new Promise(resolve => setTimeout(resolve, 0))
  }

  let outputs = await Promise.all(phases.map(async (_, index) => {
    let final = await runProgram(
      program.slice(),
      async function() {
        while (pendingInputs[index].length === 0) {
          await wait()
        }

        ret = pendingInputs[index].shift()
        return ret
      },
      function(output) {
        pendingInputs[(index + 1) % count].push(output)
      }
    );
    return final
  }));

  return outputs[count - 1];
}

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/7/input')
  let input = await resp.text()
  let program = input.split(/,/g).map(Number)

  let maxThrust = -Infinity
  let maxPhases = []

  let minPhase = 5
  let maxPhase = 9

  for (let phaseA = minPhase; phaseA <= maxPhase; phaseA++) {
    for (let phaseB = minPhase; phaseB <= maxPhase; phaseB++) {
      for (let phaseC = minPhase; phaseC <= maxPhase; phaseC++) {
        for (let phaseD = minPhase; phaseD <= maxPhase; phaseD++) {
          for (let phaseE = minPhase; phaseE <= maxPhase; phaseE++) {
            let phases = [phaseA, phaseB, phaseC, phaseD, phaseE]
            if ((new Set(phases)).size !== 5) continue

            let thrust = await runAmplifiers(program, phases);
            if (thrust > maxThrust) {
              maxThrust = thrust
              maxPhases = phases.slice()
            }
          } 
        } 
      } 
    }
  }

  console.log('max thrust=', maxThrust)
  console.log('max phases=', maxPhases.join(', '))
})()