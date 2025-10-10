function progress(min, max, inc = 10) {
  let cur = -inc
  let start
  return function(value) {
    let pct = 100 * (value - min) / (max - min)
    if (pct >= cur + inc) {
      cur = pct
      let time = ''
      if (start) {
        time = `(${Math.floor((Date.now() - start) / 1000)}s)`
      }
      start = Date.now()
      console.log(`       ${Math.floor(pct)}% ${time}`)
    }
  }
}

function newDigit(digits, index, offset) {
  let total = 0
  let vlen = digits.length + offset - 1
 
  // with k = index in value array
  let k = index
  let fourkplus1 = 4*(k + 1)
  let undefineds = 0

  // there is a series of k positive factors starting at each 4(k+1)*N + k
  for (let n = 0, max = (vlen - k)/fourkplus1; n <= max /*4*(k+1)*n + k <= vlen*/; n++)  {
    for (let i = 0; i < k + 1; i++) {
      // if (digits[fourkplus1*n + k + i] === undefined) {
      //   console.log("UNDEFINED", "k", k, "vlen", vlen, "n", n, "base", fourkplus1*n + k, "i", i, "max", max)
      //   if (undefineds > 10) throw "foo"
      //   undefineds++

      //   // OPTIMIZE: the <= max condition is not good, it checks the START of the span
      // }

      total += (digits[fourkplus1*n + k + i] || 0) // TODO this || 0 is called OFTEN !!! optimize it out !!!
    }
  }

  // there is a series of k negative factors starting at each 4(k+1)*N + k + 2(k+1)
  for (let n = 0, max = (vlen - (3*k+2))/fourkplus1; n <= max /*4*(k+1)*n + 3*k + 2 <= vlen*/; n++)  {
    for (let i = 0; i < k +1; i++) {
      total -= (digits[fourkplus1*n + 3*k + 2 + i] || 0) // /TODO same !
    }
  }

  return Math.abs(total) % 10
}

function digitSum(digits, startIndex) {
  return digits.slice(startIndex).reduce((sum, digit) => sum + digit, 0) % 10
}

function phase(digits, offset, debug) {
  let newValues = []
  let update = progress(digits.length - 1, offset)

  if (offset >= digits.length / 2) {
    for (let i = digits.length - 1; i >= offset; i--) {
      if (i === digits.length - 1) {
        newValues[i] = digits[i]
      } else {
        newValues[i] = (newValues[i+1] + digits[i]) % 10
      }
    }

    return newValues
  }

  for (let i = digits.length - 1; i >= offset; i--) {
    if (i >= digits.length / 2) {
      newValues[i] = digitSum(digits, i)
    } else {
      newValues[i] = newDigit(digits, i, offset)
    }
    if (debug) update(i)
  }

  return newValues
}

function phases(digits, offset, phases, debug = false) {
  for (let i = 0; i < phases; i++) {
    if (debug) console.log(`  -> starting phase ${i+1}`)

    let start = Date.now()
    digits = phase(digits, offset, debug)

    if (debug) console.log(`     done in ${Math.floor((Date.now() - start) / 1000)} seconds`)
  }

  return digits.slice(offset, offset + 8).join('')
}

function phases10000(digits, nPhases, debug = false, pdebug = false) {
  let data = []

  for (let i = 0; i < 10000; i++) {
    data.push(...digits)
  }

  let offset = Number(data.slice(0, 7).join(''))

  if (debug) console.log('offset', offset, 'length', data.length, 'diff', data.length - offset)
  return phases(data, offset, nPhases, pdebug)
}

(async function() {
  console.log('[example 1] ph1', phases([...'12345678'].map(Number), 0, 1), '(expected 48226158)')
  console.log('[example 1] ph2', phases([...'12345678'].map(Number), 0, 2), '(expected 34040438)')
  console.log('[example 1] ph3', phases([...'12345678'].map(Number), 0, 3), '(expected 03415518)')
  console.log('[example 1] ph4', phases([...'12345678'].map(Number), 0, 4), '(expected 01029498)')

  console.log('[example 2] ph100', phases([...'80871224585914546619083218645595'].map(Number), 0, 100), '(expected 24176176)')
  console.log('[example 3] ph100', phases([...'19617804207202209144916044189917'].map(Number), 0, 100), '(expected 73745418)')
  console.log('[example 4] ph100', phases([...'69317163492948606335995924319873'].map(Number), 0, 100), '(expected 52432133)')

  let input = '59717513948900379305109702352254961099291386881456676203556183151524797037683068791860532352118123252250974130706958763348105389034831381607519427872819735052750376719383812473081415096360867340158428371353702640632449827967163188043812193288449328058464005995046093112575926165337330100634707115160053682715014464686531460025493602539343245166620098362467196933484413717749680188294435582266877493265037758875197256932099061961217414581388227153472347319505899534413848174322474743198535953826086266146686256066319093589456135923631361106367290236939056758783671975582829257390514211329195992209734175732361974503874578275698611819911236908050184158'
  let data = [...input].map(Number)
  
  console.log('[part 1] ph100', phases(data, 0, 100), '(expected 63794407)')

  console.log('[part 2 example 1] ph100', phases10000([...'03036732577212944063491565474664'].map(Number), 100, true), '(expected 84462026)')
  console.log('[part 2 example 2] ph100', phases10000([...'02935109699940807407585447034323'].map(Number), 100, true), '(expected 78725270)')
  console.log('[part 2 example 3] ph100', phases10000([...'03081770884921959731165446850517'].map(Number), 100, true), '(expected 53553731)') 

  console.log('[part 2] ph100', phases10000([...input].map(Number), 100, true, true)) 
})()