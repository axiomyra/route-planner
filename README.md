# Route Planner

Finds a short round trip through many delivery stops. Plain JavaScript, no libraries.

**Try it:** https://axiomyra.github.io/route-planner/

## Use it in your code

```js
const { solve, city } = require('./route-planner.js');

const stops = city(60);               // or your own list of [x, y] in km
const { order, length } = solve(stops);
console.log(order, length);
```

## Test it

```
node test.js
```

In the tests, over 10 made-up cities with 60 stops each, routes were on average 78% shorter than driving in the order received, and 15% shorter than always driving to the closest stop. All test data is made up.

## Limits

Distances are straight lines. For real vans you would need road distances, traffic and delivery times. The route is short, but it is not proven to be the shortest possible.

## Licence

MIT. Made by [Axiomyra](https://www.axiomyra.workers.dev).
