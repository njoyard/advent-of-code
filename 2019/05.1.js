
function decodeOp(program, ip) {
  let op = program[ip]
  return {
    opcode: op % 100,
    opmodes: [...`000${Math.floor(op / 100)}`].reverse().map(Number)
  }
}
function getOperand(program, ip, index, opmodes) {
  let operand = program[ip + 1 + index]
  if (!opmodes[index]) operand = program[operand]
  return operand
}
function runProgram(program, input) {
  let ip = 0
  let output
  while(true) {
    let end = false
    let { opcode, opmodes } = decodeOp(program, ip)
    if (opcode !== 99 && output !== undefined && output !== 0) {
      throw new Error(`at ${ip}: non-zero output ${output}`)
    }
    switch(opcode) {
      case 1: // add: ip+3 := ip+1 + ip+2 
        program[program[ip+3]] = getOperand(program, ip, 0, opmodes) + getOperand(program, ip, 1, opmodes)
        ip += 4
        break
      case 2: // mul: ip+3 := ip+1 + ip+2 
        program[program[ip+3]] = getOperand(program, ip, 0, opmodes) * getOperand(program, ip, 1, opmodes)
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
        output = getOperand(program, ip, 0, opmodes);
        ip += 2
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
  console.log('output=', runProgram(program, 1))
})()
