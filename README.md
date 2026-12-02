to run:
`pnpm install && pnpm run dev`
open: [http://localhost:5173/?loop=5#/1](http://localhost:5173/?loop=5#/1)

![The booth loop: one slide per talk with its time slots, ON NOW and UP NEXT tags](docs/booth-loop.gif)

_Shown with `?loop=3&all=true&now=2026-12-01T13:45`: Kate's talk is ON NOW and Jacob's is UP NEXT, so those two slides hold for 6 s._

By default only upcoming talk time slots and talk slides will be shown. Passed slots and slides will be dropped from rotation. Checked every 15 secs against system clock.
To override and show all slides use `?all=true` query param

open:
[http://localhost:5173/?loop=5#/1](http://localhost:5173/?loop=5#/1)
loops through talk slides starting with slide 1
with 5 seconds between them

[http://localhost:5173/#/4](http://localhost:5173/#/4)
stay on slide 4

Slide numbers (`#/1`, `#/4`) are positions in the slides currently shown, not fixed talks. As talks finish and drop out, the numbers shift:
- `#/1` always starts on the first slide still showing, so `?loop=5#/1` is safe as the booth URL all week.
- A number past the end opens the last slide; looping wraps back to slide 1.
- If the slide on screen drops out while looping, the deck goes back to slide 1.
- The address updates as the loop moves, so a reload resumes there (possibly on a different talk). Bookmark `?loop=5#/1` to always start fresh.

NOTE:
if port is used, app will use next port available
e.g. 5174, 5175, etc

## Booth screen tips

- Press `f` for full screen. Arrow keys / space still move between slides in loop mode, and the loop timer restarts after each key press.
- In loop mode the slide counter and progress bar are hidden.
- Query params combine, e.g. `?loop=10&all=true`.
- The background glows drift and pulse. The motion follows the wall clock, so it carries on across slide changes instead of restarting. It stops if the OS has "reduce motion" turned on.

## ON NOW / UP NEXT tags

- **ON NOW** marks the time slot that is running, until the slot ends.
- **UP NEXT** marks the next talk to start, with a countdown ("in 20 min") when it starts within 2 hours. Both tags can show at once.
- In loop mode, a slide carrying either tag holds for twice the loop time (`?loop=5` holds it 10 s).
- After the last talk ends, the default view shows a single "That's a wrap" slide.

## Time zone and testing

- All times are Las Vegas time (PST, UTC−8), whatever time zone the laptop is set to.
- `?now=2026-12-02T13:45` pins the clock (read as Las Vegas time) so you can check what the screen will show at any moment, e.g.
  [http://localhost:5173/?now=2026-12-02T13:45&loop=5#/1](http://localhost:5173/?now=2026-12-02T13:45&loop=5#/1)

## Changing the schedule

Talks, speakers, and times live in `TALKS` in `src/advert.tsx`. Each slot is
`run(TUE | WED | THU, "start", "end")` with 24-hour Las Vegas times, e.g. `run(WED, "13:30", "14:00")`.
The displayed time labels are generated from those, so edit only the 24-hour times.
