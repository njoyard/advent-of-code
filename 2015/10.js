function lookandsay(numbers) {
  let output = []
  let current = ''
  let count = 0

  while (numbers.length) {
    let number = numbers.shift()

    if (number === current) {
      count++
    } else {
      if (count) {
        output.push(`${count}`, current)
      }

      current = number
      count = 1
    }
  }

  if (count) {
    output.push(`${count}`, current)
  }

  return output
}

(async function() {
  let input = '1321131112'
  let numbers = [...input]

  for (let i = 0; i < 40; i++) {
    numbers = lookandsay(numbers)
  }

  console.log(`lookandsay^40(${input}) has len ${numbers.length}`)

  // part2

  for (let i = 0; i < 10; i++) {
    numbers = lookandsay(numbers)
  }

  console.log(`lookandsay^50(${input}) has len ${numbers.length}`)
})()