
(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/2/input')
  let input = await resp.text()
  let program = input.split(/,/g).map(Number)
  let expected = 19690720
  for (let noun = 0; noun < 100; noun++) {
    for (let verb = 0; verb < 100; verb++) {
      if (runProgram([...program], noun, verb) === expected) {
        console.log(`found ${expected} with noun ${noun} and verb ${verb}`)
        console.log('result', 100 * noun + verb)
        return
      }
    }
  }
})()
