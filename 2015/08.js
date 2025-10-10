
(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/8/input')).text()
  let strings = input.split('\n').filter(Boolean)

  let code = 0
  let data = 0

  for (let string of strings) {
    code += string.length
    data += string.replace(/(^"|"$)/g, '')
                  .replace(/\\(\\|"|x[a-f0-9]{2})/g, '!').length
  }
  console.log(code - data)

  // part 2

  let encoded = 0

  for (let string of strings) {
    console.log(`${string} => "${string.replace(/(\\|\")/g, "\\$1")}"`)
    encoded += `"${string.replace(/(\\|\")/g, "\\$1")}"`.length
  }

  console.log(encoded - code)
})()