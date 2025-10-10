function parseAmount(amt) {
  let [, amount, chemical] = amt.match(/(\d+) (.*)/)
  return [Number(amount), chemical]
}

function reactionFor(db, chemical) {
  let results = Object.keys(db).filter(reac => db[reac].produces === chemical)

  if (results.length !== 1) {
    throw new Error(`${results.length} reactions for ${chemical}`)
  }

  return results[0]
}

function produce(db, need, have = {}) {
  let reactions = {}

  while (Object.keys(need).filter(chemical => need[chemical] !== 0).join('') !== 'ORE') {
    // console.log(`Need: ${Object.keys(need).map(chemical => `${need[chemical]}x${chemical}`).join(', ')}`)

    for (let chemical in need) {
      if (chemical === 'ORE') continue
      
      let reaction = reactionFor(db, chemical)
      let reacDef = db[reaction]
      
      let amount = need[chemical]
      if (have[chemical]) {
        let use = Math.min(amount, have[chemical])
        amount -= use
        have[chemical] -= use

        // console.log(`Using ${use}x${chemical} already available`)
      }
      let times = Math.ceil(amount / reacDef.amount)

      // console.log(`Making ${amount}x${chemical} using ${times}x[${reaction}]`)
      for (let req in reacDef.requires) {
        need[req] = (need[req] || 0) + times * reacDef.requires[req]
      }

      delete need[chemical]
      have[chemical] = (have[chemical] || 0) + times * reacDef.amount - amount
      if (have[chemical] === 0) {
        delete have[chemical]
      }

      // if (Object.keys(have).length) {
      //   // console.log(`Extra: ${Object.keys(have).map(chemical => `${have[chemical]}x${chemical}`).join(', ')}`)
      // }
    }
  }

  // console.log(`Need: ${Object.keys(need).map(chemical => `${need[chemical]}x${chemical}`).join(', ')}`)
  return { ore: need.ORE, extra: have }
}

function fuelFor(db, ore) {
  let fuel = 0
  let have = {}

  let history = []
  let start = Date.now()
  let orePerFuel = produce(db, { FUEL: 1 }).ore
  let approx = Math.floor(ore / orePerFuel)
  let iter = 0
  let prevDistance = Infinity

  while (true) {
    let oreUsed = produce(db, { FUEL: approx }).ore
    console.log(`[${iter + 1}] Producing ${approx} FUEL would use ${oreUsed} ORE`)

    let distance = (oreUsed - ore) / orePerFuel

    if (prevDistance < Math.abs(distance)) {
      return approx
    }
    prevDistance = Math.abs(distance)

    if (distance === 0) {
      return approx
    } else if (distance > 0) {
      approx -= Math.max(Math.floor(distance), 1)
    } else {
      approx += Math.max(Math.floor(-distance), 1)
    }

    iter++
  }
}

(async function() {
  //let input = await (await fetch('https://adventofcode.com/2019/day/14/input')).text()
  let input = `
1 HJDM, 1 BMPDP, 8 DRCX, 2 TCTBL, 1 KGWDJ, 16 BRLF, 2 LWPB, 7 KDFQ => 6 ZSPL
1 PVRCK, 3 RSLR, 4 JBZD => 6 LCHRC
10 FCBVC, 1 TSJSJ, 20 SQCQ => 9 PNQLP
1 MBVL => 6 TSZJ
1 HWGQF => 4 ZSLVH
1 TBDSC, 13 TSZJ => 1 HRZH
1 RSLR, 1 LJWM => 3 RSFJR
1 VMZFB => 2 MBVL
4 DSTHJ, 2 TSZJ, 13 MBVL => 4 ZWLGK
1 MKTZ, 18 RVFJB, 1 RSLR, 2 HRZH, 14 ZWLGK, 4 RJFTV => 1 ZCVL
6 KDFQ, 1 PNQLP, 1 HRZH => 9 DLPMH
1 DSVT, 22 DRCX, 18 RJFTV, 2 MKTZ, 13 FVZBX, 15 SLTNZ, 7 ZSLVH => 5 GWJC
2 JZSJ, 3 ZSLVH, 6 HNRXC => 8 RJFTV
1 TSZJ => 7 GFVG
5 VMZFB => 4 JBZD
1 PBFZ, 23 JBZD, 2 LJWM => 1 TSJSJ
7 ZPQD => 7 VMZFB
2 LCHRC => 8 PXHK
2 TSZJ, 1 KCXMF, 1 FKJGC => 6 HWGQF
4 PBFZ => 1 FCBVC
1 GMWHM, 4 JQBKW => 8 SQCQ
5 SHMP => 5 PVRCK
10 KCXMF => 3 DRCX
15 VMZFB, 2 RSFJR => 6 KDFQ
35 HNRXC => 2 CJLG
8 MKTZ, 1 FCBVC, 12 HJDM => 9 BRLF
171 ORE => 8 GMWHM
8 RVFJB, 3 CJLG, 9 SLTNZ => 3 LWPB
1 PXHK, 2 RSFJR => 3 FVZBX
1 CJLG, 1 HRZH, 10 MKTZ => 8 KGWDJ
1 RSFJR => 3 FKJGC
1 NXCZM, 31 FKJGC => 2 MKTZ
18 XLWBP => 6 MBLWL
22 HNRXC => 8 FTGK
3 KGWDJ, 1 MLBJ, 5 HJDM => 7 DSVT
9 KDFQ => 5 NXCZM
2 RVFJB, 4 LGDKL, 1 PXHK => 5 CVTR
1 RSFJR, 6 GMWHM, 20 TSJSJ => 9 LGDKL
5 KCXMF => 9 RBDP
6 GWJC, 16 ZCVL, 29 JZSJ, 1 ZSPL, 35 MBLWL, 30 BWFRH, 2 MSFDB, 13 BMPDP, 11 FTGK, 1 ZWLGK => 1 FUEL
6 GFVG, 2 TVQP => 8 HJDM
1 CJLG, 13 PBFZ => 6 JZSJ
3 CVTR => 3 BMPDP
16 FPKMV, 1 ZSLVH => 8 MSFDB
9 JBZD, 12 LCHRC => 8 TBDSC
133 ORE => 3 LJWM
107 ORE => 7 SHMP
1 KDFQ, 1 LJWM => 9 FPKMV
3 PXHK => 4 BWFRH
123 ORE => 4 JQBKW
2 FVZBX, 1 JZSJ => 8 XLWBP
117 ORE => 2 ZPQD
7 NXCZM => 7 HNRXC
1 MLBJ, 22 RSLR => 8 KCXMF
2 TBDSC => 8 RVFJB
1 KDFQ, 23 DSTHJ => 7 SLTNZ
3 RSFJR => 6 MLBJ
5 PVRCK, 2 SQCQ => 9 RSLR
1 LGDKL, 17 MBVL, 6 PNQLP => 5 TVQP
3 RBDP => 6 TCTBL
1 DLPMH, 1 GFVG, 3 MBVL => 2 DSTHJ
21 VMZFB, 2 LJWM => 1 PBFZ
`

  let db = input.split('\n').filter(Boolean).reduce((db, line) => {
    let [reactants, product] = line.split(' => ')
    let [amount, produces] = parseAmount(product)
    let requires = reactants.split(', ').map(parseAmount).reduce((req, [amount, chemical]) => {
      req[chemical] = amount
      return req
    }, {})

    db[line] = {
      requires,
      produces,
      amount
    }

    return db
  }, {})

  // part 1
  // console.log(produce(db, { FUEL: 1}))
  // part 2
  console.log(fuelFor(db, 1000000000000))
   672583354946
  1000000000000
})()
