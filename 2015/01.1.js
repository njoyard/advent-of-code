(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/1/input')).text()
  let floor = 0
  for (let char of [...input]) {
    if (char === '(') floor++
    if (char === ')') floor--
  }
  console.log('floor', floor)
})()