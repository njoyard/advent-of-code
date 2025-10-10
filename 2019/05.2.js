
function runProgram(program, input) {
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
        if (input === undefined) {
          throw new Error(`at ${ip}: input instruction without input available`)
        }
        program[program[ip+1]] = input
        input = undefined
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
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/5/input')
  let input = await resp.text()
  let program = input.split(/,/g).map(Number)
  console.log('output=', runProgram(program, 5))
})()
