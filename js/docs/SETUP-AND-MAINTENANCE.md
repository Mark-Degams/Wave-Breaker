# Setup and maintenance

[Documentation index](WAVE-BREAKER.md) · [Application architecture](APPLICATION-ARCHITECTURE.md)

## Put the files in their expected folders

The supplied files are flat attachments. `index.html` and the build script expect this layout:

```text
wave-breaker/
  index.html
  build-ai-worker.js
  css/
    style.css
    home.css
    fx.css
  js/
    config.js
    map.js
    ai.js
    engine.js
    ai-worker.js
    ai-worker-bundle.js
    planner.js
    realtime.js
    sprites.js
    terrain-art.js
    render.js
    fx.js
    research.js
    game.js
    views/
      game-view.js
      backdrop-view.js
      home-view.js
```

Place the optional project `.gitignore` beside `index.html`. Keep the six documentation files together so their relative links work. The browser does not load the Markdown files.

## Run in a browser

**Double-click.** Open `index.html` directly in a desktop browser. The generated worker bundle supplies planning code under `file://`. The game JavaScript and styles are local. The page also requests Google Fonts, with browser font fallbacks available offline. There is no game server, package installation or account setup.

**Local HTTP.** From the directory containing `index.html`, run one of these commands if Python is available:

```bash
python3 -m http.server 8000
```

```powershell
py -m http.server 8000
```

Open `http://localhost:8000/`. On HTTP the planner fetches the live shared source files when it boots. Keep the relative directory structure if you publish the game as a static site. Reload the page after editing JavaScript.

## Regenerate the offline worker bundle

After changing `js/config.js`, `js/map.js`, `js/ai.js` or `js/ai-worker.js`, run this command from the project root with Node.js installed:

```bash
node build-ai-worker.js
```

The script writes `js/ai-worker-bundle.js` from those four inputs. It uses Node’s built-in modules. Update the generated file alongside its inputs when distributing the game for offline use.

## Local data

| Key | Stored value |
| --- | --- |
| `wavebreaker-best-1`, `wavebreaker-best-2`, `wavebreaker-best-3` | Maximum completed days recorded at game over for Easy, Normal and Hard, respectively |
| `wavebreaker-sfx` | Sound enabled as `1` or disabled as `0` |
| `wavebreaker-vol` | Volume from 0 to 1 |

The app uses `localStorage` where available. File URLs and HTTP can have separate storage, and browsers can restrict local file storage. The current map, defenses, research, active run and home planner checkboxes are in page memory.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Home screen is blank or unstyled | Verify the paths listed above and inspect the browser’s Console and Network tabs for missing files. Keep the script order in `index.html`. |
| Countdown ends but Start still waits | The AI needs a plan before the run can begin. Check the HUD for the planning status and the console for `[planner]` messages. |
| Offline AI warns about a missing or stale bundle | Run the build command and reload the page. If a browser blocks workers, try local HTTP and check that the deployment permits Blob workers. |
| UI freezes briefly while planning | The worker may have fallen back to the main thread. Check the console reason and confirm the requested planning sources are available. |
| Start works but sound is silent | Check sound and volume in the pause menu and interact with the page so the browser can enable Web Audio. |
| Lab cannot be placed | Look for a free, legal 2×2 snow footprint. Check the current drop-off exclusion and nearby protected resources. |
| A setting or best-day record appears missing | Use the same browser profile and launch URL. Browser storage can be disabled, cleared or isolated between launch modes. |

## Updating the app

| Change | Where to look |
| --- | --- |
| Balance the shop or a unit | Start with `TOWER_TYPES`, `BUILD_TIME`, `TRAITS` or `DIFFICULTY` in `config.js`. For attack timing and actual shot damage, inspect `RT_TOWER` in `realtime.js`. For expected effectiveness, inspect the evaluator in `ai.js`. |
| Add a patrol or support type | Add a config definition and placement/coverage behavior as needed. Check shop presentation, sprite fallback, live behavior, Inspect controls and AI evaluation. |
| Adjust terrain and weather | Keep biome generation, movement, refills, protection and weather context aligned in `map.js`. Art treatments live in `terrain-art.js` and `render.js`. |
| Add research | Define the project and prerequisites in `config.js`, its tree text in `research.js), and apply the bonus at the rule that should use it. |
| Change visuals or controls | Start with the views, renderer, effects and styles. Test the home, preparation, incursion and pause layouts. |

For a smoke check after changes, launch under both `file://` and HTTP. Deploy on Easy, verify a plan appears, build and inspect a defense, start a day, and check that settlement opens the next build window. After planner changes, try restarting during planning and confirm the new match receives its own route. After economy and research changes, check that displayed costs and actual deductions or bonuses agree.
