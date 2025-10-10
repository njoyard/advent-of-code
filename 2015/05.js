function isNice(str) {
  if (!str.match(/[aeiou].*[aeiou].*[aeiou]/)) return false
  if (!str.match(/(.)\1/)) return false
  if (str.match(/(ab|cd|pq|xy)/)) return false
  return true
}

function isNice2(str) {
  if (!str.match(/(..).*\1/)) return false
  if (!str.match(/(.).\1/)) return false
  return true
}

(async function() {
  let input = await(await fetch('https://adventofcode.com/2015/day/5/input')).text()
  let strings = input.split('\n').filter(Boolean)

  console.log('nice', strings.filter(isNice).length)
  console.log('nice2', strings.filter(isNice2).length)
})()
