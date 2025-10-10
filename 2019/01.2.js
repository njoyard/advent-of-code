
function fuelFor(mass) {
  let fuel = Math.max(0, Math.floor(mass/3) - 2)
  if (fuel > 0) {
    fuel += fuelFor(fuel)
  }
  return fuel
}

(async function() {
  let resp = await fetch('https://adventofcode.com/2019/day/1/input')
  let input = await resp.text()
  let masses = input.split(/\n/g).filter(Boolean).map(Number)
  let totalFuel = masses.reduce((total, mass) => total + fuelFor(mass), 0)
  console.log('total fuel', totalFuel)
})()
