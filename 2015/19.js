(function() {
  let replacements = `
Al => ThF
Al => ThRnFAr
B => BCa
B => TiB
B => TiRnFAr
Ca => CaCa
Ca => PB
Ca => PRnFAr
Ca => SiRnFYFAr
Ca => SiRnMgAr
Ca => SiTh
F => CaF
F => PMg
F => SiAl
H => CRnAlAr
H => CRnFYFYFAr
H => CRnFYMgAr
H => CRnMgYFAr
H => HCa
H => NRnFYFAr
H => NRnMgAr
H => NTh
H => OB
H => ORnFAr
Mg => BF
Mg => TiMg
N => CRnFAr
N => HSi
O => CRnFYFAr
O => CRnMgAr
O => HP
O => NRnFAr
O => OTi
P => CaP
P => PTi
P => SiRnFAr
Si => CaSi
Th => ThCa
Ti => BP
Ti => TiTi
e => HF
e => NAl
e => OMg
`

  replacements = replacements.split('\n').filter(Boolean).map(line => {
    return line.split(' => ')
  })

  let medicine = 'CRnCaSiRnBSiRnFArTiBPTiTiBFArPBCaSiThSiRnTiBPBPMgArCaSiRnTiMgArCaSiThCaSiRnFArRnSiRnFArTiTiBFArCaCaSiRnSiThCaCaSiRnMgArFYSiRnFYCaFArSiThCaSiThPBPTiMgArCaPRnSiAlArPBCaCaSiRnFYSiThCaRnFArArCaCaSiRnPBSiRnFArMgYCaCaCaCaSiThCaCaSiAlArCaCaSiRnPBSiAlArBCaCaCaCaSiThCaPBSiThPBPBCaSiRnFYFArSiThCaSiRnFArBCaCaSiRnFYFArSiThCaPBSiThCaSiRnPMgArRnFArPTiBCaPRnFArCaCaCaCaSiRnCaCaSiRnFYFArFArBCaSiThFArThSiThSiRnTiRnPMgArFArCaSiThCaPBCaSiRnBFArCaCaPRnCaCaPMgArSiRnFYFArCaSiThRnPBPMgAr'
  
  let calibration = new Set()

  for (let [from, to] of replacements) {
    let index = 0
    while ((index = medicine.indexOf(from, index)) !== -1) {
      calibration.add(medicine.substr(0, index) + to + medicine.substr(index + from.length))
      index += 1
    }
  }

  console.log("calibration result", calibration.size)
/*
  let finalTokens = replacements.reduce((set, [from,to]) => {
    let tokens = splitTokens(to)
    for (let token of tokens) {
      if (!replacements.find(([from]) => from === token)) {
        set.add(token)
      }
    }
    return set
  }, new Set())

  console.log(finalTokens)

  let grammar = {}
  
  for (let [from, to] of replacements) {
    if (!(from in grammar)) {
      grammar[from] = []
    }
    grammar[from].push(splitTokens(to))
  }

  let finalTokenEquivalents = {
    "Rn": "(",
    "Y": ",",
    "Ar": ")"
  }

  let peg = []
  for (let [from, tos] of Object.entries(grammar)) {
    peg.push(`${from} =\n  ` + tos.map(to => to.map(token => finalTokens.has(token) ? `"${token}"` : token).join(' ')).join('\n  / ') + '\n')
  }

  console.log(peg.join('\n'))
  console.log(splitTokens(medicine).map(token => finalTokenEquivalents[token] || token).join(' '))
*/

  /*

  def calculate2( molecule: String, replacements: List[(String,String)] ) = {
  val translated = molecule.replace("Rn","(").replace("Y", ",").replace("Ar",")")
  val tokens = replacements.map(_._1.reverse).distinct
  val (t, p, c) = count(translated.reverse.toList,(0,0,0), tokens)
  t - p - 2*c -1
}

def count( s: List[Char], counters: (Int,Int,Int), tokens: List[String]) : (Int,Int,Int) = {
  val (tc, pc, cc) = counters
  s match {
    case Nil => counters
    case ')' :: tail => count( tail, ( tc + 1, pc + 1, cc ), tokens)
    case '(' :: tail => count( tail, ( tc + 1, pc + 1, cc ), tokens)
    case ',' :: tail => count( tail, ( tc + 1, pc, cc + 1 ), tokens)
    case c1 :: tail if tokens.contains(c1.toString) => count( tail, ( tc + 1, pc, cc ), tokens)
    case c1 :: c2 :: tail if tokens.contains(c1.toString + c2.toString) => count( tail, ( tc + 1, pc, cc ), tokens)
    case _ :: tail => count(tail, ( tc + 1, pc, cc ), tokens)
  }
}

val solution2 = calculate2(myMolecule, allReplacements)  
  */


  function splitTokens(str) {
    return str.match(/([A-Z][a-z]?)/g)
  }

  function calc(mol, repl) {
    let tokens = repl.map(([from, to]) => splitTokens(to).reverse())
    let [toks, parens, commas] = count(splitTokens(mol).reverse(), [0, 0, 0], tokens)
    return toks - parens - 2*commas - 1
  }

  function count(s, [tokenCount, parenCount, commaCount], tokens) {
    if (s.length === 0) {
      console.log('end', tokenCount, parenCount, commaCount)
      return [tokenCount, parenCount, commaCount]
    } else if (s[0] === "Rn" || s[0] === "Ar") {
      console.log('start with paren', s[0], tokenCount+1, parenCount+1, commaCount)
      return count(s.slice(1), [tokenCount+1, parenCount+1, commaCount], tokens)
    } else if (s[0] === "Y") {
      return count(s.slice(1), [tokenCount+1, parenCount, commaCount+1], tokens)
    } else if (tokens.find(tok => tok.join(' ') === `${s[0]} ${s[1]}`)) {
      return count(s.slice(2), [tokenCount+1, parenCount, commaCount], tokens) 
    } else if (tokens.find(tok => tok.join(' ') === s[0])) {
      return count(s.slice(1), [tokenCount+1, parenCount, commaCount], tokens)
    } else {
      return count(s.slice(1), [tokenCount+1, parenCount, commaCount], tokens)
    }
  }

  console.log(calc(medicine, replacements))
})()