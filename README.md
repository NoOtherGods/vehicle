# Dead Letter Office

Night-shift mechanic for the U.S. Postal Service. Every page is one file, with no build and no assets.

## The game

Open `nights.html`. Five nights, five complaints, three endings. Progress is saved in the browser.

- Easy: two possible faults a night, and the game says what each reading means.
- Realistic: four possible faults a night, raw readings, new parts that can be bad, tests that only work in the right conditions, and a six o'clock deadline.
- Expert: written for a working mechanic. Two faults at once that can hide each other, every test on the truck, no hints or verdicts, a page of specs, three parts a night, and a road test that can pass with something still wrong.
- Expert has hand tools: a meter with two leads, a dial and the key (readings are worked out from the voltage at each point), a listening rod, a heat gun, a spray can, eight fuses to pull and four wheels to spin. Every move costs a minute.
- On Expert's first night a note taped to the meter teaches it step by step, on real readings, at no cost in time. A short version is in the manual every night.
- Each mode has its own save, kept every few seconds, so a night can be left and picked up in the middle.
- A truck you leave broken comes back, and it changes the ending.
- The trucks are 1988 Grumman LLVs (S-10 chassis, 2.5L throttle body injection, right-hand drive).
- The brakes, underside, cab, engine and one face are 3D models built and lit in code (WebGL2). Without WebGL2 a drawn version is used.
- To start a night with a given fault while testing: `#easy,n3,sw` or `#real,n5,ign`. `#expert,n3,1` starts expert case 1 (cases are in `XN`). Nights are `n1` to `n5`; the fault names are in `NIGHTS`.

## First demo: No Power

Open `index.html` in a browser. One file, no build, no assets.

- Mouse or touch: tap a bracketed area to look closer. Hold to pull or press.
- Keyboard: arrows choose, Enter acts (hold to pull), Esc goes back, 1-5 ask questions, M mutes.

## Concept demo: Smells Gasoline

Open `garage.html`. One truck, one full loop: clock in, work order, scan, test, replace, verify, clock out.

The fault is picked at random each shift. To force one while testing, add `#inj`, `#reg`, `#purge` or `#ect` to the address and reload.

## Garage Notes

`notes/` is a separate small site for feedback: one link can post notes, the other approves which ones get answered. It runs as a Cloudflare Pages project with a D1 database (`schema.sql`). The two keys are secrets on that project and are not in this repository.

## Working files

`nights.html` is built from the files in `source/`. See `source/README.md`.
