function runDay(day) {
  document.title = `Day ${day.day} - AOC ${YEAR}`

  let ctn = document.querySelector('#container')
  ctn.style.display = 'block'

  let input = document.querySelector('#input-link')
  input.href = `input/${day.day}`

  let aoc = document.querySelector('#aoc-link')
  aoc.href = `https://adventofcode.com/${YEAR}/day/${day.day}`

  let p1l = document.querySelector('#part1 .log')
  let p1o = document.querySelector('#part1 .output')
  let p1e = document.querySelector('#part1 .error')
  let p1t = document.querySelector('#part1 .time')

  p1t.textContent = p1e.textContent = p1o.textContent = p1l.textContent = ''

  let p2l = document.querySelector('#part2 .log')
  let p2o = document.querySelector('#part2 .output')
  let p2e = document.querySelector('#part2 .error')
  let p2t = document.querySelector('#part2 .time')

  p2t.textContent = p2e.textContent = p2o.textContent = p2l.textContent = ''

  viz.clear()
  day.run(
    (msg) => (p1l.textContent += `${msg}\n`),
    (part1, times) => {
      if (part1.result) {
        p1o.textContent += jsyaml.dump(part1.result, yamlOptions)
        p1t.textContent = Object.entries(
          Object.assign({ 'total time': [0, part1.time] }, times)
        )
          .map(
            ([key, times]) =>
              `${key}: ${times
                .filter((_, index) => index > 0)
                .map((t) => `${t}ms`)
                .join(', ')}`
          )
          .join('\n')
      } else {
        p1e.textContent = part1.error + '\n' + part1.error.stack
      }
    },
    (msg) => (p2l.textContent += `${msg}\n`),
    (part2, times) => {
      if (part2.result) {
        p2o.textContent += jsyaml.dump(part2.result, yamlOptions)
        p2t.textContent = Object.entries(
          Object.assign({ 'total time': [0, part2.time] }, times)
        )

          .map(
            ([key, times]) =>
              `${key}: ${times
                .filter((_, index) => index > 0)
                .map((t) => `${t}ms`)
                .join(', ')}`
          )
          .join('\n')
      } else {
        p2e.textContent = part2.error + '\n' + part2.error.stack
      }
    }
  )
}

function render() {
  let h = document.querySelector('#year')
  let tabs = document.querySelector('#tabs')
  let ctn = document.querySelector('#container')

  tabs.innerHTML = ''
  h.innerHTML = document.title = `AOC ${YEAR}`

  for (let DayClass of DAYS) {
    let day = new DayClass()
    let link = document.createElement('a')
    link.href = `#${day.day}`
    link.textContent = `Day ${day.day}`
    link.addEventListener('click', (e) => {
      let activeLink = document.querySelector('a.active')
      if (activeLink) {
        activeLink.classList.remove('active')
      }

      link.classList.add('active')

      runDay(day)
    })
    tabs.appendChild(link)

    if (location.hash === `#${day.day}`) {
      link.classList.add('active')
      runDay(day)
    }
  }
}

render()
