# The light (Chaim, Dec 27: "Okay that's much better. I like it")
A ball of thousands of points of light with two eyes. Everybody calls `light` from `@/light`, nothing else in here.

| Call | What one sees |
|---|---|
| `light.is('rest' / 'greets' / 'listens' / 'thinks' / 'talks')` | looks around and blinks / hops / its ring becomes his voice / looks up, its rings race / waves run over it with every word |
| `light.point(e)`, `light.press()` | a thin stream goes there, runs around it once and stays as a still, fine line outside of it, its eyes go along / it closes in and springs open |
| `light.become('phone')` | it is a phone that rings, for 1.7 s (`{ stays: 0 }` until `home()`). phone, whatsapp, text, calendar, money, star, person, automation, pipeline, paper, done, mail, reminder, house |
| `light.name('Weiss Kitchens')` | the words, written in light, as wide as the glass when it's alone |
| `light.open()`, `light.home()` | it bursts softly, the points go to where the words of the page stand and melt into them, the page is there / the page dissolves and flies back |
| `light.make(e)` | a piece is built: points fly out, draw it, it pops up. Twenty at once are fine |
| `light.send(a, b)` | a spark runs from one place to another |
| `light.openAt(e)`, `light.closeAt(e)` | the same as open and home, for a piece of your own drawing |
| `light.go({ x, y, r })`, `light.go(null)` | an act moves it itself, and gives it back |
| `light.air()`, then `light.home()` | it hangs in the air all over the glass / everything flies together, under a second |
| `light.feel('happy' / 'wow' / 'curious' / 'sleeps', seconds)`, `wink()`, `hop()`, `knock()`, `swell(1.4)`, `look(x)` | what it says |

- Anything can come at any moment, also in the middle of something else: nothing jumps, nothing has to be waited for. A promise answers when it stands there.
- A new thing it can turn into: one drawing in `shapes.ts`.
- It draws less by itself when a screen can't keep up (7,600 to 1,000 points) and keeps that for the next time. `klLight.state` says how it runs. Without WebGL it draws with the plain canvas.
- No internet, nothing from outside.
