
function runProgram(program, noun, verb) {
  let ip = 0
  program[1] = noun
  program[2] = verb
  while(true) {
    let end = false
    switch(program[ip]) {
      case 1:
        program[program[ip+3]] = program[program[ip+1]] + program[program[ip+2]]
        ip += 4
        break
      case 2:
        program[program[ip+3]] = program[program[ip+1]] * program[program[ip+2]]
        ip += 4
        break
      case 99:
        end = true
        break
      default:
        throw new Error(`at ${ip}: unknown opcode ${program[ip]}`)
    }
    if (end) {
      break
    }
  }
  return program[0]
}
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/2/input')
  let input = await resp.text()
  let program = input.split(/,/g).map(Number)
  console.log('output=', runProgram(program, 12, 2))
})()