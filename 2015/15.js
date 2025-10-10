function combinations(ingredients, size) {
  let recipes = [{}]

  for (let ingredient of ingredients) {
    let newRecipes = []

    for (let recipe of recipes) {
      let freeSpots = size - Object.values(recipe).reduce((total, count) => total + count, 0)

      for (let count = 0; count <= freeSpots; count++) {
        let newRecipe = {}
        newRecipe[ingredient] = count
        newRecipes.push(Object.assign(newRecipe, recipe))
      }
    }

    recipes = newRecipes
  }

  return recipes.filter(r => size === Object.values(r).reduce((total, count) => total + count, 0))
}

function score(recipe, ingredients) {
  let score = {cap:0, dur:0, fla:0, tex:0, cal:0}
  for (let [ingredient, amount] of Object.entries(recipe)) {
    for (let prop of ['cap', 'dur', 'fla', 'tex', 'cal']) {
      score[prop] += amount * ingredients[ingredient][prop]
    }
  }

  return {
    score: Object.keys(score).reduce((total, prop) => (prop === 'cal' ? 1 : Math.max(0, score[prop])) * total, 1),
    cals: score.cal
  }
}

(async function() {
  let input = await (await fetch('https://adventofcode.com/2015/day/15/input')).text()
  let ingredients = input.split('\n').filter(Boolean).reduce((all, line) => {
    let [,name, cap,dur,fla,tex,cal] = line.match(/(.*): capacity (-?\d+), durability (-?\d+), flavor (-?\d+), texture (-?\d+), calories (-?\d+)/)

    all[name] = {
      cap: Number(cap),
      dur: Number(dur),
      fla: Number(fla),
      tex: Number(tex),
      cal: Number(cal)
    }

    return all
  }, {})

  let recipes = combinations(Object.keys(ingredients), 100)
  console.log(recipes)

  let scores = recipes.map(r => score(r, ingredients))
  console.log(scores)
  console.log(Math.max(...scores.map(s => s.score)))

  // part2

  console.log(Math.max(...scores.filter(s => s.cals === 500).map(s => s.score)))
})()