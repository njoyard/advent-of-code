(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/1/input')).text()
  let floor = 0
  for (let i = 0; i < input.length; i++) {
    let char = input[i]
    if (char === '(') floor++
    if (char === ')') floor--

    if (floor < 0) {
      console.log('basement', i+1)
      break
    }
  }
})()