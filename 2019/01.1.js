(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/1/input')
  let input = await resp.text()
  let masses = input.split(/\n/g).filter(Boolean).map(Number)
  let totalFuel = masses.reduce((total, mass) => total + Math.floor(mass/3) - 2, 0)
  console.log('total fuel', totalFuel)
})()
