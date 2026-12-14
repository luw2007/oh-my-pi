# Changelog

## [Unreleased]

### Removed

- Removed the opt-in Pi-Bolt AOT binary build; standalone builds continue to use Bun bytecode.

### Fixed

- Rebuilt activity footers preserve later existing usage-row ownership and retain completed billed wait history.
- Managed skills created or updated by `learn` and `manage_skill` now disable automatic model invocation while remaining explicitly accessible; authored skills are unchanged.
- Live and restored Magpie response stats display the gateway's actual served model instead of its requested group route, without appending a requested effort that the router may not have used.
- Merged upstream compact wait-poll cards: collapsed waiting polls render the aggregate `waiting on N jobs` header instead of per-job rows, and a demoted usage footer keeps its activity line while hiding its metrics; poll displacement tests assert the retained-history contract rather than the exact card copy.
- Legacy Pi extensions calling `ctx.modelRegistry.complete()` (e.g. `pi-intercom` handover) now run instead of failing with `ctx.modelRegistry.complete is not a function`.
- System prompts no longer expose the active model identifier or change solely because the model switches; removed the `includeModelInPrompt` setting.
### Added

- Added `skills.manualSkills` glob patterns to keep skills available manually while hiding them from the model catalog, without editing their `SKILL.md` files ([#18114](https://github.com/can1357/oh-my-pi/pull/18114) by [@Shadorain](https://github.com/Shadorain))
- Added Keenable as a web search engine (`web/keenable`). It uses `KEENABLE_API_KEY` or a stored `keenable` credential when present; an explicit selection without a key uses Keenable's keyless public endpoint ([#17953](https://github.com/can1357/oh-my-pi/pull/17953) by [@KGKallasmaa](https://github.com/KGKallasmaa))
- Bash commands now visualize execution incrementally in Raw or Python-like Pseudo, with variable values beside their latest setter and bounded replay history for foreground and background jobs; PTY and user-shell runs retain their plain command view.
- Added opt-in auto-update (`update.auto`, offered by a new setup wizard step): a launch that finds a newer release installs it in the background through whatever installed omp (standalone binary, Homebrew, mise, bun, npm), shows the version and download progress beside the welcome banner's version, and the next launch runs it. Quitting mid-update does not interrupt it. Skipped under Tern, which updates its omp itself, and on Nix and source checkouts
- `omp update` now refuses to start while another update (including a background auto-update) is installing, instead of running two installers at once
- Added `none` to `edit.mode` (and `PI_EDIT_VARIANT`): it removes the `edit` tool and keeps `bash` available even when `bash.enabled` is off
- Added the default-off `providers.openaiResponsesWebsockets` setting for catalog-supported standard Responses models, independently of Codex; model/request `false` always disables it ([#17354](https://github.com/can1357/oh-my-pi/pull/17354) by [@TatsukiMeng](https://github.com/TatsukiMeng))
- Pinned sessions show a pin beside their title in the status line and the band composer's title, and `/unpin [session id]` unpins a session ([#17848](https://github.com/can1357/oh-my-pi/pull/17848) by [@SuperUserA](https://github.com/SuperUserA))
- Extensions can choose how each tool call in the main session's transcript is drawn (full, one compact row with optional extra rows, or hidden) with `pi.registerTranscriptPresenter()`, in the terminal and in Tern, and ask again for specific blocks with `ctx.ui.refreshTranscript(ids)` ([#17960](https://github.com/can1357/oh-my-pi/pull/17960) by [@materemias](https://github.com/materemias))
- Transcript presenters also choose how advisor notes, skill prompts, late diagnostics, `!`/`$` runs, background job and supervised process notices, TTSR and todo reminders are drawn (`message` and `event` blocks) ([#17997](https://github.com/can1357/oh-my-pi/pull/17997) by [@materemias](https://github.com/materemias))
- Consecutive compact transcript blocks draw as tight rows: no blank rows between them in the terminal (scrollback included) and no gaps in Tern. This covers blocks a transcript presenter draws compact and extension message renderers whose component implements `isTranscriptBlockCompact()` ([#17997](https://github.com/can1357/oh-my-pi/pull/17997) by [@materemias](https://github.com/materemias))
- Extensions can choose how each tool call in the main session's transcript is drawn (full, one compact row with optional extra rows, or hidden) with `pi.registerTranscriptPresenter()`, in the terminal and in Tern, and ask again for specific blocks with `ctx.ui.refreshTranscript(ids)`; opt in with the `extensionRenderers.transcriptPresenters` setting (default off) ([#17960](https://github.com/can1357/oh-my-pi/pull/17960) by [@materemias](https://github.com/materemias))
- Added a fullscreen extension link browser for picking links already in terminal scrollback: press Alt+O again (or Page Up) while link tags are shown, or Alt+O with no extension link on screen ([#16476](https://github.com/can1357/oh-my-pi/pull/16476) by [@materemias](https://github.com/materemias))
- Added a `cache` status-line segment (in the `full` and `nerd` presets) showing before you send whether the next message reads the prompt cache; hover it in Tern or open `/session` for why not and how much it re-sends ([#12677](https://github.com/can1357/oh-my-pi/issues/12677)) ([#17496](https://github.com/can1357/oh-my-pi/pull/17496) by [@will-bogusz](https://github.com/will-bogusz))
- Added a `:level` suffix to `^` model tags, such as `^openai-codex/gpt-6-astra:high`, that sets the tagged subagent's initial effort. Typing `:` after a mention lists the model's supported levels. The task tool's `effort` hint and `task.maxEffort` do not override the tagged level, and a per-call `model` for that agent fails as a conflict ([#17574](https://github.com/can1357/oh-my-pi/pull/17574) by [@a-glapinski](https://github.com/a-glapinski))
- Added `omp zsh`, `omp bash` and `omp sh`: run omp's built-in shell engine as that shell in your terminal. Every argument goes to the shell unchanged (`omp zsh -c 'echo $ZSH_NAME'`, `omp zsh ./script.zsh a b`, `printf 'echo hi\n' | omp zsh`, `omp bash --help`), and `omp` exits with the shell's status. Ctrl-C, `kill` and descriptors you pass (`3>file`) work as with the real shells
- `omp zsh` keeps zsh's history: it reads and writes your `$HISTFILE` in zsh's own format and locking (shared with real zsh, `extendedhistory`, `sharehistory`, `incappendhistory` and the other history options), expands `!!`, `!$`, `^old^new` and the rest of zsh's history syntax, runs `zshaddhistory`, and has full `fc`, `history`, `r`, `print -s`, `$history` and `HISTCMD`; `omp bash` gets `history -a -n -r -w -p`, `HISTTIMEFORMAT`, `HISTIGNORE`, `fc` editing and `!` expansion
- `omp zsh` runs interactively like zsh: zsh's line editor (emacs and vi keymaps, `bindkey`, `zle -N` widgets, `vared`), completion (`compinit`, `compdef`, `menu select`), job control (Ctrl-Z, `fg`, `bg`, `jobs`), prompts with `precmd`/`preexec` hooks, and the zsh modules plugins load (`zsh/zpty`, `zsh/system`, `zsh/terminfo`, `zsh/pcre`, `zsh/datetime`, …), so oh-my-zsh and powerlevel10k configs start
- RPC `bash` results now say when the output was cut: `elidedBytes`/`elidedLines` for a dropped middle, and `columnTruncatedLines`, `columnTruncatedRange`, `columnDroppedBytes` and `columnMax` for lines cut to the column cap. The Go, Python and Rust SDKs decode them ([#17957](https://github.com/can1357/oh-my-pi/pull/17957) by [@H4vC](https://github.com/H4vC))
- Added `pi.getShortcutConflict(chord)`, which tells an extension whether a key chord is free or held by omp, a keybinding (an `app.*` action or an editing key) or another extension ([#17961](https://github.com/can1357/oh-my-pi/pull/17961) by [@materemias](https://github.com/materemias))
- `unwrapHashlineHeaderPath` is exported from `@oh-my-pi/pi-coding-agent`, turning a `[path#TAG]` write/edit target into its plain path ([#17961](https://github.com/can1357/oh-my-pi/pull/17961) by [@materemias](https://github.com/materemias))
- The `devin-cli` login imports Devin CLI credentials into a stored `devin` account, so the provider no longer requires `DEVIN_API_KEY` ([#13637](https://github.com/can1357/oh-my-pi/pull/13637) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- The `devin-windsurf` login lets Windsurf Enterprise users authenticate the `devin` provider with their existing Windsurf account ([#13288](https://github.com/can1357/oh-my-pi/pull/13288) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))

### Fixed

- Thin tool images are padded to the vision model's minimum height or width instead of causing a 400 on the next turn ([#18081](https://github.com/can1357/oh-my-pi/issues/18081))
- JSON query truncation notices now report the 50KB read budget instead of the bytes shown ([#18022](https://github.com/can1357/oh-my-pi/pull/18022) by [@eggpeat](https://github.com/eggpeat))
- Extension links stay clickable and extension-drawn replies and custom messages keep their renderers on every launch, not only the first after an edit; `ctx.ui.getLinkClicksAvailable()` no longer turns false on later launches ([#18116](https://github.com/can1357/oh-my-pi/pull/18116) by [@materemias](https://github.com/materemias))
- An AST Grep capture spanning several lines shows on one `meta:` row of the result card instead of one row per line, so collapsed results no longer show its later lines and a blank line inside it no longer splits the match from its file ([#18105](https://github.com/can1357/oh-my-pi/pull/18105) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Extension shortcuts on a reserved chord spelled with a different modifier order (e.g. `ctrl+shift+p`) are now ignored like the reserved spelling ([#17961](https://github.com/can1357/oh-my-pi/pull/17961) by [@materemias](https://github.com/materemias))
- When extensions register one shortcut in different spellings (`alt+ctrl+x` and `ctrl+alt+x`, or `?` and `shift+?`), only the last one loaded is bound, as with identical spellings, instead of the first silently winning
- Building from source works again instead of stopping at the dependency install ([#18074](https://github.com/can1357/oh-my-pi/pull/18074) by [@Maziar123](https://github.com/Maziar123))
- `.`/`c` continue works again after `/handoff` or a compaction summarized away your last prompt, instead of reporting "Nothing to resume"
- Fixed `omp bash` and `omp sh` starting without a visible prompt when `PS1` is unset
- The cache miss marker (`display.cacheMissMarker`) now flags turns that re-send most of the conversation even when the shared system prompt block was still cached, as happens after an idle gap while other sessions keep that block warm
- A running session no longer falls back to a setting's default when `config.yml` gains a value its omp version doesn't know (such as an `edit.mode` a newer omp added); it keeps the value it had, so the edit doesn't change its tools and throw away every open session's prompt cache
- Forcing a queued message with Enter now resumes the agent even when interruption races tool completion or model preparation
- `.`/`c` continue no longer fails with "Nothing to resume" in a session started by a `/skill:` command
- Interrupting a Python eval cell that is waiting on a top-level `await` (Esc, a timeout, or an awaited tool call) now cancels the cell and keeps the kernel and its variables ([#18115](https://github.com/can1357/oh-my-pi/pull/18115) by [@Winston-Hsiao](https://github.com/Winston-Hsiao))
- Apostrophes in slash-command and prompt-template arguments, such as `/fix the user's login bug` or `/fix don't break it`, now reach `$ARGUMENTS` and `$1`, `$2`, … intact instead of being stripped and merging the rest of the line into one argument ([#18008](https://github.com/can1357/oh-my-pi/issues/18008))
- Long bash output cut in the middle no longer splits a line at the `[…N ln elided…]` marker, and its "Showing lines …" notice now names the lines actually shown, ending at the output's real last line ([#17957](https://github.com/can1357/oh-my-pi/pull/17957) by [@H4vC](https://github.com/H4vC))
- A bash command that prints nothing and succeeds now returns `(no output, exit code 0)` instead of a bare `(no output)`, so an empty diff or search no longer reads like a failed command ([#17957](https://github.com/can1357/oh-my-pi/pull/17957) by [@H4vC](https://github.com/H4vC))
- The first frame of a new session always shows your configured default model and the thinking level a new session starts at; a session launched with `--model`, a model switched mid-session, or a project-only default no longer leaks into other folders' first frame
- Added `tui.motion` (`full` / `reduced` / `none`, also `--motion` and `PI_MOTION`), one switch over spinners, the thinking pulse, shimmer and the status-line blink/fade for many-pane or reduced-motion use; a `tui.spinnerInterval` you set still wins over the preset ([#14240](https://github.com/can1357/oh-my-pi/pull/14240) by [@mccraigmccraig](https://github.com/mccraigmccraig))
- Added `tui.spinnerInterval` (also `--spinner-interval` and `PI_SPINNER_INTERVAL`) to slow every spinner, the terminal title included, or pin them static with `0` ([#14240](https://github.com/can1357/oh-my-pi/pull/14240) by [@mccraigmccraig](https://github.com/mccraigmccraig))
- Skills listed in the system prompt get their compressed routing hint instead of a cut-off description when the hint runs past 12 words but fits 160 characters; skills an earlier version gave up on are compressed again
- Uncached skill descriptions no longer send background model requests after the session-tree cost cap is reached, and their completed spend counts toward the cap ([#18016](https://github.com/can1357/oh-my-pi/issues/18016))
- Added `tui.maxFps` (also `--max-fps` and `PI_MAX_FPS`) to cap how often the TUI repaints; keystroke echo keeps 30 fps ([#14240](https://github.com/can1357/oh-my-pi/pull/14240) by [@mccraigmccraig](https://github.com/mccraigmccraig))
- The idle recap no longer disappears when the session is resumed, restarted or its transcript is rebuilt; the latest recap stays at the end until the conversation moves on ([#18113](https://github.com/can1357/oh-my-pi/pull/18113) by [@materemias](https://github.com/materemias))
- Fixed a chat session that ends up on the model assigned to the `web` (or another model-kind) role adopting that role's retry fallback chain and cycling `web/*` search providers as chat models, each failing with `Unhandled API in mapOptionsForApi: web-search` ([#18056](https://github.com/can1357/oh-my-pi/pull/18056) by [@haesol-shin](https://github.com/haesol-shin))

### Changed

- Tool-set, learned-skill and memory-prompt changes that arrive while a turn is streaming now take effect at the next turn instead of mid-turn, so the running turn keeps byte-identical requests and its prompt cache
- Local Whisper speech-to-text and the local tiny model install their Transformers.js runtime on first use instead of with omp, so installs are smaller; first use needs network access
- Local Parakeet and Nemotron speech runtimes now install on first use in source and npm installs too, reducing initial install size; first use needs network access
- `wait` with nothing new now returns after 5s instead of blocking up to 30 minutes, the window growing 5s → 10s → 30s → 1m → 5m across back-to-back waits (5s again after news or a minute away); from the second idle wait on it tells the agent to get on with work that does not need the result instead of waiting
- In a Tern that types streamed text out itself, omp sends assistant text and thinking as they arrive instead of pacing them, so streaming costs omp less CPU; other terminals keep omp's smooth reveal
- Source-checkout sessions start faster and record the commit and branch without hashing uncommitted changes; existing build stamps remain readable.
- The agent's `bash` tool never touches your shell history or completion: it records no history, `fc -R/-W` and `history -r/-w` fail, it has no line editor, `compinit`/`zle`/`bindkey` modules and bash's `complete`/`compgen`/`bind` are unavailable, and a `zsh -i` or `bash -i` it starts skips `.zshrc`/`.bashrc`

- A CLI flag, session-only settings write or SDK override now outranks the setting's environment variable, so `PI_MOTION=none omp --motion full` runs with full motion; env vars still outrank every settings file
- Updated abort error handling for JS and Python tools to propagate original abort reasons
- Subagents now move into worker threads when many run at once, so their model streaming and tool work no longer competes with the TUI: up to 3 concurrent subagents run on the main thread, 4 add a worker, and each doubling (8, 16, 32) adds one more, up to the new `task.workerThreads` (default 4; `0` keeps every subagent on the main thread). Each subagent goes where the fewest are running; a needed worker starts while the model is still streaming the spawning call and exits a minute after its last subagent finishes or parks. IRC, the Agent Hub and focus view, `agent://`/`history://`/`proc://`, parking and revival, async jobs, cost caps, account pools and OAuth refresh, runtime model providers, MCP, memory, telemetry, `PI_PROXY` and logs keep working across the thread boundary. If omp's own files change while it runs (a source checkout or an in-place update), new subagents run on the main thread until omp restarts
- Interactive startup reaches the first frame ~75ms sooner with skills listed in the system prompt: background skill-description compression now starts after the first frame, and resolves its model once per batch of uncached skills instead of once per skill
- Startup release notes ("What's New") now appear just after the first interactive frame instead of being resolved before the session starts; a launch quit before that frame keeps them for the next start
- `wait` reports jobs that finish within 1.5 s of each other in one result instead of one wait call per job
- Broadcasts and progress notes from other agents no longer cut short a `wait` (or interrupt running bash/eval); they arrive after the wait returns. A direct message still ends the wait, and the result now carries every message queued by then instead of one per call
- A `wait` for a reply to a message you sent gives up after 5 minutes instead of 30, and returns at once when the agent asked is waiting on the user (`ask`, an approval)
- Subagent and task prompts no longer tell agents to message or broadcast before editing shared files; subagents message only to get unblocked and wait only on their own jobs
- Subagents can no longer broadcast: `write agent://all` from a subagent fails and points it at a direct `agent://<id>` message, and subagent prompts no longer advertise `agent://all`. The main agent can still broadcast
- Factory Droid Gemini 4 Argon sessions keep its earlier turns intact through save and reload, and the image clamp counts those turns at the size Argon is sent ([#17861](https://github.com/can1357/oh-my-pi/pull/17861) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed
- A grouped `read` row that names a URL links the whole URL instead of only its last path segment, so a click anywhere on the visible URL opens it; the row's last `/` no longer splits it into a dim prefix and a linked tail ([#18071](https://github.com/can1357/oh-my-pi/pull/18071) by [@iacore](https://github.com/iacore))
- Fixed a second `ask` note on a later single-select question reopening and replacing the previous question's note ([#17979](https://github.com/can1357/oh-my-pi/issues/17979))
- Fixed the first run of a compiled binary after an install or upgrade keeping every subagent on the main thread and failing `omp --smoke-test` with `SubagentCodeChangedError` for the native addon it had just extracted ([#18060](https://github.com/can1357/oh-my-pi/issues/18060))

- Retrying an aborted turn keeps the unsent composer draft instead of clearing it ([#17977](https://github.com/can1357/oh-my-pi/pull/17977) by [@Shadorain](https://github.com/Shadorain))
- Fixed the `tts` tool never producing Grok Voice audio: xAI rejected every request for a missing `language`, so it silently fell back to local Kokoro. The tool's `language` is now sent to xAI, which auto-detects when it is omitted ([#17992](https://github.com/can1357/oh-my-pi/pull/17992) by [@Mirceone](https://github.com/Mirceone))
- Fixed Windows bash output on non-UTF-8 code pages (Korean, Chinese, Japanese, …) turning into mojibake for the rest of a command after a builtin wrote one invalid byte (`printf '\xeb'`, `cut -c` through a CJK character); the stray byte now becomes `�` on its own line, and native programs' ANSI output still decodes, including through `| head` or from `cat` of a legacy file ([#17947](https://github.com/can1357/oh-my-pi/pull/17947) by [@H4vC](https://github.com/H4vC))
- Fixed Hindsight silently dropping the last mental model (often `User Preferences`) from the prompt once models outgrew their share of the render budget ([#17548](https://github.com/can1357/oh-my-pi/issues/17548), [#17955](https://github.com/can1357/oh-my-pi/pull/17955) by [@harshaygadekar](https://github.com/harshaygadekar))
- Subagent turns woken by IRC, restored after a restart, or run again by a workpool now keep their `task.softRequestBudget` guard instead of running without one ([#17988](https://github.com/can1357/oh-my-pi/pull/17988) by [@sinhduc01](https://github.com/sinhduc01))
- The run status `blocked` indicator of a focused subagent follows the subagent's own approval mode, tool policies, remembered grants, and "approve for this session" answers instead of the main session's
- In the bash tool, `exec >file`, `exec 2>/dev/null` or `exec <file` no longer redirects every later command of the session; each command starts with its own stdin, stdout and stderr
- In the bash tool, an `EXIT` trap fires once, at the end of the command that set it, instead of again after every later command
- In the bash tool, output a background job (`(sleep 1; echo late) &`) writes after its command ended no longer shows up in a later command's output
- In the bash tool, `env -i` no longer passes inherited variables whose names are not shell names (`A-B=1`) to the program, and `X=v env -i`/`X=v env -u X` no longer pass an exported outer `X`
- In the bash tool, `xargs` reports a command killed by a signal as GNU xargs does: `xargs: CMD: terminated by signal N`, no further commands, status 125
- On macOS, starting a bash tool session no longer briefly sets pi's umask to 022, which could give files created at that moment the wrong permissions
- In the bash tool, an executable script without a `#!` line started in the background with its input from a FIFO (`./script < fifo &`) runs as a bash script instead of failing with `Exec format error`
- Fixed subagents hanging forever in an async Python `@tool` call that waits on a kernel-global `asyncio.Lock` (or other asyncio primitive) another subagent's call held; concurrent async tool calls now share one event loop
- Interrupting or cancelling a subagent mid-call now cancels an async Python `@tool` coroutine, releasing any locks it holds, and the subagent sees `Python tool request was cancelled` instead of `Python tool call returned an invalid response`
## [18.18.8] - 2026-11-11

### Changed

- `curl -fsSL https://omp.sh/install | sh` and `install.ps1` now install the standalone binary by default, even when bun is present, so installs get delta updates; pass `--source`/`-Source` for a bun package install
- Ask forms can attach notes to selected options; those notes accompany the answers separately from submitted form values ([#18779](https://github.com/can1357/oh-my-pi/pull/18779) by [@Shadorain](https://github.com/Shadorain))

### Fixed

- Dialogs that give their keys to a list or field inside them no longer stop responding when that part is redrawn, e.g. `/mcp add <name>` after picking a transport, or the Agent Hub transcript viewer after its agent goes away ([#22844](https://github.com/can1357/oh-my-pi/pull/22844) by [@JustasMasiulis](https://github.com/JustasMasiulis))

## [19.6.1] - 2026-12-14

### Breaking Changes

- `/modelpreset switch` now sets `modelPreset`, the default preset for new sessions, instead of rewriting `modelRoles`. Sessions remember their preset by name, so saved preset edits apply when they resume. Presets override only the roles they specify: omitted roles fall back to `modelRoles`, `null` unsets a role, and `--config` takes precedence. Changes to preset-controlled roles or `defaultThinkingLevel` stay local to the session until you run `/modelpreset save`; config saves report these as unsaved preset edits, and resuming, forking, or rewinding warns about them ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).

### Added

- Use `/modelpreset clear` or choose “no preset” in the picker to return to the configured role models and start new sessions without a preset ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Replies now support callouts, collapsible details, tabs, columns, card grids, timelines, stat tiles, and trees. Inference markers stand out, file-and-line references are clickable, and diff blocks highlight changes line by line.
- `/precise` now follows up on suspected anomalies with measurements or diagnosis, checking whether a proposed action would affect running sessions, services, user data, or version history before proceeding.
- Click a pasted-text label in a sent Tern message to open the full text in the editor.
- Enable `wait.watchdog: true` to interrupt long waits when a background job or subagent goes quiet, no update reaches you, or completed results are waiting to be processed.
- Extensions can use `ctx.ui.searchSelect` to fetch options as users type and page through results. The `searchSelect` helper falls back to dialogs on RPC and ACP.

### Changed

- Subagents now edit a shared working tree. The main agent acts on each result as it arrives and builds and validates once per wave instead of having each subagent build separately.
- File moves and renames from Bash commands or eval cells now appear as a single move rather than a deletion and a write.
- Consecutive waits interrupted by background job output now appear in one card with all reported lines and the total wait time.
- Long sessions fork faster through `/fork`, `--fork`, and Tern. Resuming long sessions in the terminal is also faster, especially on Windows.
- The pull and merge request picker in `/review` and `/annotate code-review` now searches all open requests as you type, lets you load more results, and opens request numbers or pasted links directly ([#22760](https://github.com/can1357/oh-my-pi/issues/22760)).

### Fixed

- Old Homebrew kegs on macOS are now cleaned up during updates when `lsof` only reports stat warnings for other mounts, such as an unreachable Time Machine share, instead of being kept because of those unrelated warnings
- A keg is still kept when `lsof` warns about the mount that actually holds it
- SVG images embedded in replies stay sharp when zoomed in Tern.
- `/clear` now prevents earlier history from resurfacing during exit recovery, manual retries, or checkpoint restoration ([#22812](https://github.com/can1357/oh-my-pi/pull/22812) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Tern stays responsive as transcripts grow, including while tool output streams.
- Forking or navigating into a batch of tool calls now uses the active branch’s recorded results without pulling in answers from sibling branches. Outside the active branch, it uses the newest answer ([#22813](https://github.com/can1357/oh-my-pi/pull/22813) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Rewinding or branching a prompt now restores its original attachment sources in the draft without carrying over old notices. `/tree` summaries include the rewound prompt, even at the root, and `history://` cutoffs keep attachment notices with their originating prompt ([#22814](https://github.com/can1357/oh-my-pi/pull/22814) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Messages queued after a model switch now use the compaction shown in the composer before sending. Over-limit requests no longer attempt server-side compaction or retry with inlined images before compaction can recover.
- Approving a session-only `cfg://modelRoles` change no longer approves untouched roles assigned by project config or a project-defined preset.
- SDK sessions created without explicit settings no longer share preset changes. An SDK settings overlay bound to its own preset no longer inherits omitted roles from its parent session’s preset.
- Binary output from Bash commands no longer produces spurious image attachments ([#22744](https://github.com/can1357/oh-my-pi/issues/22744)).
- Pasting code with angle-bracketed types no longer triggers a false secret warning.
- Viewing a `/tan` tangent no longer shows the tangent’s own card at the end of its transcript.
- Composer predictions, `/btw`, recaps, handoff, auto-learn, and native compaction now preserve the conversation settings and context needed to reuse its prompt cache, including in Persistent mode and with External Thinking enabled. Persistent-mode forks and tangents also reuse the cache on their first request ([#22767](https://github.com/can1357/oh-my-pi/issues/22767)).
- Replanning todos no longer replaces the session title with an example title from the title-generation prompt.
- With `memory.backend: mnemopi`, the first `omp -p` or RPC prompt after startup now includes automatically recalled memories, and `recall` works on that first turn ([#22729](https://github.com/can1357/oh-my-pi/issues/22729)).

### Removed

- Removed the `out://` mid-turn reply channel and its `out.enabled` setting. The agent now replies in its final message.

## [19.6.0] - 2026-12-12

### Added

- Toggle `/precise` mode (exclusive with `/plan`, `/vibe`, and `/goal`) to automatically continue turns when Jev detects cut corners, up to 3 corrections before marking the session done.
- Choose `/effort persistent` or `--thinking persistent` on supported Codex models such as GPT-6.3 Astra for long-running work with a renewable task deadline.
- Read a file or directory at a Git revision with `git://show/<rev>:<path>`, without checking it out.
- Set `compat.uncachedInstructions: false` in `models.yml` for an OpenAI Responses proxy that rejects `developer` messages; GPT-6.2 and later then send system prompts in `instructions` ([#22716](https://github.com/can1357/oh-my-pi/pull/22716) by [@TatsukiMeng](https://github.com/TatsukiMeng))
- See each turn's time, tokens and cost under the answer that ends it in the terminal UI too (`4.0s · 3K tok · $0.02 this turn`), the same line Tern shows.
- Pick what usage lines show with `display.usage.items`: turn time, tokens and cost under a turn's last answer (the default), and each request's time, Δ, duration, input, output, cache, time to first token, speed and cost under it. Turn them all off with `display.usage.enabled`.

### Changed

- `display.usage.items` replaces `display.showTokenUsage` and `display.showTurnTime`; your existing values carry over. Usage Items is hidden in settings while Usage Lines is off.
- In Tern, `/tan` shows its card as soon as you send it, with animated dots until the tangent is named, instead of "Naming background tan…" and "Dispatched background tan …" lines in chat.
- `omp usage` and `/usage` now show one Google AI Ultra monthly allowance and list each model's share below it. The status line shows the account total.
- `/fast` and `/ultrafast` autocomplete now indicate when the current model has no matching speed tier
- Switching models with `/switch` or Alt+P now applies immediately, even when the context exceeds the new model's window. Compaction runs before your next message, starting with spotlight → shake (even below the idle compaction threshold when the new model would compact anyway), and you can dismiss it from the composer. Cancelling compaction no longer cancels the switch.
- In a terminal ask form, PgUp/PgDn now page through a question taller than the card before moving to the previous or next question ([#22645](https://github.com/can1357/oh-my-pi/pull/22645) by [@RiriAgent](https://github.com/RiriAgent)).
- The mouse wheel over a terminal ask form now scrolls a question taller than the card, then the transcript once the question's edge is reached ([#22646](https://github.com/can1357/oh-my-pi/pull/22646) by [@RiriAgent](https://github.com/RiriAgent)).

### Fixed

- The Agent Hub transcript viewer shows a duration for turns started by a `/skill:` or collab prompt.
- Codex request usage rows now count orchestration tokens, so their input, output and cache add up to the turn's totals and match its cost.
- Returning to an idle session or subagent view no longer times its next run without a prompt from the earlier prompt.
- Typing into a cold session no longer offers or starts Spotlight compaction for a Stencil account whose Spotlight access is unconfirmed: the pending-compaction chip shows the next method while omp checks access, then switches to Spotlight once access is confirmed
- <kbd>Home</kbd>/<kbd>End</kbd> in the Agent Hub now select the first/last agent in the roster and the first/last row in Activity ([#22675](https://github.com/can1357/oh-my-pi/issues/22675))
- Launches with `--append-system-prompt`, which Tern passes to every omp it starts, show the first frame right away instead of ~300 ms later
- ACP `tool_call` locations for edits carry the first changed line, so hosts such as Zed follow the edit instead of reopening the file at its first line ([#22551](https://github.com/can1357/oh-my-pi/pull/22551) by [@brainrake](https://github.com/brainrake))
- Magic keywords in a `/skill:` draft now glow in the sent skill card, as they do in a user bubble ([#22575](https://github.com/can1357/oh-my-pi/issues/22575)).
- A bash result saved to the session file no longer keeps the arguments of the programs the command started, so a token passed as `curl -H "Authorization: Bearer $(secret-tool lookup …)"` stays out of it, as other expanded values already did ([#22555](https://github.com/can1357/oh-my-pi/pull/22555) by [@tenko-labs](https://github.com/tenko-labs))
- HTML session exports now show text and images in skill prompts and other custom messages instead of raw JSON ([#22628](https://github.com/can1357/oh-my-pi/pull/22628) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- On Windows, `omp plugin marketplace add` and `update` of a git marketplace no longer fail with `EPERM` while antivirus software scans the fresh clone ([#22661](https://github.com/can1357/oh-my-pi/pull/22661) by [@coconutbird](https://github.com/coconutbird)).
- `omp -p` runs whose subagents ran on worker threads no longer exit with code 1 and "the event loop drained while it was still pending" while the last subagent session shuts down ([#22629](https://github.com/can1357/oh-my-pi/pull/22629) by [@Dangerboi](https://github.com/Dangerboi))
- A printed `tab.observe()` element now lists its states right after its role (`[5] checkbox checked=false "…"`), so the output's column cap cuts a paragraph-long label before a checkbox's `checked=false` ([#22652](https://github.com/can1357/oh-my-pi/pull/22652) by [@will-bogusz](https://github.com/will-bogusz))
- A Chromium the browser tool starts from an `app` executable path on omp's own profile now has printing off and no password-leak dialog, like managed Chromium ([#22653](https://github.com/can1357/oh-my-pi/pull/22653) by [@will-bogusz](https://github.com/will-bogusz))
- Thinking panels now hide placeholder-only reasoning, including `reasoning unavailable`, without hiding real thinking from the same reply.
- Idle compactions now show one expandable divider with the trigger and token counts, including when reopening older sessions.
- In Tern, consecutive reasoning summaries now share one timeline and timer instead of starting another “Thinking…” section.
- Shake no longer leaves `[shaken ~N tokens …]` placeholders inside past tool calls, which led models to repeat those calls with the placeholder as their input. A large tool input is now dropped together with its output, and sessions shaken by earlier versions show those inputs intact again.
- Fixed raw SSE diagnostics keeping large decoded stream chunks in memory through short captured lines and event names ([#22612](https://github.com/can1357/oh-my-pi/pull/22612) by [@brendangreenley](https://github.com/brendangreenley)).
- Waking a parked subagent in the same process no longer brings hidden skills back into its prompt ([#22610](https://github.com/can1357/oh-my-pi/pull/22610) by [@shgew](https://github.com/shgew)).
- `find` reserves time to verify matches when the keyword scan or ranking stalls, and checks the strongest candidates first ([#18335](https://github.com/can1357/oh-my-pi/issues/18335), [#18853](https://github.com/can1357/oh-my-pi/issues/18853), [#22613](https://github.com/can1357/oh-my-pi/pull/22613) by [@Dave3991](https://github.com/Dave3991)).
- Shake, spotlight, smolscan, and per-turn pruning now trim history behind an OpenAI remote compaction when the active model reads that history instead of replaying the remote compaction.
- MCP OAuth logins now request the scope named by the server's `WWW-Authenticate` challenge (such as `offline_access`) over the resource's `scopes_supported`, so the login can be refreshed ([#22631](https://github.com/can1357/oh-my-pi/pull/22631) by [@loup-peluso](https://github.com/loup-peluso)).
- `/ultrafast` and a configured `ultrafast` tier now fall back to Fast on models such as GPT-6.3 Astra. `/ultrafast` reports the fallback instead of saying Ultrafast is enabled.
- rejected `/fast` and `/ultrafast` commands now fail instead of reporting success to ACP hosts
- An MCP OAuth login that expired without a refresh token, or whose refresh its authorization server refused, is no longer sent: the server is connected without credentials and a warning names the reason and `/mcp reauth`; a server that then refuses reports the login as needing renewal ([#22633](https://github.com/can1357/oh-my-pi/pull/22633) by [@loup-peluso](https://github.com/loup-peluso)).
- Closing one session under a supervisor that kills its process tree (such as Paseo) no longer takes down the shared omp daemon that other sessions use, and closing a session after its daemon connection was lost no longer fails with "Session lease daemon connection was lost" ([#22618](https://github.com/can1357/oh-my-pi/issues/22618))
- Removed `KEY=value` environment-assignment guessing from pasted secret detection; pasting now flags only known credential patterns, connection-URL passwords, and standalone high-entropy tokens.
- Tern shows compaction results once, on the token divider. Model switches, speed changes, tool toggles and settings saves no longer repeat what’s on screen. Command output and warnings stay readable in chat.
- Terminal program status (OSC 7501) and the title now report `working` as soon as you submit a prompt, instead of after its preparation finishes, and return to `idle` if the prompt is cancelled or fails before the turn starts ([#22637](https://github.com/can1357/oh-my-pi/issues/22637)).
- Provider warnings from a subagent’s task completion probe now identify the subagent’s session instead of its parent’s ([#22609](https://github.com/can1357/oh-my-pi/pull/22609) by [@shgew](https://github.com/shgew)).
- An `eval` cell that moved to the background no longer keeps its spinner turning, and the terminal repainting, after the call returns; finished tool cards always draw still ([#22585](https://github.com/can1357/oh-my-pi/pull/22585) by [@glowingsteam](https://github.com/glowingsteam)).
- Fixed queued ACP prompts hanging when their session is closed ([#22599](https://github.com/can1357/oh-my-pi/pull/22599) by [@jorgoose](https://github.com/jorgoose)).
- Fixed the status line usage segment staying blank on an idle session after switching model or account while a usage fetch was still running, until the next event or usage poll (none with `usage.refreshInterval` off) ([#22596](https://github.com/can1357/oh-my-pi/pull/22596) by [@jorgoose](https://github.com/jorgoose))
- Fixed a hidden goal-continuation turn sometimes starting while the exit prompt asks whether to remove this session's worktrees, writing into a worktree about to be removed ([#22597](https://github.com/can1357/oh-my-pi/pull/22597) by [@jorgoose](https://github.com/jorgoose))
- Fixed background `/compact handoff` summaries being discarded when threshold auto-compaction starts during generation ([#22600](https://github.com/can1357/oh-my-pi/pull/22600) by [@jorgoose](https://github.com/jorgoose)).
- Fixed an abort during the short delay before a TTSR retry leaving the TTSR abort flag set, so a later unrelated abort was treated as a silent TTSR rewind ([#22601](https://github.com/can1357/oh-my-pi/pull/22601) by [@jorgoose](https://github.com/jorgoose))
- A running session now uses an MCP OAuth login stored by another omp process (for example `/mcp reauth` in another terminal) on its next connect, instead of connecting without an `Authorization` header until it restarts ([#22632](https://github.com/can1357/oh-my-pi/pull/22632) by [@loup-peluso](https://github.com/loup-peluso)).
- ACP sessions now pick up rule and context-file edits made while `omp acp` runs; each `session/new`, `session/load` and `session/fork` reads them from disk ([#22627](https://github.com/can1357/oh-my-pi/pull/22627) by [@nick-maderight](https://github.com/nick-maderight))
- A session no longer keeps running after the `yield` that completes a workpool batch: it ends the run, as the task executor already did ([#22554](https://github.com/can1357/oh-my-pi/pull/22554) by [@Dangerboi](https://github.com/Dangerboi))
- In `/btw` questions and follow-ups, you can see pasted images instead of raw attachment tags and local file paths ([#22724](https://github.com/can1357/oh-my-pi/pull/22724) by [@wolfiesch](https://github.com/wolfiesch))

### Removed

- Removed the `read` tool's `rev` parameter; read files at a revision with `git://show/<rev>:<path>` instead.
- `/fast` and `/ultrafast` now update the model indicator in Tern without a redundant popup. Unsupported speeds show a warning instead, with `/fast on` suggested when available.
- Charts and SVG figures now draw their six series colors (`--c1`…`--c6`) distinct in every theme; in themes such as `mahogany` and `onyx` the first two series of a stacked bar no longer share one color ([#22605](https://github.com/can1357/oh-my-pi/issues/22605))

## [19.5.1] - 2026-12-11

### Added

- Added the CoralBricks subscription provider (`coralbricks-subscription`) for DeepSeek V4.1 Flash Value, DeepSeek V4.1 Flash Abliterated, and Amazon Ergo 1.0 Value. Its one-at-a-time plan limit defaults per subscription credential across omp processes in a config root, best-effort when the shared slot broker is unavailable ([#22493](https://github.com/can1357/oh-my-pi/pull/22493) by [@iamtimmy](https://github.com/iamtimmy))
- Use `omp -p --output-schema <json|path>` to return a schema-valid result from a headless run, even with `--no-tools`. Text mode prints only the result JSON. Validation is strict by default; use `--output-schema-mode permissive` to opt out of strict mode. The run exits with code 4 if it produces no valid result ([#22397](https://github.com/can1357/oh-my-pi/pull/22397) by [@Dangerboi](https://github.com/Dangerboi)).
- Press Escape before a turn produces any output to withdraw it and restore the prompt to the editor without leaving an empty interrupted turn.
- Large `read` results on Google AI Ultra Gemini 4 Carbon now use Snapcompact frames on the direct Google Interactions endpoint when `snapcompact.toolResults` is enabled ([#22401](https://github.com/can1357/oh-my-pi/pull/22401) by [@will-bogusz](https://github.com/will-bogusz)).
- Set `mnemopi.denseMinCosine` to control the minimum cosine similarity for vector-only memory recall. It overrides both `MNEMOPI_DENSE_MIN_COSINE` and the model default ([#21805](https://github.com/can1357/oh-my-pi/issues/21805)).
- JavaScript eval cells can cancel individual tool calls with `tool.<name>(args, { signal })` without stopping the cell or its other calls. Cancellation also stops a running shell command, and an already-aborted signal prevents the call from starting ([#22369](https://github.com/can1357/oh-my-pi/pull/22369) by [@gregheerkens](https://github.com/gregheerkens)).
- Inspect repositories with `git://status`, `git://log`, and `git://` diff ranges (`..` and `...`), with `?stat=1` and `?path=` filters. Use `read` with `rev` to inspect files or directories at a Git revision without checking it out ([#22495](https://github.com/can1357/oh-my-pi/pull/22495) by [@asuffield](https://github.com/asuffield), [#22497](https://github.com/can1357/oh-my-pi/pull/22497) by [@asuffield](https://github.com/asuffield)).

### Changed

- The Max In-Flight Requests settings editor shows a provider's plan limit, refuses a value above it, and says that clearing your limit keeps the plan limit. Step summaries skip plan-capped providers the same way they skip providers you capped ([#22493](https://github.com/can1357/oh-my-pi/pull/22493) by [@iamtimmy](https://github.com/iamtimmy))
- Hashline edit errors show surrounding lines that can be used immediately to retry the edit. An edit header with no operations now lists the supported operation forms.
- `git://diff` and `git://commit` now preserve patches for large files and save patches larger than 64 KiB to `local://<N>.log` ([#22496](https://github.com/can1357/oh-my-pi/pull/22496) by [@asuffield](https://github.com/asuffield)).

### Fixed

- Separated the automatic thinking marker from the resolved thinking-level icon in the status line ([#22512](https://github.com/can1357/oh-my-pi/pull/22512) by [@akainth015](https://github.com/akainth015)).
- Corrected the environment variable guide: `PI_NO_SYNC_OUTPUT` disables synchronized terminal output only when set to `1`, and unused terminal flags are no longer listed ([#22538](https://github.com/can1357/oh-my-pi/pull/22538) by [@eggpeat](https://github.com/eggpeat)).
- When a response stream stalls, recovery now preserves text already shown and discards unfinished tool calls ([#22511](https://github.com/can1357/oh-my-pi/pull/22511) by [@yeongjunyoo](https://github.com/yeongjunyoo)).
- On macOS, Homebrew upgrades initiated by omp retain older versions to protect active sessions. Later upgrades try to remove unused versions according to Homebrew cleanup preferences. If cleanup is deferred, close sessions using older versions before running `brew cleanup can1357/tap/omp` ([#22529](https://github.com/can1357/oh-my-pi/pull/22529) by [@AbyssSkb](https://github.com/AbyssSkb)).
- The status line’s `cache_hit` rate now reflects only the main agent’s assistant turns since the most recent compaction or reset, excluding auxiliary and subagent calls ([#22366](https://github.com/can1357/oh-my-pi/issues/22366)).
- Headless runs with `-p --wait-async` now wait for shell jobs with a finite timeout so the model receives their results. Without the flag, those jobs remain observe-only ([#22422](https://github.com/can1357/oh-my-pi/issues/22422)).
- Observe-only background jobs no longer invalidate a subagent’s completed `yield`. Running-job notices now list only jobs that keep the run open ([#22457](https://github.com/can1357/oh-my-pi/pull/22457) by [@Dangerboi](https://github.com/Dangerboi)).
- Structured subagent reminders now identify the final chance to submit a complete `yield`, explain when workpool workers must return a keyed item, and clarify strict-mode requirements in task and `yield` retries ([#22456](https://github.com/can1357/oh-my-pi/pull/22456) by [@Dangerboi](https://github.com/Dangerboi)).
- When a subagent run reopens, newly yielded sections can replace its previous result. Finalizing without data no longer pulls in sections from before that finalization ([#22458](https://github.com/can1357/oh-my-pi/pull/22458) by [@Dangerboi](https://github.com/Dangerboi)).
- The setting to hide thinking blocks now also hides them while responses stream ([#22414](https://github.com/can1357/oh-my-pi/issues/22414)).
- Session titles made from leaked model control tokens are discarded and regenerated on the next turn ([#22502](https://github.com/can1357/oh-my-pi/pull/22502) by [@Xytronix](https://github.com/Xytronix)).
- URL reads no longer launch a headless browser when `browser.enabled` is off ([#22403](https://github.com/can1357/oh-my-pi/issues/22403), [#22427](https://github.com/can1357/oh-my-pi/pull/22427) by [@Yahiro025](https://github.com/Yahiro025)).
- HTML session exports now show Python code and output in the transcript, with searchable code previews in the sidebar ([#22531](https://github.com/can1357/oh-my-pi/pull/22531) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- Non-interrupting stream rules now fire on retried tool calls when the original turn failed, such as after a rate limit ([#22484](https://github.com/can1357/oh-my-pi/pull/22484) by [@Xytronix](https://github.com/Xytronix)).
- `history://current` and `history://current/full` now honor `?detail=`, `?budget=`, and `?turns=` just like `history://<id>`. Invalid `?detail=` values now report the supported kinds and levels ([#22441](https://github.com/can1357/oh-my-pi/pull/22441) by [@wolfiesch](https://github.com/wolfiesch)).
- Experimental context rollover now preserves the original request alongside later user corrections and cancellations that are still in the retained conversation ([#22429](https://github.com/can1357/oh-my-pi/pull/22429) by [@vgy789](https://github.com/vgy789)).
- When a setting changes a tool’s parameters mid-session, the tool catalog in the system prompt now updates to match. This includes Gemini’s default configuration ([#22509](https://github.com/can1357/oh-my-pi/pull/22509) by [@Xytronix](https://github.com/Xytronix)).
- ACP sessions closed in plan mode now reopen in ACP with the model and effort used before planning. Opening the same session in the terminal UI resumes it in plan mode ([#22426](https://github.com/can1357/oh-my-pi/pull/22426) by [@antiquelooper](https://github.com/antiquelooper)).
- The task tool’s agent list now shows each agent’s configured model override or frontmatter model, including fallback candidates in order ([#22485](https://github.com/can1357/oh-my-pi/pull/22485) by [@Xytronix](https://github.com/Xytronix)).
- Switching models now respects the new model’s Snapcompact frame rules even when both models use the same primary frame size ([#22399](https://github.com/can1357/oh-my-pi/pull/22399) by [@will-bogusz](https://github.com/will-bogusz)).
- Structured subagent results preserve JSON-looking strings as written when the schema already accepts them ([#22397](https://github.com/can1357/oh-my-pi/pull/22397) by [@Dangerboi](https://github.com/Dangerboi)).
- The model frontier chart no longer plots TEE and Vertex AI MaaS routes as duplicate models. Workers and the main thread now report consistent intelligence and speed ratings when providers classify the same model ID differently ([#22431](https://github.com/can1357/oh-my-pi/pull/22431) by [@wolfiesch](https://github.com/wolfiesch)).
- Failed ACP `session/prompt` requests now include the provider’s error message, such as a usage-limit or invalid-model error ([#22407](https://github.com/can1357/oh-my-pi/issues/22407)).
- Approving a plan and compacting context now uses the model selected under “continue with” even when planning did not use a dedicated `plan` model ([#22392](https://github.com/can1357/oh-my-pi/issues/22392)).
- RPC `select` prompts for tool approvals now include `approval: true` so headless hosts can display them as permission requests ([#22046](https://github.com/can1357/oh-my-pi/issues/22046), [#22406](https://github.com/can1357/oh-my-pi/pull/22406) by [@sachinsingh018](https://github.com/sachinsingh018)).
- Hindsight now preserves the final turns when a session ends during a memory write and retries the save on the next start. `full-session` mode updates the existing session document, while `last-turn` mode saves the final turns separately ([#22024](https://github.com/can1357/oh-my-pi/issues/22024)).
- Sessions and advisors that switch to a fallback model during a long tool loop now return to the primary model on the next turn after its cooldown ends, without requiring a new prompt ([#22363](https://github.com/can1357/oh-my-pi/pull/22363) by [@sjawhar](https://github.com/sjawhar)).
- In Tern, pressing Escape twice opens rewind with the latest item selected, even if you quickly press Escape a third time.
- Saved `wait` results no longer include live bash widgets, which can contain text from intermediate pipes ([#22556](https://github.com/can1357/oh-my-pi/issues/22556)).
- Fixed first-turn memory auto-recall (Hindsight, Mnemopi) searching the injected skill instructions instead of what you typed after `/skill:<name>` ([#22543](https://github.com/can1357/oh-my-pi/issues/22543))

## [19.5.0] - 2026-12-11

### Breaking Changes

- Use `@int:` (Integrations) in place of `@mcp:` and rename the theme symbol `mention.mcp` to `mention.integration`.

### Added

- Select Computer use or Browser via `@computer`, `@browser`, or `@int:` and send your prompt to enable it for the session.
- Right-click a running or queued job in Tern’s working row to view its details or cancel it individually.
- Recover from repeated reasoning-only refusals by trying configured fallbacks, then retrying once at a lower reasoning effort when available, without sharing tool output with another model. The next tool round uses the original effort.
- Use `/handoff --local` to save a reviewable brief for a fresh session in the same workspace, even if the provider refuses or is offline. The brief includes the task, tool outcomes, and paths referenced by tool calls, but excludes assistant reasoning and raw tool output.
- Opt in to Save Refused Requests under Settings → Providers → Privacy (`providers.anthropic.dumpRefusals`) to save refused Claude requests and partial replies to `~/.omp/logs/http-400-requests/`. Each report shows response events in order, with timing and token counts; raw payloads are kept in a separate private log.
- Run slash commands and subcommands without sending your draft. Enter runs the selected command, and Tab completes a command name or runs the highlighted subcommand.
- Move a Tern session with the folder picker in the composer, which runs `/move` for the selected directory.
- Enable `providers.webSearchProviderChoice` to let the model select a configured search engine for each `web_search` call. If the selected engine fails, the call reports the failure instead of falling back ([#21775](https://github.com/can1357/oh-my-pi/pull/21775) by [@Xytronix](https://github.com/Xytronix)).
- Inspect the shared context given to newly spawned subagents by expanding it above their assignments.
- Follow running `/tan` tangents in live Tern cards without interrupting the main conversation. Cards show current activity, then the full report with duration, token usage, and cost. Click a card header to message the tangent directly; its reply appears in a separate card without waking the main agent.

### Changed

- Tern renders streamed images at their final size as soon as they appear and places consecutive images side by side.
- Prompt-cache warming now uses only known low-cost refreshes: first-party Anthropic pre-warming and one-token Amazon Bedrock Converse requests. OpenRouter, gateways and proxies, Factory Droid, and Bedrock’s Anthropic Messages routes let their caches expire instead. If an Anthropic endpoint rejects pre-warming, OMP stops refreshing rather than replaying the request.
- The `cache` indicator assumes a five-minute prompt-cache lifetime when the model declares none. For Claude subscriptions, `providers.anthropic.cacheKeepalive` is now on by default: while it keeps the cache warm, OMP skips its own refresh requests and does not compact on resume.
- Idle compaction (`compaction.idleEnabled`) is now on by default. After the prompt cache goes cold, sessions over 200K tokens compact before the next prompt using Spotlight, or shake if Spotlight is unavailable. Compaction labels identify the method and mark cold resumes with a snowflake or `[cold]` in ASCII. Disable idle compaction under Settings → Context → Idle Compaction.
- Removed the “Carry Foreign Reasoning to Claude” setting. Tool results no longer include notes from another model’s reasoning, and archived reasoning is excluded from Claude’s history and archive tools and from SDK profiler display snapshots. Saved transcripts and native reasoning replay are unchanged.
- Returning from a subagent updates only new or changed messages in the main transcript instead of redrawing the conversation.
- File mentions and path completion no longer suggest OS metadata files such as `.DS_Store`, AppleDouble sidecars, `Thumbs.db`, and `desktop.ini`.
- The default edit mode is now `sloppy`. Start edits with `@@:open path`; pair `@@:find` with `@@:rep` for one match or `@@:repn` for all matches, or use `@@:before` and `@@:after` to insert text. Edit bodies use raw source text; escape literal header lines with a leading backslash.
- Tern’s wait consoles show the current shell step, or the last completed step, instead of a clipped copy of the script.
- `/tan` output identifies tangents by name rather than job ID.
- Imports from Claude Code, Codex, and Antigravity display recorded calls as native OMP tool cards, with details such as exit codes, line numbers, and diffs. Imported plans become session todos, and Claude Code `!` commands appear as bash executions with their recorded output.
- Import pickers now work like `--resume`: they show sessions from the current folder by default, and Tab switches to sessions from all projects.
- `--from-codex` supports newer Codex sessions, including code-mode scripts displayed as `eval` cards and replies recorded only as turn items.
- Imported Codex and Claude Code sessions no longer display injected context and notifications as your prompts, but the model still receives them. Claude Code slash commands run with arguments are displayed as `/name args`.
- `/move` changes the directory of an empty session without adding a transcript notice.
- Tern and the terminal show readable summaries of eval helper calls, including targets, results, and errors. Tern also supports expandable result details and shows phases and agents the cell is waiting on.
- `omp mv` supports moves across filesystems and, with a compatible daemon, pauses and resumes live sessions at the new location without stopping their processes. Moves still work without daemon coordination.
- Install scripts and automatic WebKit installation verify Stencil’s signed release manifest and use its checksums to validate downloads. Install scripts now require `openssl` on macOS and Linux ([#22419](https://github.com/can1357/oh-my-pi/pull/22419) by [@H4vC](https://github.com/H4vC)).
- Search ranking, table charts, parallel-task planning, and memory recall use fewer input tokens in judge requests.
- The judgment cache uses about one-third as much disk space and retains the newest 10,000 answers per question across judge models. Existing caches migrate automatically in the background.
- The jobs sheet follows output redirected to a file or pipe. You can pin an output source from the menu and switch back with Follow live.
- Tern’s rewind page shows branch counts on the turns where conversations fork and lets you compare branches side by side. At a fork, Left and Right stay within its branches. Up and Down let you select individual messages, reasoning blocks, reply text, or tool calls; rewinding keeps the selected item and any corresponding tool results, while later content stays on the old branch.

### Fixed

- Rewind shows alternate branches even when a reminder or model change was recorded between turns.
- The browser side panel honors the installing OMP instance’s `PI_CONFIG_DIR`, `PI_NATIVES_DIR`, and `XDG_*_HOME` paths even when the browser starts without your shell profile. This preserves existing logins and prevents duplicate native add-ons that macOS may block ([#22524](https://github.com/can1357/oh-my-pi/issues/22524)).
- The model picker reports “pricing unknown” rather than “free” for Cursor models without a known rate ([#22528](https://github.com/can1357/oh-my-pi/issues/22528)).
- Unranked `find` matches preserve source indentation, including tabs when copying snippets in Tern.
- `--from-codex` imports compressed `.jsonl.zst` session logs.
- Manual and automatic shakes preserve the visible chat history while reducing the context sent to the model. Switching models checks whether compaction is needed before the next prompt, automatic compaction shows progress immediately, and repeated auto-shakes no longer briefly freeze the terminal.
- Local text prediction no longer crashes while compiling shaders on macOS 27.
- Failed requests show a single error in Tern, including when retries are exhausted.
- Backspace at the start of a Tern draft removes its `?`, `!`, or `$` mode chip.
- Table charts interpret scores such as `24/24` consistently even when row labels contain slashes, and no longer plot unrelated quantities on the same axis.
- On macOS, Antigravity CLI imports preserve session titles and hide auxiliary conversations even when `agy` is not running ([#22434](https://github.com/can1357/oh-my-pi/pull/22434) by [@wolfiesch](https://github.com/wolfiesch)).
- `omp mv` finishes in seconds rather than minutes on large session stores.
- Chat text preserves shell and template interpolations such as `${a}-${b}` instead of rendering them as math.
- Reduced UI stalls during model selection, request preparation with browser tools enabled, judge and background-job activity, and extension provider synchronization.
- Selecting a background job step that redirects output to a file shows the file’s live output instead of “No output yet.”
- Reduced UI stalls when checking long conversations for secrets or processing tool output with Spotlight.
- Fixed UI freezes when opening large sessions or resuming long sessions with background agents.
- OMP no longer freezes when another process locks the judgment cache.
- Syntax highlighting no longer freezes the UI on large Git diffs.
- `/force` reports when the current model cannot force a tool (including Claude Opus 5.5 and Sonnet 5.5), and eager todos use a reminder instead of claiming a forced call ([#22468](https://github.com/can1357/oh-my-pi/issues/22468)).
- On Windows, headed managed Chromium (`headed: true`) opens a visible desktop window instead of a hidden one ([#22459](https://github.com/can1357/oh-my-pi/issues/22459))

## [19.4.11] - 2026-12-10

### Breaking Changes

- A `disabledExtensions` list in a project config or a `--config` file now adds to the global list instead of replacing it, so an extension disabled globally stays disabled there unless that layer lists it in `enabledExtensions`; `disabledExtensions: []` still clears it ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))
- SDK: `cfgDisabledExtensions` is now the read-only effective list; write `cfgDisabledExtensionList` instead ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))

### Added

- Import Antigravity CLI (`agy`) conversations with `omp --from-agy` or `/resume @agy`: prompts, replies, thinking, tool calls with their results, images, agy's compactions, and the agy model and effort carry over ([#22386](https://github.com/can1357/oh-my-pi/pull/22386), with [#21005](https://github.com/can1357/oh-my-pi/pull/21005) by [@wtfsayo](https://github.com/wtfsayo))
- Caption each tool-calling step in one plain-English line above its usage metrics with `display.stepSummaries`, written by the `tiny` model role from the step's text, tool calls, and results ([#17456](https://github.com/can1357/oh-my-pi/pull/17456) by [@wolfiesch](https://github.com/wolfiesch))
- `enabledExtensions` setting: keeps an extension on even where another config layer disables it, e.g. a project re-enabling a global disable ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))

### Changed

- `omp update`, auto-update and the update notice install only builds whose signed build manifest verifies against Stencil's release key, taking the file's size and checksum from that manifest; a build without one is refused ([#22420](https://github.com/can1357/oh-my-pi/pull/22420) by [@H4vC](https://github.com/H4vC))
- `omp update --force` no longer downgrades to an older build than the one running ([#22420](https://github.com/can1357/oh-my-pi/pull/22420) by [@H4vC](https://github.com/H4vC))

### Fixed

- `/tree` (entry list and Branches graph), `/rewind` and `/resume` no longer grow one lane or nesting level per rewind: side branches close before the line they left continues at its own depth, and graphs or `/rewind` branch columns wider than the sheet show the ones around the selection with the rest behind `…`
- `/fork` inside Tern during a session's first turn opens the fork in a new pane instead of aborting the turn and forking in place; `/fork pane|window` in a multiplexer no longer launches the fork on a session file that was not written yet
- Local ONNX title models (e.g. LFM2.5 230M) load again instead of failing with `Cannot access 'worker' before initialization` (shown minified as `'l'` in release builds)
- `/extensions` no longer copies a project's `disabledExtensions` into the global config when an item is toggled; an item another config layer disables or re-enables shows why its switch is blocked instead of silently doing nothing ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))
- Fixed images and charts in Windows Terminal looking squashed and blurry when the profile sets a custom cell width or height (`font.cellWidth` / `font.cellHeight`); `/debug` terminal info shows the cell size images are laid out in ([#22385](https://github.com/can1357/oh-my-pi/pull/22385) by [@nszceta](https://github.com/nszceta)).

## [19.4.10] - 2026-12-09

### Breaking Changes

- The Bash tool no longer accepts `async`. Use `cmd &` to return immediately; `notify` watches output without backgrounding the command. Bash and eval now share a 60-second foreground window, and `async.enabled`, `bash.autoBackground.*`, and `eval.autoBackground.*` have been removed.
- The `bash.reapBackground` setting has been removed. Interactive sessions stop unregistered shell children at session end, even with `nohup`. Non-interactive sessions do not clean up external children or expose `o2ctl services`; work inside the embedded shell still ends with the host.
- Extension widgets and `onTerminalInput` listeners are scoped to a conversation. Register them again in `session_switch` when `/new`, `/resume`, `ctx.newSession`, or `ctx.switchSession` changes conversations. Forks, branches, and cancelled switches keep existing registrations ([#22277](https://github.com/can1357/oh-my-pi/pull/22277) by [@asuffield](https://github.com/asuffield)).

### Added

- Added `task.agentCacheRetentionOverrides` to set `providers.cacheRetention` per spawned agent by exact name (for example `reviewer: short` while the main session stays on `auto`); the entry also covers that agent's cache warming and cold revive, and is not inherited by its own children ([#22154](https://github.com/can1357/oh-my-pi/pull/22154) by [@ZiwayZhao](https://github.com/ZiwayZhao))
- Added `composer.predictionTimeoutMs` (default 15000): how long a composer prediction may take before it is abandoned, for slow providers where the built-in 15 seconds was too short ([#22244](https://github.com/can1357/oh-my-pi/issues/22244), [#22337](https://github.com/can1357/oh-my-pi/pull/22337) by [@thekitaev](https://github.com/thekitaev))
- Import a saved Claude Code conversation into a specific checkout without starting a model turn with `omp session import-claude <transcript.jsonl> --cwd <dir>` ([#22184](https://github.com/can1357/oh-my-pi/pull/22184) by [@redfellow](https://github.com/redfellow)).
- Added the `browser.relayBrowser` setting: `omp browser-relay install` and `chill` act on the browser it names instead of always on Google Chrome, and Helium joins the supported browsers ([#22311](https://github.com/can1357/oh-my-pi/pull/22311) by [@peterrauscher](https://github.com/peterrauscher))
- Added `hindsight.conversationTags` to label synced Hindsight conversations without changing manual memory writes or recall ([#22282](https://github.com/can1357/oh-my-pi/pull/22282) by [@jerviscui](https://github.com/jerviscui)).
- Added `task.maxIdleAgents` to limit how many finished subagents stay in memory. The default is 16; older idle agents are parked and restored when messaged. Set it to `0` to remove the limit.
- RPC sessions emit `advisor_catchup_start` with advisor names and `advisor_catchup_end` when a turn boundary waits for advisor review.
- Enable `dev.perfSampling` (off by default) to capture CPU hotspots and event-loop stalls during agent runs. Use `/perf [days]` to inspect the results, with charts in Tern.
- Background shell commands started with `&`, including `nohup` or `disown`, get job IDs. Use `wait` for completion and new output, or browse and search `proc://` for job status and output streams ([#22315](https://github.com/can1357/oh-my-pi/pull/22315) by [@alphastorm](https://github.com/alphastorm)).
- `tab.waitForText` accepts regular expressions against rendered page or selector text, and `tab.goto` accepts URLs relative to the current page.
- `pi.registerProvider` accepts a `credentials` source for externally refreshed OAuth logins alongside locally stored accounts.
- Set `statusLine.segmentOptions.path.truncate` to `end` to keep the beginning of a shortened path. The default, `start`, still keeps the end ([#22152](https://github.com/can1357/oh-my-pi/pull/22152) by [@ZiwayZhao](https://github.com/ZiwayZhao)).
- `web_search` supports Google Search grounding with a Google AI Ultra login (`google-ai-ultra`).
- `omp collab list --json` reports `inputKind` (`approval`, `ask`, or `dialog`) while the host is waiting for input ([#22028](https://github.com/can1357/oh-my-pi/pull/22028) by [@alphastorm](https://github.com/alphastorm)).
- `generate_image` can use an Antigravity CLI login as a fallback after API-key image providers.
- ACP clients receive live notifications when automatic model retries start and end ([#21955](https://github.com/can1357/oh-my-pi/issues/21955), [#22172](https://github.com/can1357/oh-my-pi/pull/22172) by [@wufei-png](https://github.com/wufei-png)).
- Added `omp spot` to rank and highlight lines in a file or piped input using Stencil Spotlight. Use `--query` to rank for a goal, `--json` for raw scores, and `--name` to label input.
- Added `omp render-system` to inspect the system prompt for a fresh session or pipe it into `omp spot`. It supports print mode, model and template selection, context exclusions, and viewing individual or all tool prompts.
- Added `omp mv --virtual` to transfer sessions, prompt history, and recaps after moving a project directory yourself. Existing sessions at the destination are preserved.

### Changed

- In ask swipe decks, use `↑` or `k` to attach a note to a card, `s` to skip, and `↓` to revisit the previous card without losing its answer. Tern also lets you preview cards by hovering over the navigation dots and jump to them by clicking.
- `/shake` elision and shake or Spotlight compaction now move older thinking blocks to the `local://` spill while preserving recent thinking and blocks the provider replays natively.
- Running Bash and eval jobs show their latest output and elapsed time below the working row. In supported Tern versions, click a row or use `/jobs` to open the jobs sheet; the tray now shows only agents.
- Bash sets `PYTHONUNBUFFERED` only for the Python program it launches, not for other commands or that program’s children. Use `unset PYTHONUNBUFFERED` to disable it.
- `/compact` suggests `spotlight` only for Stencil accounts with confirmed access. Completion can check access once if it is unknown; OMP processes share the result, remembering access until login expires and refusals for six hours.
- Spotlight ranks long inputs without clipping individual lines, rejects requests over 32 MiB before upload, and lets `find` rank filenames beyond its initial shortlist.
- Spotlight groups repeated lines without hiding changed values and shows the full passage on a narrower follow-up, even when switching between `read` and Bash.
- Large arrays and deeply nested values in tool arguments and JSON results now use compact, indexed previews.
- Browser selector waits without an explicit timeout fail sooner when nothing matches. Browser errors identify obstructing elements when applicable and suggest `waitUntil: "domcontentloaded"` when a page never finishes loading.
- `/modelpreset` opens on the active preset and filters as you type ([#22210](https://github.com/can1357/oh-my-pi/issues/22210)).
- `/annotate` on a local file inserts only `path:line — note` entries instead of the full file ([#22158](https://github.com/can1357/oh-my-pi/issues/22158)).
- `/session` counts provider calls even when the provider reports no token usage ([#22200](https://github.com/can1357/oh-my-pi/issues/22200)).
- Mounted tool commands accept `--help` alongside invocation arguments, space-separated boolean values such as `--comments false`, and JSON objects for map parameters ([#22234](https://github.com/can1357/oh-my-pi/issues/22234), [#22307](https://github.com/can1357/oh-my-pi/issues/22307)).
- Mounted extension commands can receive the current shell directory through parameters marked `"x-omp-path": "cwd"` and exempt remote paths from local checks with `"x-omp-path": false` ([#22234](https://github.com/can1357/oh-my-pi/issues/22234)).
- `omp size-bench` runs all models concurrently by default; use `--par` to limit concurrency.
- Prewalk lets the planning model inspect the code before asking for a plan, including on `/prewalk restart` and automatic prewalk runs.

### Fixed

- Fixed extension `mode_changed` handlers getting `busy` from `ctx.sessionModes.set()` when a resumed session restores a saved mode
- Fixed `ctx.sessionModes` being exposed to extension handlers serving an advisor; it is now `undefined` there, as documented for subagents
- Fixed cache warming refreshing too late, or after the entry expired, when a response reported a different cache retention tier than assumed at send ([#22273](https://github.com/can1357/oh-my-pi/issues/22273), [#22356](https://github.com/can1357/oh-my-pi/pull/22356) by [@koeria](https://github.com/koeria))
- Secret placeholders minted earlier in a session keep resolving in tool arguments after `secrets.enabled` is switched off and after `branch`, `fork` or a `/btw` branch, instead of reaching the shell raw, where `$$` expanded to its PID ([#22257](https://github.com/can1357/oh-my-pi/pull/22257) by [@harshaygadekar](https://github.com/harshaygadekar))
- The subagents dock nests subagents under the agent that spawned them, showing each child by its own name and keeping a dim placeholder row for a parent that has already finished ([#22181](https://github.com/can1357/oh-my-pi/pull/22181) by [@Serein-Zhang](https://github.com/Serein-Zhang))
- `omp --restore` and `/restart` no longer fail a workpool worker cut off in its second or later batch with `schema_violation: missing required fields` naming its first batch's items; the restored batch is checked against its own items ([#22352](https://github.com/can1357/oh-my-pi/pull/22352) by [@joswha](https://github.com/joswha))
- A woken subagent that yielded while its own background job still ran, then answered the job's outcome without yielding again, no longer publishes that outdated `yield` as its result: `agent://<id>` keeps its last accepted result ([#22353](https://github.com/can1357/oh-my-pi/pull/22353) by [@joswha](https://github.com/joswha))
- `/skill:` chips whose `SKILL.md` path contains Markdown-sensitive characters such as `@` keep their link and color instead of rendering the path fragment ([#22350](https://github.com/can1357/oh-my-pi/pull/22350) by [@nurseiit](https://github.com/nurseiit))
- A subagent that answers a message or a typed prompt after it has finished, without a new `yield` or final text, no longer shows as failed in the tray and fleet receipts (which offered Retry) while its answer reached the waker; such a turn fails only on an error, an abort, an unanswered tool result or a finalize throw ([#22348](https://github.com/can1357/oh-my-pi/pull/22348) by [@joswha](https://github.com/joswha))
- Fixed background `task` subagents staying marked as running when cancelled before execution or when result finalization fails ([#22205](https://github.com/can1357/oh-my-pi/pull/22205) by [@asuffield](https://github.com/asuffield)).
- Extensions importing `@oh-my-pi/pi-coding-agent/cli-commands` resolve it from a compiled binary: the subpath is now an explicit export, so the bundled registry carries a loader for it ([#22254](https://github.com/can1357/oh-my-pi/issues/22254), [#22279](https://github.com/can1357/oh-my-pi/pull/22279) by [@koeria](https://github.com/koeria))
- Codex and Kiro accounts added after model discovery now participate in load balancing and are eligible for `/ultrafast` when their plan supports it.
- `omp git` AI staging includes imports and callers required by selected changes and stages new files before applying hunks ([#22186](https://github.com/can1357/oh-my-pi/pull/22186) by [@MonsieurBarti](https://github.com/MonsieurBarti)).
- Dropping a video into an `ask` free-text field inserts its path instead of freezing the form.
- Long sessions no longer accumulate memory with each compaction. Older content remains available in the session tree, exports, and history.
- Bash and eval operations that change many files now cap the number and size of diff cards and summarize the remaining changes.
- Turns no longer remain stuck waiting for background work after the last result settles or while an independent `/tan` is running.
- Fixed Windows live dictation failing with `LoadLibrary failed` when the voice activity detector loaded before a cached Whisper model ([#22342](https://github.com/can1357/oh-my-pi/issues/22342)).
- `/tan` no longer creates an assignment todo it cannot complete when the `todo` tool is unavailable.
- The working row now shows advisor review instead of a finished tool and no longer sticks after a cancelled `/skill:` command or disappears after maintenance ([#20313](https://github.com/can1357/oh-my-pi/issues/20313), [#22277](https://github.com/can1357/oh-my-pi/pull/22277) by [@asuffield](https://github.com/asuffield)).
- EPUB, PowerPoint, and Excel conversion preserves numeric-looking text and identifies the archive member containing malformed XML.
- Terminal hyperlinks retain their labels without exposing hidden URLs in session titles or plain-text previews.
- SDK task, Vibe, and extension subagents now use the parent session’s custom storage so their transcripts survive restarts ([#22327](https://github.com/can1357/oh-my-pi/issues/22327)).
- Prewalk no longer loops on read-only tasks and makes the `todo` tool available for planning even when `todo.enabled` is off, until `/new` ([#22247](https://github.com/can1357/oh-my-pi/pull/22247) by [@flyzstu](https://github.com/flyzstu)).
- Streaming replies appear below preceding extension messages, hook messages, file mentions, and IRC cards in the correct order ([#22245](https://github.com/can1357/oh-my-pi/pull/22245) by [@YibaiMeng](https://github.com/YibaiMeng)).
- Detached child processes are no longer reported as leftovers while their background job is still running.
- CPU profiles and `.cpuprofile` summaries redact regular expression sources that could contain secrets.
- Eval preserves printed lines that mix structured values and text, renders repeated prints consistently, and displays more than 16 structured results per cell.
- Session mentions display conversation titles, and `@` completion finds running sessions across projects.
- Failed turns are saved and emit `message_end` even if session bookkeeping fails. ACP and logs distinguish agent failures from provider failures.
- Tern selects the first visible match rather than a hidden duplicate. Browser uploads support file inputs hidden behind styled controls, and `tab.scrollIntoView` reaches elements inside nested scroll containers.
- Browser screenshots handle pages that have not yet rendered a frame. In `tab.run`, `page.screenshot({ path })` saves files on WebKit and cmux and reports unsupported options by name ([#22317](https://github.com/can1357/oh-my-pi/pull/22317) by [@alphastorm](https://github.com/alphastorm)).
- Python programs launched by Bash no longer see OMP’s internal hook module, and relative interpreter paths such as `.venv/bin/python` use the intended virtual environment ([#22309](https://github.com/can1357/oh-my-pi/issues/22309), [#22316](https://github.com/can1357/oh-my-pi/pull/22316) by [@alphastorm](https://github.com/alphastorm)).
- `/login` shows the full, copyable sign-in URL for grouped providers when the dialog has room ([#22303](https://github.com/can1357/oh-my-pi/pull/22303) by [@koeria](https://github.com/koeria)).
- `git worktree add -b` no longer creates a Write card or `/commit` entry for every checked-out file ([#22291](https://github.com/can1357/oh-my-pi/issues/22291)).
- Pressing Enter again on an empty composer no longer cancels a queued message that is already being sent after an interrupt.
- The connection line appears when switching to an agent with a waiting or stalled request, counts SSE keep-alives as pings, and preserves the silence notice when a stream goes quiet after replying.
- Spotlight reports proxy and Cloudflare errors concisely, including the Cloudflare ray ID when available, instead of dumping HTML.
- Debug commands and reports now cover live subagents and advisors, including provider requests and streams, without hanging on unresponsive workers. The raw stream viewer and F5 restart follow the viewed agent.
- Collab guests no longer retain stale retry, compaction, or terminal progress indicators after the host goes idle or they leave the room. Guests with write access can review and approve submitted plans without returning to the terminal ([#22275](https://github.com/can1357/oh-my-pi/pull/22275) by [@asuffield](https://github.com/asuffield), [#22029](https://github.com/can1357/oh-my-pi/pull/22029) by [@alphastorm](https://github.com/alphastorm)).
- Subagent and speculative compaction indicators stop when work finishes. Compaction rows retain their label and elapsed time when you switch focus ([#22274](https://github.com/can1357/oh-my-pi/pull/22274) by [@asuffield](https://github.com/asuffield), [#22204](https://github.com/can1357/oh-my-pi/pull/22204) by [@asuffield](https://github.com/asuffield)).
- Terminal title and progress indicators clear on startup failure and shutdown and reflect main-session work even when a subagent is focused. Menus you open yourself no longer trigger waiting-for-input alerts ([#22276](https://github.com/can1357/oh-my-pi/pull/22276) by [@asuffield](https://github.com/asuffield)).
- Selective commits handle very large files without stack overflows and work in reftable repositories. Old drafts expire once their combined file text exceeds 32 million characters, while the newest draft stays available ([#22238](https://github.com/can1357/oh-my-pi/issues/22238)).
- Named Bash services use the requesting project’s `.env` rather than the project that started the shared daemon. The daemon now honors `OMP_DAEMON_IDLE_GRACE_MS` ([#22264](https://github.com/can1357/oh-my-pi/issues/22264)).
- Cursor native edits can write to internal URLs such as `local://` ([#22146](https://github.com/can1357/oh-my-pi/pull/22146) by [@eggpeat](https://github.com/eggpeat)).
- ACP `session/cancel` sends terminal `failed` updates for open tool calls so client cards stop spinning ([#22194](https://github.com/can1357/oh-my-pi/pull/22194) by [@asuffield](https://github.com/asuffield)).
- Progress indicators clear when MCP connections, model downloads, `/cleanse`, or login stop progressing. Cancelled tool cards and historical or evicted job replays no longer show live animations or timers ([#22202](https://github.com/can1357/oh-my-pi/pull/22202) by [@asuffield](https://github.com/asuffield), [#22201](https://github.com/can1357/oh-my-pi/pull/22201) by [@asuffield](https://github.com/asuffield), [#22206](https://github.com/can1357/oh-my-pi/pull/22206) by [@asuffield](https://github.com/asuffield)).
- Closing OMP no longer interrupts SSH commands another session is running over a shared connection ([#22256](https://github.com/can1357/oh-my-pi/pull/22256) by [@4evy](https://github.com/4evy)).
- Cancelling an automatic retry stops pending and in-flight attempts and clears the retry indicator. One Esc is enough, with confirmation when `input.confirmInterrupt` is enabled. Model fallback runs once quota retries are exhausted ([#22136](https://github.com/can1357/oh-my-pi/pull/22136) by [@dagurval](https://github.com/dagurval)).
- Tools in the same message wait for preceding `local://` writes, so `propose` reviews the plan just written instead of an older version ([#22180](https://github.com/can1357/oh-my-pi/issues/22180)).
- Resuming a session file from a named profile selects that profile and rejects a conflicting `--profile` ([#22120](https://github.com/can1357/oh-my-pi/issues/22120)).
- Custom `SYSTEM.md` content is separated from appended skills, rules, and secret placeholders by a blank line ([#22208](https://github.com/can1357/oh-my-pi/issues/22208)).
- `git://` reads and completions, plus unqualified `issue://`, `pr://`, and `mr://` reads, use the session’s active child checkout ([#22318](https://github.com/can1357/oh-my-pi/pull/22318) by [@alphastorm](https://github.com/alphastorm)).
- Tool approval prompts pause the Bash timeout while you decide and close when the run ends. You can navigate and confirm approval choices while composing a draft; confirming Deny still sends the draft as steering input ([#22214](https://github.com/can1357/oh-my-pi/issues/22214), [#22074](https://github.com/can1357/oh-my-pi/issues/22074), [#22171](https://github.com/can1357/oh-my-pi/pull/22171) by [@koeria](https://github.com/koeria)).
- `/settings` and `/model` update immediately even when the main config file is also listed in `PI_CONFIG_FILES` or `--config` ([#22221](https://github.com/can1357/oh-my-pi/issues/22221)).
- `read` correctly reports login and bot-check pages instead of treating successful HTTP responses as failed fetches ([#22236](https://github.com/can1357/oh-my-pi/issues/22236)).
- `glob` preserves the search path when the separate `pattern` is empty or whitespace-only ([#22232](https://github.com/can1357/oh-my-pi/pull/22232) by [@eggpeat](https://github.com/eggpeat)).
- ACP clients restore saved plain-text user, developer, and custom messages when loading sessions ([#22225](https://github.com/can1357/oh-my-pi/pull/22225) by [@sjawhar](https://github.com/sjawhar)).
- `/loop` waits until the composer is empty rather than replacing an unsent draft ([#22216](https://github.com/can1357/oh-my-pi/pull/22216) by [@Quentin-M](https://github.com/Quentin-M)).
- The status line’s `cache` marker turns cold when the prompt cache expires, even without a `time` segment ([#22211](https://github.com/can1357/oh-my-pi/issues/22211)).
- If an active session transcript is deleted externally, the next save recreates the full transcript ([#22160](https://github.com/can1357/oh-my-pi/pull/22160) by [@itsvedantkumar](https://github.com/itsvedantkumar)).
- Starting or resuming a session no longer hangs on an unresponsive network mount; repository lookup times out after five seconds ([#22147](https://github.com/can1357/oh-my-pi/pull/22147) by [@yigithanyigit](https://github.com/yigithanyigit)).
- Redis session storage lists only its own sessions when its key prefix contains wildcard characters or backslashes ([#22263](https://github.com/can1357/oh-my-pi/pull/22263) by [@sjawhar](https://github.com/sjawhar)).
- `omp size-bench` gives models that reason despite disabled reasoning enough room to answer and marks truncated non-answers as unscored.
- Anthropic remote compaction preserves retained tool results in summaries when an extension adds messages through a `context` hook ([#22308](https://github.com/can1357/oh-my-pi/issues/22308)).
- `edit.autoRepair` no longer overwrites concurrent saves. Auto-repair and magic edits also omit prompt and reply contents from `model_usage.completion` entries ([#22270](https://github.com/can1357/oh-my-pi/pull/22270) by [@asuffield](https://github.com/asuffield)).

## [19.4.9] - 2026-12-08

### Breaking Changes

- Removed the `encourageEdits` setting. The agent is now always instructed to use `edit` for individual file edits rather than Python scripts run through `bash`; `sed` and `perl` remain allowed.

### Added

- Paste images into ask form text fields, Other answers and option notes. Tern and the TUI show them as colored image chips you can move across or delete in one keystroke.
- `python` commands in the bash tool start in a few milliseconds: the shell hands each one to an interpreter it started in advance, with common standard modules already imported, and every command still runs in a process of its own; `PI_DISABLE_WARM_PYTHON=1` opts a command out.
- The Work Tape breaks a `bash` call or job down into the programs its run started, with each one's command, timing and exit, and names a call that ran several programs by them (`Bash rg · sed · python3`) instead of its raw script.
- Extensions can run their own work as background jobs with `ctx.startAsyncJob()`: the agent can `wait` on them, see them in the job list, cancel them, and receives their results like native background jobs ([#20785](https://github.com/can1357/oh-my-pi/pull/20785) by [@Xytronix](https://github.com/Xytronix)).
- Extensions can show agents they run elsewhere as subagents with `ctx.startAgent()`: they appear in the roster, Agent Hub and subagent HUD, `wait` and `cancel` work on them, peer messages and operator chat (Agent Hub, tray, collab, RPC `steer_subagent`) reach the extension, RPC `cancel_subagent` kills them, an optional `onFollowUp` runs further turns when they are messaged after finishing (until the extension calls `close()`), and their transcripts are readable through `agent://`, `history://` and RPC ([#20818](https://github.com/can1357/oh-my-pi/pull/20818) by [@Xytronix](https://github.com/Xytronix)).
- Auto-charts show daily counts spanning several weeks as a calendar heatmap, highlighting the busiest day and distinguishing missing days from zeroes.
- Mixed-unit comparison tables now draw as scorecards, with the original figures, separately scaled bars, and the best result marked for each measure with a known direction.
- Markdown tables that split a total across many categories can now draw a treemap, with tile area showing each category's share.
- Auto-charts show tradeoffs such as latency versus throughput with labeled points, logarithmic axes where useful, and notes for missing measurements.
- Transition tables now draw Sankey charts showing where counts or amounts flow between states.
- Added `task.agentMcp` to choose an agent's MCP servers from settings without unpacking it (e.g. `scout: none` keeps MCP tools away from the bundled scout) ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Agent definitions accept `mcp:` to choose which MCP servers a subagent sees (`none`, or a list of server names); tools, instructions and resources of other servers are hidden from it and from the agents it spawns ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Added `relocateForeignReasoning` (Model → Thinking, off by default) to keep code blocks and technical notes from other models' reasoning in their tool results after switching to Claude, instead of dropping that reasoning.
- `omp auth-gateway serve` accepts role selectors such as `@smol` as the request `model`, resolving to the first served model of the role's `modelRoles` value, then its `retry.fallbackChains` entry, else its built-in priority list.
- Added `task.pendingJobs` to choose what happens when a subagent finishes with background jobs still running: `handoff` (default) returns its result at once and passes its running bash jobs to the parent, naming them in the result; `block` keeps reminding the subagent to wait for or cancel its jobs before it may end a turn.
- A reply that shows no progress for twenty seconds now shows, next to a spinner, what its request is doing: waiting for a response, a provider retry counting down (`529 · retry 3/10 in 18s`), waiting for the first event, or how long no data has arrived. Expand it for the request id, timeline, event rate and retries, and (in Tern) to open the raw stream, copy diagnostics, or abort and retry.
- `/debug <tool>` runs a debug tool directly (`/debug raw-sse`, `/debug logs`, …), and the new `/debug request` follows the latest provider request live: its phase, timing, retries and response headers.
- Replies whose request was retried by the provider, went silent for a minute or more, or took a minute to its first token keep a note saying so; the turn's usage line hover shows the request's first-token time, duration and request id.
- The "Secret detected" prompt on paste now offers "Not a secret", which pastes the value as ordinary text; Esc still protects it for the session, and saving under a name is its own choice.
- `/secrets rm #<n>` removes a session-only secret, so its value is no longer hidden from the model.
- Paste images into `ask` form text fields, Other answers, and option notes. Tern and the TUI display them as chips you can navigate past or delete with one keystroke.
- Python commands in the `bash` tool now start in a few milliseconds while still running in separate processes. Set `PI_DISABLE_WARM_PYTHON=1` to opt out for a command.
- The Work Tape shows the command, timing, and exit status of each program started by a `bash` call or job. Calls that run multiple programs are labeled with their program names.
- Automatic table charts now include calendar heatmaps for daily counts, scorecards for mixed-unit comparisons, treemaps for shares of a total, scatter plots for tradeoffs, and Sankey diagrams for flows between states.
- Choose which MCP servers a subagent and its descendants can access with `mcp:` in the agent definition or `task.agentMcp` in settings. Specify a list of server names or `none`; excluded servers' tools, instructions, and resources are hidden ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Enable `relocateForeignReasoning` under Model → Thinking to preserve code blocks and technical notes from another model's reasoning in tool results when switching to Claude. It is off by default.
- `omp auth-gateway serve` accepts role selectors such as `@smol` in the request's `model` field. It picks the first served model from the role's `modelRoles` setting, then its `retry.fallbackChains` entry, then its built-in priority list.
- Requests that show no progress for 20 seconds now display their status, including provider retry countdowns. Expand the status for diagnostics or use `/debug request` to follow the latest request live. Tern also lets you inspect the raw stream, copy diagnostics, or abort and retry. Replies retain a note about retries or delays of a minute or more, and the usage line shows request timing and ID on hover. Use `/debug <tool>` to open a debug tool directly.
- Choose “Not a secret” to paste a flagged value as plain text, or press Esc to keep it protected for the session. Use `/secrets rm #<n>` to remove session-only protection and make the value visible to the model.

### Changed

- The `read` tool translates foreign range and `raw` arguments (`offset`/`limit`, `start_line`/`end_line`, `from`/`to`, `view_range`, `line_range`, `range`, `lines`, `raw`) into inline `path` selectors instead of silently ignoring them, rejecting only malformed or conflicting inputs.
- Subagents now return results immediately and hand off any running background `bash` jobs to the parent, listing those jobs in the result. Set `task.pendingJobs` to `block` to make subagents wait for or cancel their jobs before finishing; `handoff` is the default.
- Esc Esc, `/branch` (`/rewind`), `/tree`, and turn Edit and Retry now rewind within the current session, preserving the old path as a branch. They stop running work, offer a branch summary, reopen past `ask` forms, and provide Undo. Selecting a notice or tool call in `/tree` preserves the notice or recorded results.
- The `pragmatic` personality preset now leads with answers and recommendations, keeps post-action reports brief, and avoids emotional language ([#21780](https://github.com/can1357/oh-my-pi/pull/21780) by [@asuffield](https://github.com/asuffield)).
- When the subagent you're viewing finishes, is parked, or is stopped, the view returns to its parent or to the main session if the parent is no longer active.
- Print mode (`-p`, `--mode json`) omits TUI color and LaTeX guidance and the personality section from the system prompt ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens)).
- Pressing F5 (Alt+R) during an active request now aborts it and triggers an automatic retry.
- Automatically named background jobs with single-word names now get a numeric suffix, such as `test-1`, so replies can mention them without turning ordinary words into job chips. Names such as `bun-test` are unchanged.
- `ask` forms now appear in the transcript as the model writes them, including questions, options, and SVG images in Tern and image-capable terminals.

### Fixed

- Browser number fields accept valid values with surrounding whitespace or a leading plus.
- Images now work with Refuseless models by being sent inline rather than as remote links.
- Pasting common code identifiers no longer triggers false secret warnings.
- SVG images in `ask` forms now render gradients, clip paths, and filters correctly.
- `/shake thinking` preserves reasoning held in the live Antigravity CLI conversation and no longer reports it as freed context ([#22164](https://github.com/can1357/oh-my-pi/issues/22164)).
- Rewinding or forking to a notice, such as a job or agent completion, no longer fails with an invalid entry ID.
- Agent and job mentions now open the correct view and stop appearing as clickable chips when their targets are gone.
- Interrupting a running `bash` command or `eval` cell moves it to the background instead of canceling it, even when interrupted early.
- `history://` queries omit agent reasoning unless a compatible model explicitly requests it, avoiding Claude refusals when reading a sibling agent's assignment.
- `wait` and `proc://` report when a subagent is retrying without passing temporary provider errors to the parent. Final failures still include the error.
- Switching agents in Tern now opens the selected chat at its latest message.
- Ranged reads without line numbers now return only the selected lines, so copying text for an edit no longer includes lines outside the range ([#21987](https://github.com/can1357/oh-my-pi/pull/21987) by [@abilliontokens](https://github.com/abilliontokens)).
- Codex and OpenAI remote compaction now reuse the previous turn's prompt cache, including on GPT-6 after a mid-session thinking-level change.
- When XDG caching is enabled, file-tracking hooks and JavaScript eval package environments now use `$XDG_CACHE_HOME/omp/cache` instead of the agent configuration directory ([#22145](https://github.com/can1357/oh-my-pi/pull/22145) by [@Parsifa1](https://github.com/Parsifa1)).
- The browser relay now explains when another omp session holds the tab through an outdated omp extension, rather than blaming unrelated extensions.
- Completed background `bash` and `eval` jobs now retain their final output and show file changes as edit and write cards, including after resuming and in the Agent Hub, copy, and rewind views.
- Web reads now accept compressed responses on the first request, avoiding a redundant fetch.
- With secrets configured, mid-turn replies written to `out://` once again stream as response text rather than appearing as write cards.
- `omp read proc://` now reconnects when an older daemon disconnects immediately after its welcome message ([#22111](https://github.com/can1357/oh-my-pi/issues/22111)).
- `omp gc --archive` no longer archives sessions in use by a running process, including sessions with active nested artifacts ([#22121](https://github.com/can1357/oh-my-pi/issues/22121)).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore the previous selection on exit ([#22112](https://github.com/can1357/oh-my-pi/issues/22112)).
- Exiting omp now reliably restores the terminal to its normal state ([#21761](https://github.com/can1357/oh-my-pi/pull/21761) by [@asuffield](https://github.com/asuffield)).
- Automatic charts keep legends, labels, and axis ticks readable in tight layouts, with less clipping and more distinguishable labels.
- The `/tree` keyboard help wraps on narrow terminals so filter shortcuts stay visible ([#22128](https://github.com/can1357/oh-my-pi/issues/22128)).
- Automatic charts now distinguish measurements from identifiers and settings, correctly plot annotated timings and upper bounds, and keep prices in different currencies off the same axis.
- Print, RPC, ACP, and SDK sessions no longer make unnecessary model requests for background-job widgets or captions unless `async.widgets: true` is set. Print and SDK sessions also avoid generating unused titles after todo replanning ([#22063](https://github.com/can1357/oh-my-pi/pull/22063) by [@abilliontokens](https://github.com/abilliontokens)).
- Python eval cells now support `asyncio.run(...)` without a running-event-loop error ([#21967](https://github.com/can1357/oh-my-pi/pull/21967) by [@abilliontokens](https://github.com/abilliontokens)).
- The `workflowz` notice no longer recommends the `todo` tool when it isn't available ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens)).
- Fixed a composer crash when a pasted-text chip preview contains Indic conjuncts ([#22037](https://github.com/can1357/oh-my-pi/issues/22037)).
- Tool approval prompts now show the relevant pattern, query, path, or arguments so you can see what you're approving ([#22044](https://github.com/can1357/oh-my-pi/issues/22044)).
- Typing in an open `/settings` menu such as Dark Theme or Light Theme filters its choices again, as its "Type to search" hint says ([#22209](https://github.com/can1357/oh-my-pi/issues/22209)).
- Images sent to Refuseless models are now sent inline instead of as remote image links, which Refuseless rejects with a 400 error.
- `/shake thinking` keeps reasoning already held in the live Antigravity CLI conversation and no longer counts it as freed context ([#22164](https://github.com/can1357/oh-my-pi/issues/22164)).
- Rewinding (Esc Esc) or forking to a notice row, such as a background job or agent completion, no longer fails with "Invalid entry ID for forking".
- A word in a reply that matches a background job's name (`test`, `build`) is no longer drawn as that job's chip; only job names with a digit or `-` are.
- Agent and job mentions in replies no longer stay chips once nothing would open them (the job was cleared, or the agent left the tray and its session ended); clicking an agent mention no longer opens the jobs sheet, and a job mention opens the jobs sheet that lists the job (the main session's, while viewing a subagent whose jobs do not include it).
- Interrupting a running `bash` command or `eval` cell backgrounds it again instead of cancelling it, including when the interrupt reaches the call before it starts waiting for the job.
- `history://` queries no longer copy agent thinking into tool results unless explicitly requested by a compatible model, avoiding Claude refusals when reading a sibling's assignment.
- `wait` and `proc://` report when a subagent is retrying without feeding its temporary provider error to the parent; terminal failures still report what went wrong.
- Switching the viewed agent in Tern (the MAIN bar, a tray card, the viewing header) now always opens that chat at its end, instead of at whatever scroll position the previous chat was left at.
- Ranged reads without line numbers (such as `replace` mode) no longer show the out-of-range opening and closing lines of a block, which looked like part of the selection and broke copied `old_string` text ([#21987](https://github.com/can1357/oh-my-pi/pull/21987) by [@abilliontokens](https://github.com/abilliontokens))
- Codex and OpenAI remote compaction now reuse the prompt cache from the preceding turn instead of re-reading the whole conversation uncached: compaction sends the same Text Verbosity setting and the same Responses Lite or full request format as normal turns.
- Codex and OpenAI remote compaction on GPT-6 models now stays cached after you change the thinking level mid-session.
- File-tracking hook scripts and JavaScript eval package environments now live under `$XDG_CACHE_HOME/omp/cache` when XDG caching is enabled, instead of the agent configuration directory ([#22145](https://github.com/can1357/oh-my-pi/pull/22145) by [@Parsifa1](https://github.com/Parsifa1)).
- The browser relay's "Another debugger is already attached" error now names the actual cause, another omp session holding the tab through an outdated omp extension, instead of blaming other extensions.
- Files changed by a backgrounded `bash` command or `eval` cell (`async`, or moved to the background) now show as edit and write cards once its job finishes, and stay visible after a rebuild, after resuming, in the Agent Hub viewer, and in the copy and rewind pickers.
- Cards of backgrounded calls now keep their job's final output after resuming a session, in the Agent Hub viewer, and in the copy and rewind pickers, instead of reverting to the "backgrounded" notice.
- Web reads now accept compressed responses on the first request instead of fetching binary-looking pages twice.
- With secrets configured, replies the agent writes to `out://` mid-turn stream in as response text again instead of a `write` card, and no longer label the working row.
- Fixed `omp read proc://` exiting without reconnecting when an older daemon disconnects immediately after its welcome ([#22111](https://github.com/can1357/oh-my-pi/issues/22111)).
- `omp gc --archive` no longer moves a session while a running process owns it or any session nested in its artifacts ([#22121](https://github.com/can1357/oh-my-pi/issues/22121)).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore their previous selection on exit ([#22112](https://github.com/can1357/oh-my-pi/issues/22112)).
- Fixed terminal state (raw mode, input listeners, and playback cleanup) occasionally remaining active after exiting ([#21761](https://github.com/can1357/oh-my-pi/pull/21761) by [@asuffield](https://github.com/asuffield))
- Untitled table charts wrap a wide legend under their note instead of cutting the first entries off the left edge, and long legend names that would clip alike keep the end that tells them apart.
- Auto-charts keep enough room for readable axis ticks, fit paired values inside the chart, and show distinguishable path names in treemap tiles.
- Auto-charts let row names use empty plot space, so fewer names are cut off while bars, figures, and axis ticks stay readable.
- The `/tree` key help now wraps across rows instead of cutting off the filter keys on narrower terminals ([#22128](https://github.com/can1357/oh-my-pi/issues/22128)).
- Auto-charts reserve Sankey diagrams for flows between recurring states, use scatter plots for genuine tradeoffs, and skip single-series charts with fewer than three values.
- Auto-charts no longer plot identifiers, settings, or the first figure of a bundled specification as measurements. Timing values with speedup annotations and bars with upper bounds now plot correctly, and prices in different currencies no longer share an axis.
- Auto-charts keep row numbers, model versions, HTTP status codes, and benchmark settings off measurement axes.
- Fixed print, RPC, ACP and SDK sessions without a UI sending background-job widget and caption model requests on `wait` or `proc://` reads (an explicit `async.widgets: true` still asks for them), and print and SDK sessions naming an untitled session after a todo replan although nothing displays the title ([#22063](https://github.com/can1357/oh-my-pi/pull/22063) by [@abilliontokens](https://github.com/abilliontokens))
- Fixed `asyncio.run(...)` failing inside Python eval cells with "cannot be called from a running event loop" ([#21967](https://github.com/can1357/oh-my-pi/pull/21967) by [@abilliontokens](https://github.com/abilliontokens))
- The `workflowz` notice no longer tells the model to capture work in `todo` when the session has no `todo` tool ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens))

## [19.4.8] - 2026-12-07

### Added

- Added `input.continueShortcuts` to control which of `.` and `c` continue the session. Set it to `[]` to send both as normal messages. RPC `get_state` reports the active shortcuts in `continueShortcuts` ([#22034](https://github.com/can1357/oh-my-pi/issues/22034)).
- Added `omp browser-relay chill` to restart Chrome, restore its tabs, and hide the debugging banner while omp controls tabs.
- Home and End now jump to the first and last sessions in `/resume`.

### Fixed

- On Windows, `omp browser-relay install` now registers the extension in Chrome instead of falling back to manual setup.
- On Linux, `omp browser-relay` now finds Chrome, Chromium, and Brave started through their launcher scripts, such as `/usr/bin/google-chrome`.
- Apple Universal Clipboard now pastes plain text into the composer instead of a staged RTFD file path ([#21382](https://github.com/can1357/oh-my-pi/pull/21382) by [@SenCha930511](https://github.com/SenCha930511)).
- Sessions without an agent ID no longer see other agents’ evicted background-job records ([#21268](https://github.com/can1357/oh-my-pi/pull/21268) by [@eggpeat](https://github.com/eggpeat)).
- Bash `pgrep -f`, `pkill -f`, and `pidwait -f` now match processes without a command line by name, consistent with system tools. The guard against broad `pkill -f .` commands also works when those processes are present ([#21318](https://github.com/can1357/oh-my-pi/pull/21318) by [@sjawhar](https://github.com/sjawhar), [#21335](https://github.com/can1357/oh-my-pi/pull/21335) by [@sjawhar](https://github.com/sjawhar)).
- `browser.open` now handles slow Chromium startup and reports when Chrome exits before its DevTools endpoint is ready ([#21292](https://github.com/can1357/oh-my-pi/issues/21292)).
- Extensions that preserve the base system prompt in `before_agent_start` no longer trigger a spurious tool inventory notice on the first request ([#21168](https://github.com/can1357/oh-my-pi/issues/21168)).
- In ACP, messaging a background `task` agent after its first run ends now reports the new run’s progress and result on the original task call ([#21169](https://github.com/can1357/oh-my-pi/issues/21169)).
- In ACP plan mode, `propose` waits for approval without timing out after 60 seconds or opening duplicate approval dialogs ([#21296](https://github.com/can1357/oh-my-pi/issues/21296)).
- `edit` no longer stalls when writing files over 4 MB. It skips syntax checks and syntax-aware diff context for those files ([#21323](https://github.com/can1357/oh-my-pi/issues/21323)).
- The Tern composer bar stays visually stable during session loading and applies clicks on model, context, and thinking-effort controls once the session is ready.
- Word completion continues to offer n-gram suggestions while the SmolLM worker is unavailable ([#22091](https://github.com/can1357/oh-my-pi/issues/22091)).
- Fixed Bash `rm` failing with permission errors on read-only files on Windows, including in AppContainers ([#22084](https://github.com/can1357/oh-my-pi/issues/22084)).
- Fixed typing freezes while Mnemopi processes large memory stores ([#22061](https://github.com/can1357/oh-my-pi/issues/22061)).
- `tab.id(n)` and `tab.ref(id)` now return elements with methods such as `.click()` inside `tab.run` ([#22073](https://github.com/can1357/oh-my-pi/issues/22073)).
- Fixed the status line’s usage display staying blank after switching models or accounts during a usage refresh ([#22039](https://github.com/can1357/oh-my-pi/pull/22039) by [@jorgoose](https://github.com/jorgoose)).
- Errors from asynchronous extension shortcuts are now reported as extension errors instead of crashing omp ([#22052](https://github.com/can1357/oh-my-pi/pull/22052) by [@jorgoose](https://github.com/jorgoose)).
- JSON mode, RPC, and ACP now escape Unicode line separators in tool output so line-based readers don’t split a single record ([#22062](https://github.com/can1357/oh-my-pi/pull/22062) by [@abilliontokens](https://github.com/abilliontokens)).
- Quitting immediately after an idle goal-mode prompt no longer sends an unseen continuation turn into the closing session ([#22040](https://github.com/can1357/oh-my-pi/pull/22040) by [@jorgoose](https://github.com/jorgoose)).
- Fixed a composer crash when a pasted-text preview contains Indic conjuncts ([#22037](https://github.com/can1357/oh-my-pi/issues/22037)).
- Bash traces now show the latest value for repeated assignments, and background job cards no longer flicker between the command and its live trace ([#22057](https://github.com/can1357/oh-my-pi/pull/22057) by [@JustasMasiulis](https://github.com/JustasMasiulis), [#22055](https://github.com/can1357/oh-my-pi/pull/22055) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Tern now shows startup “What’s New” notes as a card with collapsible categories.
- Fixed quitting immediately after cancelling an eval `sh()` or `/loop` condition leaving behind a process that ignores SIGTERM ([#22048](https://github.com/can1357/oh-my-pi/pull/22048) by [@jorgoose](https://github.com/jorgoose)).
- Esc and cell timeouts no longer interrupt a concurrent Python `agent()` call while it merges isolated changes ([#22051](https://github.com/can1357/oh-my-pi/pull/22051) by [@jorgoose](https://github.com/jorgoose)).
- Pressing Esc while a `user_bash` hook is running now cancels the pending `!` command before it starts ([#22049](https://github.com/can1357/oh-my-pi/pull/22049) by [@jorgoose](https://github.com/jorgoose)).
- The leftover-process reminder no longer flags processes started by still-running background Bash jobs ([#21942](https://github.com/can1357/oh-my-pi/pull/21942) by [@itskaism](https://github.com/itskaism)).
- An invalid `models.yml` entry is now reported and skipped without discarding valid settings such as provider URLs, keys, and headers ([#21837](https://github.com/can1357/oh-my-pi/pull/21837) by [@sjawhar](https://github.com/sjawhar)).
- Multiple `conflict://` writes to the same file in one message now preserve all resolutions, and writes that resolve nothing report an error ([#22018](https://github.com/can1357/oh-my-pi/pull/22018) by [@STRML](https://github.com/STRML)).
- When GitLab OAuth expires or returns `invalid_grant`, `mr://` and the `gitlab` tool now show the host-specific `glab auth login --hostname <host>` command ([#21798](https://github.com/can1357/oh-my-pi/pull/21798) by [@asuffield](https://github.com/asuffield)).
- A slow response to a `wait` card’s job listing no longer crashes the subagent worker and fails its running agents ([#21680](https://github.com/can1357/oh-my-pi/issues/21680), [#21833](https://github.com/can1357/oh-my-pi/pull/21833) by [@itskaism](https://github.com/itskaism)).
- Deleting a SQL- or Redis-backed session now removes its local history and stats once the transcript is gone, even if a later cleanup step fails. The error is still reported ([#21804](https://github.com/can1357/oh-my-pi/pull/21804) by [@sjawhar](https://github.com/sjawhar)).
- In `ask` forms with one radio button or checkbox per table row, options now use their own labels and row text instead of repeating the column header ([#21849](https://github.com/can1357/oh-my-pi/pull/21849) by [@tuschla](https://github.com/tuschla)).
- Reloading a session or failing to switch sessions no longer lets another omp process take over the active session ([#21811](https://github.com/can1357/oh-my-pi/pull/21811) by [@sjawhar](https://github.com/sjawhar)).
- Changing tool-gating settings no longer invalidates the prompt cache when the active tools stay the same ([#21793](https://github.com/can1357/oh-my-pi/pull/21793) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Terminal prompt navigation (OSC 133) now preserves earlier prompts across display resets. VS Code behavior is unchanged ([#21752](https://github.com/can1357/oh-my-pi/pull/21752) by [@rafi](https://github.com/rafi)).
- Fixed model requests failing when another agent runs browser code in the same process ([#21736](https://github.com/can1357/oh-my-pi/pull/21736) by [@joswha](https://github.com/joswha)).
- A subagent’s final `yield` no longer cancels writes or other tool calls made earlier in the same message ([#21685](https://github.com/can1357/oh-my-pi/pull/21685) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- Hashline edits based on stale reads now report that the file changed rather than incorrectly claiming the tag came from another session ([#21848](https://github.com/can1357/oh-my-pi/pull/21848) by [@tuschla](https://github.com/tuschla)).
- RPC prompts now receive their own `prompt_result` when aborted or removed from the queue, rather than receiving a later run’s result or none at all. Prompts rejected by the cost cap report `error` with code `cost_cap` ([#21801](https://github.com/can1357/oh-my-pi/pull/21801) by [@sjawhar](https://github.com/sjawhar), [#21681](https://github.com/can1357/oh-my-pi/pull/21681) by [@sjawhar](https://github.com/sjawhar)).
- RPC `waitForSettled()` now waits for session changes to finish and resolves when the session becomes idle even if no prompt ran. RPC clients receive `session_settled` after an unsettled state becomes settled ([#21770](https://github.com/can1357/oh-my-pi/pull/21770) by [@sjawhar](https://github.com/sjawhar)).
- Restored subagents now enforce `task.maxEffort` and `task.maxEffortByModel` on effort changes and fallback retries, and refuse to resume on models with no supported effort at or below the limit ([#21688](https://github.com/can1357/oh-my-pi/pull/21688) by [@sjawhar](https://github.com/sjawhar)).
- In RPC mode, a refused session change no longer prevents a goal continuation that makes no progress from stopping the goal loop ([#21760](https://github.com/can1357/oh-my-pi/pull/21760) by [@sjawhar](https://github.com/sjawhar)).
- Saved sessions now preserve large OpenAI remote-compaction state, preventing `invalid_encrypted_content` errors after reload ([#21619](https://github.com/can1357/oh-my-pi/pull/21619) by [@sjawhar](https://github.com/sjawhar)).
- When Bifrost routes a native judgment to a different model and returns no cost, pricing uses the serving model’s catalog rates. The result is no longer cached under the configured judge ([#21542](https://github.com/can1357/oh-my-pi/pull/21542) by [@Xytronix](https://github.com/Xytronix)).
- Subagent task cards now preserve actual command output that resembles runner notices ([#21405](https://github.com/can1357/oh-my-pi/pull/21405) by [@jchanghong023](https://github.com/jchanghong023)).
- Collaboration guests no longer lose entries in the Agent Hub transcript viewer when a subagent transcript is pruned ([#21460](https://github.com/can1357/oh-my-pi/pull/21460) by [@sjawhar](https://github.com/sjawhar)).
- SDK sessions with a custom `agentDir` now save, read, and delete idle recaps in that directory’s journal. This also applies to archive `recaps()` and recap display on resume ([#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar)).
- Codex quota errors and other provider failures during a background compaction handoff now trigger automatic retries and model fallback ([#22023](https://github.com/can1357/oh-my-pi/issues/22023)).

## [19.4.7] - 2026-12-06

### Added

- Added `completionPercent` to running task jobs in `ctx.getAsyncJobSnapshot()`, so extensions can show a subagent's latest completion estimate ([#15338](https://github.com/can1357/oh-my-pi/pull/15338) by [@ff-zeno](https://github.com/ff-zeno))
- Added `functions.<name>(…)` as an alias of `tool.<name>(…)` in Python and JavaScript eval cells, the spelling OpenAI models write unprompted ([#21212](https://github.com/can1357/oh-my-pi/pull/21212) by [@aktanazat](https://github.com/aktanazat))
- Added `renderGuidedGoalInterview()` (`goals/guided-interview`) so RPC and SDK hosts can start the `/guided-goal` interview without the TUI ([#16073](https://github.com/can1357/oh-my-pi/pull/16073) by [@oyty](https://github.com/oyty))
- Added `/cd` as an alias of `/move`, so relocating the session reads like the shell command it mirrors ([#18591](https://github.com/can1357/oh-my-pi/pull/18591) by [@iacore](https://github.com/iacore)).
- Extensions can await `ctx.getContextBreakdown()` to read the session's per-category context usage, including free space, the auto-compaction buffer, and the snapcompact wire savings ([#14208](https://github.com/can1357/oh-my-pi/pull/14208) by [@listellm](https://github.com/listellm)).
- Added a repeatable `--skill <path>` flag (SDK `skillPaths`) that loads a skill file or directory outside the discovery roots, also under `--no-skills`; it replaces a discovered skill of the same name ([#8766](https://github.com/can1357/oh-my-pi/issues/8766), [#21563](https://github.com/can1357/oh-my-pi/pull/21563) by [@JamieJ5926](https://github.com/JamieJ5926))
- Added a `skills` allowlist to agent definitions: subagents receive only the parent skills whose names match its entries (exact names or globs); `skills: []` passes none ([#21665](https://github.com/can1357/oh-my-pi/pull/21665) by [@alphastorm](https://github.com/alphastorm))

### Changed

- Exa web search with an API key now defaults to Exa's low-latency `lite` search with query-relevant highlights as snippets, instead of billed per-result summaries; set `exa.searchMode: full` for the previous summaries and synthesized answer ([#21444](https://github.com/can1357/oh-my-pi/pull/21444) by [@Xytronix](https://github.com/Xytronix))
- Running subagent rows in `wait` and `read proc://` now show an automatic retry in progress, such as `retrying 7/10 in 45s: <provider error>`, so a subagent that is only re-sending a failed request no longer reads as working ([#19015](https://github.com/can1357/oh-my-pi/pull/19015) by [@wolfiesch](https://github.com/wolfiesch))

### Fixed

- Fixed ACP clients (such as Zed) listing an empty history entry for every new session that was never prompted; such sessions are now hidden from `session/list` and deleted on `session/close` ([#22033](https://github.com/can1357/oh-my-pi/pull/22033))
- Fixed closing the `/btw`, `/omfg`, cleanse or command-report panel leaving a blank gap above the composer until the screen was redrawn
- Eval `commit` accepts `allowEmpty: true` (`allow_empty=True` in Python) to create a new commit with HEAD's tree when nothing is selected; other staged work stays staged ([#21558](https://github.com/can1357/oh-my-pi/pull/21558) by [@JamieJ5926](https://github.com/JamieJ5926), fixes [#21463](https://github.com/can1357/oh-my-pi/issues/21463)).
- Fixed `git worktree add` against a bare repository failing with `not a repository` when run through the bash tool: `omp worktree add` now finds a bare repository the way git does (also when it sits inside a checkout) and gives its worktrees a plain checkout ([#21995](https://github.com/can1357/oh-my-pi/pull/21995) by [@Xytronix](https://github.com/Xytronix))
- Python language servers such as pyright now see the project's installed packages: when the project has a `.venv` or `venv`, omp starts its language servers with that environment activated, instead of leaving pyright to report installed imports as unresolved unless the venv was activated before launching omp ([#21077](https://github.com/can1357/oh-my-pi/pull/21077) by [@XL-Lewis](https://github.com/XL-Lewis))
- Resume refreshes typo matches when the full session listing arrives ([#21700](https://github.com/can1357/oh-my-pi/pull/21700) by [@jchanghong023](https://github.com/jchanghong023))
- Images you paste into a prompt now show under your sent message in terminals that draw images (Kitty, iTerm2, SIXEL), not only in Tern; `terminal.showImages` hides them ([#9931](https://github.com/can1357/oh-my-pi/issues/9931), [#19185](https://github.com/can1357/oh-my-pi/pull/19185) by [@Skare69](https://github.com/Skare69))
- Fixed typing while `/loop` is active replacing the recurring loop prompt: typed input is now a one-off steer, `/loop <prompt>` replaces the prompt, and after Esc pauses the loop the next typed prompt resumes it ([#7348](https://github.com/can1357/oh-my-pi/issues/7348), [#21570](https://github.com/can1357/oh-my-pi/pull/21570) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed `/export` splitting a quoted output path that contains spaces (`/export "my report.html"`) into two arguments ([#10785](https://github.com/can1357/oh-my-pi/pull/10785) by [@oleg494](https://github.com/oleg494))
- Fixed legacy memory banks being omitted from recall when their WAL sidecar files are missing ([#16694](https://github.com/can1357/oh-my-pi/issues/16694), [#21986](https://github.com/can1357/oh-my-pi/pull/21986) by [@holny](https://github.com/holny))
- Fixed functions exported with `export -f` not reaching bash 4.2 child shells (CentOS/RHEL 7): both the `BASH_FUNC_f%%` and `BASH_FUNC_f()` spellings are now exported and imported ([#21402](https://github.com/can1357/oh-my-pi/pull/21402) by [@jchanghong023](https://github.com/jchanghong023)).
- Fixed `@path` imports in `APPEND_SYSTEM.md` and `SYSTEM.md` being inserted into the system prompt as literal text instead of the imported file contents; an `--append-system-prompt` file path expands them too, while literal prompt text is left as is ([#17294](https://github.com/can1357/oh-my-pi/pull/17294) by [@Abelo9996](https://github.com/Abelo9996))
- Fixed provider tool descriptions being stripped off the wire when `inlineToolDescriptors` is `auto`/`on` and a custom `SYSTEM.md`, `SYSTEM_TEMPLATE.md`, or `systemPrompt` callback omits `{{toolInventory}}` ([#21939](https://github.com/can1357/oh-my-pi/pull/21939) by [@y0usaf](https://github.com/y0usaf))
- In RPC mode, a session change while a goal continuation turn's run waits on background work (for example a tree navigation) no longer starts a second continuation turn into that run. Before, the extra turn also left one continuation turn counted after the run ended, so the next turn nobody prompted did not restart the goal loop ([#21789](https://github.com/can1357/oh-my-pi/pull/21789) by [@sjawhar](https://github.com/sjawhar))
- Fixed `--model` failing with `Model "…" not found` for a model an extension registers when its id has a colon that is not a thinking level, such as a gateway's `auto:eea`; it now resolves once extensions load, as an id without a colon does. An unknown id with a thinking suffix (`id:high`) still fails at once ([#21963](https://github.com/can1357/oh-my-pi/pull/21963) by [@rolandrabben-prog](https://github.com/rolandrabben-prog))
- Fixed multi-second startup stalls when omp runs from a temp or cache directory with thousands of entries ([#20049](https://github.com/can1357/oh-my-pi/pull/20049) by [@arfoux](https://github.com/arfoux)).
- Fixed `/tree` indenting an unbranched conversation as if it had branches when the only other branches hold entries the current filter hides (such as model-usage records)
- Fixed memory growing with every tool call in a long session: tool cards removed from the transcript (compaction, session switch, fork, resume, a closed subagent view) are now released ([#22013](https://github.com/can1357/oh-my-pi/pull/22013) by [@H4vC](https://github.com/H4vC))
- Fixed finished bash runs staying in memory for the whole session through their transcript results ([#22014](https://github.com/can1357/oh-my-pi/pull/22014) by [@H4vC](https://github.com/H4vC))
- Fixed sessions that used the edit tool, subagents included, staying in memory after they ended; an edit that streamed its arguments but never ran is now cleaned up with its session ([#22012](https://github.com/can1357/oh-my-pi/pull/22012) by [@H4vC](https://github.com/H4vC))
- Fixed a batch `task` subagent that was started early while the call streamed, then dropped because the finished call changed, staying behind as a `parked` child with no output that never reported to its parent; it now ends as a killed agent ([#22001](https://github.com/can1357/oh-my-pi/issues/22001))
- Fixed subagent turns that stop after a tool result without answering or yielding being treated as successful or leaving their parent without a failure notice ([#22001](https://github.com/can1357/oh-my-pi/issues/22001))
- Fixed providers routed through an auth gateway (`transport: pi-native`) losing their gateway-listed models after a restart loaded them from the model cache ([#21930](https://github.com/can1357/oh-my-pi/issues/21930))
- Fixed `yield` answering only "expected object, received string" when `data` is a string of malformed JSON; the error now includes the parse failure and asks for the object or array itself ([#21982](https://github.com/can1357/oh-my-pi/pull/21982) by [@alphastorm](https://github.com/alphastorm))
- Fixed raw `read` ranges of text ending in a newline reporting a line number past the returned lines ([#21873](https://github.com/can1357/oh-my-pi/issues/21873))
- Fixed the daemon staying on an old build after an upgrade when tool steps were open at session start: a newer session now keeps retrying the upgrade with backoff while its connection lives, and deferred upgrades are logged ([#21943](https://github.com/can1357/oh-my-pi/issues/21943))
- Fixed `:raw` reads whose ranges all start past the end of the file returning an empty result instead of the beyond-end notice ([#21983](https://github.com/can1357/oh-my-pi/pull/21983) by [@alphastorm](https://github.com/alphastorm))
- Fixed `omp worktree clear` failing for unprivileged users on retained overlayfs workspaces whose mount was already gone ([#21749](https://github.com/can1357/oh-my-pi/issues/21749))
- Fixed the Nix package keeping an unused second copy of the native addon (146 MiB on x86_64-linux) in its runtime closure ([#22000](https://github.com/can1357/oh-my-pi/pull/22000) by [@shgew](https://github.com/shgew))
- Fixed auto-compaction in a session that used `eval` rewriting the whole session file to correct the compaction's token count, which froze the UI for seconds on large sessions; the divider's after-count, `/compact` included, now counts the eval state note from the start ([#21926](https://github.com/can1357/oh-my-pi/pull/21926) by [@will-bogusz](https://github.com/will-bogusz))

## [19.4.6] - 2026-12-06

### Fixed

- Fixed `/tree`'s Branches graph and the rewind page's branch map counting usage records, sampling changes and extension state (subagent spend, session exits) as branches, which buried a session's real branches under dozens of empty "nothing new yet" lanes
- Fixed the eval `commit` docs describing `commit()`'s result as `{ id, head, scope }`; it returns `sha`, `parent`, `subject`, `paths`, `indexNotes` and `remaining` ([#21979](https://github.com/can1357/oh-my-pi/pull/21979) by [@alphastorm](https://github.com/alphastorm))
- Fixed the rewind page's sibling column stopping at a prompt when a usage record was journaled under it after the reply
- Fixed a session waiting on a keyring prompt (e.g. an unanswered Secret Service unlock dialog) holding `agent.db`'s write lock for as long as the prompt stayed open, so every other omp start failed with `database is locked`; that failure now also says to close older omp sessions ([#21953](https://github.com/can1357/oh-my-pi/issues/21953))
- Fixed auto-compaction replaying a failed Anthropic server-side (`remote`) compaction several times, each after the provider's own retries, before trying the next method in `compaction.methodOrder`; it now moves to the next method after the first failure, instead of blocking the session for minutes ([#21885](https://github.com/can1357/oh-my-pi/issues/21885))
- Fixed pasting a Windows path (Explorer's quoted "Copy as path", `~\…`, `notes\mem\…`) or an `@` file mention of one opening the "Secret detected" dialog ([#21949](https://github.com/can1357/oh-my-pi/issues/21949), [#21965](https://github.com/can1357/oh-my-pi/issues/21965))
- Reading a bare `mcp://` now lists every connected MCP server's resources and URI templates instead of failing with `mcp:// URL requires a resource URI` ([#21957](https://github.com/can1357/oh-my-pi/issues/21957))
- Fixed a `find.enabled: auto` judge rejection that lands while the first request is in flight rewriting the system prompt on prefix-bound thinking models, which failed the next request with `Invalid signature in thinking block` ([#21918](https://github.com/can1357/oh-my-pi/issues/21918))
- Fixed Ghidra analysis on Windows opening a console window for each database when it uses the managed PyGhidra environment ([#21895](https://github.com/can1357/oh-my-pi/issues/21895))
- Fixed `agent://` saying "No final output yet" for a main agent, which never publishes one ([#21947](https://github.com/can1357/oh-my-pi/pull/21947) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed `agent://` for a finished `/tan` showing its progress and "No final output yet" instead of its report ([#21946](https://github.com/can1357/oh-my-pi/pull/21946) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed an agent's report being replaced by its closing "marked the todo done" line when a todo reminder arrived after it reported ([#21945](https://github.com/can1357/oh-my-pi/pull/21945) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed the macOS `computer` tool's `apps.open` returning no sign that the app it opened without `activate` came in front of yours anyway: the result now holds your app in `inFrontOf` and the run output names both apps, so a script opening several items can stop at the first that does ([#21929](https://github.com/can1357/oh-my-pi/pull/21929) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resuming large sessions being slow on Windows ([#21922](https://github.com/can1357/oh-my-pi/pull/21922) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed "Background job limit reached" not saying which agents hold the running jobs: it now lists them with a count each ([#21834](https://github.com/can1357/oh-my-pi/pull/21834) by [@itskaism](https://github.com/itskaism))
- Fixed the shared browser's start error showing Chrome's "Failed to create a ProcessSingleton" output when another browser, such as an older omp version's shared browser, still holds the project's browser profile; the error now names that browser and its pid (not on Windows) ([#21847](https://github.com/can1357/oh-my-pi/pull/21847) by [@tuschla](https://github.com/tuschla))

## [19.4.5] - 2026-12-05

### Added

- Every saved-reset spend attempt, automatic or from `/usage reset` and `omp usage reset`, is now recorded in the omp log, so it shows which process spent an account's reset and why ([#19626](https://github.com/can1357/oh-my-pi/pull/19626) by [@will-bogusz](https://github.com/will-bogusz))
- Added the local omp version to `omp auth-broker status`, flagging a broker that runs a different version ([#19592](https://github.com/can1357/oh-my-pi/pull/19592) by [@will-bogusz](https://github.com/will-bogusz))
- Added `usage.refreshInterval` (`30s`, `1m`, `5m`, `off`): how often omp polls provider usage endpoints for the status-line quota and account ranking; `off` stops background polls ([#21208](https://github.com/can1357/oh-my-pi/issues/21208), [#20812](https://github.com/can1357/oh-my-pi/issues/20812))
- Added `fallbackImageCountBudget` to `models.yml`: the per-request image limit for models no catalog rule or `imageCountBudget` covers (default 5), or `off` to send every image ([#20477](https://github.com/can1357/oh-my-pi/issues/20477))
- `/resume` folds a conversation's rewinds, edits and retries into one row that resumes its newest branch ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- `/tree` has a Branches graph of where the session's branches part and end, and opens on it once a session has branched; Alt+B (`app.tree.graph`) swaps between it and the entry list, keeping the selection, and Tern shows the graph beside every tab ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- In Tern, `/rewind` docks a clickable map of the current branch's split points, each counting the branches (and forked sessions) that leave it; fork columns count the branches under them ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- Alt+E in `/resume` unfolds a conversation into its tree: the prompt each branch split after, and each resumable branch named by what it asked next ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))

### Changed

- `/` command autocomplete ranks commands by frecency: recent uses count more than old ones, so commands you have stopped using drift down

### Fixed

- Fixed the browser's in-page dialog watcher renewing the page's user activation twice a second during runs, which let pages open popups and pass other activation checks no one made
- Fixed a PDF a link opened in a relay tab not being saved as the tab's download when Chrome's viewer took longer than 1.5s to show it
- Fixed `pty` commands and services ended by a signal exiting before the programs they ended were gone
- Fixed eval cells on a slow machine dropping file changes from their result while the change tracker was still starting
- Fixed pasting a Chinese or other non-Latin sentence with an English word in it (`为什么我的Docker容器启动之后马上就退出了`) opening the "Secret detected" dialog as a high-entropy token ([#21845](https://github.com/can1357/oh-my-pi/issues/21845))
- Fixed folded `ask` questions highlighting the options you did not pick; the picked option now carries the highlight ([#21602](https://github.com/can1357/oh-my-pi/issues/21602))
- Fixed the browser `tab.frame()` miss listing a malformed iframe URL with its raw control characters, and log redaction keeping credentials in an unparseable URL whose password holds `/` or `@`
- Fixed a saved reset the provider applied being recorded and reported as an error when omp then failed to write its reset marker
- Fixed isolated runs outside Git rejecting their own patch when a file's timestamp changed but its contents did not ([#21818](https://github.com/can1357/oh-my-pi/pull/21818) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed two Evals starting together on Windows failing or hanging while both set up the touch hook ([#21819](https://github.com/can1357/oh-my-pi/pull/21819) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed ACP `session/new`, `session/load` and `session/resume` failing on Windows when the client passes a `\\?\`-prefixed cwd ([#21783](https://github.com/can1357/oh-my-pi/issues/21783), [#21788](https://github.com/can1357/oh-my-pi/pull/21788) by [@koeria](https://github.com/koeria))
- Bash utility builtins (`touch`, `cp`, `mkdir`, …) keep non-UTF-8 file name operands as the bytes the shell expanded instead of replacing them with U+FFFD ([#21785](https://github.com/can1357/oh-my-pi/issues/21785), [#21786](https://github.com/can1357/oh-my-pi/pull/21786) by [@zhaob1n](https://github.com/zhaob1n))
- Sessions launched with flags are resumed again after a Rex restart: the OSC 7577 resume report puts `--restore` right after the command ([#21769](https://github.com/can1357/oh-my-pi/issues/21769), [#21787](https://github.com/can1357/oh-my-pi/pull/21787) by [@koeria](https://github.com/koeria))
- A kept-alive subagent restarted by an advisor now delivers its revised result to the parent when it consumed a parent steer ([#21768](https://github.com/can1357/oh-my-pi/issues/21768), [#21806](https://github.com/can1357/oh-my-pi/pull/21806) by [@koeria](https://github.com/koeria))
- A new session whose memory context reset fails (Mnemopi, Hindsight) keeps answering prompts instead of going silent ([#21762](https://github.com/can1357/oh-my-pi/pull/21762) by [@sjawhar](https://github.com/sjawhar))
- Fixed a background job or subagent's status chip appearing inside longer words in replies (a job named `run` chipped "running"), and inside code, paths and links
- Fixed macOS background drags reporting success when their slider or scroll bar did not move; a web slider finished by a press at the release has its value named in the drag's output ([#19195](https://github.com/can1357/oh-my-pi/pull/19195) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `computer` results repeating the macOS secure-input note on every run while a password field kept focus; it now comes in full with the first run after secure input turns on or its holder changes, and later runs while it holds carry a one-line reminder ([#21667](https://github.com/can1357/oh-my-pi/pull/21667) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `eval` results leaving out the cell's `log()` lines, which reached only the user's status display, so a cell that only logged read as `(no output)` to the model; the result now carries them after the printed text, in Python and JavaScript ([#21678](https://github.com/can1357/oh-my-pi/pull/21678) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.waitFor` and `tab.waitForSelector` (and their frame versions) given a `timeout` waiting it out on a selector Chromium cannot parse; they fail at once, as without one ([#21662](https://github.com/can1357/oh-my-pi/pull/21662) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the browser tool's `tab.frame()` refusing a miss without saying which frames exist on Chromium, WebKit and Tern tabs: the refusal lists the page's child frames by name and URL, without each URL's query or fragment, and names the `iframe[src*="…"]` selector that picks a frame by part of its `src` ([#21795](https://github.com/can1357/oh-my-pi/pull/21795) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed DeepSeek V4.1 Flash getting its snapcompact archive as image frames whose 8px glyphs it can barely read: it now reads the archive's text, as a model without image input does, and its own snapcompact compaction sizes the archive by that text. Screenshots and other images it is sent still go as images ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the compaction check before a resumed session's first request, and the fit check for a retry or switch onto a model on another compaction boundary, counting a snapcompact archive's frames for a model that reads its text instead (a model without image input, or DeepSeek V4.1 Flash) ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- A snapcompact archive is now re-rendered in the frame shape of the model reading it after a model switch, from its kept text, instead of sending the frames drawn for the model that compacted: a Gemini model after GPT gets Gemini's 2048 px frames, and a model given its own `snapcompactShape` gets that shape. Switching back sends the original frames. When no installed font can draw that model's frames, it reads the archive as text within its share of the window, as compaction falls back to text ([#19620](https://github.com/can1357/oh-my-pi/pull/19620) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent's `browser.open` taking over a tab another agent opened under the same name: it drove the other agent's page, or, on another browser, was told to close it. The open is now refused and names the agent that holds the tab; a subagent can still reuse a tab its parent opened, as it is ([#21676](https://github.com/can1357/oh-my-pi/pull/21676) by [@will-bogusz](https://github.com/will-bogusz))
- The `computer` tool's guidance now says `UserIntervened` also comes from Windows takeovers, which wait for you to pause before they start ([#20019](https://github.com/can1357/oh-my-pi/pull/20019) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed quitting printing the "Resume this session with" hint before omp finished handing the terminal back, so the last screen update and terminal resets landed after the hint; `/restart` likewise waits for the hand-back before starting the new process ([#21829](https://github.com/can1357/oh-my-pi/pull/21829) by [@oshinop](https://github.com/oshinop))
- Fixed Auto-Learn capture running indefinitely in the background: each capture stops after `autolearn.maxTurns` model requests (default 10), or earlier when it keeps repeating a tool call, and shows a notice saying why ([#21828](https://github.com/can1357/oh-my-pi/issues/21828))
- Fixed Node and Bun programs run from the bash tool in an interactive Windows session reporting `process.connected` as `true`, because they inherited omp's restart-supervisor IPC channel ([#21748](https://github.com/can1357/oh-my-pi/issues/21748))

## [19.4.4] - 2026-12-04

### Added

- The model hub (Alt+M) shows the price vs intelligence chart atop the All models screen's side column when the terminal is wide enough

### Changed

- `/settings` now explains that turning off Todo Reminders also turns off Mid-Run Todo Nudges ([#21649](https://github.com/can1357/oh-my-pi/pull/21649) by [@freeformz](https://github.com/freeformz))
- `--help` lists OpenCode Zen and Umans AI Coding Plan under their new names, OpenCode Console and Umans AI
- Model frontier charts color models assigned to a role as their own "Assigned" group and name the roles on hover; the smartest/cheapest/fastest labels are gone

### Fixed

- Fixed hashline edits that repeat a file's `[path]` header writing the second section's first rows into the first section's last edit (follow-up to [#21606](https://github.com/can1357/oh-my-pi/pull/21606))
- Fixed the hashline "never displayed" rejection not saying when to re-read with `:raw` (follow-up to [#21606](https://github.com/can1357/oh-my-pi/pull/21606))
- Bash and eval no longer wait for daemon startup when the operating system denies access to the daemon socket ([#21720](https://github.com/can1357/oh-my-pi/pull/21720) by [@mrcfps](https://github.com/mrcfps)).
- Fixed `ask` dialogs (extension `askDialog`, `/ratchet` approvals) cutting a long question to four rows with no visible way to read the rest: a `Ctrl+O expand`/`collapse` hint now shows under the cut text ([#21743](https://github.com/can1357/oh-my-pi/issues/21743))
- Fixed `bun run dev` on Windows failing with `ENOENT … Could not change directory to "packages/coding-agent"`
- Fixed the `computer` tool guide not saying that `windows()` record ids are strings, so agents compared them with numbers (`w.id === 39452`) and never matched ([#21677](https://github.com/can1357/oh-my-pi/pull/21677) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed fuzzy replace-all hanging on empty files or trailing blank lines ([#21620](https://github.com/can1357/oh-my-pi/pull/21620) by [@dogac-fal](https://github.com/dogac-fal))
- In Tern, turning the Agents tray off and back on now updates the cards of agents that finished meanwhile, and the HUD pills count agents while the tray is off ([#21582](https://github.com/can1357/oh-my-pi/pull/21582) by [@Xytronix](https://github.com/Xytronix))
- Extensions that handle `session.compacting` now merge their `context` and `preserveData` instead of the last handler discarding the others ([#20004](https://github.com/can1357/oh-my-pi/issues/20004), [#21546](https://github.com/can1357/oh-my-pi/pull/21546) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed browser `tab.extract({format: "text"})`, and Python `tab.extract(format="text")`, failing with "produced empty [object Object] content": an options object passed alone is read as the options, and an unknown format such as `"outline"` is refused with the valid ones named ([#21658](https://github.com/can1357/oh-my-pi/pull/21658) by [@will-bogusz](https://github.com/will-bogusz))
- A selective commit no longer adopts a staged rename when more than one source or destination matches, so a file staged independently is left as is with a note instead of being overwritten (follow-up to [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#21693](https://github.com/can1357/oh-my-pi/pull/21693) by [@jchanghong023](https://github.com/jchanghong023))
- Legacy Streamable HTTP MCP servers that send notifications without event ids, or that close their notification stream after each event, keep delivering notifications: omp reopens the stream instead of going silent ([#21699](https://github.com/can1357/oh-my-pi/pull/21699) by [@jchanghong023](https://github.com/jchanghong023))
- A `*** Paste` after a rejected `*** Cut` reports that nothing is cut instead of moving the block of an earlier cut ([#21692](https://github.com/can1357/oh-my-pi/pull/21692) by [@jchanghong023](https://github.com/jchanghong023))
- A bash script read from standard input no longer runs a half-parsed command or here-document when a line exceeds the input limit ([#21691](https://github.com/can1357/oh-my-pi/pull/21691) by [@jchanghong023](https://github.com/jchanghong023))
- A subagent that `omp --restore` revives and that answers with `yield` reaches its parent once, as its job, instead of a second time as `<id>-2` ([#21739](https://github.com/can1357/oh-my-pi/pull/21739) by [@AdamDureyAtWillship](https://github.com/AdamDureyAtWillship))
- Fixed models found by `openai-models-list`, `proxy` or `litellm` discovery sending no `reasoning_effort` when another provider's bundled row for the same model does not take it, which showed once `compat.thinkingFormat`, `compat.reasoningDisableMode` or `type` stopped thinking probes ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Fixed models found by `openai-models-list` discovery sending the `reasoning_effort` values another provider's bundled row for the same model uses (for example `high` in place of `xhigh`) instead of the levels you picked ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Pasting several image paths or Finder file URLs and pressing Enter immediately now submits with every attachment in the draft instead of a partial batch, and a pasted video whose preview fails keeps its original path in the same submission ([#21701](https://github.com/can1357/oh-my-pi/pull/21701) by [@jchanghong023](https://github.com/jchanghong023)). Esc or Ctrl+C cancels a paste that is still loading, keeping its unloaded paths as text, and a video preview gives up after 30 seconds
- Fixed the browser relay's "No local omp browser relay found" error sending agents to open Chrome when it was already open; it now lists each repair, including re-registering the native host without restarting Chrome, and flags a native host launcher that cannot run ([#21663](https://github.com/can1357/oh-my-pi/pull/21663) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp browser-relay install` leaving a native host launcher that had lost its execute permission, so Chrome still could not start the relay ([#21663](https://github.com/can1357/oh-my-pi/pull/21663) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.extract()` failing with "found no readable content" on pages with little article text, such as a sign-in form; it now returns the page's text in every browser backend ([#21657](https://github.com/can1357/oh-my-pi/pull/21657) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `request(id)` returning GraphQL (`application/graphql`) and NDJSON (`application/x-ndjson`) response bodies as `{ base64 }` instead of text ([#21666](https://github.com/can1357/oh-my-pi/pull/21666) by [@will-bogusz](https://github.com/will-bogusz))
- A tool call whose arguments have the wrong types (for example `edit` with `edits` as a string) shows the generic tool card instead of crashing omp
- In Tern with Fold work on, background-job notices and late diagnostics fold into the work run around them instead of splitting it
- A memory embedding model load that times out no longer leaves the stuck worker leased: the next load starts on a fresh worker, and the daemon stops a worker that never finishes starting
- The Transformers and speech-to-text runtimes reinstall when an earlier install left their native packages missing, instead of failing every load
- LSP rename in a workspace reached through a symlink or junction names files as the language server opened them, so the renamed file's open document is closed instead of left stale
- Models listed by hand in `models.json` for a custom provider no longer take another provider's `reasoning_effort` settings for the same model, so the thinking level you pick is sent
- A retry that ends because the retry budget ran out, a refusal, or a hard error now also names the fallback models skipped because their context window could not hold the conversation
- Browser `tab.extract()` text no longer includes hidden content (closed `<details>`, `hidden`, `display:none`, `aria-hidden`), matching its markdown, and a selection holding only hidden content returns nothing
- With symlinked ancestors, LSP rename reports that the link itself moved rather than its target, and a dangling final symlink is moved instead of being reported missing ([#21698](https://github.com/can1357/oh-my-pi/pull/21698) by [@jchanghong023](https://github.com/jchanghong023))
- Parallel `web_search` and URL reading use Parallel's GA `/v1/search` and `/v1/extract` endpoints and its new MCP host instead of the beta endpoints ([#21601](https://github.com/can1357/oh-my-pi/pull/21601) by [@RowanAldean](https://github.com/RowanAldean))
- A browser relay chat whose Chrome service worker died without disconnecting no longer leaves its `omp --mode rpc` process running: the native host stops it after 5 minutes without a heartbeat ([#21726](https://github.com/can1357/oh-my-pi/issues/21726), [#21741](https://github.com/can1357/oh-my-pi/pull/21741) by [@koeria](https://github.com/koeria))
- Fixed parked task subagents keeping their disposed session and tool output in memory when spawned with a per-call `model` or under `models.offline` ([#21723](https://github.com/can1357/oh-my-pi/issues/21723))
- Fixed the Agent Hub hiding a running security scan's coordinator and reviewers; the scan's spend now counts toward the session's subagent spend ([#21715](https://github.com/can1357/oh-my-pi/issues/21715))
- Fixed stdio MCP servers of both protocol eras built on the TypeScript SDK v2 (e.g. `@upstash/context7-mcp`) being recorded as handshake-era and started once per session instead of shared ([#21673](https://github.com/can1357/oh-my-pi/issues/21673))
- A prewalk handoff off Gemini sends the next model its tool descriptions, so Bedrock no longer rejects the first request after the handoff ([#21651](https://github.com/can1357/oh-my-pi/pull/21651) by [@akhosravian](https://github.com/akhosravian))
- OSC 7577 session restore and `/restart` name the launcher you started omp through (e.g. mise's `latest/omp`, Homebrew's `bin/omp`) instead of its versioned install path, so terminals can still resume the session after the old version is pruned ([#21641](https://github.com/can1357/oh-my-pi/issues/21641))
- Fixed unseen-line edit rejections to ask for the exact range to anchor, with `:raw` when a line was truncated ([#21606](https://github.com/can1357/oh-my-pi/pull/21606) by [@Xytronix](https://github.com/Xytronix))
- Fixed a malformed op header at the top of a section (`PUT 184*=192:`) being reported as a body row with no hunk header; it is now reported as a malformed header with the valid op shapes ([#21606](https://github.com/can1357/oh-my-pi/pull/21606) by [@Xytronix](https://github.com/Xytronix))
- Fixed prompt history failing every write ("Prompt history could not be saved"), across restarts too, once its full-text index was damaged: the failing write now quarantines the store, copies its readable prompts into a fresh one and retries ([#21611](https://github.com/can1357/oh-my-pi/pull/21611) by [@Xytronix](https://github.com/Xytronix))
- Fixed notebook edits saving new cells without IDs and rounding some unchanged metadata decimals to the wrong value ([#21621](https://github.com/can1357/oh-my-pi/pull/21621) by [@dogac-fal](https://github.com/dogac-fal)).
- Fixed files that Git checks out through Bash or eval (`git worktree add`, `clone`, `checkout`, `switch`, `reset`) appearing as Write or Edit cards and being recorded for `/commit`. A file is skipped only when it changed exactly as Git's latest checkout, reset, merge or pull changed it; discarding uncommitted work, or writing and committing in one command, still shows ([#21612](https://github.com/can1357/oh-my-pi/issues/21612))
- `/debug` → Clear: artifact cache removes only saved tool outputs from sessions unused for 30 days. It keeps transcripts, subagent transcripts, drafts, `/btw` conversations, and all other files. The confirmation counts saved tool outputs ([#21361](https://github.com/can1357/oh-my-pi/issues/21361), [#21475](https://github.com/can1357/oh-my-pi/pull/21475) by [@sjawhar](https://github.com/sjawhar)).
- An approved plan tells the agent to track its steps with `todo` again when the `todo` tool is enabled ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- The leftover-process reminder no longer suggests `o2ctl services add` when `launch.enabled` is off, where that command always fails ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- The edit, `recall`, `memory_edit`, `security_scan`, autoresearch and output-shaping prompts no longer state tool names, error messages, fields and thresholds the code does not have ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- `openai-models-list`, proxy, and LiteLLM fallback discovery now read a row's flat `context_window`, so a gateway model whose id is absent from the bundled catalog no longer shows the 128K discovery default when it advertises a larger window ([#21581](https://github.com/can1357/oh-my-pi/pull/21581) by [@rmagur1203](https://github.com/rmagur1203)).
- Find previews no longer crash OMP when `grep_keywords` is not an array of strings ([#21566](https://github.com/can1357/oh-my-pi/pull/21566) by [@sauerdaniel](https://github.com/sauerdaniel)).
- In Tern with Fold work on, an IRC message (a parent agent's message, an incoming DM, an auto-reply, relayed or pool traffic) no longer splits the work run around it into separate `Worked for` rows: it folds into the run as a note ([#21508](https://github.com/can1357/oh-my-pi/pull/21508) by [@Xytronix](https://github.com/Xytronix))
- Antigravity CLI login over RPC now directs users to the terminal UI for masked authorization codes instead of telling them to retry ([#21554](https://github.com/can1357/oh-my-pi/issues/21554)).
- When a rate-limit wait ends a retry and every fallback model was skipped because its context window could not hold the conversation, the error now names those fallbacks ([#21531](https://github.com/can1357/oh-my-pi/issues/21531), [#21568](https://github.com/can1357/oh-my-pi/pull/21568) by [@JamieJ5926](https://github.com/JamieJ5926)).
- The ask card stays within a one- or two-row dock instead of drawing past the terminal, leaving the composer on screen ([#12398](https://github.com/can1357/oh-my-pi/issues/12398), [#21486](https://github.com/can1357/oh-my-pi/pull/21486) by [@JamieJ5926](https://github.com/JamieJ5926))
- Memory recall and shutdown no longer hang indefinitely when the local embedding worker never finishes starting; the load fails after 15 minutes instead ([#12276](https://github.com/can1357/oh-my-pi/issues/12276), [#21552](https://github.com/can1357/oh-my-pi/pull/21552) by [@JamieJ5926](https://github.com/JamieJ5926)).
- In RPC mode, a client that stops reading stdout can no longer fill the disk or keep the process from exiting: the output spool holds at most 128 MiB of undelivered output, and shutdown gives up on pending output after 30 seconds without progress, exiting with code `1` ([#21437](https://github.com/can1357/oh-my-pi/pull/21437) by [@Xytronix](https://github.com/Xytronix))

## [19.4.3] - 2026-12-04

### Added

- Added the `compat.supportsNoneToolChoice` boolean option to the `models.yml` schema for Anthropic-compatible endpoints that ignore `tool_choice: { type: "none" }` ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).
- "Progress updates instead of summaries" setting (Model → Thinking): Claude Fable 5, Mythos 5.1+, Opus 5.5 and Sonnet 5.5 show short notes between tool calls in place of thinking summaries.
- "Anthropic Cache Keepalive" setting (Model → Retry & Fallback): keeps a Claude subscription session's prompt cache warm while you are active, where Anthropic offers it.
- Added `tools.approvalKeys: strict` so approval prompts ignore Enter and the arrow keys and answer only to a click, the approve key (Ctrl+Enter) or Esc ([#21419](https://github.com/can1357/oh-my-pi/issues/21419))
- Added `agent://peers` details (cwd, session file and ID, last activity) and `agent://peers?json` ([#21567](https://github.com/can1357/oh-my-pi/issues/21567))
- Added `--agent-name <name>` to set the agent name that rule `agents` scoping matches in `--mode rpc` / `-p` sessions ([#21415](https://github.com/can1357/oh-my-pi/issues/21415))
- Added a per-pool `freshAgents` option to eval `workpool()` (Python `fresh_agents`) that overrides `eval.workpool.freshAgents` ([#16699](https://github.com/can1357/oh-my-pi/issues/16699))
- Added `eval.envPassthrough.names` and `eval.envPassthrough.prefixes` to pass extra environment variables to Python eval kernels; provider API keys stay blocked ([#14960](https://github.com/can1357/oh-my-pi/issues/14960))
- Added an `inject` option to the RPC `btw` command; the completed `btw_record` frame carries the parsed `<inject>` prompt ([#21389](https://github.com/can1357/oh-my-pi/issues/21389))
- Added `/session unpin` to drop an account pinned with `/session pin` ([#21368](https://github.com/can1357/oh-my-pi/issues/21368))
- Added opt-in `input.confirmClear` (`off` / `double` / `confirm`) so Ctrl+C asks before clearing a non-empty prompt ([#21547](https://github.com/can1357/oh-my-pi/issues/21547))
- Added opt-in `input.confirmInterrupt` so Esc asks before stopping a running main-agent turn ([#21229](https://github.com/can1357/oh-my-pi/issues/21229))
- Added a `platforms` field to MCP server entries; servers for other operating systems are skipped and listed under "Other platforms" in `/mcp list` ([#20909](https://github.com/can1357/oh-my-pi/issues/20909))
- Added `--only-mcp <names>` and `mcp.allowedServers` to limit a session to named MCP servers ([#19573](https://github.com/can1357/oh-my-pi/issues/19573))
- Added `lsp.projectConfig`, `lsp.localBinaries` and `lsp.workspaceDiagnostics` (user config only) to stop a project from supplying LSP config, server binaries, or workspace diagnostic commands ([#18204](https://github.com/can1357/oh-my-pi/issues/18204))
- Added `task.maxEffortByModel` to cap subagent thinking effort per model, including retry fallbacks ([#16728](https://github.com/can1357/oh-my-pi/issues/16728))
- The AutoQA consent prompt now shows the report it would send before you allow sharing ([#17217](https://github.com/can1357/oh-my-pi/issues/17217))
- Added agent frontmatter `memory: false` to run a subagent without memory recall, memory tools, or auto-learn ([#19785](https://github.com/can1357/oh-my-pi/issues/19785))
- Added `task.peerMessaging`; set it to `false` to stop subagents messaging peers and the main agent ([#20963](https://github.com/can1357/oh-my-pi/issues/20963))
- Added `live.sleepPrevention` (`off`/`idle`/`display`) to keep the machine awake for a connected `/live` call ([#21221](https://github.com/can1357/oh-my-pi/issues/21221))
- Added `tui.titlePrefix` to put a marker (e.g. a per-profile emoji) in front of the live terminal title ([#20839](https://github.com/can1357/oh-my-pi/issues/20839))
- Added `launch.ownerNotifications`; set it to `false` so bash services stay in `proc://` without sending exit or notify events to a session ([#21015](https://github.com/can1357/oh-my-pi/issues/21015))
- Added `mcp.acpServers` to load named on-disk MCP servers into ACP sessions alongside the host's `mcpServers` ([#16783](https://github.com/can1357/oh-my-pi/issues/16783))
- Extensions can hide skills from the `<skills>` listing with `ctx.hideSkill(name)` / `ctx.unhideSkill(name)` and read `ctx.skills`; hidden skills stay loadable ([#21279](https://github.com/can1357/oh-my-pi/issues/21279))
- Extensions can read the composer's Vim mode, pending command and Visual selection through `ctx.ui.composer.vimState()` and `onVimChange()` ([#20861](https://github.com/can1357/oh-my-pi/issues/20861))
- Extensions can answer tool approvals on the user's behalf, for example from another device; the first answer wins and the terminal dialog closes with a notice ([#21356](https://github.com/can1357/oh-my-pi/pull/21356) by [@Rinai-R](https://github.com/Rinai-R))

### Fixed

- On Windows the bash tool resolves paths the way Git Bash does: `test -x`, `ls`, `stat` and running `dir/java` find `dir/java.exe`, so Gradle, `gradlew` and Maven accept `JAVA_HOME`; `/usr/bin`, `/bin` and `/etc` reach Git's install, so `/usr/bin/env` and `#!/usr/bin/env` scripts run; and `/tmp` is the temp directory in shell builtins as in the utilities ([#18937](https://github.com/can1357/oh-my-pi/issues/18937))
- Fixed `tui.autoGraph` chart category names running into the bars, and bold group names into their members, when the chart sets in DejaVu Sans ([#16623](https://github.com/can1357/oh-my-pi/issues/16623))
- Plan Review's `a` annotates the plan line the cursor is on, so after End it reaches the plan's final lines and every line of a plan taller than the screen can be annotated ([#21394](https://github.com/can1357/oh-my-pi/issues/21394), [#21496](https://github.com/can1357/oh-my-pi/pull/21496) by [@JamieJ5926](https://github.com/JamieJ5926))
- `/login` shows the sign-in link under the dialog box without borders, so selecting it in the terminal copies only the URL ([#21550](https://github.com/can1357/oh-my-pi/issues/21550))
- Resumed sessions reuse the memory block from their first request, so a lesson learned in another session no longer rewrites the prompt cache ([#15704](https://github.com/can1357/oh-my-pi/issues/15704), [#21557](https://github.com/can1357/oh-my-pi/pull/21557) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed subagents in the parent's working directory editing the wrong checkout: they are told where relative paths resolve and to use absolute paths for another checkout ([#13370](https://github.com/can1357/oh-my-pi/issues/13370))
- Fixed attached sessions launching redundant daemons during an in-place daemon upgrade or after a daemon exit ([#21595](https://github.com/can1357/oh-my-pi/issues/21595))
- Fixed browser `tab.type()` refusing a field whose focus handler opens a picker with its own input; the keys now go to the picker's input, as a user's would
- Fixed relay `tab.waitForDownload()` returning a download that finished before the wait without letting the site start more downloads, so Chrome's "download multiple files" prompt could still appear
- Fixed an ACP client disconnecting right after `session/new` causing an unhandled error when omp sent the session's first updates
- Fixed `/fork pane` and `/fork tab` in Herdr desktop app terminals reporting that no multiplexer was detected; they now open the fork as a pane of the current tab or a new tab of the current space ([#21387](https://github.com/can1357/oh-my-pi/issues/21387))
- Fixed thinking, replies and tool-call previews arriving only once each block finished while secret redaction is on; they stream again, holding back only text that may still be part of a secret
- Fixed the raw SSE debug view staying empty while secret redaction is on; provider frames are now shown with secrets masked
- Fixed Bash and eval file-change previews freezing the terminal on large edits; changes that exceed the preview limit are still listed
- Fixed terminal pauses when loading Git tags in repositories with many tags
- Fixed todo "Task not found" errors to explain tasks are named by exact text and list open task labels ([#20822](https://github.com/can1357/oh-my-pi/issues/20822))
- Fixed omp crashing on startup on Windows when a junction-linked plugin is refused (e.g. inside Tern or over SSH); the plugin is now skipped with a warning ([#14315](https://github.com/can1357/oh-my-pi/issues/14315))
- Fixed Cursor sessions growing by megabytes per turn: server records are stored once in the session blob store ([#15816](https://github.com/can1357/oh-my-pi/issues/15816))
- Fixed the RPC backpressure spool growing to tens of GB by merging streaming deltas while the host lags ([#16139](https://github.com/can1357/oh-my-pi/issues/16139))
- Fixed browsers launched through `app.path` running forever after their tabs closed without `kill`; they now end with the session that opened them ([#15953](https://github.com/can1357/oh-my-pi/issues/15953))
- Fixed `/usage` showing pooled quota as available when an account's exhausted longer window blocks its shorter ones ([#20085](https://github.com/can1357/oh-my-pi/issues/20085))
- Stopped warning when default local model servers aren't running. Sessions share a one-minute retry window; manual refresh still probes immediately.
- Fixed `glob` returning nothing for names with spaces or literal braces, and explained when a path was split into several entries ([#12179](https://github.com/can1357/oh-my-pi/issues/12179))
- Fixed block edits anchored at the first `///` or `/** */` doc comment of a C#, C++, TypeScript or Java declaration being refused as a single-line block ([#16360](https://github.com/can1357/oh-my-pi/issues/16360))
- Fixed read-only task subagents arming prewalk and getting nudges they cannot act on ([#16385](https://github.com/can1357/oh-my-pi/issues/16385))
- Fixed the daemon client respawning a daemon on every dial when it cannot bind its endpoint, writing one fatal log per attempt; start failures now back off and log once ([#19628](https://github.com/can1357/oh-my-pi/issues/19628))
- Fixed `lsp diagnostics` reporting OK while a language server is still indexing; `lsp status` shows the open progress ([#17716](https://github.com/can1357/oh-my-pi/issues/17716))
- Fixed the shared LSP daemon not saying why one server split into several identities; `lsp status` names the differing inputs ([#21540](https://github.com/can1357/oh-my-pi/issues/21540))
- Fixed terminal pauses when preparing shell command visualizations and replay
- Fixed bash results storing the whole shell trace in session files; the saved trace keeps only its newest replay records ([#21490](https://github.com/can1357/oh-my-pi/issues/21490))
- Fixed saved bash traces keeping expanded arguments and assignment values ([#18709](https://github.com/can1357/oh-my-pi/issues/18709))
- Fixed bash runs silently losing their output tail when the native output stream stopped early; the result now carries an `[output incomplete …]` notice ([#18250](https://github.com/can1357/oh-my-pi/issues/18250))
- Fixed `lsp` reporting "no pyproject.toml … in the file's directory or its parents" for files in a project outside the session directory; a root marker above the file now starts that server from PATH (never from the other project's `.venv` or `node_modules`) ([#21604](https://github.com/can1357/oh-my-pi/issues/21604))
- In a Tern pane, Stencil services (Spotlight, `omp stream`, `omp clip`, `omp skill`) use the Stencil account Tern is signed in to when omp has no Stencil `/login` or `STENCIL_API_KEY`; Tern keeps the refresh token and hands omp short-lived access tokens.
- Tool approvals answered in an ACP client are now saved in the session file like terminal approvals, so `omp stats` and session observers can see them and tell when a session is waiting on the client's permission dialog
- Pasting a file name or readable slug such as `PrayStation_POEM_6_DOME_v2.mp4` no longer triggers "Secret detected (High-entropy token)" ([#21586](https://github.com/can1357/oh-my-pi/issues/21586))
- A project's `AGENTS.md` or `CLAUDE.md` now loads when the repository root (or the working directory, outside a repository) has a name starting with `.`, such as a dotfiles repository cloned to `~/.dotfiles` ([#21590](https://github.com/can1357/oh-my-pi/issues/21590))

## [19.4.2] - 2026-12-03

### Breaking Changes

- `/slow` now toggles slow mode without arguments and accepts `on` or `off`. Use `/session info` to check slow mode and the fast tier; `/slow status` was removed.
- Replace `images.autoResize: false` with `images.noAutoResize: true` to keep attachments at their original size. Images resize by default, and the old setting is not migrated ([#18196](https://github.com/can1357/oh-my-pi/issues/18196), [#20432](https://github.com/can1357/oh-my-pi/pull/20432) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Browser `select()` now returns the selected option as `{value, label, index}`, `null` when none is selected, or an array of option objects for a multi-select, instead of an array of values.
- RPC `switch_session` now takes `sessionId` instead of `sessionPath`, using the same ID lookup as `--resume <id>`.

### Added

- An opt-in `input.confirmExit` gate (off by default) for the exit chord on an empty editor: `double` asks for a second `Ctrl+D` within a short window (like double `Ctrl+C`), and `confirm` shows a yes/no dialog whose default keeps the session ([#21378](https://github.com/can1357/oh-my-pi/issues/21378), [#21465](https://github.com/can1357/oh-my-pi/pull/21465) by [@koeria](https://github.com/koeria))
- Pasted credentials become lock chips before entering the draft. Save them by name for `@s:` autocomplete, or leave the name blank for a session-only secret. Manage saved IDs with `/secrets` or `omp secrets`. `secrets.enabled: on` also scans configured and credential-shaped values; `off` disables protection.
- Images, videos, pasted text, model tags, skills, mentions, and secrets keep their chips through the editor, queue, transcript, and RichText clipboard in omp and Tern. Numbered chips show the icon before `#N` and stay colored inside inline code.
- Replies can cite attachments, pasted blocks, and tagged models as `$$IMG1$$`, `$$VID1$$`, `$$ATT1$$`, or `$$MDL1$$`; they render as chips whose hover card previews the image, block, or model in Tern. Short pastes collapsed while drafting now send as plain text.
- Set a provider's `type` in `models.yml` to a serving engine (`vllm`, `sglang`, `tensorrt-llm`, `dynamo`, `lmdeploy`, `mlx-lm`, `mistral.rs`, `tabbyapi`, `koboldcpp`, `localai`, `xinference`, `llama.cpp`, `lm-studio`, or `ollama`) or gateway (`litellm` or `openrouter`) to give a custom-named endpoint that engine's or gateway's model rules, such as how thinking is turned off; `api` then defaults to `openai-completions`. Custom-named `ollama` and `lm-studio` discovery providers now get their engine's rules too, and a provider named after an engine (`vllm-fast`, `acme-sglang`) gets its rules without `type`. An unknown `type` or `compat.reasoningDisableMode` maps to the closest known value with a warning (`vLLM` → `vllm`, `aphrodite` → `vllm`, `none` → `none-effort`) instead of failing the file. `compat.thinkingFormat` now accepts `kimi` and `chat-template`.
- Custom OpenAI-compatible providers without a `type` now have their serving engine or gateway detected. Detection uses only GET requests with the provider's own credentials: `/models`, plus a few engine-specific routes when the model list doesn't identify the server. The provider then follows that engine's rules, as if `type` were set. Results are cached per provider and base URL for 7 days, or 1 day when nothing matched. Set `type` to skip detection or override its result.
- Reasoning models on custom OpenAI-compatible providers with no type, detected engine, or known host now learn their thinking controls from the server. The first request with thinking off sends 5 small probes at once (one per off encoding) and uses the first one that actually stops reasoning. The first request with a thinking level checks the model's own levels in the format the catalog resolved. Each direction is probed once per endpoint and model and cached in `models.db` for 30 days. To skip probing, set `type`, `compat.thinkingFormat`, or `compat.reasoningDisableMode`.
- Use `/sampling temperature|top_p|top_k <value>` to set a sampling override saved with the current session. `/sampling` shows all three values; use `default` to clear an override.
- `omp wm-bench` estimates models' reliable working-memory span by filtering and sorting progressively larger shuffled lists of up to 6,000 Korean and Chinese names, bisecting the cutoff and anchoring against measured open models.
- `omp size-bench` estimates model parameter count, dense/MoE equivalents, refusal deflation, and frequency-tier recall using incompressible Wikidata founding years and Project Gutenberg next-word memorization, calibrated on 30 open-weight models.
- Windows release executables and native addons now carry timestamped Authenticode signatures. GitHub release binaries can be verified against an attested checksum manifest with a detached signature (`SHA256SUMS.txt.p7s`).
- Eligible text changes made through Bash and eval now appear as Edit or Write cards and are preselected by `/commit` and `commit.draft()` in the destination Git worktree, including sibling worktrees and Git-backed ovnfs checkouts. This covers new files and writes by any program on Linux, and by Python, Node or Bun elsewhere. Ignored files, sensitive paths, binaries and files over 4 MiB are skipped. `ovnfs apply`, `land` and `pull` also record net text changes with a compatible ovnfs daemon.
- Use `/model` or `/switch` to change the session model, or `--model` to choose it at startup. All three accept service-tier suffixes such as `opus:fast` alongside thinking levels. The TUI commands share a picker with tier and thinking controls and still complete role aliases. `@model` and `^model` mentions can set a subagent's tier, including `:std` to override `/fast`; unsupported tiers are rejected for startup and left as plain text in mentions.
- Browser `tab.form(selector?)` summarizes form fields, labels, current values, choices and submit buttons without raw HTML and masks passwords. Browser `fill` and `type` also verify submitted values for custom controls such as date pickers and warn when the values remain unchanged.
- Browser clicks and double-clicks can wait for overlays to clear with `waitUnobscured`, including frame and element-handle clicks. Blocked clicks and inputs identify the covering element or dialog when possible.
- Browser calls report in-page dialogs as they appear. Use `tab.pageDialogs()` to list open dialogs or `tab.onDialog(fn)` inside `tab.run` to handle new ones. On macOS, browser calls also report native Chrome prompts with their text and buttons; use `browser.chromeDialogs()` to list them and `browser.answerChromeDialog()` to answer or dismiss them.
- `tab.act` opens hover menus as needed and accepts parent-qualified targets. `tab.observe()` provides paths for menu items and duplicate names so you can target the right element.
- `tab.waitForDownload()` accepts a destination folder and filename, and `tab.fetchFile()` saves a URL using the page's session. Download results report filenames, final URLs, MIME types, and completion, interruption or blocking details. PDFs opened in Chrome's viewer are saved as downloads, and downloads without an active wait report where they were saved. In relay mode, `browser.allowDownloads(origin)` permits multiple downloads for a site; download waits request that permission automatically and report when Chrome still blocks it.
- `omp stats --predictions` reports how often you accepted composer alternatives in saved sessions.
- The `usage` status segment shows how many accounts for the active model are quota-limited and when they reset. `/usage` lists the affected accounts as exhausted until reset.
- `completion(model="@<role>")` runs a configured model role: the first available model it lists answers; `retry.fallbackChains` entries are tried on failure ([#21263](https://github.com/can1357/oh-my-pi/issues/21263), [#21497](https://github.com/can1357/oh-my-pi/pull/21497) by [@JamieJ5926](https://github.com/JamieJ5926))
- SDK sessions using `restrictToolNames` can opt in to tools from their bound extensions with `allowRestrictedExtensionTools: true`, including same-name overrides and restricted subagents. These tools start active only when listed in `toolNames` ([#20291](https://github.com/can1357/oh-my-pi/issues/20291)).
- The prompt editor now supports redo outside Vim mode. The default shortcut is `Ctrl+^`, configurable with `tui.editor.redo` ([#20587](https://github.com/can1357/oh-my-pi/issues/20587), [#20712](https://github.com/can1357/oh-my-pi/pull/20712) by [@softsock](https://github.com/softsock)).
- Launchers can supply their own session UUID with `--session-id` or RPC `open_session` to open an existing session or create it if missing. The CLI also accepts the ID with `--fork` and `--no-session`, and RPC `new_session` accepts a caller-supplied `sessionId`.
- Set `providers.openaiExternalWebAccess: false` to limit OpenAI API web search to cached results without live page fetches. Healthcare models then search only their clinical index.
- MCP elicitation forms display server-provided choice labels and render Markdown emphasis and code in messages ([#21195](https://github.com/can1357/oh-my-pi/pull/21195) by [@akainth015](https://github.com/akainth015)).
- Added `local/gigaam-multilingual-v2` for local dictation in 21 languages, including Russian, Kazakh, Uzbek and Tatar, with punctuation ([#21425](https://github.com/can1357/oh-my-pi/pull/21425) by [@CherkaSSH](https://github.com/CherkaSSH)).
- `/resume` shows the provider and model of each session's last reply when available and lets you search by either ([#20513](https://github.com/can1357/oh-my-pi/pull/20513) by [@thekitaev](https://github.com/thekitaev)).
- Native frontends distinguish queued steering messages from messages waiting for the turn to yield with send and clock icons ([#21442](https://github.com/can1357/oh-my-pi/pull/21442) by [@Xytronix](https://github.com/Xytronix)).
- Native frontends preview images when you hover over their read rows, even when the image gallery is collapsed.
- ACP `tool_call` updates carry the call's intent label as `_meta.intent` (live and on session load), so clients can show it beside command and eval titles that otherwise hide it ([#21517](https://github.com/can1357/oh-my-pi/pull/21517) by [@aiguy110](https://github.com/aiguy110)).
- `prewalk.escalateTimeoutMs` (default 1000) sets how long `prewalk.auto: escalate` waits for the judge, so a judge slower than a second can still move tasks to the planning model ([#21432](https://github.com/can1357/oh-my-pi/pull/21432) by [@akhosravian](https://github.com/akhosravian))

### Changed

- A turn that loops in its reasoning is now recovered within the model request. If it still fails, the session retries the unchanged turn without adding a hidden redirect message.
- When Gemini plans for 64 headers without calling a tool, the reasoning is now kept and the turn continues within the same model request. It is no longer discarded and restarted, and no "Interrupted … planning headers" notice is shown.
- Independent tool calls in the same model reply now run in parallel. Calls that depend on earlier work still wait for it, so searches see earlier shell and file edits while unrelated tools can proceed.
- The shell's `find` walks large directory trees up to 1.8× faster.
- The eval commit helper can amend any commit that was `HEAD` when the draft was made, including your own commits. It refuses to amend if `HEAD` has since moved.
- The model switcher lists display names and shows exact `provider/id` identifiers in tooltips and in the highlighted model's thinking bar.
- Native frontends show filenames in multi-file read and edit headers instead of just a file count.
- Background Bash and eval jobs use readable IDs such as `cargo-build` and `eval-py`, with numeric suffixes for repeats.
- The all-projects `/resume` view ranks sessions by recency or search relevance rather than grouping them by folder. Each result still names its folder, and compatible Tern clients can scroll large session lists more quickly.
- Bash `pgrep`, `pkill` and `pidwait` treat unquoted pattern words as a single phrase rather than matching each word separately.
- Grouped providers in `/login` now show whether any of their sign-in methods is connected.

### Fixed

- Edits now preview and apply the final patch even when the provider skips or revises streamed arguments, instead of failing with “Missing file target” or writing a stale edit.
- The TUI no longer crashes when `read` displays a semicolon-separated path list starting with a URL or a URL result with non-URL details ([#21579](https://github.com/can1357/oh-my-pi/issues/21579)).
- Mid-prompt skill autocomplete, including after `/queue`, now uses command history to break ties between equally good matches ([#21578](https://github.com/can1357/oh-my-pi/issues/21578)).
- The full-screen `/btw` history view keeps the keys when a question or approval opens behind it, so Esc still closes it and the prompt takes the keys afterwards instead of the TUI appearing frozen ([#21573](https://github.com/can1357/oh-my-pi/issues/21573)).
- The usage status-line segment shows the Claude subscription plan (e.g. `Max 20x`) when the plan is only in the report metadata ([#21537](https://github.com/can1357/oh-my-pi/issues/21537), [#21549](https://github.com/can1357/oh-my-pi/pull/21549) by [@JamieJ5926](https://github.com/JamieJ5926))
- A `skill://` read of a name no loaded skill owns no longer rebuilds the base system prompt, so rule and context file edits made on disk no longer invalidate the prompt cache ([#21526](https://github.com/can1357/oh-my-pi/issues/21526), [#21535](https://github.com/can1357/oh-my-pi/pull/21535) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Thinking off now stops reasoning for models such as DeepSeek V4.1 Flash on a hosted SGLang app whose engine cannot be detected. These models no longer keep reasoning because they were sent `reasoning_effort: "low"`.
- `omp if-bench` no longer aborts a turn solely because the model reuses reasoning vocabulary; exact repetition still trips the loop guard.
- `/dirs` shows the workspace directories in a "Workspace Directories" report that stays visible and can be copied, instead of a status toast that expired ([#21536](https://github.com/can1357/oh-my-pi/issues/21536)).
- Repeated `/restart` on Windows no longer leaves old OMP processes holding memory. The terminal stays attached until you quit ([#21544](https://github.com/can1357/oh-my-pi/issues/21544)).
- Esc closes `/settings` and returns input to the waiting prompt even if a question or selector opened behind it ([#21522](https://github.com/can1357/oh-my-pi/issues/21522)).
- Incoming IRC messages reach busy agents immediately in `interruptMode: wait` by moving running Bash or eval work to the background.
- `fd --prune` lists matching directories and skips only their contents.
- Chrome relay download helpers now find downloads started in popups or new tabs and report what they saw on timeout instead of hanging or returning an empty list.
- Printing browser tab, frame or element handles in JavaScript eval shows a short identifier instead of listing every helper method.
- Browser calls that exceed their time budget now raise a catchable eval error identifying the call and its time limit instead of hanging the cell.
- Interrupting JavaScript eval during a host call now preserves JavaScript globals. Eval reports which call was interrupted and whether state survived. On Windows, cancelling or timing out a Python cell now interrupts it without immediately discarding the kernel and its variables ([#20716](https://github.com/can1357/oh-my-pi/issues/20716)).
- Chrome relay tabs stay attached to the session when they visit PDF viewers, browser pages or other extension pages. Errors identify the current destination, navigation helpers still work, and normal browser control resumes on a supported page.
- Reopening a named browser tab reports its current URL and title, and `browser.targets()` lists each Chrome tab only once across relays.
- `omp browser-relay install --profile <dir>` installs into the requested profile even if the extension is already installed in another profile ([#21456](https://github.com/can1357/oh-my-pi/issues/21456)).
- Nerd Font symbols are restored after startup in Tern and after the icon handshake in Glyph Protocol terminals such as Rio.
- Stale hashline edits show where anchored lines moved or changed and reject edits aimed at an old line number that now points to unrelated text ([#17874](https://github.com/can1357/oh-my-pi/issues/17874)).
- Local multilingual Whisper detects the spoken language when `stt.language` is unset instead of defaulting to English ([#17409](https://github.com/can1357/oh-my-pi/issues/17409)).
- Approving a plan with too little context to compact now runs it on the intended execution model. Manual compaction and compact-first model switching report “Nothing to compact” as a warning rather than a failure ([#21409](https://github.com/can1357/oh-my-pi/issues/21409)).
- `omp models` and `omp models find` no longer execute `!command` credentials or headers while listing models. `omp models refresh` still executes them ([#21217](https://github.com/can1357/oh-my-pi/pull/21217) by [@dev-dami](https://github.com/dev-dami)).
- Mounted tool output reaches pipes and redirects in full, and reading spilled logs preserves long single-line output without requiring `:raw` ([#21396](https://github.com/can1357/oh-my-pi/issues/21396), [#13947](https://github.com/can1357/oh-my-pi/pull/13947) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Python installed through proto now works in `omp setup python --check` and Python eval ([#21364](https://github.com/can1357/oh-my-pi/issues/21364), [#21418](https://github.com/can1357/oh-my-pi/pull/21418) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- ACP prompts return a JSON-RPC error when the final provider request fails instead of reporting a successful turn ([#11644](https://github.com/can1357/oh-my-pi/issues/11644), [#21417](https://github.com/can1357/oh-my-pi/pull/21417) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- The Bash tool advertises its effective timeout ceiling so the model can request valid timeouts ([#21328](https://github.com/can1357/oh-my-pi/issues/21328), [#21381](https://github.com/can1357/oh-my-pi/pull/21381) by [@koeria](https://github.com/koeria)).
- Advisors paused by quota limits resume queued reviews without losing their conversation when credentials become available. Advisor configuration also warns about unavailable models and preserves the existing selection until you replace it ([#20551](https://github.com/can1357/oh-my-pi/issues/20551), [#21145](https://github.com/can1357/oh-my-pi/pull/21145) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#21144](https://github.com/can1357/oh-my-pi/pull/21144) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Background job notices show deadlines without implying jobs have stopped, and the transcript distinguishes failed and cancelled jobs from successful ones ([#21227](https://github.com/can1357/oh-my-pi/issues/21227), [#21250](https://github.com/can1357/oh-my-pi/pull/21250) by [@Bensonluo](https://github.com/Bensonluo), [#21357](https://github.com/can1357/oh-my-pi/issues/21357)).
- TTSR rules inspect the replacement text in batch edits, so removing blocked text no longer triggers a rule and multiline replacements are checked correctly ([#21261](https://github.com/can1357/oh-my-pi/pull/21261) by [@eggpeat](https://github.com/eggpeat)).
- Automatic context compaction respects provider retry settings and quota reset waits on the final fallback without compounding retries ([#21137](https://github.com/can1357/oh-my-pi/pull/21137) by [@Maziar123](https://github.com/Maziar123)).
- Typing in the `/marketplace` plugin picker filters the plugin list to the names you type, including plugins below the first page ([#21395](https://github.com/can1357/oh-my-pi/issues/21395), [#21494](https://github.com/can1357/oh-my-pi/pull/21494) by [@JamieJ5926](https://github.com/JamieJ5926))
- ACP keeps plan mode active if the client cannot show approval forms. When the client supports them, approval waits as long as needed without opening duplicate dialogs ([#11686](https://github.com/can1357/oh-my-pi/issues/11686), [#20424](https://github.com/can1357/oh-my-pi/pull/20424) by [@JamieJ5926](https://github.com/JamieJ5926), [#21296](https://github.com/can1357/oh-my-pi/issues/21296)).
- Hindsight no longer injects memories mid-session after a failed first-turn recall, and it retains unsaved turns when the session ends, including sessions shorter than the auto-retain interval ([#21424](https://github.com/can1357/oh-my-pi/issues/21424), [#21426](https://github.com/can1357/oh-my-pi/pull/21426) by [@pedropaulovc](https://github.com/pedropaulovc), [#21290](https://github.com/can1357/oh-my-pi/pull/21290) by [@enieuwy](https://github.com/enieuwy)).
- `wait` returns promptly when a background job finishes or the wait is cancelled, even if the background service is still connecting ([#16303](https://github.com/can1357/oh-my-pi/issues/16303)).
- ACP tool permission requests emit `tool_approval_requested` and `tool_approval_resolved` so extensions can track pending approvals ([#18637](https://github.com/can1357/oh-my-pi/issues/18637)).
- Steering a vibe worker as it yields no longer stops it, and `/pause` reports readiness when only paused workers remain ([#16490](https://github.com/can1357/oh-my-pi/issues/16490), [#17381](https://github.com/can1357/oh-my-pi/issues/17381), [#21143](https://github.com/can1357/oh-my-pi/pull/21143) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Linux headless browsers configured to present as Windows now report x86 and Windows 11 consistently in client hints ([#15979](https://github.com/can1357/oh-my-pi/issues/15979)).
- Chromium input helpers report when a field or checkable control does not retain the requested value ([#16356](https://github.com/can1357/oh-my-pi/issues/16356), [#21141](https://github.com/can1357/oh-my-pi/pull/21141) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- `tab.run` preserves the original error if cleanup fails, stops pending navigation that would stall cleanup, and reports meaningful messages for non-`Error` failures without killing the tab worker. A custom `page.on("dialog")` listener can handle a dialog before the default handler ([#16617](https://github.com/can1357/oh-my-pi/issues/16617)).
- `find` searches a single named file in full and reports an error if it is too large to search, rather than returning misleading partial results or no matches ([#16027](https://github.com/can1357/oh-my-pi/issues/16027), [#16114](https://github.com/can1357/oh-my-pi/pull/16114) by [@yuzu-octopus](https://github.com/yuzu-octopus)).
- Prompt-cache warming no longer incurs unnecessary requests after context rewrites or after a resumed subagent finishes ([#20898](https://github.com/can1357/oh-my-pi/issues/20898), [#21385](https://github.com/can1357/oh-my-pi/issues/21385)).
- When XDG directories are enabled, configuration migration and task caching respect them, preserving completed migration reviews ([#21388](https://github.com/can1357/oh-my-pi/pull/21388) by [@Parsifa1](https://github.com/Parsifa1)).
- The first snapcompact run no longer freezes the TUI, and switching a snapcompacted session to a text-only model preserves your recent instructions ([#21366](https://github.com/can1357/oh-my-pi/issues/21366), [#8792](https://github.com/can1357/oh-my-pi/issues/8792), [#21146](https://github.com/can1357/oh-my-pi/pull/21146) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Sessions without an agent ID no longer see other agents' evicted background-job records ([#21268](https://github.com/can1357/oh-my-pi/pull/21268) by [@eggpeat](https://github.com/eggpeat)).
- Bash still refuses the broad `pkill -f .` pattern when zombie processes or empty command lines are present ([#21318](https://github.com/can1357/oh-my-pi/pull/21318) by [@sjawhar](https://github.com/sjawhar)).
- Marketplace plugins load their dependencies after install or upgrade. `omp plugin doctor` reports missing marketplace dependencies, and `--fix` installs them ([#16602](https://github.com/can1357/oh-my-pi/issues/16602), [#19977](https://github.com/can1357/oh-my-pi/pull/19977) by [@JamieJ5926](https://github.com/JamieJ5926)).
- `browser.open` tolerates slow Chromium startup and reports when Chrome exits before it can connect ([#21292](https://github.com/can1357/oh-my-pi/issues/21292)).
- Extensions that preserve the base system prompt no longer cause the first request to repeat the full tool inventory ([#21168](https://github.com/can1357/oh-my-pi/issues/21168)).
- ACP clients receive progress and results on the original `task` call when a completed background agent is messaged and starts another run ([#21169](https://github.com/can1357/oh-my-pi/issues/21169)).
- Home and End in `/resume` jump to the first and last session.
- Skill descriptions reach the system prompt in full so truncation does not remove trigger phrases ([#15598](https://github.com/can1357/oh-my-pi/issues/15598), [#21105](https://github.com/can1357/oh-my-pi/pull/21105) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Edits to files over 4 MB no longer stall on syntax analysis. The editor also accepts quoted `Replace Block` patches and handles CRLF patch payloads without writing stray carriage returns ([#21323](https://github.com/can1357/oh-my-pi/issues/21323), [#21251](https://github.com/can1357/oh-my-pi/pull/21251) by [@eggpeat](https://github.com/eggpeat)).
- Model selection hides Claude on Vertex models when the project or location needed to build their request URL is missing. Vertex Gemini models are unaffected ([#21158](https://github.com/can1357/oh-my-pi/pull/21158) by [@sjawhar](https://github.com/sjawhar)).
- `/restart` and OSC 7577 session restore preserve the active working directory instead of reusing a stale startup path ([#21257](https://github.com/can1357/oh-my-pi/pull/21257) by [@eggpeat](https://github.com/eggpeat)).
- With `images.describeForTextModels` enabled, new prompt images are described in the current turn instead of being replaced with omission placeholders ([#21280](https://github.com/can1357/oh-my-pi/issues/21280)).
- Reading an `arxiv.org/pdf/<id>` URL returns the full paper text again ([#21297](https://github.com/can1357/oh-my-pi/pull/21297) by [@Xytronix](https://github.com/Xytronix)).
- The prompt composer keeps attachment chips, borders and the status line visible when space is tight. Spellcheck and autocorrect no longer affect skill, mention or attachment chips ([#21288](https://github.com/can1357/oh-my-pi/issues/21288), [#21377](https://github.com/can1357/oh-my-pi/pull/21377) by [@aleister1102](https://github.com/aleister1102)).
- `ast_edit` calls with a JSON-encoded `paths` value no longer crash the transcript or prevent sessions from resuming ([#21343](https://github.com/can1357/oh-my-pi/issues/21343)).
- New Hindsight seed mental models get a full refresh every Sunday at 03:00 UTC to limit growth from incremental updates. This requires Hindsight 1.1 or later; existing models keep their schedules ([#21353](https://github.com/can1357/oh-my-pi/pull/21353) by [@enieuwy](https://github.com/enieuwy)).
- Clearing the artifact cache from `/debug` removes only artifact directories from sessions unused for 30 days and preserves session transcripts ([#21361](https://github.com/can1357/oh-my-pi/issues/21361)).
- Persistent headless and WebKit tabs can close when idle after you leave their session. Forks and branches retain them, and Chrome relay tabs stay open ([#21359](https://github.com/can1357/oh-my-pi/issues/21359), [#21386](https://github.com/can1357/oh-my-pi/pull/21386) by [@joesphan](https://github.com/joesphan)).
- A subagent or `/tan` clone named after a session folder entry (`local`, `mcp`, …), a Windows device name, or another agent in different letter case now gets a numbered id such as `local-2`, so a failed `/tan` start no longer deletes the session's `local://` files ([#21518](https://github.com/can1357/oh-my-pi/pull/21518) by [@sjawhar](https://github.com/sjawhar))
- Subagent ids are cleaned to letters, digits, `-` and `_` (a task named `my task` gets the id `mytask`), and a nested subagent no longer reuses the id of an earlier child of its parent ([#21518](https://github.com/can1357/oh-my-pi/pull/21518) by [@sjawhar](https://github.com/sjawhar))
- The agent no longer re-reads an image file you attached just to look at it ([#21458](https://github.com/can1357/oh-my-pi/pull/21458) by [@koeria](https://github.com/koeria))
- `models.yml` `discovery:` providers and extension providers now refetch their model list once it is 2 hours old, like built-in providers, so a model they start serving reaches new sessions and the model picker within hours instead of staying hidden for up to a day ([#21441](https://github.com/can1357/oh-my-pi/pull/21441) by [@Xytronix](https://github.com/Xytronix))
- A failure to list the processes a session's bash calls left running no longer ends the run without its `session_stop` hooks and the other end-of-run steps; the leftover reminder and session-end cleanup are skipped with a warning instead ([#21435](https://github.com/can1357/oh-my-pi/pull/21435) by [@Xytronix](https://github.com/Xytronix))
- The push-to-talk microphone glyph shows again in the prompt while recording, also with the hardware cursor (`showHardwareCursor`, the default) and in Vim normal mode, and the hardware cursor stays hidden meanwhile ([#21422](https://github.com/can1357/oh-my-pi/pull/21422) by [@kml93](https://github.com/kml93))
- The plugin settings detail shortens a marketplace plugin's install path from the OS home directory, so native Windows shows `~/.omp/...` instead of a full `C:\Users\...` path ([#21397](https://github.com/can1357/oh-my-pi/pull/21397) by [@jchanghong023](https://github.com/jchanghong023))
- Python discovery on Windows skips the Microsoft Store `python.exe`/`python3.exe` execution aliases, so venv setup no longer fails and Eval no longer selects an interpreter that opens the Store ([#21401](https://github.com/can1357/oh-my-pi/pull/21401) by [@jchanghong023](https://github.com/jchanghong023))
- On Windows, a redirected file's stream label no longer mixes `\` and `/` in its path, showing the file with the host's separators ([#21403](https://github.com/can1357/oh-my-pi/pull/21403) by [@jchanghong023](https://github.com/jchanghong023))
- `/fast` and `/ultrafast` TUI autocomplete again show whether Fast or Ultrafast is on, instead of only the static description ([#21404](https://github.com/can1357/oh-my-pi/pull/21404) by [@jchanghong023](https://github.com/jchanghong023))
- `omp mv` no longer fails on a stale or partially written session draft marker left by a crashed session, and no longer reads dead sessions' markers ([#21398](https://github.com/can1357/oh-my-pi/pull/21398) by [@jchanghong023](https://github.com/jchanghong023))
- The status line's active-time meter and spinner stop when the session reports idle, even if no `agent_end` reaches the UI, instead of counting up for the rest of the session ([#21399](https://github.com/can1357/oh-my-pi/pull/21399) by [@jchanghong023](https://github.com/jchanghong023))

## [18.12.0] - 2026-10-17

### Added

- Added `statusLine.segmentOptions.pi.showProfile`: set it to `false` to hide the profile name next to the `π` brand, for example when each profile already has its own theme ([#16063](https://github.com/can1357/oh-my-pi/pull/16063) by [@shgew](https://github.com/shgew))
- Added `sharpshooter.minPromptLength` (default 16, minimum 2) to control the shortest prompt Sharpshooter extracts decisions from ([#16043](https://github.com/can1357/oh-my-pi/pull/16043) by [@bigHippoZz](https://github.com/bigHippoZz))

### Changed

- With a first-party Anthropic model on the official API selected, the interactive UI opens the API connection at startup, on model switch, and when you start typing, so the next turn skips connection setup; third-party gateways and custom endpoints are never probed ([#16044](https://github.com/can1357/oh-my-pi/pull/16044) by [@H4vC](https://github.com/H4vC))
- The API connection warm-up now covers every built-in provider (Copilot, OpenAI, Gemini, OpenRouter, …), not only Anthropic: between turns it keeps the connection your last request used open, through the configured proxy and CA settings, so the next turn skips connection setup; custom `models.yml` providers, built-in providers pointed at a gateway, and local servers are never probed ([#16086](https://github.com/can1357/oh-my-pi/pull/16086) by [@H4vC](https://github.com/H4vC))
- Snapcompact now shows an imaged `read` result's indentation as count brackets (`[»2]` two tabs, `[·4]` four spaces) and keeps its `[path#TAG]` header as text, so edits from imaged reads keep the right indentation and tag ([#15899](https://github.com/can1357/oh-my-pi/pull/15899) by [@apoc](https://github.com/apoc))
- A custom model's explicit `contextWindow` or `maxTokens` in `models.yml` now wins over the catalog's limit rules for that model id, which previously overwrote it ([#16094](https://github.com/can1357/oh-my-pi/pull/16094) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed Claude Opus 5.5 replies sent between tool calls (for example an answer to a question asked mid-task) being folded into the "Thought" block; they now show as normal reply text in the transcript, print mode, ACP clients, and HTML exports
- Fixed the shell's `du --time=ctime` (also `status`) printing `???` on Windows; it now shows the last write time, as `stat` already does for the status-change time
- Fixed the shell's `rmdir dir/.` on Windows removing `dir` (and `rmdir x/..` the parent); like POSIX it now fails with `Invalid argument` / `Directory not empty`
- Fixed the shell's `dd if=DIR` on Windows failing with `failed to open ...: Permission denied`; like POSIX it now opens the directory and reports `error reading ...: Is a directory` with the transfer statistics
- Fixed the LSP mux returning from shutdown before its language-server children exited, and spawning a duplicate language server when a session reconnected while the previous one was still closing its documents
- Fixed the startup connection warm-up silently doing nothing on Windows, where Bun's `fetch.preconnect` throws ([#16086](https://github.com/can1357/oh-my-pi/pull/16086) by [@H4vC](https://github.com/H4vC))
- Fixed the RPC frame codec (`modes/rpc/rpc-frame`) failing to bundle for Node because it pulled in Bun-only modules and the native addon ([#16072](https://github.com/can1357/oh-my-pi/pull/16072) by [@oyty](https://github.com/oyty))
- Fixed `auth-gateway` strict probes sending a raw token instead of the structured credential blob for Alibaba Coding Plan and Snowflake logins ([#16092](https://github.com/can1357/oh-my-pi/pull/16092) by [@H4vC](https://github.com/H4vC))
- Fixed a prompt sent while Esc was still interrupting the previous turn never settling, so a message steered in as it ended stayed queued instead of running ([#16038](https://github.com/can1357/oh-my-pi/pull/16038) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed isolated tasks freezing the host when the checkout holds linked worktrees of the same repository (e.g. gitignored `.claude/worktrees/`); those worktrees are no longer snapshotted as nested repos ([#16068](https://github.com/can1357/oh-my-pi/issues/16068))
- Fixed `edit` moves dropping executable permissions in hashline, patch, and apply_patch modes ([#16042](https://github.com/can1357/oh-my-pi/pull/16042) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed leaving a subagent view before its transcript finished replaying leaving rows of both sessions on screen, dropping the start of one, and clearing native scrollback twice; transcript rebuilds now run one at a time and a superseded rebuild is discarded without painting ([#16066](https://github.com/can1357/oh-my-pi/pull/16066) by [@cagedbird043](https://github.com/cagedbird043))
- Fixed Cursor task subagents losing their final report when it follows tool calls in the same turn ([#16059](https://github.com/can1357/oh-my-pi/issues/16059)).
- Fixed SQLite read continuation hints dropping filters and sort order or truncating the next-page selector ([#16040](https://github.com/can1357/oh-my-pi/pull/16040) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed SQLite table reads omitting generated columns from sample rows and query results, and rejecting sort orders on those columns ([#16041](https://github.com/can1357/oh-my-pi/pull/16041) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed video timestamp selectors (`clip.mp4:2s`, `clip.mp4:0:05`) failing for files outside the session cwd, which also reported a colon-mangled path when the video was missing. ([#16056](https://github.com/can1357/oh-my-pi/pull/16056) by [@adi-IL](https://github.com/adi-IL))
- Fixed recovery of hashed session directories for projects under a temporary directory inside home, including the default Windows temp directory ([#15929](https://github.com/can1357/oh-my-pi/pull/15929) by [@jchanghong023](https://github.com/jchanghong023)).
- Fixed approval prompts for `xd://` device dispatches and direct MCP tools to show readable, indented arguments with multiline content expanded into blocks ([#15589](https://github.com/can1357/oh-my-pi/issues/15589), [#16048](https://github.com/can1357/oh-my-pi/pull/16048) by [@KunoLu](https://github.com/KunoLu)).
- Fixed `retry.fallbackChains` warning "references unknown model" at startup for models a discovery provider loads once its background refresh finishes (e.g. Copilot and Cursor `-1m` variants); a model still missing after discovery is warned about once ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed GitHub Copilot models that only discovery lists (e.g. `-1m` variants) going missing at startup when two Copilot accounts are signed in ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed Cursor models that only discovery lists (e.g. `-1m` variants) staying unavailable at startup until a background refresh whenever the stored Cursor access token had expired; the startup cache read now uses the same account key as the discovery write ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed `var` declared inside a top-level control block disappearing after an awaited JavaScript Eval cell ([#15859](https://github.com/can1357/oh-my-pi/issues/15859)).
- Fixed the eval runtime-state reminder omitting live Python kernels, so retained Python state no longer reads as dead or absent; Python kernels are listed with their generation, alive/dead status, and `%load` scripts like JavaScript kernels ([#16032](https://github.com/can1357/oh-my-pi/issues/16032)).
- Fixed a browser call hanging for about 21 s, and its tab staying listed but dead, when the tab's worker crashed (such as on an error inside Puppeteer): the call fails at once with the cause and the next call continues on the same page ([#16037](https://github.com/can1357/oh-my-pi/pull/16037) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/restart` losing explicitly opened session files outside the default session directories by resuming the persisted file directly ([#16030](https://github.com/can1357/oh-my-pi/pull/16030) by [@appboypov](https://github.com/appboypov))
- Fixed a failed `todo` call's hidden reminder resurfacing on the next prompt with an outdated list after the agent had already retried successfully ([#16001](https://github.com/can1357/oh-my-pi/issues/16001))
- Fixed TypeSafe image-cache reuse when only ignored image detail changes ([#16002](https://github.com/can1357/oh-my-pi/pull/16002) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed `ssh://` ignoring a `ControlPath` from `~/.ssh/config`, so it now reuses an already-authenticated master (e.g. on MFA/keyboard-interactive hosts) instead of failing with `Permission denied` ([#15974](https://github.com/can1357/oh-my-pi/issues/15974))
- Fixed `--session-dir <dir> --resume <id>` not finding a transcript that is a symlink in that directory, the session lists and id-prefix lookups skipping symlinked transcripts the same way, and a resume that must rewrite such a transcript replacing the link instead of updating the file it points at; a project bucket that is itself a symlink is no longer traversed, so a scan cannot leave the sessions root and no session is listed twice ([#15878](https://github.com/can1357/oh-my-pi/issues/15878), [#15882](https://github.com/can1357/oh-my-pi/pull/15882) by [@AnxForever](https://github.com/AnxForever))
- Fixed restarting an interactive session with SIGTERM disabling a rotating Anthropic OAuth login and requiring `/login` again ([#15845](https://github.com/can1357/oh-my-pi/issues/15845)).
- Fixed URL `read` dropping everything past 500,000 characters: tail selectors, URL `grep`, and the linked full-output artifact now reach the whole response body ([#15768](https://github.com/can1357/oh-my-pi/issues/15768)).
- Fixed `find` (tool and `omp find`) reporting "no hits" when every judge request failed; it now reports `find unavailable` with a hint to use grep, flags partial runs with how many judge requests failed, and exposes the status as `coverage` in its details and `--json` output ([#15744](https://github.com/can1357/oh-my-pi/issues/15744))
- Fixed resumed sessions with `eval` history (`--continue`, `--resume`) missing the prompt cache after the previous process's first request ([#15736](https://github.com/can1357/oh-my-pi/issues/15736))
- Fixed a failed streamed edit preview ending the whole run without retry: the harness now re-drives the turn with the preview diagnostic so the model can read the file again and correct the patch, and gives up with a notice only after two recoveries
- Fixed MCP OAuth login requesting every scope in an authorization server's catalogue when the protected resource advertises no scopes; `/mcp reauth` now falls back to configured scopes or authorization-server defaults ([#15996](https://github.com/can1357/oh-my-pi/pull/15996) by [@unclesamwk](https://github.com/unclesamwk)).
- Fixed the incomplete-todo stop reminder firing (and resuming work) when the agent's final message asks for permission or a decision before a closing status line, through "If you confirm, I'll…"/"Separately, tell me…"-style requests, or with a non-English question followed by another sentence ([#15986](https://github.com/can1357/oh-my-pi/issues/15986))

## [18.11.3] - 2026-10-16

### Breaking Changes

- Extension `ui.approve()` hosts receive an optional `session` choice label and answer `"once"`, `"session"`, or `"deny"` instead of a boolean

### Added

- Added `imageCountBudget` to custom models and `modelOverrides` in models.yml, so a custom gateway can state its host's image limit instead of the default of 5; past that limit the oldest images were dropped on every new image, which rewrote the provider's prompt cache ([#15002](https://github.com/can1357/oh-my-pi/issues/15002), [#15969](https://github.com/can1357/oh-my-pi/pull/15969) by [@aramalipoor](https://github.com/aramalipoor))
- The status line names the active profile next to the `π` brand (`π-work`), so sessions from different profiles are distinguishable at a glance; the default profile is unchanged ([#15622](https://github.com/can1357/oh-my-pi/pull/15622) by [@matthewrball](https://github.com/matthewrball))
- Added opt-in `prewalk.auto` (`off`, `suggest`, or `on`): the native judge decides per task whether to arm a prewalk handoff to `prewalk.autoTarget`, and the next task starts back on the planning model ([#16026](https://github.com/can1357/oh-my-pi/pull/16026) by [@taibenvenuti](https://github.com/taibenvenuti))
- Added `/seance` and the task `seance` agent: consult a saved session read-only, in place, without resuming it or copying its artifacts; pick the source and an optional model from pickers, and send follow-ups to the consultant ([#15036](https://github.com/can1357/oh-my-pi/pull/15036) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))

### Changed

- Tool approval prompts list Approve, Approve `<tool>` for this session, and Deny again: with an empty composer, pick with the arrow keys and Enter; typing in the composer denies and steers instead, and the Deny row reads "Deny and send message" while you do

### Fixed

- Fixed the Isolate Subagents setting description implying that all tasks run isolated; each task must opt in with `isolated: true` ([#15987](https://github.com/can1357/oh-my-pi/issues/15987)).
- Fixed `read` labeling re-encoded images with the display format instead of the source file's format; it now identifies both when they differ ([#15890](https://github.com/can1357/oh-my-pi/issues/15890)).
- Fixed `omp -p` and `task` subagents reporting a clean finish with an earlier answer when a context overflow could not be compacted enough to retry; the overflow error is now the run's outcome ([#15897](https://github.com/can1357/oh-my-pi/pull/15897) by [@nhthung](https://github.com/nhthung))
- Fixed Cursor's Shell tool killing commands once its `block_until_ms` wait elapsed; the wait no longer sets the kill deadline, which comes from Cursor's `hard_timeout` or the bash default ([#15898](https://github.com/can1357/oh-my-pi/pull/15898) by [@nhthung](https://github.com/nhthung))
- Fixed an interrupted prompt's late setup cleanup marking the next prompt idle early, allowing overlapping submissions and releasing sleep prevention mid-turn ([#15946](https://github.com/can1357/oh-my-pi/issues/15946))
- Fixed hashline `REM` hiding the path-recovery warning when a nonexistent path matched an earlier-read file ([#15957](https://github.com/can1357/oh-my-pi/issues/15957)).
- Fixed tool downloads (`sd`, `sg`, `yt-dlp`, `trafilatura`) failing with `GitHub API error: 403` on a machine whose egress IP has spent GitHub's anonymous 60/hour budget; the release lookup now sends `GITHUB_TOKEN`/`GH_TOKEN` like omp's other GitHub API call sites ([#15981](https://github.com/can1357/oh-my-pi/pull/15981) by [@iacore](https://github.com/iacore))
- Background local memory extraction now stops after one bounded retry budget on repeated OpenAI-compatible 429 responses instead of multiplying transport, provider, and completion retries ([#15826](https://github.com/can1357/oh-my-pi/issues/15826)).
- Fixed a message-result subagent resumed by typing into its focused session leaving `agent://<id>` empty and never reporting its final reply to the parent ([#15948](https://github.com/can1357/oh-my-pi/issues/15948))
- Fixed `read` of an RSS or Atom feed showing `Untitled` for every item and dropping feed titles, descriptions, dates, and RSS item links ([#15954](https://github.com/can1357/oh-my-pi/issues/15954))
- Fixed `read` showing a binary notice instead of an HTML page when a server sends unlabeled gzip to the first request but decodable HTML to the second ([#15956](https://github.com/can1357/oh-my-pi/issues/15956))
- Fixed `read` returning a homepage's site-wide feed or a page's site-wide `llms.txt` alternate instead of the requested page ([#15955](https://github.com/can1357/oh-my-pi/issues/15955)).
- Fixed `ast_grep` reporting a clean "No matches found" for a pattern that does not parse in the target language (e.g. a bare C# identifier); it now lists the pattern's ERROR node as a parse issue ([#15950](https://github.com/can1357/oh-my-pi/issues/15950))
- Fixed `--resume <id>` and session listings skipping transcripts placed in the session directory as symlinks ([#15878](https://github.com/can1357/oh-my-pi/issues/15878), [#15884](https://github.com/can1357/oh-my-pi/pull/15884) by [@peda-cos](https://github.com/peda-cos))
- Fixed sessions with a deferred-connecting MCP server listing every routed MCP tool twice, once as a mount notice and once in route guidance ([#15982](https://github.com/can1357/oh-my-pi/pull/15982) by [@zcyoung2000](https://github.com/zcyoung2000))

### Removed

- Removed the built-in `rs-parking-lot` rule; Rust edits using `std::sync::{Mutex, RwLock}` with `.lock().unwrap()` are no longer steered to `parking_lot`

## [18.11.2] - 2026-10-16

### Added

- Added `lsp.requestTimeout` setting to configure wait durations for language server diagnostics and requests
- Added `omp auth-gateway serve --clients=<file>`: per-client bearer tokens, each limited to listed models and broker OAuth accounts with no fallback to other accounts or API keys, re-read while serving ([#5098](https://github.com/can1357/oh-my-pi/issues/5098), [#15900](https://github.com/can1357/oh-my-pi/pull/15900) by [@alphastorm](https://github.com/alphastorm))
- Added `display.mergePerTurnTokenUsage`, which combines a tool-use turn's token total into its compact activity summary when `display.showTokenUsage` is also enabled.

### Changed

- The `lsp` tool now uses `lsp.requestTimeout` to dynamically adjust both call deadlines and project-aware diagnostic wait times, with support for per-call overrides
- Reduced CPU overhead during syntax checks and automatic edit repairs ([#15904](https://github.com/can1357/oh-my-pi/pull/15904) by [@iliaal](https://github.com/iliaal)).
- Reduced status-line refresh overhead while subagents have long conversations ([#15874](https://github.com/can1357/oh-my-pi/pull/15874) by [@iliaal](https://github.com/iliaal)).
- Agents now send `todo` updates alongside their next tool call instead of spending a separate model turn on them ([#15402](https://github.com/can1357/oh-my-pi/pull/15402) by [@will-bogusz](https://github.com/will-bogusz))
- The Shared Language Servers setting now says what it does: each connection gets its own server, and a released one is reused while another omp instance keeps the project's mux running ([#14633](https://github.com/can1357/oh-my-pi/pull/14633) by [@jorgoose](https://github.com/jorgoose))
- Memories saved explicitly through the extension `memory.save` API are now stored as `stated` rather than `unknown`, so they rank as deliberate memories in Mnemopi recall ([#13824](https://github.com/can1357/oh-my-pi/pull/13824) by [@sjawhar](https://github.com/sjawhar))

### Fixed

- Fixed prewalk switching models during read-only MCP lookups through `write xd://` when the server marks the tool read-only ([#15994](https://github.com/can1357/oh-my-pi/issues/15994))
- Fixed Ctrl+C printing `9;5u` in the shell after force-quitting omp with a third Ctrl+C while it was still closing the session
- Fixed Smart unexpected-stop recovery continuing finished answers, which added extra "nothing more to add" turns
- Fixed `grep` searching only the first 4 MB of a file named directly, so later matches were reported as absent; the whole file is now searched, and a multiline pattern, which still reads only the first 4 MB, says so in its no-match headline ([#15942](https://github.com/can1357/oh-my-pi/issues/15942))
- Fixed browser `uploadFile` failing with "Not allowed" through the relay or into a Chrome on another machine, stalling behind macOS folder-privacy prompts, and breaking the tab on large drop-zone files ([#15489](https://github.com/can1357/oh-my-pi/pull/15489) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `uploadFile` sending a stale copy of a file rewritten without changing its size or timestamp, failing on folders that contain a symlink loop, and deleting copies a still-open attached page could read after a repeat upload
- Fixed plan mode (including plan-yolo) looping on `write xd://propose` forever when an extension provides a tool named `write`; the extension tool is left out of plan mode with a warning, since only the built-in `write` can submit plans ([#14030](https://github.com/can1357/oh-my-pi/issues/14030), [#14438](https://github.com/can1357/oh-my-pi/pull/14438) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed legacy Mnemopi bank databases staying open after the recall bank probe, which could block deleting them on Windows ([#14584](https://github.com/can1357/oh-my-pi/pull/14584) by [@yshihao636](https://github.com/yshihao636))
- Fixed startup skipping a configured default fallback whose provider authenticates only through another provider's key (e.g. `xai-oauth` via `XAI_API_KEY`) and picking an unrelated model instead ([#15781](https://github.com/can1357/oh-my-pi/pull/15781))
- Fixed slower startup when the configured default model is unavailable and no fallback chain is configured ([#15781](https://github.com/can1357/oh-my-pi/pull/15781))
- Fixed `read` directory listings printing a directory's raw listing error, whose tabs, newlines, or control characters could break the transcript; `[unreadable: …]` is now a single bounded line ([#15789](https://github.com/can1357/oh-my-pi/pull/15789))
- Fixed a `^` model mention sent while the agent is working (steer, follow-up, or queued skill prompt) never announcing its new `m<N>` alias to the model ([#14093](https://github.com/can1357/oh-my-pi/issues/14093), [#14322](https://github.com/can1357/oh-my-pi/pull/14322) by [@holny](https://github.com/holny))
- Fixed large session files ending in a truncated record not being repaired on load, unlike small ones ([#14582](https://github.com/can1357/oh-my-pi/pull/14582) by [@yshihao636](https://github.com/yshihao636))
- Fixed a read-only subagent's rejected `write` reading as a dead end: when `yield` is available, the rejection now names it as the way to return the content ([#14308](https://github.com/can1357/oh-my-pi/issues/14308), [#14470](https://github.com/can1357/oh-my-pi/pull/14470) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed `/retry` after an interrupt leaving later advisor notes and extension asides unable to wake the agent until the next typed prompt ([#14831](https://github.com/can1357/oh-my-pi/pull/14831) by [@daandden](https://github.com/daandden))
- Fixed session titles and idle recaps disappearing after a corrupt `history.db` was quarantined and recreated, and a briefly busy store disabling the session index for the rest of the session ([#13929](https://github.com/can1357/oh-my-pi/issues/13929), [#14361](https://github.com/can1357/oh-my-pi/pull/14361) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed pasting a screenshot with ⌘V into omp running over SSH from Tern or kitty failing with `Clipboard is empty` or `Image not found` ([#15369](https://github.com/can1357/oh-my-pi/pull/15369) by [@LoneExile](https://github.com/LoneExile))
- Fixed native hook discovery silently ignoring hooks symlinked into `hooks/pre` or `hooks/post` ([#14189](https://github.com/can1357/oh-my-pi/issues/14189), [#14536](https://github.com/can1357/oh-my-pi/pull/14536) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed headless Linux containers without a system D-Bus logging a `Failed to acquire power assertion` warning on every turn; the missing backend is now noted once at debug level ([#14591](https://github.com/can1357/oh-my-pi/pull/14591) by [@tahakotil](https://github.com/tahakotil))
- Fixed a project's daemon broker staying unreachable after its runtime directory was deleted while it ran (`proc://`, `wait`, shared LSP and the shared browser failed with `connect ENOENT …/broker.sock`); the broker now releases the project within seconds of losing its socket and the next request starts a fresh one ([#14466](https://github.com/can1357/oh-my-pi/pull/14466) by [@nick-maderight](https://github.com/nick-maderight))
- Fixed SQL and Redis sessions stalling after a rewrite raced an append; later turns now republish after the backend recovers ([#15612](https://github.com/can1357/oh-my-pi/pull/15612) by [@sjawhar](https://github.com/sjawhar))
- Fixed OpenAI Codex web search failing with "No Codex OAuth credentials found" when only `OPENAI_CODEX_OAUTH_TOKEN` is set ([#12537](https://github.com/can1357/oh-my-pi/issues/12537), [#14337](https://github.com/can1357/oh-my-pi/pull/14337) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed `yield` rejecting a valid `data` result when a non-strict provider also filled `error` with a placeholder such as `unused` or `n/a`; a real error alongside `data` is still rejected, now with exact resend instructions ([#15633](https://github.com/can1357/oh-my-pi/pull/15633) by [@Komzpa](https://github.com/Komzpa))
- Fixed secret redaction replaying Gemini tool calls with their original `thoughtSignature` after rewriting the call arguments; a rewritten call now drops the signature, as rewritten thinking already did ([#14392](https://github.com/can1357/oh-my-pi/pull/14392) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed Claude marketplace plugin MCP servers declaring a sub-second `timeout` (e.g. SAP's `"timeout": 600`) never loading; values below Claude Code's 1000 ms minimum are now ignored with a warning so the default timeout applies ([#12485](https://github.com/can1357/oh-my-pi/issues/12485), [#14574](https://github.com/can1357/oh-my-pi/pull/14574) by [@oleg494](https://github.com/oleg494))
- Fixed automatic retries looping without end when the primary model's cooldown expired mid-retry: the session no longer switches back to the primary while a retry is still in flight, and returns to it on the next prompt ([#14611](https://github.com/can1357/oh-my-pi/pull/14611) by [@MiloMMIN](https://github.com/MiloMMIN))
- Fixed web search providers garbling non-UTF-8 responses; they now decode with the charset declared in `Content-Type` (or a `<meta charset>` tag), the same way fetched pages are ([#15304](https://github.com/can1357/oh-my-pi/pull/15304) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed `openai-models-list` discovery ignoring a flat `max_tokens` output limit on `/v1/models` rows, which pinned such models to the 32K default ([#13062](https://github.com/can1357/oh-my-pi/issues/13062), [#14403](https://github.com/can1357/oh-my-pi/pull/14403) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed long replies dropping lines from scrollback or replaying them duplicated and out of order when status widgets stay taller after a turn or transient HUDs close ([#15820](https://github.com/can1357/oh-my-pi/pull/15820) by [@emmahyde](https://github.com/emmahyde))
- Fixed a stale "Working…" row staying under a focused subagent after it finished while the main session kept running ([#15820](https://github.com/can1357/oh-my-pi/pull/15820))
- Fixed `omp update` failing when a bunfig `minimumReleaseAge` or npmrc `min-release-age` supply-chain cooldown rejects the just-published release; self-update now overrides the cooldown for the pinned version it installs ([#14581](https://github.com/can1357/oh-my-pi/pull/14581) by [@morri-son](https://github.com/morri-son))
- Fixed `agent://<id>` returning a message-result subagent's first result after it completed a parent-requested follow-up; reads now return its latest completed result ([#15707](https://github.com/can1357/oh-my-pi/pull/15707) by [@mg-mg-mg](https://github.com/mg-mg-mg))
- Fixed sloppy edits silently dropping an operator when one `*** Find` was followed by two (e.g. `*** Insert Before` and `*** Replace`); the payload is now rejected with an error naming both and nothing is applied ([#14357](https://github.com/can1357/oh-my-pi/pull/14357) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed a cancelled Python tool install (e.g. `uv tool install`) falling through to `pip` with the aborted signal and leaving the install progress running ([#15750](https://github.com/can1357/oh-my-pi/pull/15750) by [@harshaygadekar](https://github.com/harshaygadekar))
- Fixed auto-learn captures rewriting earlier OpenAI Responses history after a learning tool call, which broke prompt-cache reuse ([#14099](https://github.com/can1357/oh-my-pi/pull/14099) by [@nanbloom001](https://github.com/nanbloom001))
- Fixed `/shake images` leaving the context percentage unchanged; the tokens freed by the removed images are now reported and subtracted from the context meter right away ([#5029](https://github.com/can1357/oh-my-pi/issues/5029), [#14367](https://github.com/can1357/oh-my-pi/pull/14367) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed `/fork pane|tab` and Herdr `ctx.ui.openTerminal()` launches failing in panes whose shell is not POSIX (such as Nushell); Herdr launches now type only the path of a self-deleting `/bin/sh` script and no longer ask for POSIX-shell confirmation ([#15262](https://github.com/can1357/oh-my-pi/pull/15262) by [@shgew](https://github.com/shgew))
- Fixed Eval `read("artifact://N")` returning an "Unbounded raw read blocked" notice instead of the text for artifacts over 50 KB that belong to another session, or when the session has no artifacts directory, in JavaScript and Python cells ([#15410](https://github.com/can1357/oh-my-pi/pull/15410) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed cancelling a bash job hard-killing it before its TERM cleanup handlers could run; it now gets up to one second to clean up before termination is forced ([#15709](https://github.com/can1357/oh-my-pi/pull/15709) by [@mg-mg-mg](https://github.com/mg-mg-mg))
- Fixed the transcript collapsing to one line per entry after switching between a subagent and the main session mid-turn when an earlier turn left a tool call without a result ([#12247](https://github.com/can1357/oh-my-pi/issues/12247), [#15466](https://github.com/can1357/oh-my-pi/pull/15466) by [@shgew](https://github.com/shgew))
- Fixed a retried tool losing its transcript card when the view was rebuilt (subagent focus switch, overlay close) while the tool was still running
- Fixed Chrome element handles' `uploadFile()` failing "Node is not a file input element" on labels, chooser triggers and drop zones; it now uploads like `tab.uploadFile()` ([#15918](https://github.com/can1357/oh-my-pi/pull/15918) by [@will-bogusz](https://github.com/will-bogusz))
- Browser `tab.fill` in Chrome sets colour, date, time and range inputs to the given value (it typed `2026-10-12` as `61012-02-02` and left a colour at `#000000`), and refuses a value the input rejects ([#15914](https://github.com/can1357/oh-my-pi/pull/15914) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `uploadFile` on a control that opens `showOpenFilePicker()` hanging the cell until the tab was killed; it now fails at once with a named error ([#15915](https://github.com/can1357/oh-my-pi/pull/15915) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed every later file chooser on a page doing nothing, the user's own clicks in a relay tab included, after browser `uploadFile` clicked a chooser trigger or drop zone ([#15915](https://github.com/can1357/oh-my-pi/pull/15915) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `uploadFile` in Chrome reporting success with no file attached when the element opens no file chooser and nothing on the page reads the dropped files; it now fails and says what to target ([#15919](https://github.com/can1357/oh-my-pi/pull/15919) by [@will-bogusz](https://github.com/will-bogusz))
- Relay mode: when Chrome detaches omp from a tab it drives (a password manager's inline menu loading in the page), the call fails at once saying why and omp reattaches to the same tab, instead of every later call timing out and reopening failing with `No page targets available` ([#15920](https://github.com/can1357/oh-my-pi/pull/15920) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the macOS `computer` tool letting the display sleep and lock in a turn that went 5 minutes without a desktop action; it now keeps the display awake until the turn ends or asks for your answer, then lets it sleep ([#15762](https://github.com/can1357/oh-my-pi/pull/15762) by [@will-bogusz](https://github.com/will-bogusz))

## [18.11.1] - 2026-10-15

### Added

- Added image attachments to single and batch eval `judge()`/`judge_batch()` calls (local paths or embedded images); image judgments skip candidates without image support and fail explicitly instead of dropping images ([#15471](https://github.com/can1357/oh-my-pi/pull/15471) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Added a job tree to `/jobs`, `/jobs full` and the jobs pill's sheet, in the terminal UI and over ACP: subagents' background jobs now appear nested under the task that runs them, with the busiest branches listed first; only your own jobs offer Cancel ([#15854](https://github.com/can1357/oh-my-pi/pull/15854) by [@H4vC](https://github.com/H4vC))
- Added `ctx.ui.getEditorComponent()` so extensions can wrap the active custom editor factory instead of replacing it ([#8655](https://github.com/can1357/oh-my-pi/pull/8655) by [@jovi-tsx](https://github.com/jovi-tsx))

### Changed

- Reduced memory used by bundled model catalog data in standalone and npm installs ([#15876](https://github.com/can1357/oh-my-pi/pull/15876) by [@iliaal](https://github.com/iliaal)).

### Fixed

- Fixed `/shake` and automatic shake leaving old transcript rows in native scrollback or obscuring the start of a response beside the Todo HUD ([#15877](https://github.com/can1357/oh-my-pi/issues/15877)).
- Fixed `write` making Rust source files beginning with `#![...]` executable instead of preserving their permissions ([#15858](https://github.com/can1357/oh-my-pi/issues/15858)).
- Fixed the startup status bar preview showing a previous session's model instead of the default model ([#15865](https://github.com/can1357/oh-my-pi/issues/15865)).
- Fixed `length`-stop recovery with a lowered `compaction.thresholdTokens` counting the discarded output against the threshold, so a reasoning-only cut compacted without the retry hint and a truncated answer was discarded instead of kept ([#15870](https://github.com/can1357/oh-my-pi/issues/15870))
- Fixed `read` on a directory showing `(empty directory)` when the directory itself is unreadable, and silently omitting subdirectories it cannot list; it now errors for an unreadable root and marks unreadable subdirectories `[unreadable: …]` ([#15769](https://github.com/can1357/oh-my-pi/issues/15769)).
- Fixed isolated tasks losing the commits of a submodule added inside the isolation, leaving the merged checkout pinned to an unreachable commit ([#15459](https://github.com/can1357/oh-my-pi/pull/15459))
- Fixed isolated task startup hanging or detaching an unrelated checkout when `.gitmodules` lists a submodule path that is absolute or contains `.`/`..` ([#15459](https://github.com/can1357/oh-my-pi/pull/15459))
- Fixed `/live` and Ctrl+L starting live mode while the composer microphone was still loading its recognizer, which opened a second recorder and dictated into the hidden editor ([#15759](https://github.com/can1357/oh-my-pi/pull/15759))
- Fixed images in the transcript not opening their file; their placeholders and image chips now link to it ([#15872](https://github.com/can1357/oh-my-pi/pull/15872) by [@H4vC](https://github.com/H4vC))
- Fixed print mode returning success after length-stop recovery gave up; it now waits for the session to settle before choosing its exit code ([#15732](https://github.com/can1357/oh-my-pi/pull/15732) by [@nick-maderight](https://github.com/nick-maderight))
- Fixed browser `tab.click("text/…")` passing over a match a scroll container shows only a narrow strip of and clicking a later duplicate instead ([#15792](https://github.com/can1357/oh-my-pi/pull/15792) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/advisor` status waiting on usage checks; it now renders immediately with cached quota data and refreshes usage in the background ([#15780](https://github.com/can1357/oh-my-pi/pull/15780) by [@mvid](https://github.com/mvid))
- Fixed task agents silently skipping `autoload-skills` entries for skills added after the session started ([#15723](https://github.com/can1357/oh-my-pi/pull/15723) by [@shyamsivakumar](https://github.com/shyamsivakumar))
- Fixed changed `initOptions` in `lsp.json` not applying when a new session reused an idle shared language server ([#15645](https://github.com/can1357/oh-my-pi/pull/15645) by [@mottopanikeiku](https://github.com/mottopanikeiku); [#15535](https://github.com/can1357/oh-my-pi/issues/15535))
- Fixed wake completions falsely reporting no output when the agent already messaged its owner over IRC ([#15834](https://github.com/can1357/oh-my-pi/pull/15834) by [@mg-mg-mg](https://github.com/mg-mg-mg)).
- Fixed a steered service readiness wait leaving the daemon broker polling until `ready.timeout`; the abandoned wait is now cancelled ([#15656](https://github.com/can1357/oh-my-pi/pull/15656))
- Fixed Cursor `;`-separated reads returning an image part's bytes as text ([#15635](https://github.com/can1357/oh-my-pi/pull/15635))
- Fixed auto-compaction ignoring `retry.waitForUsageReset` and abandoning the last compaction method on a provider-stated usage-limit reset past `retry.maxDelayMs` ([#15313](https://github.com/can1357/oh-my-pi/pull/15313))
- Fixed advisor compaction dropping the kept latest turn when the native compaction had to stop before it ([#15712](https://github.com/can1357/oh-my-pi/pull/15712))
- Fixed tool-approval steering: a message typed while viewing a subagent now steers the main session awaiting the approval, the message that denied a call is delivered ahead of older queued steers, and an equal-looking later steer no longer answers a new approval ([#15642](https://github.com/can1357/oh-my-pi/pull/15642))
- Fixed workpool item errors cancelling the entire batch; workers now continue with remaining items and report each result separately ([#15860](https://github.com/can1357/oh-my-pi/issues/15860)).
- Fixed image attachments with uppercase MIME types being dropped; supported image MIME types are now matched case-insensitively ([#15765](https://github.com/can1357/oh-my-pi/pull/15765) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed ordinary Bash commands emitting an ignored-readiness warning for placeholder-only `ready` fields, while preserving warnings for log/port conditions and service validation ([#15629](https://github.com/can1357/oh-my-pi/pull/15629) by [@nqrwhal](https://github.com/nqrwhal)).
- `openai-models-list` discovery reads the output limit from `top_provider.max_completion_tokens` (OpenRouter-shaped catalogs such as ModelRelay), so a bundled reference with a larger limit no longer makes requests the provider rejects ([#15652](https://github.com/can1357/oh-my-pi/pull/15652) by [@shanev](https://github.com/shanev))
- Fixed saved session history being replaced by incomplete rewrites after asynchronous disk write failures ([#15588](https://github.com/can1357/oh-my-pi/pull/15588) by [@jiwangyihao](https://github.com/jiwangyihao)).
- Fixed the `read` tool description inviting `:img` on PNG paths: it now says `:img` only rasterizes SVG/SVGZ files and raster images need no selector, and the `:img` error on a raster file says to read it without the selector ([#15671](https://github.com/can1357/oh-my-pi/pull/15671) by [@nick-maderight](https://github.com/nick-maderight))
- Corrected the `ast_grep` truncated-result advice to suggest `skip` pagination or narrowing instead of `increase limit`, which the tool schema does not accept ([#15532](https://github.com/can1357/oh-my-pi/issues/15532), [#15543](https://github.com/can1357/oh-my-pi/pull/15543) by [@peda-cos](https://github.com/peda-cos)).
- Fixed Cursor sessions with many MCP tools compacting unnecessarily or pausing automatic maintenance despite ample free context ([#15815](https://github.com/can1357/oh-my-pi/issues/15815)).
- Fixed switching a session or advisor to Cursor still counting the previous model's tool schemas toward context usage and compaction ([#15815](https://github.com/can1357/oh-my-pi/issues/15815)).
- Fixed todo reminders continuing the agent when the `todo` tool is disabled ([#12589](https://github.com/can1357/oh-my-pi/pull/12589) by [@anthonyrisinger](https://github.com/anthonyrisinger)).
- Fixed JS eval `completion()` handles created in one cell never resolving in a later cell, which left `wait(handles, { timeout })` hanging past its timeout ([#15756](https://github.com/can1357/oh-my-pi/issues/15756)).
- Closed `read :raw` line ranges now return only the requested content, and newline-terminated files report their actual line count ([#15810](https://github.com/can1357/oh-my-pi/issues/15810)).
- Fixed `/review` PR file assignments by including exact per-file diff URLs and preserving 1-based indexes across excluded files ([#15463](https://github.com/can1357/oh-my-pi/pull/15463) by [@tkossak](https://github.com/tkossak))
- Fixed image attachments with uppercase MIME types being dropped; supported image MIME types are now matched case-insensitively ([#15765](https://github.com/can1357/oh-my-pi/pull/15765) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed `grep` and `ast_grep` returning no matches for a `path` glob that names directories, such as `src/{api,web}` or `src/we?`; matched directories are now searched recursively like a plain directory path, so `src/*` also searches files in `src`'s subdirectories ([#15760](https://github.com/can1357/oh-my-pi/issues/15760))
- Fixed a structured `display()` value in an Eval cell appearing twice in the TUI and collab view, as text in the cell box and again as the JSON tree; it now shows once, as the tree, while the model still sees the text ([#10778](https://github.com/can1357/oh-my-pi/issues/10778), [#12730](https://github.com/can1357/oh-my-pi/pull/12730) by [@F0Rextasy](https://github.com/F0Rextasy))
- `omp auth-gateway serve` now bounds its broker-backed session cache instead of growing with every distinct client session ([#15841](https://github.com/can1357/oh-my-pi/issues/15841)).
- Fixed the run ending when a reasoning model stops with only a signed thinking block and no reasoning text (seen with Gemini 4 via OpenRouter); the agent now continues it like any other thinking-only stop ([#15837](https://github.com/can1357/oh-my-pi/issues/15837))
- Fixed `openai-models-list` discovery ignoring a model's top-level `max_output_tokens` / `max_completion_tokens`, which let gateway models inherit an output cap as large as the whole context window and send oversized `max_completion_tokens` ([#15811](https://github.com/can1357/oh-my-pi/issues/15811))
- Fixed the standalone binary crashing with `Settings not initialized` when resuming or starting a TUI session with an extension whose dependencies clear `require.cache` (e.g. `request-promise` via `pi-messenger-bridge`) ([#15799](https://github.com/can1357/oh-my-pi/issues/15799))
- Python Eval displays preserve integers outside JavaScript's safe range as decimal strings in structured JSON instead of silently rounding them ([#15847](https://github.com/can1357/oh-my-pi/issues/15847)).
- Loop-watchdog stalls while Mnemopi truncates the recall query for compaction or background first-turn recall are now logged under `mnemopi.recall` instead of `unknown` ([#15413](https://github.com/can1357/oh-my-pi/pull/15413) by [@jaredlyon](https://github.com/jaredlyon)).
- Clarified the `/session pin` description: it pins a stored OAuth account to the current provider for this session only ([#15479](https://github.com/can1357/oh-my-pi/pull/15479) by [@iacore](https://github.com/iacore))
- Fixed `/jobs` doing nothing in a focused subagent view: it now lists that subagent's own background jobs, as does the jobs pill's sheet, without a way to cancel them; `/jobs kill` still requires returning to the main session ([#15161](https://github.com/can1357/oh-my-pi/pull/15161) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed a suspended JavaScript Eval cell resolving `artifact://` and `local://` paths against the session directories of another cell that started while it was awaiting ([#15409](https://github.com/can1357/oh-my-pi/pull/15409) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` ignoring JSON and JSONL `?q=` filters and pagination for `local://` and `artifact://` files ([#15767](https://github.com/can1357/oh-my-pi/issues/15767)).
- Agents can now read saved context notes without accidentally clearing them ([#15748](https://github.com/can1357/oh-my-pi/pull/15748) by [@Komzpa](https://github.com/Komzpa))
- Fixed startup without an explicit model picking an unrelated authenticated provider instead of the first available model in the configured default fallback chain ([#15781](https://github.com/can1357/oh-my-pi/pull/15781) by [@mvid](https://github.com/mvid))

## [18.11.0] - 2026-10-14

### Added

- Added a microphone button beside Send in Tern: click to record, click Stop to finish, then review and submit the transcription yourself. Clicking while it says **Starting…** cancels a slow first model load ([#15759](https://github.com/can1357/oh-my-pi/pull/15759) by [@daaximus](https://github.com/daaximus)).
- Added local Nemotron streaming dictation: words appear while you speak, and the microphone waits for the recognizer to be ready before recording ([#15759](https://github.com/can1357/oh-my-pi/pull/15759) by [@daaximus](https://github.com/daaximus)).
- Added agent frontmatter `structured: true`: that agent's task spawns keep the `yield` tool and its `output` schema validation while `task.structured` is off ([#15717](https://github.com/can1357/oh-my-pi/pull/15717) by [@alphastorm](https://github.com/alphastorm))
- The composer stays usable while a tool approval is pending: sending a message denies the call and steers the turn with it, so the agent knows why it was denied ([#15642](https://github.com/can1357/oh-my-pi/pull/15642) by [@H4vC](https://github.com/H4vC))
- Session entries record which omp build wrote them, so a transcript shows whether a fix was live even in a session left open across an upgrade: the version, plus commit, branch, and uncommitted-diff hash when run from a source checkout, and `OMP_BUILD_LABEL` when set. `/session` lists the builds that wrote the session ([#15680](https://github.com/can1357/oh-my-pi/pull/15680) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- The in-composer tool approval prompt summarizes the command, path, or content to one row so the composer keeps its room; `Ctrl+O` shows them in full ([#15642](https://github.com/can1357/oh-my-pi/pull/15642) by [@H4vC](https://github.com/H4vC))
- Background task guidance now lives in the Task tool description (and in same-name extension replacements that delegate to Task) instead of being repeated in every spawn acknowledgment ([#15477](https://github.com/can1357/oh-my-pi/pull/15477) by [@iliaal](https://github.com/iliaal))
- The Auto-Promote Context and Retry Model Fallback settings now state that they are independent; turn off Retry Model Fallback (`retry.modelFallback`) to stop `retry.fallbackChains` model switches ([#15636](https://github.com/can1357/oh-my-pi/issues/15636))

### Fixed

- Fixed browser `tab.click("text/…")` timing out when the match was below the fold or the tab was in the background ([#14864](https://github.com/can1357/oh-my-pi/pull/14864) by [@alnaggar-dev](https://github.com/alnaggar-dev), [#15496](https://github.com/can1357/oh-my-pi/pull/15496) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser clicks the page never received, such as on a disabled control or inside an `inert` subtree, reporting success; the call now fails saying the browser did not deliver the click ([#15496](https://github.com/can1357/oh-my-pi/pull/15496) by [@will-bogusz](https://github.com/will-bogusz))
- `tab.ariaSnapshot()` no longer prints the value of a password field; it shows one bullet per character, as `tab.observe()` and the screen do, so a typed or browser-autofilled password stays out of the model's context ([#15502](https://github.com/can1357/oh-my-pi/pull/15502) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed project discovery loading plugins, `SYSTEM.md`, rules, context files, and skills from a `.omp` at a shared temporary root (`/tmp`, `/var/tmp`, the temp dir) above an unanchored working directory, or, when `HOME` is overridden, from another account's `~/.omp` outside the working directory's git repository ([#15719](https://github.com/can1357/oh-my-pi/pull/15719) by [@alphastorm](https://github.com/alphastorm))
- Fixed browser `tab.text()` and `tab.html()` (and the same calls on a frame) throwing when called without a selector; they now read the page body on Chrome, Tern and cmux ([#15599](https://github.com/can1357/oh-my-pi/pull/15599) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed skill-description compression re-sending the same smol-model requests every session for a skill whose compressed answer was rejected (over 12 words or 160 characters) or cut off at the token limit; that model is no longer asked again for that skill (a newly selected smol model is), and compressions still running at exit get up to 4 seconds to save ([#13291](https://github.com/can1357/oh-my-pi/issues/13291), [#15720](https://github.com/can1357/oh-my-pi/pull/15720) by [@alphastorm](https://github.com/alphastorm))
- Fixed the macOS `computer` tool keeping the display awake for the rest of the session after a native call hung; the call's timeout or closing the session now lets it sleep ([#15414](https://github.com/can1357/oh-my-pi/pull/15414) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed an agent definition whose `tools` value names no tool (`tools: ""`, a number, a list without strings) getting every default built-in tool; it now gets none, like `tools: []` ([#15718](https://github.com/can1357/oh-my-pi/pull/15718) by [@alphastorm](https://github.com/alphastorm))
- Fixed `page.waitForNetworkIdle` in a browser `run` timing out on a request an earlier `run` started ([#15495](https://github.com/can1357/oh-my-pi/pull/15495) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed a tab that a relay page opens over its own CDP session (`Target.createTarget`) landing in a separate Chrome window with `newWindow`, under an id omp could not attach to, activate or close; it now opens as a relay tab in that page's browser ([#15494](https://github.com/can1357/oh-my-pi/pull/15494) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed an Anthropic refusal fallback redeeming its fallback credit with an outdated system prompt and tools after switching models; it now sends a fresh request ([#15702](https://github.com/can1357/oh-my-pi/pull/15702) by [@H4vC](https://github.com/H4vC))
- Fixed OpenAI/Codex auto-compaction failing with "Remote compaction input exceeds the context window" after a turn's final response pushed history past the window; native compaction now compacts the history before the kept recent turns, which stay in context as-is ([#15712](https://github.com/can1357/oh-my-pi/pull/15712) by [@H4vC](https://github.com/H4vC))
- Fixed `omp commit`, `/git`, and other agent commits skipping the signature when Git's `commit.gpgsign` is enabled; they now sign with the configured key, and a signing failure leaves HEAD unchanged ([#14810](https://github.com/can1357/oh-my-pi/issues/14810))
- Fixed rejected `task` calls appearing successful to SDK hosts instead of reporting a tool error ([#15573](https://github.com/can1357/oh-my-pi/issues/15573))
- Fixed `read` claiming regenerated images were identical when their pixels changed at the same path ([#15668](https://github.com/can1357/oh-my-pi/issues/15668))
- Fixed SDK embedders leaking every disposed `AgentSession` that owned its MCP manager, so long-lived processes that create and dispose many sessions grew memory without bound ([#15386](https://github.com/can1357/oh-my-pi/issues/15386))
- Fixed retry model fallback stopping at a fallback model whose provider is outside a subagent's `task.agentAccountPools` pool; that model is now skipped and the next fallback model is tried ([#15423](https://github.com/can1357/oh-my-pi/issues/15423))
- Fixed the system prompt's `## MCP Server Instructions` section following MCP connection order, so a server connecting late or reconnecting no longer reorders it and rewrites the prompt cache; servers are now listed by name ([#15705](https://github.com/can1357/oh-my-pi/issues/15705))
- Fixed `read` reporting an HTTP 204 No Content response as a failed fetch; it now returns an empty successful read ([#15667](https://github.com/can1357/oh-my-pi/issues/15667))
- Fixed `/mcp reauth` failing with `Could not discover OAuth endpoints` when a server's 401 challenge is a bare `Bearer resource_metadata="…"`; the advertised protected-resource metadata URL is now used ([#15690](https://github.com/can1357/oh-my-pi/issues/15690))
- Fixed extension `agent_end` events reporting a background-job wait as a scheduled continuation; they now carry `awaitingAsyncWork: true` alongside `willContinue` ([#15348](https://github.com/can1357/oh-my-pi/issues/15348))
- Fixed auto-compaction waiting out provider retry delays longer than `retry.maxDelayMs` (e.g. a 16-hour `retry-after`); it now tries the next configured method or reports the failure ([#15311](https://github.com/can1357/oh-my-pi/issues/15311))
- Fixed `read skill://<name>` for a name no loaded skill owns hanging for the rest of the turn while an MCP server was still connecting or reconnecting; it now reports `Unknown skill` after at most 5 seconds ([#15648](https://github.com/can1357/oh-my-pi/issues/15648))
- Fixed `/new` ignoring "Start in Plan Mode" (`plan.defaultOnStartup`): the new session now starts in plan mode like the first one ([#15627](https://github.com/can1357/oh-my-pi/issues/15627))
- Fixed Cursor models' Read on an image file returning the file's raw bytes as text; Read now loads the image, and Cursor's text-only Read frame gets a short image note instead of the bytes ([#15630](https://github.com/can1357/oh-my-pi/issues/15630))
- Fixed Mermaid diagrams showing `&lt;`, `&gt;`, `&amp;`, and `#quot;` literally inside labels instead of `<`, `>`, `&`, and `"` ([#15619](https://github.com/can1357/oh-my-pi/issues/15619))
- Fixed background job results already consumed by an eval `agent()` handle's `wait()` being re-injected as one `async-result` follow-up when the cell ran past the 5-minute job retention window ([#15625](https://github.com/can1357/oh-my-pi/issues/15625))
- Fixed `/tan` missing the parent's prompt cache: it advertised the parent's `xd://` tools as top-level tools and dropped `ask`, so its tool list no longer matched ([#15578](https://github.com/can1357/oh-my-pi/issues/15578))
- Fixed forks and reloaded sessions missing the prompt cache after a compaction in a session with `eval` history ([#15695](https://github.com/can1357/oh-my-pi/issues/15695))
- Fixed compiled-binary extensions importing `@oh-my-pi/pi-tui` subpaths such as `terminal-capabilities`, `chat/svg-figure` or `theme/index` loading a second copy from their own `node_modules` instead of sharing the host's terminal, theme and figure state ([#15659](https://github.com/can1357/oh-my-pi/issues/15659))
- Fixed marketplace plugins that keep their version in `.claude-plugin/plugin.json` never being reported by `omp plugin upgrade` or auto-updated; for plugins shipped inside the marketplace, `plugin.json`'s version now also takes precedence over the catalog entry's, as in Claude Code ([#15585](https://github.com/can1357/oh-my-pi/issues/15585))
- Fixed a steer (queued user or peer message) waiting behind a `bash` service's readiness wait (`name` + `ready`) for up to `ready.timeout`; the call now returns early with the service still starting, inspectable via `proc://<name>` ([#15653](https://github.com/can1357/oh-my-pi/issues/15653))
- Fixed `omp install`/`omp plugin install`, `upgrade`, `uninstall` and `doctor --fix` failing with `Executable not found in $PATH: "bun"` for npm and Git plugins on machines without Bun installed, such as standalone-binary installs ([#15480](https://github.com/can1357/oh-my-pi/issues/15480))
- Fixed `/plugins enable` and `/plugins disable` in the TUI not refreshing skills, commands, task agents and MCP servers until a reload, and rejecting npm plugins ([#15383](https://github.com/can1357/oh-my-pi/issues/15383))
- Fixed local memory injection and `learn` using the `Settings` directory instead of the session's project directory, so SDK hosts sharing one `Settings` across projects injected another project's lessons and never the project's consolidated summary; sharpshooter memory follows the session directory too ([#15375](https://github.com/can1357/oh-my-pi/issues/15375))
- Fixed ACP bash approvals ignoring `bash.patterns`, and an earlier "Always allow" letting critical commands such as `rm -rf /` run without a prompt ([#15473](https://github.com/can1357/oh-my-pi/issues/15473))
- Fixed hashline edits silently dropping the tail of a line that `read` or `grep` had cut at the column limit; such an edit is now refused until a `:raw` read shows the full line ([#15649](https://github.com/can1357/oh-my-pi/issues/15649))
- Fixed isolated tasks failing on linked worktrees with initialized recursive submodules and leaving updated submodule pins unreachable after cleanup ([#15457](https://github.com/can1357/oh-my-pi/issues/15457))
- Fixed `/tan` missing the parent's prompt cache by advertising `xd://` tools top-level and omitting `ask` ([#15578](https://github.com/can1357/oh-my-pi/issues/15578)).

## [18.10.4] - 2026-10-13

### Added

- Extensions can observe and answer the interactive plan review, including refinement feedback and save-and-quit ([#14250](https://github.com/can1357/oh-my-pi/pull/14250) by [@rlfleming93](https://github.com/rlfleming93))
- Local binary builds can compile omp ahead of time with a [Pi-Bolt](https://github.com/opensec-git/Pi-Bolt) runtime (`OMP_AOT_RUNTIME=<pi-bolt bun> bun run build`), cutting interactive startup time by about 35% and startup CPU by about 55% on Linux x64, at about 2.4× the binary size
- Added opt-in `omp gc --compress` (or `gc.compress`), which stores sessions idle for `gc.compressAfterDays` (default 7) with filesystem transparent compression (APFS, NTFS); they stay resumable and searchable ([#15600](https://github.com/can1357/oh-my-pi/pull/15600) by [@wolfiesch](https://github.com/wolfiesch))
- Extensions can reopen a dismissed plan review while the session is idle (`ctx.openPlanReview()`) and pick the execution tier on `ctx.resolvePlanReview` (`input.role`); `plan_review_requested` now reports the slider's tiers ([#15552](https://github.com/can1357/oh-my-pi/pull/15552) by [@Shadorain](https://github.com/Shadorain))

### Changed

- Hidden tool activity aggregates all tool calls within each turn into one categorized summary and preserves earlier turns' summaries, even with token usage off; token usage remains latest-request-only.
- Tool approval prompts now replace the composer like `ask`, show one row per detail, and approve with `Ctrl+Enter` (or `Ctrl+Q`) instead of `Enter` ([#15548](https://github.com/can1357/oh-my-pi/pull/15548) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed late completion probes rewinding resumed conversations and stale history scans lowering parked subagent costs ([#15594](https://github.com/can1357/oh-my-pi/pull/15594) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Fixed `read.renderMarkdown` having no effect on plain-file reads: inline read previews now render Markdown files as formatted Markdown instead of numbered source ([#15007](https://github.com/can1357/oh-my-pi/issues/15007)).
- Fixed Claude refusing every turn (`reasoning_extraction`) in a session snapcompacted under Codex, Grok or another reasoning model, after a switch or resume; Claude turns, `/btw`, `/handoff` and compaction now read a reasoning-free copy of the archive ([#15436](https://github.com/can1357/oh-my-pi/pull/15436) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the project-shared browser (headless or headed) reopening every page its previous run left open whenever it relaunched (after a crash, an out-of-memory kill, a normal stop, or a restart from `omp ps`); no session owned those pages, so they were never closed and piled up across restarts. Detaching it through `proc://<name>/mode`, which relaunched it the same way, is now refused ([#15561](https://github.com/can1357/oh-my-pi/pull/15561) by [@eggpeat](https://github.com/eggpeat))
- Fixed `omp models --json` reporting a scheduled model's superseded price in `cost`; it reports the price in force, such as DeepSeek V4 Pro's $0.30 / $1.20 card since 2026-09-14 ([#15620](https://github.com/can1357/oh-my-pi/pull/15620) by [@eggpeat](https://github.com/eggpeat))

### Removed

- Removed Codex Code Mode and its `providers.openai-codex.codeMode` / `providers.openai-codex.codeModeDirectTools` settings; Codex models always use the full direct tool surface.

## [18.10.3] - 2026-10-12

### Added

- Added `task.agentSoftRequestBudget` to give named subagents their own soft request budget, so a long-running agent can get more requests (or `0` for no guard) while scout, sonic and other agents keep theirs ([#15419](https://github.com/can1357/oh-my-pi/pull/15419) by [@will-bogusz](https://github.com/will-bogusz))
- Added `o200k` as a `tokenizer` value for custom models and overrides in `models.yml` ([#15447](https://github.com/can1357/oh-my-pi/pull/15447) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- Sized snapcompact archives for Claude 4.7+ and GPT-5.5 to 6.1 (gpt-6-astra included) at each frame's measured price instead of at least 5,024 tokens, so Codex archives can hold up to 1.7× as many frames when the room under the compaction trigger is the limit ([#15442](https://github.com/can1357/oh-my-pi/pull/15442) by [@will-bogusz](https://github.com/will-bogusz))
- Enabled sibling subagent prompt-cache sharing for Muse Code's Spark 1.3, Wonder 1.0, and Wonder Full 1.0 variants while keeping their conversations separate ([#15467](https://github.com/can1357/oh-my-pi/pull/15467) by [@iliaal](https://github.com/iliaal), based on [#15285](https://github.com/can1357/oh-my-pi/pull/15285) by [@YueyuHoshizora](https://github.com/YueyuHoshizora))
- Reduced tool-result tokens by omitting subsecond bash timing and redundant task size metadata ([#15468](https://github.com/can1357/oh-my-pi/pull/15468) by [@iliaal](https://github.com/iliaal); [#15265](https://github.com/can1357/oh-my-pi/issues/15265); based on [#15284](https://github.com/can1357/oh-my-pi/pull/15284) by [@YueyuHoshizora](https://github.com/YueyuHoshizora))
- On the official Anthropic and Codex endpoints, snapcompact archives may carry up to 12 MB of frames instead of 3 MB, Anthropic requests keep up to 600 images (100 on 200k-window models) instead of 90, and Codex requests up to 2,000 instead of 200; custom base URLs, including Anthropic requests rerouted by `ANTHROPIC_BASE_URL` or Foundry's `FOUNDRY_BASE_URL`, keep the previous limits and no longer get Anthropic's 24 MB inline image byte limit ([#15434](https://github.com/can1357/oh-my-pi/pull/15434) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Fixed `snapcompact.toolResults` re-sending each large tool result as images a turn after it went out as text, which broke the prompt cache and Anthropic signed thinking every turn; results are now imaged from their first send, and `read` results stay text unless the model is known to edit exactly from images (Opus 5.5+) ([#14249](https://github.com/can1357/oh-my-pi/pull/14249) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed compaction on Claude sessions with thinking sometimes keeping about half the recent history `compaction.keepRecentTokens` asks for, because each kept turn was counted at its signature's size ([#15446](https://github.com/can1357/oh-my-pi/pull/15446) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed retry fallback rejecting a model with a smaller window by charging it the reasoning the active model's provider usage replayed, and the output cap charging reasoning a cold Responses session leaves out of its first request ([#15447](https://github.com/can1357/oh-my-pi/pull/15447) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed anonymized session exports losing whether bash timing was shown ([#15468](https://github.com/can1357/oh-my-pi/pull/15468) by [@iliaal](https://github.com/iliaal))
- Added `omp --restore <session>`: resumes a session like `--resume`, then goes on with what its last process left unfinished when it crashed or was killed, both the interrupted turn and the subagents it was running (their results reach the parent as usual); Tern's session daemon now restarts omp with it after a crash
- Kept private prompt-cache routing keys out of shared sessions and HTML exports ([#15467](https://github.com/can1357/oh-my-pi/pull/15467) by [@iliaal](https://github.com/iliaal))

## [18.10.2] - 2026-10-12

### Added

- Added `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` support: set it to stop Anthropic requests sending experimental beta fields that a company `ANTHROPIC_BASE_URL` gateway rejects, such as the Sonnet 5.5 `thinking.adaptive.block_binding` 400 ([#15458](https://github.com/can1357/oh-my-pi/pull/15458) by [@H4vC](https://github.com/H4vC))
- Added the `task.structured` setting (default off) for structured task results: when on, the task tool accepts `outputSchema`/`schemaMode` and subagents return results through `yield` as before

### Changed

- Subagents spawned by the task tool now return their final message as plain text, with no `yield` tool, output schemas, or "Submit Result" fields; eval `agent()`/workpool spawns still return structured results
- In Tern, a backgrounded `bash` command or `eval` cell keeps filling its own card with live output (In background, with a running clock) and settles it with the job's outcome, Cancelled when the job is killed; `wait` lists each job on one line (type, id, label, duration) instead of repeating its output
- ACP clients now see a backgrounded call's job output stream into its tool call, which settles completed or failed with the job

### Fixed

- Fails unstructured task runs that conclude without a final message
- Background task cards no longer stop updating once the agent ends its turn while the task is still running
- Transparent images the model receives (small icons, oversized screenshots) keep their transparency instead of turning into a black square, and resized edges no longer pick up a dark fringe

## [18.10.1] - 2026-10-12

### Added

- Added a Copy button that leads the turn footer under an answer in Tern (`⧉ · 2m13s · 71K tok · $0.85 this turn`, in place of the clock), which copies that answer

### Changed

- Running agents and background jobs in Tern now share one compact counter over the composer (an icon and a count each, the words on hover) instead of two "N running" pills; each count still opens its own sheet
- In Tern, `/session pin` and `/usage reset` open the same picker sheet as the other small selectors (the active account checked, a confirm strip before a reset is spent, unusable accounts dimmed with the reason); the thinking level picker shows each level's depth as a meter, the plugin and queue mode pickers use badges (version, installed, scope, recommended) and plain-language names instead of bracketed text, and the theme picker no longer repeats "(current)" beside its check
- In Tern, the text editor an extension opens (and the ask tool's custom answer and note) is now a sheet in the composer's place: the title over its details, the text written straight on the sheet, and Open in editor, Cancel and Submit buttons whose keys show in their tooltips instead of a keycap hint row

### Fixed

- Fixed `grep` on a single file showing in Tern as separate boxed snippets with no file row or syntax colors; it now looks the same as a `grep` over a directory

## [18.10.0] - 2026-10-12

### Added

- Added `/fork` support for creating a new Tern pane while a turn is streaming, preserving the original session
- Added `omp session pack`, `omp session unpack` and `omp session moved` to move a session with its artifacts to another machine and continue it there; resuming the copy left behind forks it instead of continuing it
- Added `omp auth export` and `omp auth import` to carry model sign-ins to another machine
- Added hiding a pending `ask` question without answering it: `Alt+H` (`app.ask.hide`) or the Hide button in Tern collapses the dialog to one line; the same key, `Enter`, or Show brings it back ([#15400](https://github.com/can1357/oh-my-pi/pull/15400) by [@H4vC](https://github.com/H4vC))

### Changed

- Local IPC endpoints (daemon broker, LSP mux, IDA hosts, text prediction, `omp stream`, Collab discovery, local model workers) now run on a native transport: owner-only on every platform, including Windows named pipes; on Windows, daemons started by an older omp are not reused, so close older sessions after upgrading.
- Output hidden behind an open `ask` dialog, command report or todo list now reaches terminal scrollback once it closes, rather than while it is still open ([#15405](https://github.com/can1357/oh-my-pi/pull/15405) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed every session loading its own copy of the local mnemopi embedding model and keeping it in memory until exit; one server per model is shared across sessions and exits after 15 idle minutes ([#9908](https://github.com/can1357/oh-my-pi/issues/9908))
- Fixed the first-use mnemopi embedding-model download never completing for sessions shorter than the download; it now finishes in the shared embedding server after the session exits ([#10240](https://github.com/can1357/oh-my-pi/issues/10240))
- Fixed `RpcClient.stop()` occasionally waiting forever because the agent process was never signaled.
- Fixed blank rows opening under the input after an `ask` dialog, command report or todo list closed in a session that had filled the screen; the transcript now refills the screen ([#15405](https://github.com/can1357/oh-my-pi/pull/15405) by [@H4vC](https://github.com/H4vC))
- Fixed blank rows appearing between the last paragraphs of a streamed answer when the turn ended ([#15405](https://github.com/can1357/oh-my-pi/pull/15405) by [@H4vC](https://github.com/H4vC))

## [18.9.2] - 2026-10-11

### Fixed

- Improved responsiveness when adding assistant text after tool calls in long transcripts.
- Fixed `apply_patch` handling of context-free hunks when the target text appears multiple times.
- Fixed `find` filename ranking and sketch scoring with judge endpoints that limit the number of questions per request.
- Fixed `omp gc --apply` leaving temporary session files after an interrupted save.
- Fixed `omp auth-gateway serve` handling of OpenRouter routing variants such as `:floor` and `:nitro`.
- Improved validation errors for `computer` helpers with missing or non-string text arguments by identifying the helper and argument involved.
- Fixed `/tan` forks incorrectly inheriting the parent task's subagent spending while preserving token counts.
- Fixed `omp://` documentation links so they open the corresponding files in source checkouts.
- Fixed bare model IDs in `models.yml` incorrectly resolving to auto-discovered Ollama, llama.cpp, or LM Studio providers.
- Added warnings when configured Ollama, llama.cpp, or LM Studio endpoints cannot be reached, identifying the relevant environment variable.

## [18.9.1] - 2026-10-11

### Added

- Added `supportsThinkingBindingControls` to Bedrock `compat` in `models.yml`, so a Bedrock gateway or region that rejects Claude thinking-binding controls can turn them off ([#15316](https://github.com/can1357/oh-my-pi/pull/15316) by [@harshaygadekar](https://github.com/harshaygadekar))

## [18.9.0] - 2026-10-11

### Added

- Added browser target discovery and control, allowing agents to list the user's available pages and operate an already-open Tern browser block instead of opening a new view.
- Added the `ctx.annotations` extension API for submitting and collecting `/annotate` feedback on text and diffs.
- Added configurable Extra Context Files under `/settings` → Context, allowing custom instruction filenames without editing YAML.
- Added optional composer predictions via `composer.predictions`, which suggest the user's next message as ghost text after each turn and support Tab or Right to accept the suggestion. Predictions use an additional model request and are included in session usage and `/stats`.
- Added structured async job metadata exposing native job status and child-agent identity alongside the job ID.
- Enhanced `tui.autoGraph: smart` with data-aware chart recommendations, including labels, grouping, ordering, shading, reference rows, measure direction, and suitable chart types.
- Added `retry.fallbackOn` to restrict model fallback to quota errors (`usage-limit`) or to non-quota errors (`except-usage-limit`), while retaining `any` as the default.
- Added `omp usage reset` commands to list saved Codex and Claude rate-limit resets and redeem a selected reset from the CLI, scripts, or auth-broker clients.
- Added warnings for saved Codex and Claude resets that are nearing expiry, including affected accounts and redemption targets; interactive sessions also show a one-time conversation warning.
- On macOS, the `computer` tool now keeps the display awake while operating and reports when the screen is locked or asleep.
- Tern browser open results now indicate when a page is not currently visible, helping agents direct users to hidden picture-in-picture or omp-tab views.

### Changed

- Improved `computer.window()` failure messages by listing open windows grouped by application, with the requested application shown first.
- Standalone binary updates and installers now use Stencil's build service with SHA-256 verification; recent updates use substantially smaller verified patches, and `--binary --ref` accepts release tags.
- After an omp upgrade, an unused older browser relay started by omp is automatically replaced on the next browser call so relay fixes take effect without manual shutdown.
- Saved Codex and Claude resets in non-interactive sessions are now automatically redeemed when they are about to expire, unless `autoRedeem: no` is configured.
- Background Claude reset salvage now checks only accounts with eligible usage, reducing unnecessary usage-limit traffic.
- Reasoning provenance is preserved when `/btw` answers are promoted or turns are moved, preventing provider summaries from being sent as model-generated reasoning.

### Fixed

- Fixed unconfigured judge roles incorrectly falling back to a Google Vertex Claude model instead of the configured `tiny`, `smol`, or `default` models.
- Fixed `omp --resume -p` continuing stale todos instead of printing the answer and exiting.
- Fixed `/btw`, IRC, and composer-prediction requests losing the conversation prompt cache on Codex and after thinking-level changes on GPT-6 models.
- Fixed Tern browser operations on `about:blank` and no-op navigations hanging until timeout.
- Fixed SDK and RPC sessions using stale MCP tool lists when servers changed during extension loading.
- Fixed installing plugins from non-GitHub Git URLs and prevented inline credentials from being persisted in plugin metadata or lockfiles.
- Improved recovery from repeated OpenAI Responses request timeouts during productive long-running sessions.
- Fixed JavaScript eval syntax errors lacking source location and a useful code frame.
- Fixed Collab sessions failing to reconnect after network interruptions or device sleep.
- Fixed ACP and browser diagnostics and SSH listings using default paths instead of configured paths.
- Fixed advisors repeatedly returning to models that refused reviewed content; they now remain on the fallback until the conversation changes state.
- Plugin registry discovery warnings are now reported instead of silently ignored.
- Fixed OpenRouter Decisions judge requests through custom provider base URLs returning 404 errors.
- Fixed Codex configuration files being rejected and prevented supported settings from being ignored.
- Fixed secrets appearing in advisor previews when a preview was truncated.
- Restored public compatibility exports required by tools, legacy Pi extensions, and plugins.
- Fixed slow completions ignoring explicitly configured thinking levels, including `:max` and `:off`.
- Fixed session writes failing on Windows FSLogix profile disks.
- Limited persisted eval status history so long-running eval cells do not excessively enlarge session files or slow resume.
- Fixed Codex session prewarming from using a different model or service tier than the resolved session.
- Fixed subagent completion-probe usage disappearing after parking or restarting.
- Fixed Python eval processes hanging while waiting on the kernel control channel.
- Corrected the custom-tool quickstart to use the supported discovery flow and shipped example.
- Fixed browser screenshots providing incorrect coordinate-scaling guidance on high-device-scale displays.
- Fixed browser calls hanging when a tab renderer crashed; they now fail promptly and reload or close the affected tab as appropriate.
- Fixed sessions becoming permanently busy when retry-related session writes failed.
- Fixed collapsed todo lists wasting a row on the hidden-item indicator.
- Fixed concurrent SDK sessions interfering with one another's async jobs and subagent follow-up results.
- Fixed duplicate accessibility-tree output from computer-use eval cells.
- Fixed chained element actions such as `win.ref("e5").click()` throwing errors; element interaction options are now supported and documented.
- Fixed JavaScript and Python `read("artifact://N")` calls returning a capped preview instead of the artifact's selected text.
- Improved guidance for retrieving complete lines when `read`, `eval`, or `bash` output is truncated by the column limit.
- Fixed resumed, switched, and forked sessions losing the prompt cache when Mnemopi or Hindsight auto-recall was enabled.
- Fixed the first prompt losing provider prompt-cache coverage while MCP servers were still starting.
- Fixed coordinate clicks being dropped after password-form submission in omp-launched Chromium.
- Fixed classifier refusals ending fallback chains prematurely when the retry budget was exhausted.
- Fixed reading MCP-advertised `skill://` resources and other MCP resources, including discovery order, loading state, and clean shutdown of stalled servers.
- Fixed smart unexpected-stop detection missing slow judge results, allowing premature stops to recover correctly.
- The `cfg://` settings approval prompt now honors `ask.timeout` rather than always expiring after ten seconds.
- Fixed custom LiteLLM providers not receiving the built-in provider behavior and model/session handling.
- Fixed resumed Cursor sessions losing earlier reasoning after transcript truncation.
- Fixed `computer.window()` failing to find windows by ID or application when many windows were open.
- Fixed `grep` hiding matches that appeared beyond the first 512 bytes of a long line.
- Fixed snapcompaction leaving too little context room after compaction.
- Fixed usage-limited account pools redeeming saved resets for accounts outside the configured pool.

## [18.8.9] - 2026-10-10

### Added

- Added capability-driven extension terminal launches for tmux, Zellij, Herdr, and CMUX, with consolidated multiplexer detection, provider/shell capability feedback, and required POSIX-shell confirmation for shell-input launches; CMUX shell input preserves non-ASCII arguments and pane working directories ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Added `/fork pane|window|tab` to open a fork of the session in a new multiplexer pane or window while this session keeps running; bare `/fork` still forks in place ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Added Orca CLI-based launches for `/fork pane|window|tab` and `ctx.ui.openTerminal()`, with POSIX-shell confirmation; when Orca can only start a tab as a background terminal, the launch reports a warning instead of a visible tab ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).

### Changed

- CLI `--fork` now pairs tool calls the source session left unresolved with an unknown-outcome result, and `/tan` clones report such calls as unknown-outcome instead of aborted; forking a source whose process already exited keeps the process-exit recovery and pending-tool warning ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Table charts (`tui.autoGraph`) now cover before/after tables whose rows are different metrics (time, memory, counts): each row's change is drawn as a factor of its "before" value (`48× less`, `+27%`), and rows written in prose are skipped and named under the chart. A single column of scores like `12/12` is drawn as bars filling toward 100%
- In terminals that speak the Tern Surface Protocol (Tern), the composer's bottom bar shows the git branch and its status beside the model chip when the status line has the `git` segment; it outlasts the other facts as the bar narrows, and clicking it opens `/git` ([#15220](https://github.com/can1357/oh-my-pi/pull/15220) by [@H4vC](https://github.com/H4vC))
- Table charts plot scores like `154/160` as the share of their total instead of the first number, and tables comparing two or three columns across four or more metrics now get a chart: a grid of one small panel per metric

### Fixed

- Fixed table charts failing on a table cell such as `3 constructor` or `2 valueOf calls`

## [18.8.8] - 2026-10-10

### Added

- Added `/jobs kill <id>|all` to cancel a running background job (or every one this session owns) from the command line, even while the agent is busy ([#14160](https://github.com/can1357/oh-my-pi/pull/14160) by [@KanwarGill](https://github.com/KanwarGill))
- Added `omp anonymize [session] [-o dir]` to write a shareable copy of a session and its subagent transcripts: only an explicit allowlist of omp metadata (ids, timestamps, models, usage, built-in tool names and options) is kept; message, thinking, and tool-output text become size-annotated `[redacted …]` markers; tool-call paths become mock paths (`/home/seg3/seg4/src/seg9.ts:10-20`), shell commands keep known programs and flags, other literals such as a grep pattern become `PLACEHOLDER_N`, and extension or MCP payloads are redacted whole, with the same original always mapping to the same token across files ([#15077](https://github.com/can1357/oh-my-pi/pull/15077) by [@H4vC](https://github.com/H4vC))
- Added `/dump anon`, which writes the same anonymized session and subagent JSONL to a zip in the temp directory and copies its path ([#15077](https://github.com/can1357/oh-my-pi/pull/15077) by [@H4vC](https://github.com/H4vC))
- Added message times to `/dump` transcripts (assistant turns also show request duration and time to first token), and live status, last activity, pending tool calls, and the partially streamed turn to `/dump all` files for subagents still running, so a stuck subagent can be diagnosed from the archive ([#15121](https://github.com/can1357/oh-my-pi/pull/15121) by [@H4vC](https://github.com/H4vC))
- Added `contextFiles.extra` to load extra instruction files, such as `AGENTS.local.md`, beside the usual context file ([#15147](https://github.com/can1357/oh-my-pi/pull/15147) by [@Shadorain](https://github.com/Shadorain)).
- `/annotate` opens the note you are writing, a file or typed-prompt source, or (for local diff reviews) the current working-tree file in `$VISUAL` or `$EDITOR` with the external-editor key (Ctrl+G by default); a file source is saved back and its notes follow the edited text ([#15151](https://github.com/can1357/oh-my-pi/pull/15151) by [@Shadorain](https://github.com/Shadorain))

### Changed

- A `/models` compaction limit set past a model's standard context window now runs that model on its extended window instead of being silently clamped; the hub warns (noting long-context pricing) and saves on a second Enter, in the terminal and in Tern, and rejects limits past the model's largest window ([#15048](https://github.com/can1357/oh-my-pi/pull/15048) by [@H4vC](https://github.com/H4vC))
- A token compaction limit set in `/models` (or `compaction.modelThresholds`) is now the base omp scales with its usual policy, as if it were the model's window (85% of it by default for bases above ~109k, or `compaction.thresholdPercent` of it), instead of the exact point. Plain numbers saved since 18.8.5 therefore compact earlier; rewrite one as `"f<tokens>"` (or type `f400k` in the hub) to keep it an exact trigger. The `/models` limit field shows where the model would compact as you type (`compacts at 340K · 85% of 400K base`), the preview's **Compacts at** row says why, and the saved message repeats it ([#15065](https://github.com/can1357/oh-my-pi/pull/15065) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed `/usage` (or clicking the status-line cost) while the usage dashboard was already open stacking a second dashboard on top; it now focuses the open one ([#15145](https://github.com/can1357/oh-my-pi/pull/15145) by [@H4vC](https://github.com/H4vC))
- Fixed the browser tool prompt not documenting `observe()`'s `viewportOnly` and `includeAll` options, or that `open`/`close`/`run` timeouts are seconds clamped to 1–300 while `waitFor*` timeouts are milliseconds ([#15104](https://github.com/can1357/oh-my-pi/pull/15104) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser relay pages opened in the background (`browser.newPage({ background: true })` in `tab.run`) taking over the user's selected tab; they now open unselected once the relay extension is reinstalled ([#15109](https://github.com/can1357/oh-my-pi/pull/15109) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `open` with `app.relay` and a `target` failing with `No page target matched` or `Selected tab is no longer available` when the matching tab was opened a moment earlier outside omp; it now waits briefly for the relay to list the tab ([#15112](https://github.com/can1357/oh-my-pi/pull/15112) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a timed-out `browser.open` holding up the next open of the same browser (apps launched with `app.path` excepted) until its abandoned launch or connect returned; the timeout error now names the step that stalled ([#15117](https://github.com/can1357/oh-my-pi/pull/15117) by [@jinpyo-jeon](https://github.com/jinpyo-jeon) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser tabs crashing mid-load on some pages with a same-site iframe, Google Travel among them, after which every open, screenshot and evaluate on the tab timed out ([#15118](https://github.com/can1357/oh-my-pi/pull/15118) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the custom-tool examples' full-documentation link opening a missing page ([#15076](https://github.com/can1357/oh-my-pi/pull/15076) by [@qingshungLI](https://github.com/qingshungLI))
- Fixed the `/models` compaction limit preview and **Compacts at** row rounding fractional percentages (`12.5%` showed as `13%`) ([#15074](https://github.com/can1357/oh-my-pi/pull/15074) by [@H4vC](https://github.com/H4vC))
- Fixed `/omfg` save, overwrite, and validation prompts in Tern opening as a sheet over the candidate rule; they now sit in the composer slot like `ask`, so the rule stays readable while you choose ([#15058](https://github.com/can1357/oh-my-pi/pull/15058) by [@H4vC](https://github.com/H4vC))
- Fixed hotkeys pressed in Tern while omp is still starting (such as Alt+P for the model selector) being ignored; like in other terminals, they now take effect once startup finishes ([#15120](https://github.com/can1357/oh-my-pi/pull/15120) by [@H4vC](https://github.com/H4vC))
- Fixed a startup extension dialog (select, confirm, input) in Tern not receiving keys until it timed out ([#15122](https://github.com/can1357/oh-my-pi/pull/15122) by [@H4vC](https://github.com/H4vC))
- Fixed auto-compaction overflowing the context window every cycle when `compaction.thresholdTokens` or an `f<tokens>` model limit is at or past a window the provider caps lower (such as Factory's 196K Kimi K3); it now compacts at the window less the reserve, and `/models` shows the trigger as capped ([#15146](https://github.com/can1357/oh-my-pi/pull/15146) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resumed xAI, Factory Droid and OpenAI sessions forgetting earlier reasoning on their first request, while a retry after a stale Responses item error still rebuilds history ([#15148](https://github.com/can1357/oh-my-pi/pull/15148) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the startup default ignoring the model a provider's discovery names as the account's default: with no model chosen, Devin Pro now starts on SWE-2 at High instead of SWE-1.6 ([#15115](https://github.com/can1357/oh-my-pi/pull/15115) by [@will-bogusz](https://github.com/will-bogusz))

## [18.8.7] - 2026-10-09

### Added

- Added automated release binary publication to build.stencil.so
- Added OSC 7501 program status reporting: terminals and agent inboxes that support it now show whether omp is working, waiting on your answer or approval (with the question), done, or failed (with the error), without parsing the window title. Turn it off with `terminal.programStatus`.
- Added title cards (icon and short code) to `/rename`: the title model picks one for a title you type, or for a generated title when the session has no card yet; `title.icons: boring` keeps renamed titles plain.
- Grammars for less common languages (Kotlin, Swift, Ruby, PHP, Haskell, Verilog, and others) are now downloaded on first use for code summaries, block context, `ast_grep`, `ast_edit`, and TTSR rules; offline, files in those languages are skipped with a note instead of failing. `PI_GRAMMARS_URL` overrides the download location.
- Added `bash.gitGuard` (default off) for checkouts shared by concurrent agents: the bash tool refuses `git stash`, `git reset --hard` or to another commit, and `git checkout`/`switch`/`restore` that would overwrite working-tree files unless a merge or rebase conflict is being resolved; unstaging stays allowed, and commands are judged as they actually run, including inside substitutions, functions, and after `cd`.

### Changed

- Updated `write` tool error message to mention local:// scratch support
- Web search now tells the agent about its X post operators (`site:x.com`, `from:<handle>`) when you are logged in to xAI, so questions about reactions on X reach X search.
- Reduced memory retained after merging unchanged discovered and cached models ([#14252](https://github.com/can1357/oh-my-pi/pull/14252) by [@iliaal](https://github.com/iliaal)).
- The default `smol` model now prefers Claude Haiku 5.5 when it is available.
- Automatic session titles now start when the agent's reply begins rather than when you submit, so a slow-thinking first reply gets a card title (icon and code) instead of a plain fallback title.
- `read file.jsonl?q=…` keeps the other lines' results when a line before the last fails and shows jq's error ahead of them, instead of failing the read; anything else the query wrote to stderr, such as `debug` output, now leads the result too ([#14659](https://github.com/can1357/oh-my-pi/pull/14659) by [@will-bogusz](https://github.com/will-bogusz))
- Title card icons now picture each session's specific subject instead of a generic bug, flask, speedometer, gear, or terminal, or the project's language logo, so sessions in the same project are easier to tell apart.
- Agents whose tool list omits `write` but still get it to run `xd://` tools can now also write `local://` files (reports, notes) outside plan mode; working-tree writes stay blocked.
- Added `worktree.onStart` and `worktree.onExit` settings to start each session in its own worktree and clean it up on exit ([#14908](https://github.com/can1357/oh-my-pi/pull/14908) by [@gitpushoriginmaster](https://github.com/gitpushoriginmaster))
- Added `speech.speed` and `tts.localSpeed` settings (0.5–2.5, default 1) to speed up or slow down local Kokoro speech for live vocalization and the `tts` tool / `omp say`, plus an `omp say --speed` flag; ACP voice clients find both settings and their presets in `speech.models.list` ([#5868](https://github.com/can1357/oh-my-pi/issues/5868))
- `omp update` and the startup update notice leave an omp installed by another app (Tern) to that app instead of replacing its files.
- The startup update notice no longer appears when omp runs from a source checkout.

### Fixed

- Reduced memory growth after one-shot side requests without interrupting ongoing conversations ([#14334](https://github.com/can1357/oh-my-pi/pull/14334) by [@iliaal](https://github.com/iliaal)).
- Fixed sessions staying untitled when you interrupted the first reply to send a queued steer message.
- Fixed browser downloads saving into another tab's `downloads` folder, and `tab.waitForDownload()` saving into the system Downloads folder once another tab closed; each tab in a Chromium omp launched or spawned now saves into its own, iframe downloads included. In those browsers a download no tab tracks (started by a page omp did not open, or finishing after its tab closed) now keeps Chromium's GUID file name instead of its suggested name; connected and relay browsers keep real file names ([#14544](https://github.com/can1357/oh-my-pi/pull/14544) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser calls in relay mode failing with "The browser relay … is out of date" after an omp upgrade until the old relay was killed by hand; omp now restarts a relay it started itself under an older version ([#14416](https://github.com/can1357/oh-my-pi/pull/14416) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/rename` without a title dropping the session's title card (icon and short code) ([#14980](https://github.com/can1357/oh-my-pi/issues/14980))
- Fixed title cards showing the emoji instead of the Nerd Font icon when the model misremembered the icon's name: dashes for underscores (`nf-md-text-box`), the wrong icon set (`nf-md-spinner` for `nf-fa-spinner`), or reordered, missing, or extra words (`nf-md-test` for `nf-md-test_tube`).
- Fixed `omp update` ignoring the `update.channel` setting: canary users were checked against stable releases, and `--canary`/`--stable` were never remembered.
- Fixed interrupting a reply to send a queued steer message briefly showing omp as idle (title, progress, working indicator) before the steer ran; RPC and SDK clients also no longer see a final `agent_end` for that interrupt.
- Fixed browser tab recordings and video frame/contact-sheet extraction creating `omp-browser-recording-*` and `omp-video-*` scratch directories in your working directory instead of the system temp directory.
- Fixed edit snapshots retaining excess history when metadata or displayed-line provenance grows; the 64 MiB snapshot budget now counts UTF-8 bytes, so CJK- and emoji-heavy files keep fewer versions ([#14975](https://github.com/can1357/oh-my-pi/pull/14975) by [@iliaal](https://github.com/iliaal)).

## [18.8.6] - 2026-10-08

### Added

- Added per-session Git worktree support with `worktree.onStart` and `worktree.onExit` settings to create an isolated worktree for each session and clean it up when the session ends.
- Expanded xAI web search with X post search, including X-only and author-specific queries, author exclusions, date and recency filters, and automatic xAI routing when credentials are available.
- Added xAI-powered reading of X posts, threads and replies, profiles, searches, and hashtags when logged in, replacing the unavailable Nitter mirrors.

### Changed

- Web search now prefers an authenticated `xai-oauth` login over an `xai` API key when both are available, unless `modelProviderOrder` specifies a different order.

### Fixed

- Fixed judge-gated features continuing to use a stale model chain after switching judge roles.
- Improved Anthropic prompt-cache reuse when pruning tool results from long conversations.
- Fixed resumed Claude sessions losing earlier thinking context and prompt-cache reuse when extensions or MCP tools were registered before the first message.
- Fixed subagent advisors configured with `@advisor` using the built-in `slow` model instead of the configured advisor role.
- Fixed the `/switch` command and alternate model picker crashing when stored model speed statistics contained an unnamed model.
- Fixed `lsp` and `generate_image` attempting to read FIFO, terminal, or unbounded device paths, which could hang or exhaust memory.
- Fixed aside messages from extensions being blocked behind a running wait operation.
- Fixed extensions importing `@oh-my-pi/pi-tui/native/*` failing to load in compiled `omp` binaries.
- Fixed raw token markers appearing instead of Nerd Font icons in Anthropic idle recaps, `/btw` and `/omfg` replies, and streaming previews.
- Fixed sessions moved with `/wt` disappearing from resume lists; sessions in Git worktrees now remain discoverable and can be resumed or relocated if their worktree was removed.
- Fixed live config reload ignoring edits made during startup or right after a config symlink was retargeted, until the next unrelated edit.

## [18.8.5] - 2026-10-08

### Added

- Added per-model auto-compaction points: the `/models` preview shows where each model compacts, and in the Roles view `k` (or the **Compaction limit** button) sets it for the selected role's or fallback's model (`90000`, `90k`, `1M`, `80%`; empty resets). Also configurable as `compaction.modelThresholds` with `provider/model-id` or `provider/*` keys ([#14952](https://github.com/can1357/oh-my-pi/pull/14952) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed `omp usage` reporting an account exactly at its reserve (e.g. 30% left with a 30% reserve) as eligible instead of inside reserve ([#14765](https://github.com/can1357/oh-my-pi/pull/14765) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the todo reminder pushing the agent to keep working after it offered options and asked the user to choose ([#14800](https://github.com/can1357/oh-my-pi/pull/14800) by [@mrmans0n](https://github.com/mrmans0n))
- Fixed the todo reminder telling the model to keep working right after it asked the user a bolded or italicised question ([#12051](https://github.com/can1357/oh-my-pi/issues/12051), [#14353](https://github.com/can1357/oh-my-pi/pull/14353) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed short model selectors such as `p/a:max` or `a:max` dropping their explicit thinking level when a role was reassigned or used for image questions; a model whose ID literally ends in `:max` or `:auto` is still treated as that model ([#14554](https://github.com/can1357/oh-my-pi/pull/14554) by [@xiangnan0811](https://github.com/xiangnan0811))
- Fixed starting a subagent switching the parent session's later language servers from shared to private ([#14628](https://github.com/can1357/oh-my-pi/pull/14628) by [@jorgoose](https://github.com/jorgoose))
- Fixed a finishing subagent cancelling local tiny-model requests (titles, task labels, judgments) still running for the parent or other subagents ([#14629](https://github.com/can1357/oh-my-pi/pull/14629) by [@jorgoose](https://github.com/jorgoose))
- Fixed rust-analyzer on Windows not running through a running lspmux server, as it already did on Linux and macOS ([#14630](https://github.com/can1357/oh-my-pi/pull/14630) by [@jorgoose](https://github.com/jorgoose))
- Fixed a malformed or unreadable project `plugin-overrides.json` being ignored silently, which re-enabled project-disabled plugins without a trace; omp now logs a warning naming the file ([#14518](https://github.com/can1357/oh-my-pi/issues/14518), [#14573](https://github.com/can1357/oh-my-pi/pull/14573) by [@oleg494](https://github.com/oleg494))
- Fixed Claude Opus 5.5 and Sonnet 5.5 disappearing with mixed-access Google Antigravity accounts; models now route to accounts that serve them, and revoked accounts no longer block catalog refresh ([#14924](https://github.com/can1357/oh-my-pi/issues/14924)).
- Fixed clipboard-pasted image chips opening a nonexistent file instead of the image, including after `/move` ([#14927](https://github.com/can1357/oh-my-pi/issues/14927)).
- Fixed clipboard-pasted image chips opening the auto-resized copy sent to the model instead of the image as pasted ([#14929](https://github.com/can1357/oh-my-pi/pull/14929))
- Fixed `omp token <provider> --account N --force-refresh` printing the stored token unchanged while it was still valid; it now re-mints that account. Security scans pinned to one account, including Codex Security cloud requests, refresh it after a 401 and may reuse a still-usable token minted in the previous five minutes, as `omp auth-broker serve` now also may for its clients' 401 recovery ([#14752](https://github.com/can1357/oh-my-pi/pull/14752) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed revived subagents moving to the parent's automatically chosen account and re-writing their whole prompt cache instead of staying on the account that served their earlier turns; a parent's explicit `/session pin` still moves them ([#14749](https://github.com/can1357/oh-my-pi/pull/14749) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a fallback chain switching back to a usage-limited primary model every 30 minutes, failing a request each time, when the provider's usage report showed a later reset; the session now stays on the fallback until that reset ([#14757](https://github.com/can1357/oh-my-pi/pull/14757) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/usage`, the status line usage segment and `/logout` treating every Google Antigravity account (and every Codex Team seat in one workspace) as the session's account, and `omp usage` not listing such an account when its usage fetch failed ([#14900](https://github.com/can1357/oh-my-pi/pull/14900) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Tern showing an agent as finished when automatic context maintenance ends partway through a turn; omp now keeps reporting the turn's working state until the turn actually ends ([#14917](https://github.com/can1357/oh-my-pi/pull/14917) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed the terminal title and Tern busy state staying in the working state after an interrupt cancels a scheduled retry or continuation before it starts ([#14917](https://github.com/can1357/oh-my-pi/pull/14917) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed Anthropic web search through a custom `anthropic-messages` provider sending a plain API-key request even though the provider's conversations use Claude Code request shaping; search now honors the model's `isOAuth` like the main conversation, so keys that only work with that shaping no longer fail with HTTP 429 `rate_limit_error` ([#14919](https://github.com/can1357/oh-my-pi/pull/14919) by [@farnoy](https://github.com/farnoy))
- Fixed Anthropic web search spreading the model's configured headers under its own without the main conversation's case-insensitive merge and enforced-header filtering, so a configured `authorization` header could replace the credential or join it comma-separated on the wire ([#14919](https://github.com/can1357/oh-my-pi/pull/14919) by [@farnoy](https://github.com/farnoy))

### Removed

- Removed the `PI_SUBPROCESS_CMD` environment variable; subagents run in-process and never read it ([#14632](https://github.com/can1357/oh-my-pi/pull/14632) by [@jorgoose](https://github.com/jorgoose))

## [18.8.4] - 2026-10-08

### Changed

- Agent Hub keeps existing agents in place while open; new agents appear first in the flat roster or within their tree sibling group ([#13066](https://github.com/can1357/oh-my-pi/pull/13066) by [@kmccleary3301](https://github.com/kmccleary3301))

### Fixed

- Fixed `omp auth-broker serve` logging every client as `unknown` (or as whatever a caller put in `X-Forwarded-For`); it now logs the socket address, with `--trust-proxy-headers` for brokers behind a reverse proxy ([#14762](https://github.com/can1357/oh-my-pi/pull/14762) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed relative file links in Tern assistant replies opening against the folder omp was started in after `/wt` or `/move`; they now open the file in the session's working directory ([#14879](https://github.com/can1357/oh-my-pi/pull/14879) by [@H4vC](https://github.com/H4vC))
- Fixed the BTW history, git shortcuts, and autoresearch sheets in Tern having no Close button, and the plan review sheet having no Cancel button ([#14894](https://github.com/can1357/oh-my-pi/pull/14894) by [@H4vC](https://github.com/H4vC))
- Fixed the agent transcript viewer and `/annotate` review in Tern having no clickable way out; both now show a clickable `esc` at the top right ([#14894](https://github.com/can1357/oh-my-pi/pull/14894) by [@H4vC](https://github.com/H4vC))
- Fixed the `/move` folder picker in Tern having only key hints; Accept (Tab), Cancel (Esc) and Confirm (Enter) are now clickable buttons ([#14894](https://github.com/can1357/oh-my-pi/pull/14894) by [@H4vC](https://github.com/H4vC))
- Fixed `omp usage` listing a second "7 days … not reported" row for a Codex account that reports only a weekly window, and misaligning its rows against accounts that report a 5-hour window too ([#14760](https://github.com/can1357/oh-my-pi/pull/14760) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp auth-gateway serve` showing the usage and credential health of providers listed in `disabledProviders`, account emails included, on `/v1/usage` and `/v1/credentials/check` ([#14755](https://github.com/can1357/oh-my-pi/pull/14755) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp usage --history` on auth-broker clients always reporting no recorded history; it now reads the broker host's history, as `omp usage clients` already does ([#14758](https://github.com/can1357/oh-my-pi/pull/14758) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp usage --history` and `omp usage clients` dying with a stack dump when the auth broker is unreachable or lacks the endpoint; they now print a one-line error and exit nonzero
- Fixed `omp usage --history` showing two Codex accounts that share an email under the same name; they now carry the same qualifier as `omp usage` ([#14767](https://github.com/can1357/oh-my-pi/pull/14767) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `--model`, `/model` and `/switch` with a bare id that several logged-in providers carry ignoring `modelProviderOrder` and recent use; they now pick the same provider as `modelRoles`, and `omp bench`, compress, cleanse and the stdio auth gateway follow the same ranking ([#14517](https://github.com/can1357/oh-my-pi/pull/14517) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp usage --provider <id>` blaming a missing usage endpoint when no credentials are stored for that provider, and `omp usage invalidate --provider <id>` reporting success for it; both now list the providers that have credentials ([#14763](https://github.com/can1357/oh-my-pi/pull/14763) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp usage` labelling an exhausted account "inside reserve" on its account-policy line; it now says "exhausted" ([#14764](https://github.com/can1357/oh-my-pi/pull/14764) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/new` keeping plan mode (and its plan-role model) or goal mode active in the new session ([#14653](https://github.com/can1357/oh-my-pi/issues/14653))
- Fixed parallel first bash calls each spawning an rc-sourcing shell ([#14680](https://github.com/can1357/oh-my-pi/pull/14680) by [@H4vC](https://github.com/H4vC))
- Fixed the todo list's auto-clear never firing while subagents were streaming progress ([#14692](https://github.com/can1357/oh-my-pi/pull/14692) by [@H4vC](https://github.com/H4vC))
- Fixed memory growth while ACP client-terminal commands run ([#14680](https://github.com/can1357/oh-my-pi/pull/14680) by [@H4vC](https://github.com/H4vC))
- Fixed ephemeral side-channel replies (idle recap, completion probe, `runEphemeralTurn`) truncating in quadratic time ([#14695](https://github.com/can1357/oh-my-pi/pull/14695) by [@H4vC](https://github.com/H4vC))
- Sped up `omp compress` by tokenizing each draft once per round ([#14702](https://github.com/can1357/oh-my-pi/pull/14702) by [@H4vC](https://github.com/H4vC))
- Fixed the agent slowing down while streaming long eval cells ([#14704](https://github.com/can1357/oh-my-pi/pull/14704) by [@H4vC](https://github.com/H4vC))
- Fixed quadratic slowdown reading large Python kernel output (big reprs, base64 images) ([#14704](https://github.com/can1357/oh-my-pi/pull/14704) by [@H4vC](https://github.com/H4vC))
- Sped up TUI repaints of live stream and `/record` rows ([#14705](https://github.com/can1357/oh-my-pi/pull/14705) by [@H4vC](https://github.com/H4vC))
- Fixed quadratic slowdown in `omp cleanse` on large tsc/clippy/golangci output ([#14706](https://github.com/can1357/oh-my-pi/pull/14706) by [@H4vC](https://github.com/H4vC))
- Fixed documents served as `application/octet-stream` being downloaded twice ([#14708](https://github.com/can1357/oh-my-pi/pull/14708) by [@H4vC](https://github.com/H4vC))
- Fixed collab TUI guests rebuilding the transcript per token ([#14715](https://github.com/can1357/oh-my-pi/pull/14715) by [@H4vC](https://github.com/H4vC))

## [18.8.3] - 2026-10-07

### Fixed

- Fixed repeat opens of the model picker, model hub, or agents views stacking duplicates; the open one is brought forward instead ([#14846](https://github.com/can1357/oh-my-pi/pull/14846) by [@H4vC](https://github.com/H4vC))

## [18.8.2] - 2026-10-07

### Fixed

- Fixed long Anthropic sessions with repeated tool screenshots exceeding the request-size limit; live images are now trimmed by bytes, recoverable 413s may compact older history, and terminal subagent failures reach the parent ([#14453](https://github.com/can1357/oh-my-pi/issues/14453)).
- Fixed Tern browser tabs opened with a `url` returning before the page loaded, which made the first `observe()` or `title()` read the blank page.

### Removed

- Removed per-call `model` overrides from `task`, eval `agent()`, and `workpool()`; subagents use configured agent models and settings.

## [18.8.1] - 2026-10-07

### Added

- Added account pools for task agents, allowing an agent and its related work—including advisors, title generation, subagents, and resumed sessions—to use only specified OAuth accounts and fail rather than fall back to another account or an API key.
- Added `omp usage accounts` to list OAuth account provider and identity keys without exposing tokens, making account-pool configuration easier.

### Changed

- Generated session titles now include their card icon and short code, so the `/resume` picker and session listings show this context; `title.icons` applies to newly generated titles.
- Symlinked routing configurations now reload when an intermediate file or profile-directory link is replaced, without requiring a session restart.

### Fixed

- Improved Tern `ask` questions so the question no longer obscures the transcript and can be answered while reviewing and scrolling through the relevant context.
- Added warnings for unrecognized `compat` keys in `models.yml` while continuing to load the configuration; warnings identify the file and key path.
- Fixed `/new` so new sessions reset plan and goal modes, todo state, and related planning configuration instead of carrying stale state forward; fresh prewalk behavior is also restored after handoffs, cancellations, or automatic recovery.
- Fixed OAuth alias login and logout flows so they refresh the underlying provider's models, report authentication state correctly, and list and remove the accounts associated with that provider.
- Fixed model speed statistics so throughput from non-default OpenAI or Codex service tiers is kept separate and displayed for the tier used by the session.
- Fixed stale model catalogs remaining in memory after provider or catalog refreshes.
- Fixed `write` and `edit` from hanging or exhausting memory when given FIFOs, terminals, device files, or other non-regular targets; unsupported targets are now rejected safely.
- Fixed long conversations from losing user and tool-result images when the conversation also contained assistant-generated images.
- Fixed `local://` session paths from escaping their intended storage directory when given `.` or `..` session identifiers.
- Fixed `omp gc --archive --apply` from leaving orphaned session-title records behind.
- Fixed `/retry` after an interrupted reopened `ask` prompt when an extension had registered a context handler.
- Fixed browser relay sessions from missing cross-origin iframe content that loaded before the tab was opened.
- Fixed browser clicks on invisible native radio and checkbox inputs, including controls commonly used by GOV.UK forms.
- Fixed `/model` so selecting the model already assigned to a project's default role still switches to that model correctly.
- Fixed `wait` and background task state when a completion has already been consumed elsewhere, preventing premature interruption and incorrect idle detection.
- Fixed repeated coding-plan fallback confirmations after declining a fallback in cases involving changing thinking settings, unavailable quota data, or account recovery.
- Fixed Python evaluation when the shared runner temporary directory was created by another user.
- Added RPC support for completing multi-select `ask` questions without relying on TUI keyboard navigation.
- Corrected tool behavior and configuration documentation for `read`, background `bash`, Python evaluation, replace editing, goal removal, and `advisor.immuneTurns`.
- Fixed custom glob backends from hanging indefinitely; scans now respect the tool deadline and report incomplete results when necessary.
- Fixed `--resume <path>` from silently creating a new session for a missing path; it now reports the missing path, consistent with `--fork <path>` and `--resume <id>`.

## [18.8.0] - 2026-10-07

### Added

- Write-tool previews now render as files stream: SVG files appear as images, and Mermaid files (`.mmd` and `.mermaid`) appear as diagrams. Tern also previews supported 3D model formats (`.obj`, `.ply`, `.wrl`, `.x3dv`, `.stl`, `.gltf`, and `.usda`) and renders SVG writes as SVG figures.
- Added the `title.icons` setting to show session title cards with a Nerd Font glyph and emoji fallback (`nf+emoji`, default), always the emoji (`emoji`), or as plain titles (`boring`).
- Added the `title.generator` setting to name sessions from a fork of the reply (`fork`, default) or with the title model only (`tiny`).

### Changed

- Session titles are generated using the session's model when possible, with a fallback to the lightweight title model; `TITLE_SYSTEM.md` continues to override the title prompt.
- Session titles now include a card index, icon, and short code, with appropriate Nerd Font rendering in Tern panes.
- When Nerd Font symbols are unavailable, session titling requests only an emoji.
- Subagent completion indicators now advance to 99% when the subagent submits its result.
- In Tern panes, headed and headless browser opens are shown in Tern picture-in-picture by default; set `app.tern: false`, `browser.tern`, or `PI_BROWSER_TERN=0` to open Chromium instead.
- In Tern panes, `/fork` opens the fork in a neighboring pane while preserving the original session.
- Tern's empty composer now shows the session title, or “What are we cooking?” when no title is available.
- Tern todo cards now display their checklist by default and can be collapsed by clicking the card header.
- Improved performance across browser extraction, web and document fetching, file tools, search, session handling, LSP/DAP, MCP, subagents, SSH file operations, image processing, voice and dictation, collaboration, and large-output or large-file workflows.
- Prompt history search now updates shortly after typing stops while Enter and mouse selections use the latest query.
- Improved responsiveness and reduced resource usage for long sessions, large files and documents, streaming evaluations, terminal graphics, live voice calls, and other high-volume workflows.
- Hosts that are not supported Mastodon, Lemmy, or Discourse instances are no longer repeatedly probed for those services, improving URL-fetch performance.

### Fixed

- Fixed a message sent while an earlier title request was still running never getting its own try at naming the session when that request came back empty.
- Fixed `/new` incorrectly carrying plan mode, its plan-specific model, or goal mode into the new session.
- Fixed todo lists failing to auto-clear while subagents streamed progress.
- Fixed memory growth during ACP client-terminal commands.
- Fixed freezes after large pastes containing unclosed tags.
- Fixed slowdowns when processing long evaluation output, large Python kernel results, compiler/linter output, and ephemeral side-channel replies.
- Fixed documents served as `application/octet-stream` being downloaded twice.
- Fixed collaboration guests rebuilding the transcript excessively during streaming.

## [18.7.0] - 2026-10-06

### Added

- Added last-chance consumption of eligible banked Codex and Claude resets expiring within five minutes when auto-redeem is enabled, even with low usage or reserved credits.
- Added inline rendering of agent-generated SVG diagrams, charts, and mockups, with theme-aware colors and a `tui.renderSvg` setting to disable it.
- Added automatic chart generation for numeric tables, configurable with `tui.autoGraph` (`always`, `smart`, or `off`). The agent now chooses suitable visual formats—including charts, Mermaid, SVG, tables, or prose—based on the content. Charts and this guidance apply to the main TUI session only, not to subagents, print, RPC, or ACP.
- Added first-class JSON and JSONL querying to the `read` tool with `?q=<jq-filter>`, including in-process filtering, raw or compact output, and offset/limit pagination for efficient large-file access.
- Added `/prewalk off` to cancel a pending model handoff without changing the active model, saved prewalk setting, or continuation history.
- Added logout support to RPC clients through `get_logout_accounts` and `logout`, with matching methods in the TypeScript, Python, Go, and Rust SDKs.
- Added custom model-kind declarations for providers and extensions, allowing image, speech, embedding, judge, and other supported model roles to be registered and routed correctly.
- Added working-directory reporting for Tern terminal sessions so the native composer bar can display the current folder.

### Changed

- Improved JSON and JSONL query streaming and pagination to reduce resource usage, support partial results, and provide clearer continuation between result pages.
- Clarified the `read` tool documentation with complete examples for requesting line ranges.

### Fixed

- Fixed model-preset tests failing when provider credentials are configured in the environment.
- Fixed unauthenticated Macs auto-selecting the on-device Apple model when the default prompt exceeds its context window; Apple remains selectable explicitly.
- Fixed replay and compaction tests failing after bundled model roster changes.
- Fixed standalone builds failing when the native addon archive could not be resolved.
- Fixed JSON query parsing and parameter decoding for filters beginning with hyphens and other encoded query values.
- Fixed task execution after settings could not be saved; subagents now use the current in-memory settings while the save failure is reported as a warning.
- Fixed prewalk and model-recovery state across `/new`, handoffs, cancellations, and automatic recovery.
- Fixed login, logout, model refresh, and provider-status reporting for aliased providers such as `openai-codex-device`.
- Fixed model speed statistics mixing fast service-tier results into standard-tier averages; `/models` now reports the applicable tier separately.
- Fixed the `write` and `edit` tools hanging or consuming excessive resources when given FIFOs, terminals, device files, or other non-regular targets; unsupported targets are now rejected safely.
- Fixed long conversations losing user or tool-result images because assistant-generated images were counted against provider image limits.
- Fixed local session paths for special session IDs such as `.` and `..` so they cannot escape the intended storage directory.
- Fixed `omp gc --archive --apply` leaving orphaned session-title records behind.
- Fixed `/retry` after an interrupted process exit while an extension-driven prompt was reopening.
- Fixed browser relay sessions failing to discover or interact with cross-origin iframe content that loaded before the tab was opened.
- Fixed browser clicks on visually styled radios and checkboxes whose underlying inputs are hidden.
- Fixed `/model` failing to switch when selecting the model already assigned to a project's default role.
- Fixed `wait` returning early when a background completion had already been consumed by another operation.
- Fixed symlinked routing configurations failing to reload after their target links were replaced.
- Fixed repeated coding-plan fallback confirmations in cases involving changing thinking settings, unavailable quota information, or account recovery.
- Fixed Python evaluation failing when a shared runner temporary directory was created by another user.
- Fixed RPC clients being unable to complete multi-select questions in multi-question `ask` prompts.
- Corrected inaccurate tool and setting descriptions, including `read` ranges, background `bash` behavior, Python evaluation capabilities, edit replacement guidance, goal removal behavior, and `advisor.immuneTurns`.
- Fixed custom glob backends hanging indefinitely; scans now honor tool deadlines and cancellation.
- Fixed `--resume <path>` silently creating a new session when the specified path did not exist; it now reports the missing path.
- Fixed `/settings` opening duplicate menus when invoked while the settings menu was already open.
- Fixed native Git operations resolving repositories incorrectly when run through symbolic links.

## [18.6.3] - 2026-10-06

### Breaking Changes

- `createAgentSession` now throws `Could not restore model <provider/id>` when a resumed session's saved models cannot be restored, and `AgentSession.switchSession` throws it, keeping the current session, when it opens such a session; both still fall back with a warning when `hasUI` is set and `retry.modelFallback` is on, and hosts that cannot show that warning can opt out with `allowSessionModelFallback: false` ([#13689](https://github.com/can1357/oh-my-pi/pull/13689) by [@alphastorm](https://github.com/alphastorm)).

### Added

- Added an agents HUD pill counting running subagents, opening the agent hub on click
- In Tern the thinking level shows as the composer model chip's icon instead of a separate chip, still cycling on click, while `statusLine.compactThinkingLevel` (Compact Thinking Level, on by default) is on
- Added `computer.zoom()` and window-local `zoom()` in JavaScript and Python Eval, with native-detail region captures that preserve full-screenshot click coordinates.
- Added window menus, combined `observe()`, native application discovery/launch, live display handles, bounded input holds, human-approved task control, and macOS Space helpers in both Eval languages.
- RPC `open_session` and `switch_session` accept an optional `provider`/`modelId` pair that binds the session to that model instead of its saved one, as `--model` does at startup; `RpcClient.openSession()`/`switchSession()` and the Python client's `open_session()`/`switch_session()` take it too ([#13689](https://github.com/can1357/oh-my-pi/pull/13689) by [@alphastorm](https://github.com/alphastorm))
- Added `compat.statefulResponses` to `models.yml`, so a provider or model can opt into or out of stored Responses chaining without the process-wide `PI_OPENAI_STATEFUL` ([#13686](https://github.com/can1357/oh-my-pi/pull/13686) by [@alphastorm](https://github.com/alphastorm)).
- Added the `app.stt.pushToTalk` keybinding, defaulting to `Space`, so push-to-talk can be remapped or disabled independently from speech-to-text and `app.stt.toggle` ([#6592](https://github.com/can1357/oh-my-pi/pull/6592) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Added an `expandThinkingBlocks` setting that keeps finished thinking blocks expanded in Tern instead of collapsing them at turn end ([#14519](https://github.com/can1357/oh-my-pi/pull/14519) by [@H4vC](https://github.com/H4vC))
- RPC clients can show and toggle `/slow`: `get_state` reports `slowModeSupported`, `slowModeEnabled`, and a provider-neutral `usageLimit` (wrap-up or low-priority stage, with reset times for the client's timezone), and the new `set_slow_mode` command turns it on or off; the TypeScript client and the generated Python, Go, and Rust SDKs gain a matching `setSlowMode`/`set_slow_mode`/`SetSlowMode` method ([#14153](https://github.com/can1357/oh-my-pi/pull/14153) by [@andrebrait](https://github.com/andrebrait))
- RPC clients can now stop a turn the way Esc does in the TUI with `abort_and_restore_queue`: queued steering and follow-up messages are taken back and returned for the editor instead of running in a new turn after the abort ([#14179](https://github.com/can1357/oh-my-pi/pull/14179) by [@andrebrait](https://github.com/andrebrait))
- RPC `remove_queued_message` now returns the removed message's images, so clients can put an edited queued message back in the editor with its attachments ([#14179](https://github.com/can1357/oh-my-pi/pull/14179) by [@andrebrait](https://github.com/andrebrait))
- Added `/btw` side questions for RPC hosts: `btw` asks one (or a follow-up in an earlier topic) while the main turn keeps running, the answer streams as `btw_delta` / `btw_record` frames, `btw_cancel` stops it, and `get_btw_history` lists the session's BTW history shared with the TUI ([#14110](https://github.com/can1357/oh-my-pi/pull/14110) by [@andrebrait](https://github.com/andrebrait))
- Added the `providers.muse-code.storeResponses` setting (off by default; `PI_MUSE_STORE_RESPONSES` overrides it) to store Muse Code results on Meta's servers, so a turn whose connection drops is recovered instead of re-run ([#14534](https://github.com/can1357/oh-my-pi/pull/14534) by [@abilliontokens](https://github.com/abilliontokens)).

### Changed

- In Tern the spinner, elapsed time and intent share one activity line with the todo, which stays in place between turns, and the tok/s readout moves into the composer bar after the thinking level
- Computer-use desktop captures now default to the focused window's monitor, with primary-monitor fallback; `computer.display: all` remains available explicitly.
- Computer-use guidance selects AX for semantic controls and screenshots for custom-drawn surfaces, with grouped actions and explicit state verification.
- Bash commands that print binary or other non-UTF-8 output no longer stall while their output is decoded ([#14454](https://github.com/can1357/oh-my-pi/pull/14454) by [@H4vC](https://github.com/H4vC))
- Edit previews stay responsive while long edits stream, and `read` parses large files for block context off the main thread ([#14520](https://github.com/can1357/oh-my-pi/pull/14520) by [@H4vC](https://github.com/H4vC))
- While a `sloppy`-mode edit streams, its preview no longer guesses an edit for a `*** Find` whose `*** Replace` has not arrived yet; the preview of an earlier file section that ends in a bare `*** Find` still matches what will be applied ([#14520](https://github.com/can1357/oh-my-pi/pull/14520) by [@H4vC](https://github.com/H4vC))
- `@` file mentions autocomplete faster in large repositories ([#14454](https://github.com/can1357/oh-my-pi/pull/14454) by [@H4vC](https://github.com/H4vC))
- Large mermaid flowcharts and state diagrams render much faster while a response streams ([#14454](https://github.com/can1357/oh-my-pi/pull/14454) by [@H4vC](https://github.com/H4vC))
- Diff hunk headers now name the enclosing function the way git does: the nearest earlier line starting with a letter, `_` or `$`, cut to 80 bytes; `#`-prefixed and indented lines are no longer picked ([#14521](https://github.com/can1357/oh-my-pi/pull/14521) by [@H4vC](https://github.com/H4vC))
- Made browser `tab.observe()` much faster on element-heavy pages, especially over the relay: listed elements are resolved to handles only when `tab.id(n)` uses them ([#14431](https://github.com/can1357/oh-my-pi/pull/14431) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Fixed Tern tooltips naming keys with Nerd Font icons Tern's UI font lacks (a box after "Thinking effort"); they show keycaps (`⇧⇥`) whatever the symbol preset
- Fixed `/new`, session switches, and Esc aborts hanging for up to 30 seconds while an extension's `message_end` hook was still running; they now wait only for end-of-turn maintenance.
- Fixed Tern's per-turn usage row showing a 24-hour time while the user message above it showed a 12-hour time; both now follow the terminal's clock ([#14565](https://github.com/can1357/oh-my-pi/pull/14565) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed Tern's agents pill missing while a finished subagent runs again after an IRC message woke or revived it; it now counts running agents as the status-line badge does
- Fixed browser `tab.goto`, `back`, `forward` and `reload` timing out on pages whose ad, chat or other iframe never finishes loading, although the page itself had loaded ([#14421](https://github.com/can1357/oh-my-pi/pull/14421) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the token count after a snapcompact compaction (divider and RPC result) disagreeing with the context count right after it ([#14291](https://github.com/can1357/oh-my-pi/pull/14291) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed snapcompact archives stopping at 17 frames on models that read 1568px frames (OpenAI, Codex, and Claude before Opus 4.7); they now keep 26 under the same 3 MB image payload cap, and an archive whose frames run heavier than estimated is re-rendered with fewer frames instead of being rejected ([#14277](https://github.com/can1357/oh-my-pi/pull/14277) by [@will-bogusz](https://github.com/will-bogusz)).
- Preserved original-detail image pixels through both Eval runtimes instead of resizing screenshots again and requiring model-side coordinate conversion.
- Retired queued and in-flight native input on computer-run cancellation and teardown, including unawaited operations, without canceling later runs.
- Fixed the `/usage` sheet in Tern missing the Close button the other report sheets have ([#14455](https://github.com/can1357/oh-my-pi/pull/14455) by [@H4vC](https://github.com/H4vC)).
- Fixed a browser page load abandoned by cancelling a run still replacing the page afterwards; the cancelled load is now stopped, so a run that had taken over request interception also returns at once instead of failing with "Failed to restore browser request interception". Cancelling a run that is not navigating leaves the page's in-flight requests alone ([#14425](https://github.com/can1357/oh-my-pi/pull/14425) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed cancelling a bash command on Windows sometimes terminating an unrelated program ([#14454](https://github.com/can1357/oh-my-pi/pull/14454) by [@H4vC](https://github.com/H4vC))
- Fixed `umask` in a bash command changing the umask of omp itself ([#14454](https://github.com/can1357/oh-my-pi/pull/14454) by [@H4vC](https://github.com/H4vC))
- Fixed a mermaid `xychart` whose axis range is finer than floating-point precision freezing the terminal ([#14454](https://github.com/can1357/oh-my-pi/pull/14454) by [@H4vC](https://github.com/H4vC))
- Fixed resuming a session whose saved model cannot be restored silently sending its transcript to another model. At startup, `--continue`/`--resume` in print, JSON, RPC, and `rpc-ui` modes (and in the TUI with `retry.modelFallback: false`) now exits with an error naming the model instead of using the settings-default or first available model. At runtime, RPC `open_session` and `switch_session`, ACP session load and fork, and extension session switches fail with `Could not restore model <provider/id>` and keep the current session instead of continuing on the current model; TUI `/resume` warns `Could not restore model <provider/id>. Using <provider/id>`, or fails with the error when `retry.modelFallback` is off. `/resume` also restores models from discovery-backed providers the way startup does ([#12274](https://github.com/can1357/oh-my-pi/issues/12274), [#13689](https://github.com/can1357/oh-my-pi/pull/13689) by [@alphastorm](https://github.com/alphastorm)).
- Auto-retry no longer switches to the fallback chain when Codex's native turn lane rejects live steering after the response streamed reasoning; the turn retries on the same model with the steering message as ordinary input, and the chain is consulted only once no same-model retry is left ([#14242](https://github.com/can1357/oh-my-pi/pull/14242) by [@alphastorm](https://github.com/alphastorm))
- Fixed bash commands re-running a direnv `.envrc` (and devenv setup) on every call; an unchanged direnv environment is now reused ([#14310](https://github.com/can1357/oh-my-pi/pull/14310) by [@n3oney](https://github.com/n3oney)).
- Fixed the `computer` guide telling the model that refs from its earlier `ax()` reads expire; it now says an element keeps its `[ref=eN]` across reads until its role or label changes ([#14485](https://github.com/can1357/oh-my-pi/pull/14485) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed snapcompact inline imaging judging savings by the gateway's frame cost instead of the reading model's ([#14286](https://github.com/can1357/oh-my-pi/pull/14286) by [@will-bogusz](https://github.com/will-bogusz)).
- Fixed a session running past local midnight losing its earlier Claude reasoning (or failing with a 400 under strict thinking binding) because a message you sent mid-turn was rewritten with the new date ([#14339](https://github.com/can1357/oh-my-pi/pull/14339) by [@will-bogusz](https://github.com/will-bogusz)).
- Fixed OpenAI and Codex Remote Compaction V2 dropping a `/skill:` or collab prompt you sent from the kept history, and kept screenshots inflating the post-compaction token count and discarding speculative compactions ([#14247](https://github.com/can1357/oh-my-pi/pull/14247) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed cold-resumed subagents losing signed thinking because their system prompt blocks were joined ([#14338](https://github.com/can1357/oh-my-pi/pull/14338) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the first kept assistant turn losing its thinking after Anthropic native compaction, including after a date or working-directory change and on later compactions ([#14251](https://github.com/can1357/oh-my-pi/pull/14251) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Claude rejecting or dropping the thinking kept after a compaction when the date or working directory had changed during a tool call in the kept turns; the date/cwd reminder those turns were sent with is no longer removed ([#14502](https://github.com/can1357/oh-my-pi/pull/14502) by [@H4vC](https://github.com/H4vC))
- Fixed browser `tab.waitForDownload()` and `tab.downloads()` reporting a path that does not exist when another open tab set a different `downloads` directory ([#14434](https://github.com/can1357/oh-my-pi/pull/14434) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed subagents keeping the MCP tools they started with after `/mcp reload` or adding or removing an MCP server; running and revived subagents now follow the main session's MCP tools ([#14441](https://github.com/can1357/oh-my-pi/pull/14441) by [@abilliontokens](https://github.com/abilliontokens)).
- Fixed the browser relay failing its first command on a tab that DevTools or another debugger extension already had open ([#14224](https://github.com/can1357/oh-my-pi/pull/14224) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser runs through the relay hanging and failing on pages with cross-origin iframes (embedded sign-in, payment or help widgets) ([#14228](https://github.com/can1357/oh-my-pi/pull/14228) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser clicks on Chromium and Tern tabs landing on the surrounding paragraph, without following the link, when the link wraps across two lines ([#14229](https://github.com/can1357/oh-my-pi/pull/14229) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser tab and element-handle clicks and `check`/`uncheck` on an element that never becomes clickable timing out with no reason; the timeout now names the last failed check, such as `display:none` ([#14230](https://github.com/can1357/oh-my-pi/pull/14230) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `check()`, `uncheck()` and `click()` refusing or timing out on custom-styled checkboxes and radios whose real input is transparent or drawn over by its label ([#14231](https://github.com/can1357/oh-my-pi/pull/14231) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp auth-gateway serve` advertising and routing models from providers listed in `disabledProviders`; `omp auth-gateway check` now skips those providers' credentials too ([#14234](https://github.com/can1357/oh-my-pi/pull/14234) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser calls in relay mode each waiting 35 seconds after Chrome quit and then reporting that the extension "never connected"; they now fail at once and say it disconnected ([#14236](https://github.com/can1357/oh-my-pi/pull/14236) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/shake` and other history rewrites during a running tool call leaving the context meter stale and dropping that tool call from the agent's history ([#14261](https://github.com/can1357/oh-my-pi/pull/14261) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a session using a custom `browser.relayUrl` port stopping the browser relay that other sessions were using on a different port ([#14407](https://github.com/can1357/oh-my-pi/pull/14407) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.click(selector)` failing at once with "matched no visible element" when the page renders the target a moment later; it now waits like `tab.fill`, `tab.type` and `tab.dblclick` ([#14408](https://github.com/can1357/oh-my-pi/pull/14408) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.fill()` and `tab.type()` on a disabled or read-only field wiping it and typing into whichever field had focus while reporting success; they now fail with the reason ([#14412](https://github.com/can1357/oh-my-pi/pull/14412) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.fill(selector, "")` clearing a field without telling the page, so React and Vue forms kept and submitted the old value; the clear now fires `input` and `change` ([#14413](https://github.com/can1357/oh-my-pi/pull/14413) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.waitForDownload()` missing a download started by the next tab action on tabs opened without a `downloads` directory; the file landed in the browser's default folder and the wait timed out ([#14417](https://github.com/can1357/oh-my-pi/pull/14417) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `browser.open` failing with a bare `[object ErrorEvent]` when the browser's debugger websocket refuses the connection; the error now names the endpoint and why it failed ([#14418](https://github.com/can1357/oh-my-pi/pull/14418) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser tab evaluations hanging when the page redirected again while the tab was being read; they now run on the page the redirect landed on ([#14423](https://github.com/can1357/oh-my-pi/pull/14423) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser dropdown selection resetting to the first option when given an option's visible label instead of its value, on Chrome and cmux tabs and element handles; `select()` now fails and leaves the dropdown unchanged when a value matches no option, on every backend ([#14226](https://github.com/can1357/oh-my-pi/pull/14226) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser key combos such as `Control+a` failing on Chrome tabs, frames and elements, and macOS editing shortcuts and clipboard copy/paste doing nothing ([#14225](https://github.com/can1357/oh-my-pi/pull/14225) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.extract("text")` running headings, paragraphs, list items and table cells together on one line, and leaking `<script>`/`<style>` text with a `selector` ([#14227](https://github.com/can1357/oh-my-pi/pull/14227) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp dry-balance` saving a 30-day session pin to `agent.db` for every sampled session id ([#14512](https://github.com/can1357/oh-my-pi/pull/14512) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp dry-balance` rejecting `--config`; it now applies the overlay like `PI_CONFIG_FILES`, so account-policy experiments route as configured ([#14513](https://github.com/can1357/oh-my-pi/pull/14513) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp dry-balance` failing to resolve credential-scoped dynamic models, such as Factory Droid's, that `omp models` lists ([#14514](https://github.com/can1357/oh-my-pi/pull/14514) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser element right and double clicks (`click({ button, count })`) becoming one left click on Tern and cmux tabs; cmux now refuses the buttons and counts it cannot press ([#14232](https://github.com/can1357/oh-my-pi/pull/14232) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `open` and `tab.observe()` reporting a fixed 1365x768 viewport on relay, attached and visible browsers instead of the tab's real window size and pixel ratio ([#14409](https://github.com/can1357/oh-my-pi/pull/14409) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser runs and helper calls failing with "Failed to restore browser request interception" after their work had finished, including every call on pages with a hung cross-site iframe ([#14410](https://github.com/can1357/oh-my-pi/pull/14410) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `browser.open` on a page that outlasts its `timeout` closing the tab with a bare "Browser open timed out"; the tab now stays on what loaded and the error names the navigation and `browser.tab(name)`. A new tab whose navigation fails outright, or whose open is cancelled, is still closed ([#14420](https://github.com/can1357/oh-my-pi/pull/14420) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.observe()` leaving out every control inside iframes (embedded sign-in, payment and checkout forms), including iframes inside a web component's shadow root under `selector`, so they got no ids to act on. An iframe that does not answer within 5 seconds is left out and skipped by later observations until it navigates ([#14415](https://github.com/can1357/oh-my-pi/pull/14415) by [@will-bogusz](https://github.com/will-bogusz))
- Pressing Esc while a queued message is about to be sent now restores it to the editor instead of the stopped turn recording it ([#14179](https://github.com/can1357/oh-my-pi/pull/14179) by [@andrebrait](https://github.com/andrebrait))
- Fixed `edit` silently dropping late LSP diagnostics from slow servers such as tsserver; they now arrive like they do for `write` ([#14214](https://github.com/can1357/oh-my-pi/issues/14214))
- Fixed multi-question `ask` dropping the ticked options of a multi-select question when the user also typed an "Other" answer; the model now receives both ([#14369](https://github.com/can1357/oh-my-pi/issues/14369))
- Focused subagents can now recall queued steering messages with Alt+Up or Shift+Up without restoring a message from the main session ([#14464](https://github.com/can1357/oh-my-pi/issues/14464)).
- Fixed results that a focused subagent submits after you prompt it in the TUI never reaching the parent agent: the subagent's `agent://<id>` artifact is now updated and the parent receives the completion ([#14428](https://github.com/can1357/oh-my-pi/issues/14428))
- Computer use on KDE Plasma Wayland now types printable characters through the keymap KWin announces instead of failing with "no usable XKB keymap was announced", and `type("…\n")` presses Enter ([#13848](https://github.com/can1357/oh-my-pi/issues/13848))
- Budget-stopped subagents no longer issue automatic retry requests after being reported cancelled; they remain available for explicit resumption ([#13892](https://github.com/can1357/oh-my-pi/issues/13892)).
- Fixed switching models mid-session keeping the previous model's `inlineToolDescriptors: auto` decision, which sent empty tool descriptions to the new model and failed with `function.description is required` ([#14200](https://github.com/can1357/oh-my-pi/issues/14200))
- Fixed advisors staying quota-paused when another account's temporary auth block ends at the retry wait limit ([#14551](https://github.com/can1357/oh-my-pi/issues/14551)).
- Fixed `omp worktree add` and other git operations failing with `git open: … does not appear to be a git repository` when the checkout directory name ends in `.git` ([#14553](https://github.com/can1357/oh-my-pi/issues/14553))
- Fixed Mnemopi embedding workers (and other local-model workers) staying alive and holding gigabytes of RAM after the omp process that started them exited mid-embedding ([#14340](https://github.com/can1357/oh-my-pi/issues/14340))
- Fixed a supervised PTY service on Windows hanging when it asks the terminal for the cursor position; the launch broker now answers the query as it does on Linux and macOS

## [18.6.2] - 2026-10-04

### Fixed

- Fixed snapcompact's short final frames preventing vision-backed sessions from continuing on backends that reject 32px-or-smaller images ([#14355](https://github.com/can1357/oh-my-pi/issues/14355)).
- Fixed the agent's `goal` calls asking for approval under `--approval-mode write`, which paused goal-mode loops at `complete`; `always-ask` still prompts for goal changes but not `get` ([#14368](https://github.com/can1357/oh-my-pi/issues/14368))
- Fixed MCP server connection progress popping up a toast for every server that connects or fails in native terminals such as Tern; it now shows only in the classic terminal transcript

## [18.6.1] - 2026-10-04

### Fixed

- Fixed waiting for subagent follow-up messages: responses now appear as background jobs that can be waited on or canceled, and are delivered only once.
- Improved `/switch` autocomplete so model and role suggestions use the same relevance ordering as the model picker, including support for `@role` aliases.
- Fixed concurrent `skill://` searches blocking other filesystem operations and delaying subagent artifact publication.
- Fixed compatibility checks for browser relays from other OMP versions and added guidance for resolving stale connection-refused errors.
- Fixed follow-up hashline edits being incorrectly rejected after earlier edits shifted anchored lines, while continuing to reject genuinely stale line references.
- Fixed `pi.exec()` reporting exit code `0` when a process was terminated by a timeout or signal; terminated processes now report code `-1`.
- Fixed `/collab` guests being unable to respond to setting-change approval and tool-issue report consent prompts.
- Fixed follow-up hashline edits being rejected as anchored on lines "never displayed" after an earlier edit shifted those lines, when the replacement carries the anchored content; genuinely stale line numbers are still rejected ([#14254](https://github.com/can1357/oh-my-pi/pull/14254) by [@abilliontokens](https://github.com/abilliontokens)).
- Fixed long `/btw` answers in Tern being clipped with no way to scroll: `/btw` now answers in the scrollable BTW history sheet ([#14331](https://github.com/can1357/oh-my-pi/pull/14331) by [@H4vC](https://github.com/H4vC))
- Fixed `/btw` answers longer than 4 KiB being cut off with `[…truncated]` once they finished ([#14331](https://github.com/can1357/oh-my-pi/pull/14331) by [@H4vC](https://github.com/H4vC))
- In Tern, Esc puts the BTW history sheet away while an answer keeps streaming (`/btw` reopens it); `x` cancels the answer ([#14331](https://github.com/can1357/oh-my-pi/pull/14331) by [@H4vC](https://github.com/H4vC))

## [18.6.0] - 2026-10-03

### Added

- The `/models` Roles view shows which saved model preset is in effect, and Ctrl+←/→ (or `p`/`P` on the role rows, for macOS where Ctrl+←/→ switches Spaces) switches to the next or previous one, in Tern and text mode ([#14210](https://github.com/can1357/oh-my-pi/pull/14210) by [@H4vC](https://github.com/H4vC))

### Changed

- Picking a model for a role in `/models` now puts the cursor on the model list, so ↑/↓ choose a model and Enter assigns it right away instead of moving through the sidebar and dropping the role selection; ← still reaches the providers ([#14210](https://github.com/can1357/oh-my-pi/pull/14210) by [@H4vC](https://github.com/H4vC))
- Sped up secret redaction on long conversations: it no longer slows down as history grows ([#14213](https://github.com/can1357/oh-my-pi/pull/14213) by [@H4vC](https://github.com/H4vC))
- Startup is faster with plugins that bundle large dependency trees: the extension loader no longer re-reads and re-checks the same files while loading them (e.g. ~280 ms → ~185 ms with the IDA MCP plugin) ([#14219](https://github.com/can1357/oh-my-pi/pull/14219) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed an `EPIPE: broken pipe` unhandled rejection crashing the session when a debug adapter, eval kernel, IDA worker, or RPC server exits mid-write (seen on Windows) ([#14196](https://github.com/can1357/oh-my-pi/pull/14196) by [@andrebrait](https://github.com/andrebrait))

## [18.5.1] - 2026-10-03

### Added

- Added RPC support for GPT live voice sessions bound to the RPC session, including live start, stop, mute, phase, level, transcript, and end events; closing stdin also stops an active live session.
- Published a machine-readable RPC wire schema and added generated-client support for Python, Rust, and Go RPC clients, including protocol v2 negotiation, prompt-result handling, host tools, and host URIs. The Python client is now distributed from the SDK package location.
- Added the read-only `archive` eval global for browsing projects and past sessions, viewing idle recaps and recap journals, opening session prompts, and searching prompt history. It is enabled by default with `archive.enabled`.

### Changed

- `wait` now waits only for background jobs and services started by the calling agent and reports an error when there is no such work to wait for; messages can still end the wait.
- Improved automatic session titles for image-only requests and mid-session refreshes so titles better reflect the user's actual goal and no longer echo placeholder text.
- In focused subagent views, submitting `.` or `c` now continues the subagent just as it does in the main session.
- Reduced memory use and loading time when forking sessions or when session history references the same image multiple times.
- The `computer` tool's `clipboard.write` now updates only the desktop clipboard and no longer sends text to the terminal clipboard via OSC 52.
- Improved terminal layout stability in Rebuild mode when resizing or zooming tmux panes.
- Advisor concerns and notes now reach an active same-run continuation after a terminal answer instead of being retained unnecessarily.

### Fixed

- Fixed background-job completions being lost when IRC-woken subagents finished while owned asynchronous work was still settling.
- Fixed session reset leaving stale hashline edit snapshots available for later mismatch diagnostics.
- Fixed multi-subagent `task` calls reporting success when one subagent failed.
- Fixed RPC clients waiting indefinitely for prompt results after automatic compaction handoffs.
- Fixed the retry prompt layout after interrupted tool calls and eliminated several TUI display issues, including flickering, duplicate streamed tool cards, blank space, and stray escape-code fragments during streaming, resizing, zooming, and clipboard or notification output.
- Fixed shared headless browsers remaining resident after a failed close; unresponsive browser instances are now replaced automatically.
- Fixed `eval` calls to extension and custom tools with strict schemas so they receive the same arguments as direct tool calls.
- Skill URI reads now expose the selected skill path, allowing nested skills to locate sibling helpers.
- Fixed strict subagent output schemas rejecting nested optional fields represented as `null`.
- Fixed reasoning-only stops and user-uninterrupted aborts leaving sessions idle instead of continuing their configured retries.
- OTLP exports now include chat request costs in spans, metrics, and completion logs, including provider charges when available and an explicit unavailable status when pricing cannot be determined.
- Fixed background Bash jobs and automatically backgrounded eval cells being terminated at their default deadlines without clear guidance; async and timeout behavior is now documented and background-start messages show the applicable deadline.
- Fixed user plugins being detected as project plugins when `HOME` has a trailing slash or resolves through a symlink.
- Fixed `collab.autoStart` failing to host a session after a transient relay connection failure; failed room creation is retried with backoff.
- Fixed the default advisor remaining at `no model` when its model becomes available after background discovery.
- Disposed SDK sessions now release spilled tool output and reject further artifact writes.
- Fixed Python Eval corrupting quoted source containing shell or magic syntax, including multiline strings.
- Fixed explicit GitHub Copilot model selections and `enabledModels` entries being replaced by similarly named bundled models when the requested model came from the cached Copilot catalog.
- Fixed copied text, Warp agent notifications, and terminal notifications occasionally corrupting the display while output streamed.
- Advisors now receive the file path for pasted or dragged images so they can open the image with `read`.
- Fixed collaboration guests queueing host-only prompts locally instead of receiving the appropriate refusal.
- `git worktree add` and `omp worktree add` now run the new worktree's `post-checkout` hook, including fallback checkouts.
- Added a warning when submitted prompts cannot be saved to persistent history until saving recovers.
- Compiled extensions can now import root-level `@oh-my-pi/pi-catalog` modules.
- Fixed idle compaction hiding the final assistant answer when advisor notes followed it.
- `omp render` and resumed sessions now preserve token counts when imported assistant messages lack cost data.
- Fixed cross-agent messages and background-job output from incorrectly closing or forging harness blocks.
- `openai-codex` model discovery now uses the configured compatible gateway for model listing without sending ChatGPT OAuth credentials to that gateway.
- Plan mode and device-only `write` sessions can now cancel their own background jobs and subagents with `write proc://<id>/kill`.
- Fixed browser relay opens stalling on discarded tabs.
- Fixed GitHub web scraping entries with deleted authors failing to render; they now display as `@ghost`.
- Fixed stale-read pruning incorrectly discarding code that had already been read after a later summarized, partial, or failed read.
- Session usage and cost totals now include Mnemopi memory completions, including billed failures before a fallback succeeds.
- Fixed Hindsight banks with more than 100 mental models losing models from context, seed setup, or listings.
- Prompts submitted during `/handoff` generation now wait for compaction to complete before starting.
- Fixed supervised PTY services receiving an unintended startup keypress.
- Fixed `bash` commands using `pty: true` missing shell environment variables, and ensured extension-provided environment changes follow session switches correctly.
- Fixed notes-backed context rollover restoring an outdated parent assignment when reviving a subagent.
- Advisor tool calls now report the advisor as the calling agent to extension tool-call and tool-result handlers.
- Fixed the IDA integration on Windows: the IDA worker crashed after its first response, and timing out or aborting an IDA request killed the worker instead of interrupting it ([#14186](https://github.com/can1357/oh-my-pi/pull/14186) by [@H4vC](https://github.com/H4vC))

## [18.5.0] - 2026-10-03

### Breaking Changes

- `task.completionProbeMs` is replaced by the on/off setting `task.completionProbe`; an existing `task.completionProbeMs` migrates automatically (`0` → off, any period → on).
- `SessionStorage.claimSessionFile(sessionPath)` is replaced by `claimSession(sessionId, sessionPath)` (which also refuses when the path now holds a different session), and `sessionOwnerLeasePath()` by `tryAcquireSessionLease(sessionId)`: custom storage backends that implemented `claimSessionFile` must implement `claimSession` to keep cross-process ownership ([#14095](https://github.com/can1357/oh-my-pi/pull/14095) by [@andrebrait](https://github.com/andrebrait))

### Added

- `/dump all` writes a zip to the temp directory with the main transcript, the LLM request JSON, and one file per subagent transcript (nested subagents included, killed ones marked aborted); the TUI copies the archive path to the clipboard. Plain `/dump` is unchanged ([#13908](https://github.com/can1357/oh-my-pi/pull/13908) by [@H4vC](https://github.com/H4vC))
- Added `/effort [level]` to set the thinking level without switching models: bare `/effort` opens a picker, and completions offer only the current model's levels within the session effort ceiling. Its description includes thinking and intelligence so either term finds it; `Shift+Tab` still cycles levels ([#12222](https://github.com/can1357/oh-my-pi/pull/12222) by [@Xytronix](https://github.com/Xytronix), [#14113](https://github.com/can1357/oh-my-pi/pull/14113) by [@andrebrait](https://github.com/andrebrait)).
- Added a per-call `model` selector to task items, eval `agent()`, and `workpool()`: a `provider/model[:level]` pattern or role alias, or an ordered array of them, that takes precedence over `task.agentModelOverrides` and the agent definition. Selection is an ordered preference — requested candidates are tried before configured fallbacks — and the spawn fails at preflight instead of silently routing elsewhere when the selector is the ambiguous literal `default`/`inherit` with or without a `:level` suffix (use `@default`), is blank or comma-only, carries an invalid thinking suffix, matches no available model, or sits on the batch container instead of a `tasks[]` item. A requested model without working credentials fails the spawn instead of running on the parent's model, and the error tells the caller to report the unavailable model rather than substitute another. A pool applies its selector to each worker's first turn and reuses that worker's session afterwards ([#12229](https://github.com/can1357/oh-my-pi/pull/12229) by [@Xytronix](https://github.com/Xytronix), [#13669](https://github.com/can1357/oh-my-pi/pull/13669) by [@andrebrait](https://github.com/andrebrait)).

### Changed

- Subagent completion estimates are asked after 2, 5, 10 and 30 more minutes, then hourly, instead of at a fixed interval, and only for subagents the main agent spawns in an interactive session; print (`-p`), RPC, ACP and SDK runs and nested subagents never request them.
- `/changelog`, `/context`, `/tools`, `/hotkeys`, `/advisor status`, `/memory view|queue|stats|diagnostics`, and the mental-model views no longer add their report to the transcript. In text mode a report that fits shows above the editor like `/btw` and Esc dismisses it; a taller one (such as `/changelog full`) opens as a full-screen page on the alternate screen, scrolled with the arrow/page/Home/End keys and the wheel, and Esc returns to the screen exactly as it was. In the native terminal it opens as a sheet like `/usage` whose long reports scroll, closed with Esc or Close ([#14136](https://github.com/can1357/oh-my-pi/pull/14136) by [@H4vC](https://github.com/H4vC)).
- `/jobs`, `/mcp help|list|resources|prompts|notifications` and `/ssh help|list` no longer add their report to the transcript either: they show the same way, and natively `/jobs` opens the live background-jobs sheet the jobs pill opens (`/jobs full` keeps the full command lines in a report sheet) ([#14138](https://github.com/can1357/oh-my-pi/pull/14138) by [@H4vC](https://github.com/H4vC)).
- The welcome banner (in the terminal and as Tern's native card) is now the `omp` logo and wordmark with the version and a tip. It no longer shows the "Welcome back!" greeting, the model (the status line does), LSP servers or recent sessions (`/resume`), and the `#` `/` `!` `$` prompt prefixes moved into the rotating tips.

### Fixed

- Auto-retry now retries the same model once after a mid-stream socket drop that had already streamed reasoning or tool calls, instead of switching to the fallback chain on the first attempt; the fallback chain is consulted only if that retry also fails. This applies to every provider, since a dropped socket says nothing about the model ([#13747](https://github.com/can1357/oh-my-pi/pull/13747) by [@abilliontokens](https://github.com/abilliontokens))
- Fixed native git patch apply, checkout, stash, cherry-pick, and worktree removal on Windows ignoring `core.autocrlf`: LF patches failed to apply to CRLF checkouts and clean CRLF files were treated as modified
- Fixed the `command` image-URL uploader stripping backslashes from Windows paths in its command template (`C:\tools\upload.exe {file}` ran `C:toolsupload.exe`)
- Fixed reading a SQLite database (local or by URL) and closing prompt history leaving the database file locked on Windows
- Fixed RPC mode on Windows freezing when the client stopped reading stdout: the worker blocked on the full stdout pipe and stopped reading stdin, so a client writing a batch of commands before reading replies deadlocked. Output now goes through a non-blocking stdout stream that spools to disk under backpressure, as on Linux and macOS
- Fixed HTML export hanging when a session's subagent directory held a transcript named `..jsonl`; discovery now only descends into real child directories ([#13908](https://github.com/can1357/oh-my-pi/pull/13908) by [@H4vC](https://github.com/H4vC))
- Fixed resuming a session through a symlink or hard link to a file another omp process is writing: the resumed session no longer mixes its turns into that file and continues in a new file next to it ([#14095](https://github.com/can1357/oh-my-pi/pull/14095) by [@andrebrait](https://github.com/andrebrait))
- Fixed moving a session to another directory replacing a session file there that another omp process is writing, or moving a session another process is writing; the move now stops with an error and leaves both files untouched ([#14095](https://github.com/can1357/oh-my-pi/pull/14095) by [@andrebrait](https://github.com/andrebrait))
- Preserve the parent’s upstream route and live reasoning effort for inherited task/eval/workpool selectors and restored workers; caller `effort`, a requested `@default:<level>`, and the agent definition's own `thinking-level` still take precedence over the inherited effort ([#12229](https://github.com/can1357/oh-my-pi/pull/12229) by [@Xytronix](https://github.com/Xytronix), [#13669](https://github.com/can1357/oh-my-pi/pull/13669) by [@andrebrait](https://github.com/andrebrait)).
- Fixed the `browser` tool's Tern backend being refused by any Tern newer than the protocol omp was built against; it now speaks Tern's protobuf session protocol (level 12), which Tern serves across builds, and a Tern from before it reports as unavailable (update Tern) so the Chromium fallback takes over.
- Fixed reloading a legacy Pi extension on Windows serving the previously loaded source instead of the edited files
- Fixed Redis-, SQL-, and in-memory session storage listing no sessions on Windows: directory listing now matches `\`-separated session paths, so `/resume` and the session picker find them
- Fixed an MCP stdio server whose configured command path does not exist failing on Windows with "MCP subprocess closed stdout before responding" instead of a not-found error naming the path
- Fixed `omp commit` never closing its credential store, leaving `agent.db` open (and a broker-backed store's sync loop running) after the commit finished
- Fixed every new session (including subagents) staying in memory for 5 seconds after creation, held by an uncancelled workspace-scan deadline timer; a parked or disposed subagent's session and settings are now released immediately
- Fixed autoresearch `run_experiment` on Windows running `autoresearch.sh` through the WSL `bash.exe` launcher found on PATH (a separate Linux environment that fails when WSL is unavailable); it now uses Git Bash or the configured `shellPath`
- Fixed sessions started in a temp-directory cwd on Windows landing under a home-relative `-AppData-Local-Temp-…` session directory instead of the `-tmp-…` one; existing directories under the old name are migrated forward
- Fixed the `write` tool claiming "Made executable via chmod +x" for shebang files on Windows, where chmod keeps no execute bits
- Fixed `readlink` in the bash tool printing a provider-backed path (e.g. `local://file`) with a `\\?\` prefix on Windows
- Fixed the daemon broker on Windows dying with the omp process that started it, which stopped the shared browser relay (and every other broker daemon) while other omp sessions were still using it
- Fixed the `browser` tool's Tern backend being refused by any Tern newer than the protocol omp was built against; it now speaks Tern's JSON script protocol, which no Tern build ties it to, and a Tern from before it reports as unavailable (update Tern) so the Chromium fallback takes over.

## [18.4.12] - 2026-10-02

### Added

- Added `omp auth-gateway stdio`: a long-lived inference server for other programs speaking JSON lines on stdin/stdout (`{"id", "path": "/v1/chat/completions", "body"}` in, `{"id", "status", "body"}` out) with your own sign-ins; a request's `model` takes any `--model` selector (`@smol`, `sonnet`, `@commit,@smol`) and falls back along `retry.fallbackChains` when an attempt fails.

### Changed

- Reduced CPU use while streaming with several agents active: extension `message_update` handlers are delivered through a lighter queue, and RPC no longer processes subagent events unless a client subscribed to them ([#13244](https://github.com/can1357/oh-my-pi/pull/13244) by [@iliaal](https://github.com/iliaal)).

### Fixed

- Fixed web search stopping at Perplexity's anonymous signup wall instead of falling back to the next configured provider ([#12756](https://github.com/can1357/oh-my-pi/issues/12756)).
- Fixed imported Claude Code sessions on Windows reporting the encoded `C--…` directory name instead of the registered project path when the transcript records no cwd ([#13363](https://github.com/can1357/oh-my-pi/pull/13363) by [@jchanghong023](https://github.com/jchanghong023)).
- Fixed JavaScript eval `wait()`/`handle.wait()` ignoring a positional timeout; `h.wait(30)` now waits up to 30 seconds like `{ timeout: 30 }`, and mixing an options object with positional arguments throws a `TypeError` ([#12720](https://github.com/can1357/oh-my-pi/pull/12720) by [@F0Rextasy](https://github.com/F0Rextasy)).
- Fixed Herdr and other lifecycle-tracking extensions showing a collab guest (`omp join`) as idle while the host is working; extension-initiated turns (`pi.sendMessage` with `triggerTurn`, `pi.sendUserMessage`) are refused as host-only while joined instead of running on the guest's local model ([#13156](https://github.com/can1357/oh-my-pi/pull/13156) by [@Fruitseller](https://github.com/Fruitseller)).
- Fixed `omp update` failing with "Malformed npm registry response … missing version" on registries such as Sonatype Nexus that answer the `/<pkg>/latest` lookup with the full package document or a non-manifest body; the updater now reads the version from the package's dist-tags ([#14115](https://github.com/can1357/oh-my-pi/pull/14115)).
- Fixed `wait` and `proc://` failing with "Daemon list request timed out" when the project daemon broker hangs; background jobs and agents are still reported, and `proc://` shows that services are unavailable ([#14120](https://github.com/can1357/oh-my-pi/pull/14120) by [@H4vC](https://github.com/H4vC)).
- Fixed `agent://<id>` showing an agent's previous published output as current while that agent runs a follow-up or wake turn; the read now says the output is from the previous run ([#14120](https://github.com/can1357/oh-my-pi/pull/14120) by [@H4vC](https://github.com/H4vC)).
- Fixed `proc://` listing agents as running when they have no turn in flight; their rows now say the run is stale or already finished, as the `jobs` tool does ([#14120](https://github.com/can1357/oh-my-pi/pull/14120) by [@H4vC](https://github.com/H4vC)).
- Changed subagents to skip their own builds, tests, and smoke runs and leave verification to the main agent, avoiding CPU spikes from many subagents verifying at once.

## [18.4.11] - 2026-10-02

### Added

- Added goal management for RPC hosts and optional automatic goal continuation via `goal.continuationModes: ["rpc"]`. RPC clients can create, inspect, pause, resume, and remove goals, and view the current goal in `get_state`.
- Added `--goal <objective>` for interactive launches to begin a new session in goal mode without requiring the `/goal` command.
- Added periodic completion estimates for running subagents, with configurable polling through `task.completionProbeMs` and progress displayed in wait and task views.
- Added the RPC `fork` command (`RpcClient.fork(entryId?)`, Python `fork(entry_id=None)`): it moves an RPC session onto a new session file holding the history up to and including any message entry (and the tool results answering a cut tool-call batch), together with the session's artifacts, or a copy of the whole session when `entryId` is omitted ([#14077](https://github.com/can1357/oh-my-pi/pull/14077) by [@andrebrait](https://github.com/andrebrait)).
- Added `reason` (`"branch"`, `"fork"` or `"btw"`) to the `session_before_branch` and `session_branch` extension and hook events, so handlers can tell whether `entryId` is dropped (`branch`) or kept ([#14077](https://github.com/can1357/oh-my-pi/pull/14077) by [@andrebrait](https://github.com/andrebrait)).

### Fixed

- Fixed skill-description and text-prediction data not respecting XDG directories; existing data is now migrated to `$XDG_DATA_HOME/omp` when applicable.
- Fixed subagent MCP calls ignoring the parent transport timeout, including configured `OMP_MCP_TIMEOUT_MS` and unlimited (`timeout: 0`) settings.
- Fixed fresh setups failing on the first turn when the automatically selected model did not support the configured thinking level.
- Fixed the `read` tool hanging and the TUI becoming unresponsive when asked to read standard input, FIFOs, or other non-regular files; these paths are now rejected.
- Fixed project configuration from `~/.omp` being incorrectly applied to unrelated working directories under the user's home directory.
- Fixed `omp update` failing on standalone-binary installs when npm advertised a version whose GitHub release was never published; the updater now installs the newest published release instead ([#12913](https://github.com/can1357/oh-my-pi/issues/12913)).

## [18.4.10] - 2026-10-02

### Added

- Added global and per-advisor review cadence, including final-yield reviews and intervals that accumulate skipped transcript updates ([#12385](https://github.com/can1357/oh-my-pi/pull/12385) by [@olegpulatov](https://github.com/olegpulatov)).
- Added per-advisor catch-up policy and cancellable `strict` waiting, so asynchronous turn reviewers can run beside synchronous final reviewers ([#12385](https://github.com/can1357/oh-my-pi/pull/12385) by [@olegpulatov](https://github.com/olegpulatov)).
- Added `/jobs full` to show each background bash job's full command line; plain `/jobs` still shortens it to fit the terminal ([#13980](https://github.com/can1357/oh-my-pi/pull/13980) by [@rickythefox](https://github.com/rickythefox))

### Changed

- Advisor notes merge at final boundaries with age markers and at most one permitted continuation per batch; advisor continuations no longer trigger recursive reviews ([#12387](https://github.com/can1357/oh-my-pi/pull/12387) by [@olegpulatov](https://github.com/olegpulatov)).

### Fixed

- Fixed `read` of an executable and `ida` hanging indefinitely while IDA's initial analysis of a large binary runs; they now give up after two minutes with an error naming the still-analyzing host, which keeps analyzing for later calls
- Fixed `await completion(...)`, `await agent(...)` and `asyncio.gather(*handles)` in Python eval cells failing with `Missing session/run/name` ([#13999](https://github.com/can1357/oh-my-pi/pull/13999))
- Fixed isolated tasks picking up edits that other agents or merges made in the parent checkout while the task was starting, which put unrelated changes on task branches
- Fixed releasing a kept-alive isolated agent creating a duplicate `omp/task/*` branch for work that had already been merged
- Fixed isolated task branch capture leaving full-checkout temporary worktrees and empty `omp/task/*` branches behind when interrupted
- Fixed merging isolated task branches stashing the entire working tree, which rewrote every Git LFS file and left `omp-task-merge` stash entries; merges now touch only the picked files and combine them with your unstaged edits
- Fixed `openai-models-list` discovery to honor nested OpenAI model-list input/output token limits while preserving explicit top-level context precedence ([#13988](https://github.com/can1357/oh-my-pi/pull/13988) by [@github-nicolas-stadler](https://github.com/github-nicolas-stadler))
- Fixed importing `@oh-my-pi/pi-coding-agent` source from an installed package (SDK, extension loader, bun-global `omp`) failing with `Export named 'createRatchetPrelude' not found` ([#14027](https://github.com/can1357/oh-my-pi/issues/14027))
- Fixed finished subagent runs staying in memory for as long as the session that spawned them, through an abort listener left on the session's signal ([#14038](https://github.com/can1357/oh-my-pi/pull/14038) by [@theolundqvist](https://github.com/theolundqvist)).
- Fixed print, RPC and ACP runs recording startup timing spans for their whole lifetime, which grew memory with every session and subagent they started ([#14039](https://github.com/can1357/oh-my-pi/pull/14039) by [@theolundqvist](https://github.com/theolundqvist)).
- Fixed parked subagents keeping their spawn-time run state and settings in memory until the process exits, which grew memory with every subagent a long session spawned ([#14040](https://github.com/can1357/oh-my-pi/pull/14040) by [@theolundqvist](https://github.com/theolundqvist)).
- Fixed parked and disposed agent sessions keeping their persistent shell (about 70 KB of native memory each) for the life of the process; a revived subagent now starts with a fresh shell ([#14042](https://github.com/can1357/oh-my-pi/pull/14042) by [@theolundqvist](https://github.com/theolundqvist)).
- Fixed discovered models' request headers nesting one level deeper on every model refresh, which grew memory and per-request work in long sessions with many subagents ([#14041](https://github.com/can1357/oh-my-pi/pull/14041))
- RPC `prompt`, `steer`, and `follow_up` run native `input` handlers in submission order and acknowledge `prompt` only after admission, so a later prompt cannot overtake an idle image skill during vision description, an abort accepted during an earlier hook cancels that frame instead of letting it start a new turn, and a skill failure after the acknowledgement rejects `RpcClient.promptAndWait` instead of being dropped ([#13027](https://github.com/can1357/oh-my-pi/pull/13027) by [@andrebrait](https://github.com/andrebrait)).
- Fixed test suite failures on non-FHS hosts and under ambient terminal and Git configuration ([#12358](https://github.com/can1357/oh-my-pi/pull/12358) by [@olegpulatov](https://github.com/olegpulatov)).
- Fixed late TTSR matches on short tool calls ending a run before the rule interrupt reaches the model ([#14018](https://github.com/can1357/oh-my-pi/issues/14018)).
- Fixed `omp gc --apply` holding `history.db` and `stats.db` open until exit, which left an empty `history.db-wal` behind after a WAL checkpoint ([#14043](https://github.com/can1357/oh-my-pi/issues/14043)).
- Fixed coding-agent session and gc tests failing on Windows ([#14043](https://github.com/can1357/oh-my-pi/issues/14043)).
- Fixed background skill-description compression requests emitting no OTLP chat span or token usage ([#14056](https://github.com/can1357/oh-my-pi/pull/14056) by [@xaviergmail](https://github.com/xaviergmail)).
- Fixed same-ID runtime API replacements carrying a prior route's prompt-cache lifetime into a route without a cache policy ([#13966](https://github.com/can1357/oh-my-pi/pull/13966) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Hashline edits no longer reject fully read lines below an earlier same-file edit as "never displayed" when that edit left them at the same line number ([#13983](https://github.com/can1357/oh-my-pi/issues/13983))
- Fixed `read agent://<id>` returning `Not found` for a running agent (dotted child ids and agents that only submitted non-terminal `yield` sections included) while `write agent://<id>` reached it; the read now shows the agent's status, its yields so far, and its latest text, an unknown id suggests at most five near ids instead of listing every output, and bare `read history://` refreshes the caller's persisted roster like `history://<id>` does ([#14000](https://github.com/can1357/oh-my-pi/pull/14000) by [@radkawar](https://github.com/radkawar))
- Fixed `enabledModels`/`--models` entries naming a judge, search, image, or speech model logging `No models match pattern` on every startup ([#14016](https://github.com/can1357/oh-my-pi/issues/14016))
- Fixed local-memory startup consolidation rebuilding the system prompt of a conversation that had already sent requests, which invalidated its signed thinking blocks; the new summary now applies from the next session ([#14019](https://github.com/can1357/oh-my-pi/pull/14019) by [@nick-maderight](https://github.com/nick-maderight))
- Fixed the Darwin Nix flake / NixOS module build producing an `omp` that fails to start after `nix-collect-garbage` with `Library not loaded: /nix/store/…-libiconv-…` by repointing the embedded native addon's `libiconv` install name at the system library and failing the build if the addon references any `/nix/store` path ([#13992](https://github.com/can1357/oh-my-pi/pull/13992) by [@krzysztofkusmierczyk](https://github.com/krzysztofkusmierczyk)).
- Fixed `/context` and clicks on the status-line context meter stacking a new Context Usage card every time; the existing card is refreshed in place, or moved to the bottom if newer blocks follow it
- Fixed the jevify keyword notice teaching the removed `judge()` handle API, so agents following it failed on the first judge cell; it now uses `judge_batch()` ([#13588](https://github.com/can1357/oh-my-pi/issues/13588), [#13698](https://github.com/can1357/oh-my-pi/pull/13698) by [@holny](https://github.com/holny))

## [18.4.9] - 2026-10-01

### Added

- Added opt-in stale-session garbage collection with `omp gc --stale` or `gc.stale`, removing orphaned session markers and terminal breadcrumbs and expiring old debug reports and collaboration replicas according to configurable retention limits.
- Added RPC controls to cancel or steer individual foreground and background subagents without aborting the session.
- Added RPC word-completion commands so web and IDE hosts can provide the same ghost-text completion available in the terminal editor.
- Added an opt-in RPC ask-dialog mode that lets hosts render all questions together with checkbox or radio-button controls and submit their answers in one response.
- Added SDK notifications when a session moves to a new persistence file, including the previous and new paths.
- Added SDK APIs to inspect and cancel background jobs, including their command, working directory, process IDs, exit status, and captured output.

### Changed

- Improved the `omp predict` comparison view with an interactive native interface, table rows, action controls, and clearer status information.
- Improved MCP authorization prompts with clickable links, native copy/open context menus, and a clearer URL layout.
- RPC hosts are now notified when omp cancels an expired `select`, `confirm`, `input`, or `ask` dialog, allowing stale UI prompts to be closed.
- Limited saved bash, Python, and JavaScript evaluation output artifacts to 16 MB by default while preserving both the beginning and latest output; configure the limit with `tools.artifactMaxBytes`, or set it to `0` for unlimited output.

### Fixed

- Fixed `/wt` on filesystems without copy-on-write cloning, including NTFS, so unchanged files are not incorrectly marked modified and staged edits, additions, and deletions retain the correct contents.
- Fixed Windows Ctrl+V taking about a second to paste by avoiding unnecessary PowerShell clipboard checks.
- Fixed `local://` paths being misinterpreted as local filesystem paths by the `read`, `write`, and search tools.
- Fixed `read` handling of semicolon-separated URLs, local paths, and line selectors so each entry is processed independently.
- Fixed session persistence conflicts between multiple omp processes, preventing lost or interleaved turns and continuing in a new session file when necessary.
- Fixed session image handling to avoid unnecessary rewrites, preserve images after interrupted writes, and prevent garbage collection from removing images that are referenced again.
- Reduced unnecessary disk writes and improved persistence efficiency across sessions, model data, configuration, and background jobs.
- Fixed the native composer showing the main session's effort level instead of the selected subagent's level.
- Fixed the `omp predict` comparison view and MCP authorization prompt rendering with their full native interfaces, including clickable link actions.

## [18.4.6] - 2026-10-01

### Added

- Added a live Background Jobs view that lets you monitor running background jobs without interrupting the transcript.
- Added agent lineage navigation, making it easy to move between subagents and the main session from the composer header.
- Added queued-message controls to the RPC clients and session API, including promotion of queued follow-ups to steering messages without duplicating text or losing attachments, plus explicit steering or follow-up behavior for prompts sent while the agent is busy.
- Added support for keeping Claude prompt caches warm on Amazon Bedrock and Bedrock Mantle according to configured model cache lifetimes and retention settings.
- In Tern terminals, the effort indicator now visualizes the selected thinking level and becomes a fireball at the maximum level.

### Changed

- RPC prompt requests now acknowledge only after the message has been accepted for processing, queued, or routed to an extension command, so subsequent queue-management operations can act on the admitted message reliably.
- Idle recaps now appear as structured notices in the transcript rather than status-line messages.
- Attached-image descriptions for text-only models now time out after 20 seconds and stop when aborted, while preserving the image and informing the model when a description is unavailable.
- The status line now separates the session's own cost from total subagent spend, including nested, background, and resumed subagents, and matches the Agent Hub total.
- Tool-use reminders are now delivered as separate developer messages, keeping them distinct from tool output.
- Reworked Tern transcript navigation and presentation: Esc-Esc rewind now uses the transcript with turn-by-turn and branch navigation, attached images open in Tern's image viewer, idle recaps remain unobtrusively in the transcript, and the background-jobs pill opens the live jobs view.
- Tern now reports agent activity through terminal progress consistently, and its progress and agent indicators update smoothly during subagent work.

### Fixed

- Fixed Tern commands issued while the agent is working so they appear immediately in the transcript instead of being clipped above the prompt.
- Added a dismiss action for Tern's prompt-area error notifications.
- Fixed dollar signs in prompts being mistaken for Python mode until a following space confirms the mode.
- Fixed turns getting stuck in a working state when post-turn maintenance, such as saving the session, fails; the session now becomes idle and reports a warning.
- Fixed failed tool-output pruning from leaving live context out of sync with saved history.
- Fixed oversized or undersized attached images being distorted when resized to fit display limits.
- Fixed interrupted tool calls disappearing from the model's context after resuming a stopped session.
- Fixed aborted prompts with images still being prepared from starting or entering the queue afterward.
- Fixed aside messages containing pasted image or video paths so the source path is preserved when sent to the model.
- Fixed extension-registered prompt-cache settings, including explicit opt-outs, not taking precedence over matching models.yml definitions.
- Fixed prompt-cache warming to honor cache-retention settings, including disabling replay for no-retention caches and using the lifetime written by long-retention requests.

## [18.4.5] - 2026-09-30

### Added

- Added Factory Droid login and model selection with base credit badges and account-matched regional discovery ([#8577](https://github.com/can1357/oh-my-pi/pull/8577) by [@will-bogusz](https://github.com/will-bogusz), continued in [#13276](https://github.com/can1357/oh-my-pi/pull/13276) by [@DusKing1](https://github.com/DusKing1)).
- Added `HELMCODE_API_KEY` to the environment variables listed in `omp --help` ([#13630](https://github.com/can1357/oh-my-pi/pull/13630) by [@alexcerezo](https://github.com/alexcerezo)).
- RPC hosts can send `messageUpdates: "delta"` with `set_event_filter` to receive `message_update` frames without the accumulated message snapshots (`message` shrinks to `{ role }` and `assistantMessageEvent.partial` is omitted); the response echoes the active mode ([#13716](https://github.com/can1357/oh-my-pi/pull/13716) by [@alphastorm](https://github.com/alphastorm))
- RPC hosts can follow each cache-warming refresh through `cache_warming_start` and `cache_warming_end` events (also written by `--mode json`), which report the outcome and the recorded usage, and can set the session's warming mode with `set_cache_warming` without changing `config.yml`; the Python client gains `set_cache_warming()` ([#13717](https://github.com/can1357/oh-my-pi/pull/13717) by [@alphastorm](https://github.com/alphastorm))
- The `/review` and `/annotate code-review` menus have a "Review a specific PR" option that lists the repository's open pull requests, with server-side search and a `#123` shortcut ([#12399](https://github.com/can1357/oh-my-pi/pull/12399) by [@abilliontokens](https://github.com/abilliontokens))
- Pinned Subagents rows can show each agent's current (or most recent) tool call with a one-line detail and an elapsed marker; enable with `display.subagentLivePreview` (off by default) ([#3821](https://github.com/can1357/oh-my-pi/pull/3821) by [@abilliontokens](https://github.com/abilliontokens))
- Model presets: save every role assignment plus the default thinking level under a name and switch between them with `/modelpreset save|switch|delete|list`, pick one interactively with `/modelpreset`, or press `s` in the `/models` Roles view to save the current setup ([#5253](https://github.com/can1357/oh-my-pi/pull/5253) by [@abilliontokens](https://github.com/abilliontokens))
- Subagent tool previews name the files a freeform edit (`apply_patch`, sloppy, hashline) touches ([#11210](https://github.com/can1357/oh-my-pi/pull/11210) by [@DarkPhilosophy](https://github.com/DarkPhilosophy)).

### Changed

- `omp auth-gateway serve` now attributes peers to the socket address by default; deployments behind a trusted reverse proxy can restore forwarded peer headers with `--trust-proxy-headers` ([#13827](https://github.com/can1357/oh-my-pi/pull/13827) by [@shawnkoh](https://github.com/shawnkoh))
- `--no-ui` now also works with `--mode rpc-ui`: extensions run headless while tool UI such as the `ask` tool still reaches the host ([#13718](https://github.com/can1357/oh-my-pi/pull/13718) by [@alphastorm](https://github.com/alphastorm))
- `omp models --json` reports each model's `pricingStatus` (`fixed`, `free`, `included`, `variable`, or `unknown`) ([#11613](https://github.com/can1357/oh-my-pi/pull/11613) by [@will-bogusz](https://github.com/will-bogusz)).

### Fixed

- Fixed the subagent live preview blanking or mislabelling a running call when a sibling call finishes: concurrent calls are tracked by call id and keep their own intent, and the row keeps the last completed call with its success or error mark until the next one starts ([#11210](https://github.com/can1357/oh-my-pi/pull/11210) by [@DarkPhilosophy](https://github.com/DarkPhilosophy)).
- Fixed subagent tool previews rewriting a search pattern that names a home directory: path arguments are now shortened by argument key, so the pattern still shows what was searched ([#11210](https://github.com/can1357/oh-my-pi/pull/11210) by [@DarkPhilosophy](https://github.com/DarkPhilosophy)).
- Fixed background task job progress dropping the current tool's arguments and start time ([#11210](https://github.com/can1357/oh-my-pi/pull/11210) by [@DarkPhilosophy](https://github.com/DarkPhilosophy)).
- Replying `c` during a `/guided-goal` interview now sends `c` as your answer instead of triggering the continue shortcut ([#13819](https://github.com/can1357/oh-my-pi/pull/13819) by [@H4vC](https://github.com/H4vC))
- Cache-warming refreshes cancelled or superseded after the provider accepted them now count toward session usage and cost instead of being dropped ([#13717](https://github.com/can1357/oh-my-pi/pull/13717))
- Fixed Cursor turns that fail with "Cursor stream ended before turnEnded" stopping instead of continuing with their completed tool results kept ([#13684](https://github.com/can1357/oh-my-pi/pull/13684) by [@eggpeat](https://github.com/eggpeat))
- `omp plugin upgrade <name>` now upgrades npm- and git-installed plugins (e.g. `ida-mcp` installed from `github:HexRaysSA/ida-mcp#latest`, which `hcli mcp install` relies on) and resolves a bare marketplace plugin name, instead of failing with "Invalid plugin ID"; the plugin's enabled state and feature selection are kept ([#13812](https://github.com/can1357/oh-my-pi/pull/13812) by [@H4vC](https://github.com/H4vC))
- Extension providers that offer `/login` and also name an env var as their `apiKey` (e.g. the Nexos provider's `NEXOS_API_KEY`) now use the key saved by `/login` when that env var is unset, instead of sending the env var's name as the key, which made their models fail to load or disappear ([#13815](https://github.com/can1357/oh-my-pi/pull/13815) by [@H4vC](https://github.com/H4vC))
- Reduced memory held by finished subagents during long sessions ([#13624](https://github.com/can1357/oh-my-pi/pull/13624) by [@iliaal](https://github.com/iliaal)).
- Fixed role and subagent `retry.fallbackChains` being skipped once the session's thinking level differed from the role's configured one (e.g. `task: grok-4.7:high` running at `:xhigh`), and cold-revived subagents losing the fallback chain they were spawned with ([#13789](https://github.com/can1357/oh-my-pi/issues/13789))
- Fixed compiled OMP extensions importing `@oh-my-pi/pi-catalog` and its provider-model subpaths ([#13731](https://github.com/can1357/oh-my-pi/issues/13731)).
- Explicit `symbolPreset: unicode` now stays Unicode after a Glyph Protocol handshake instead of switching the status bar to Nerd Font icons ([#13865](https://github.com/can1357/oh-my-pi/issues/13865)).
- Fixed rewinding (`/rewind`, `/tree`) during a running turn hiding the queued-prompt bar, making the still-pending queue look deleted and uneditable ([#13680](https://github.com/can1357/oh-my-pi/issues/13680))

## [18.4.4] - 2026-09-29

### Added

- Added `compat.bedrockMessagesApi` to `models.yml`, so Claude reached through a proxy or an `ANTHROPIC_BASE_URL` reroute to Bedrock's `/anthropic` API gets Bedrock request shaping and on-demand compaction; `false` opts a Bedrock URL out ([#13311](https://github.com/can1357/oh-my-pi/pull/13311)).
- Submitting exactly `exit`, `quit`, or `q` (any case, no leading `/`, nothing else in the input) in a session with no messages now quits; turn off with `input.bareExitOnEmptySession` ([#13755](https://github.com/can1357/oh-my-pi/pull/13755) by [@H4vC](https://github.com/H4vC))
- Added the opt-in `input.bareSlashCommands` setting (Interaction > Input): submitting exactly a command name without the leading `/` (e.g. `model`, `compact`, a skill or extension command) runs that slash command. Before the first message it runs at once; after that, the first Enter asks for confirmation and a second Enter runs it (a leading space sends the word as a message) ([#13780](https://github.com/can1357/oh-my-pi/pull/13780) by [@H4vC](https://github.com/H4vC))
- Extensions can now rewrite finalized assistant-message text through the awaited `assistant_message` hook before it reaches context, history, and `message_end` ([#13769](https://github.com/can1357/oh-my-pi/pull/13769) by [@NaC-L](https://github.com/nac-l))
- In Tern (`TERM_PROGRAM=tern`), omp reports its session file to the terminal (OSC 1337 user variable `omp_session_file`) at start and whenever the session changes, so an agent pane Tern's daemon restores after a crash or restart resumes the same session with `--resume`
- Added `additionalContext` to extension and hook `tool_result` results, so success- and failure-specific post-tool guidance reaches the model through the trusted developer channel instead of altering tool output ([#13267](https://github.com/can1357/oh-my-pi/pull/13267) by [@andrebrait](https://github.com/andrebrait)).
- The `ask` tool's custom-answer and note prompts accept pasted images, which reach the model with the answer ([#13774](https://github.com/can1357/oh-my-pi/pull/13774) by [@DrFaustus-vic](https://github.com/DrFaustus-vic))
- Added `/fast ultra` to select OpenAI's Ultrafast service tier on models that offer it (OpenAI API with preview access, or Codex models that advertise it, such as GPT-6.1 Sol once Ultrafast rolls out); `/fast off` clears it and `/fast status` reports `ultra`. `ultrafast` is also accepted by `tier.openai`, `tier.subagent`, `tier.advisor`, and `--service-tier` ([#13782](https://github.com/can1357/oh-my-pi/pull/13782) by [@H4vC](https://github.com/H4vC)).
- RPC clients can now cancel one pending steering or follow-up message with `remove_queued_message`, including its hidden attachment context, without aborting the turn or changing other queued work ([#11872](https://github.com/can1357/oh-my-pi/pull/11872) by [@andrebrait](https://github.com/andrebrait)).
- Added typed queued-message removal to the official Python RPC client, including validated success and refusal results ([#11872](https://github.com/can1357/oh-my-pi/pull/11872) by [@andrebrait](https://github.com/andrebrait)).
- RPC clients can now render the actual pending-message queue instead of tracking it themselves: `get_state` reports a `queuedMessages` snapshot and a new `queue_update` event reports it live as steering/follow-up messages are queued, delivered, removed, or cleared ([#11872](https://github.com/can1357/oh-my-pi/pull/11872) by [@andrebrait](https://github.com/andrebrait)).

### Changed

- `omp stats --summary` now labels costs as API-equivalent estimates and shows subscription usage that has no reference price as `N/A` instead of `$0.0000`, matching `omp-stats`.

### Fixed

- Fixed the `mnemopi.polyphonicRecall` and `mnemopi.enhancedRecall` settings (and `MNEMOPI_POLYPHONIC_RECALL` / `MNEMOPI_ENHANCED_RECALL`) having no effect: polyphonic recall now surfaces graph- and fact-linked memories, enhanced recall caches repeated recalls until the next memory write, and both apply per session instead of through process-wide defaults ([#2323](https://github.com/can1357/oh-my-pi/issues/2323))
- Fixed `computer.window(74)` matching every open window and `computer.window({ id: 74 })` matching none; a numeric id now resolves the same window as `"74"` ([#13649](https://github.com/can1357/oh-my-pi/pull/13649) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/fast on` showing fast mode as active on Codex models whose discovered service tiers list others but not priority; it now reports that fast mode is unavailable for the current model. Models whose tier list is empty keep `/fast` ([#13782](https://github.com/can1357/oh-my-pi/pull/13782) by [@H4vC](https://github.com/H4vC)).
- Cancelling a concurrently queued prompt now preserves the other prompt's hidden keyword context instead of removing it with the cancelled message ([#11872](https://github.com/can1357/oh-my-pi/pull/11872) by [@andrebrait](https://github.com/andrebrait)).
- Hidden attachment context and its queued prompt are now claimed together in `one-at-a-time` mode, preventing successful cancellation after only the companion has been delivered ([#11872](https://github.com/can1357/oh-my-pi/pull/11872) by [@andrebrait](https://github.com/andrebrait)).
- Queued RPC skill commands retain their original invocation for cancellation, and queue editing no longer treats agent-attributed user-role messages as user input ([#11872](https://github.com/can1357/oh-my-pi/pull/11872) by [@andrebrait](https://github.com/andrebrait)).
- Builtin slash commands (including `/record` and `/skills`) no longer erase a draft typed after Ctrl+Enter detached its submission from the editor ([#13026](https://github.com/can1357/oh-my-pi/pull/13026) by [@andrebrait](https://github.com/andrebrait))
- Failed detached submissions, including Ctrl+Enter `/queue`, and failed Enter `/plan`, `/vibe`, `/goal`, or `/guided-goal` commands now restore their text and attachments beside newer typing, with image markers remapped ([#13026](https://github.com/can1357/oh-my-pi/pull/13026) by [@andrebrait](https://github.com/andrebrait))
- Native extension input handlers now intercept main-session Ctrl+Enter, including queued input, with consistent transformations ([#11834](https://github.com/can1357/oh-my-pi/pull/11834) by [@andrebrait](https://github.com/andrebrait))
- `/plan`, `/vibe`, `/goal`, or `/guided-goal` with attachments that starts no turn (for example `/plan` while goal mode is active) now restores its text and attachments beside newer typing instead of re-attaching only its images ahead of the newer draft's own ([#11834](https://github.com/can1357/oh-my-pi/pull/11834) by [@andrebrait](https://github.com/andrebrait))
- Same-named skills from different sources are no longer silently discarded. A duplicate with identical content still collapses without a warning; otherwise the higher-precedence skill (an authored skill over an installed package, a custom-directory skill over a provider skill, else whichever loaded first) keeps its bare name and the other stays reachable as `<namespace>/<name>` via `skill://<namespace>/<name>` and `/skill:<namespace>/<name>`, with a collision warning naming both files. Skill names containing `/` or `\` are now rejected for every provider and custom directory, since `/` is reserved for that addressing ([#12151](https://github.com/can1357/oh-my-pi/pull/12151) by [@andrebrait](https://github.com/andrebrait))
- Added native HUD and UI elements (status, tool cards, usage heatmap) for TSP terminals
- Added support for native-only session info and job dashboard views in TSP terminals
- Inside a Tern pane, the browser tool opens tabs as browser picture-in-pictures over omp's pane and drives their native web view (trusted input, ARIA snapshots, screenshots, PDF, dialogs, downloads, cookies, console, fetch/XHR routes and HAR, recording); it falls back to Chromium when no Tern window can host them. Opt out with `browser.tern`, `PI_BROWSER_TERN=0` or `app.tern: false`; `app.tern: true` requires it
- Fixed the startup "what's new" notice dropping the last unseen release when it was the final section of a changelog ending in a newline.
- xAI web search honors `XAI_BASE_URL` again when the selected model uses the bundled `https://api.x.ai/v1` endpoint; a custom `baseUrl` from models.yml still wins, and official `xai-oauth` OAuth credentials always stay on the bundled endpoint (API keys, including command-backed ones, follow the override as in chat and image generation).

### Removed

- Removed the bash tool's `env` parameter; services inherit the configured shell environment

## [18.4.3] - 2026-09-28

### Added

- Batch `task` calls now start each subagent as soon as its `tasks[]` item finishes streaming instead of waiting for the whole call; launched agents are aborted if the finished call is invalid, blocked, or changed. Controlled by `task.speculativeLaunch` (default on; requires auto-allowed task approval and no extension tool lifecycle handlers)
- Set `PI_SMART_GIT=1` to have every `git worktree add` in the bash tool — including inside compound commands, functions, and loops — copy-on-write clone the checkout (APFS, btrfs/XFS reflink, ReFS) instead of checking out every file, so new worktrees start with ignored build caches (`target/`, `node_modules/`) already in place; every `worktree add` option except `--orphan`, `--no-checkout`, `--track`, and `--relative-paths` is handled, and anything else still runs real git.
- In terminals that speak the Tern Surface Protocol, the working row, todo HUD, subagent HUD, judge/download progress rows, retry hint and stream console are native: the working spinner, message shimmer, elapsed timer and tok/s are terminal-clocked, todos are a phase tree with a progress bar, and clicking a subagent row focuses that agent
- `/usage` refreshes its reports with `r`. In terminals that speak the Tern Surface Protocol it is a glass sheet: provider frames with per-window meters, reset times and banked-reset badges, and a year of activity as a native heatmap with per-day tooltips; `/context` is one frame with a block grid, a legend and a bar marked at the compaction threshold; `/session` info gains a context meter; `/jobs` shows task jobs as live agent rows; `/stats` adds an Open dashboard button
- In terminals that speak the Tern Surface Protocol, MCP tool calls are native cards (an argument grid while running, then a collapsed Args section over highlighted JSON or markdown results) instead of the generic tool card; custom tools can supply their own `describeCall`/`describeResult` hooks for native views
- In terminals that speak the Tern Surface Protocol, a sent prompt's bubble shows its attached images above the text (click one to open the file) and keeps its attachment, skill and model-mention tokens highlighted as the composer drew them
- In terminals that speak the Tern Surface Protocol there is no status bar: the session name (and the branch's PR) is the tab title, Tern's pane header shows the path and branch, each finished turn ends with its time, tokens and cost, the composer carries a model chip (click to switch), an effort meter (click to cycle), a context hairline along its top edge and the context share and session cost, and other configured status segments sit as small facts in the composer; background jobs get a HUD pill
- Added the `/ratchet [flow and goal]` command: the agent asks one batched round of setup questions, builds (or reuses) an eval for the flow you name, gets three approvals (inputs, grader, plan), then hillclimbs it unattended, keeping a change only when it beats the best round on both train and held-out cases. It enables a new `ratchet(flow)` eval global for the session (docs at `xd://eval/ratchet`; persist with `ratchet.enabled`) that stores state in `.omp/ratchet/<flow>/`, invalidates approvals when the approved files change, and prices runs from the model catalog ([#13672](https://github.com/can1357/oh-my-pi/pull/13672) by [@H4vC](https://github.com/H4vC))

### Changed

- Running `omp "prompt"` without a terminal on stdin (scripts, CI, `</dev/null`) now runs the prompt headless like `-p`; a bare `omp` without a terminal exits 2 with an error instead of exiting silently ([#13623](https://github.com/can1357/oh-my-pi/pull/13623) by [@H4vC](https://github.com/H4vC))
- Invalid `--thinking`, `--approval-mode`, and `--mode` values are now rejected with a usage error (exit 2) listing the valid values, instead of being silently ignored ([#13623](https://github.com/can1357/oh-my-pi/pull/13623) by [@H4vC](https://github.com/H4vC))
- The default web search chain is now free-only: Parallel, the session's own model (new `web/hosted`), Exa, Firecrawl, SearXNG, and the credential-free scrapers. Paid engines (Perplexity, Tavily, Brave, Kagi, …) and other providers' chat models run only when you set them on the `web` role or its fallback chain.
- Parallel, Exa, and Firecrawl now run their keyless endpoints in the automatic chain instead of only when explicitly selected.
- Perplexity search no longer falls back to your OpenRouter key; select `openrouter/perplexity/…` explicitly to search through OpenRouter.
- Hosted web search now follows the model rather than the host: GPT-5+ over any Responses API, Claude 4+ over any Messages API, and Gemini 2+ (including Gemini CLI), so `web/hosted` works through proxies and gateways. A model-backed search that returns no sources now counts as a failure, so the chain moves on to the next engine instead of showing an unsourced answer.
- `web/hosted` first tries a cheaper model on the session's own provider (e.g. Opus → Haiku, GPT-5.x → GPT-5.6 Luna, Gemini Pro → Flash) and falls back to the session model itself when the host does not offer it or the call fails.
- Image generation now tries the session provider's own image model first (e.g. GPT-5.x → `gpt-image-2`, Gemini → `gemini-3-pro-image`, Grok → `grok-imagine-image`), and a GPT-5+ session model generates images itself through the hosted image tool when its provider or proxy has no image model.
- The default image model chain now uses `openai/gpt-image-2`, `openai-codex/gpt-image-2`, and the GA `gemini-3-pro-image` (Google and OpenRouter) instead of `gpt-image-1` and the Gemini preview id.
- Reduced CPU while streaming replies and tool calls: the reveal no longer deep-compares frozen leading content on every flush, streamed argument extraction no longer re-verifies the whole prefix, and deltas no longer queue extension notifications when no extension listens for `message_update` ([#13650](https://github.com/can1357/oh-my-pi/pull/13650) by [@H4vC](https://github.com/H4vC)).
- Reduced CPU and allocations for in-memory reads (URLs, notebooks, converted documents), tool-result spill checks, write read-projection guards, and hashline prefix stripping ([#13650](https://github.com/can1357/oh-my-pi/pull/13650) by [@H4vC](https://github.com/H4vC)).

### Fixed

- Fixed alt+p and `/switch` model picker latency by avoiding unnecessary catalog rebuilds
- Fixed `--tools` with an unknown name printing a stack trace and listing only the tools left after filtering; it now prints a clean error naming unknown tools, built-in tools unavailable in the session, and the built-in and registered tools ([#13623](https://github.com/can1357/oh-my-pi/pull/13623) by [@H4vC](https://github.com/H4vC))
- Fixed unknown CLI flags exiting 1 with an extra "ended before completing" line instead of exiting 2 ([#13623](https://github.com/can1357/oh-my-pi/pull/13623) by [@H4vC](https://github.com/H4vC))
- Fixed a mistyped `--model` in print mode telling you to set an API key; it now suggests the closest available models ([#13623](https://github.com/can1357/oh-my-pi/pull/13623) by [@H4vC](https://github.com/H4vC))
- Fixed the alt+p / `/switch` model picker taking seconds to appear: it rebuilt the whole model catalog on every open before painting, and now re-reads it only when startup discovery is still landing or models.yml changed
- Fixed `tool_call` `additionalContext` being delivered more than once when several extension or hook handlers on the same call returned identical text ([#13633](https://github.com/can1357/oh-my-pi/pull/13633) by [@andrebrait](https://github.com/andrebrait))
- Fixed hosted OpenAI web search on hosts that accept only string tool_choice values, such as Command Code ([#13666](https://github.com/can1357/oh-my-pi/pull/13666) by [@riicodespretty](https://github.com/riicodespretty))

### Removed

- Removed the web search provider picker from `omp setup`; set the `web` model role (or keep the free default chain) instead.

## [18.4.2] - 2026-09-28

### Added

- The shell's `cp` builtin accepts macOS's `-c` (clone where possible, else copy; same as `--reflink=auto`).

### Changed

- Removed unused timestamp metadata from model usage tracking queries to optimize database overhead
- Improved session storage reliability by using atomic inode identity verification for lock management
- Optimized internal role chain resolution and caching to reduce event-loop contention during judge initialization
- On macOS, the shell's `cp` builtin now also clones (copy-on-write) when overwriting an existing file, instead of rewriting its data; the destination keeps its permissions, and hard-linked destinations are still written in place.
- The `find` tool now fails with a timeout error after 20 seconds instead of blocking the turn when the judge model stalls.
- Reduced main-thread stalls with many agents running: `read` code summaries now parse off the main thread, streamed tool-call snapshots no longer deep-copy growing argument text on every delta, and model-cache reads skip re-parsing unchanged rows.
- Reduced CPU while an agent streams: the working-row token rate and status line no longer re-tokenize or re-resolve settings every frame, and `^` model mentions no longer rebuild the model scope per keystroke.
- `task` and `/vibe` subagents now get their own Python kernel and JS/Ruby/Julia eval state instead of sharing the parent's, so agents can no longer overwrite each other's variables or reset each other's kernels.
- On Windows, the shell's `cp` builtin now clones files (copy-on-write) on ReFS and Dev Drive volumes by default, falling back to a regular copy elsewhere; `--reflink` and `-c` no longer fail there.

### Fixed

- Fixed mouse handling ignoring per-mode TUI mouse setting
- Fixed the shell's `cp --reflink=always` emptying an existing destination when the filesystem cannot clone; the destination is now left untouched.
- Fixed `block-clone` task isolation on Windows ReFS and Dev Drive volumes failing on files whose size is not a whole number of clusters, larger than 4 GiB, or sparse.
- Fixed Google Antigravity requests failing with `429 RESOURCE_EXHAUSTED` on every turn: the system prompts' RFC 2119 conventions line is reworded so the endpoint no longer rejects it ([#13379](https://github.com/can1357/oh-my-pi/pull/13379) by [@heshuoshuo0512](https://github.com/heshuoshuo0512))
- Fixed CRLF `SKILL.md` files injecting raw YAML frontmatter into user-invoked and autoload skill messages ([#13590](https://github.com/can1357/oh-my-pi/issues/13590)).
- Fixed Cursor native Grep ignoring requested context, Read negative offsets starting at the top, and Delete reporting zero-byte files ([#13600](https://github.com/can1357/oh-my-pi/issues/13600)).

## [18.4.1] - 2026-09-28

### Changed

- With LSP disabled (`--no-lsp` or `lsp.enabled: false`), startup skips language-server discovery and warmup, and the welcome screen no longer shows the LSP Servers section
- The first frame's status bar now renders live at the current terminal width from the cached model, thinking level, and status-line settings instead of replaying an `…`-filled snapshot: path and git branch are always current, the context gauge shows the window without a stale percent, git dirty counts no longer blank out when the session bar takes over, and folders that never ran omp paint the bar (and your theme) too.
- Moved the composer startup cache (theme, welcome, recent sessions, LSP rows, status bar) from per-project JSON files under `cache/composer/` to a single `cache/composer.db`; the old directory is no longer read and can be deleted.
- Improved interactive startup: the session status bar appears sooner because `retry.fallbackChains` validation, the background model-catalog refresh, and project daemon registration no longer block the first session frame.
- Reduced CPU use from subagent HUD repaints during active sessions ([#13245](https://github.com/can1357/oh-my-pi/pull/13245) by [@iliaal](https://github.com/iliaal)).
- Clarified which provider transports honor `thinkingBudgets` and that local OpenAI-compatible models use effort controls instead ([#13503](https://github.com/can1357/oh-my-pi/issues/13503)).
- `/fork` now prints how to resume the session it leaves behind (`omp --resume <id>` or `/resume <id>`) instead of the new transcript's filename ([#13338](https://github.com/can1357/oh-my-pi/pull/13338) by [@LlemonDuck](https://github.com/LlemonDuck))
- `/vibe` status checks no longer redraw every worker the director killed: `vibe_wait` and `vibe_list` leave killed sessions off the wall with a `N killed hidden` count, and `vibe_list` collapses them to one trailing line naming the most recent (transcripts stay at `history://<id>`) ([#13073](https://github.com/can1357/oh-my-pi/pull/13073) by [@igasmi](https://github.com/igasmi)).

### Fixed

- Fixed `find` exhausting memory on trees with many matching lines: its keyword scan now counts matches as they stream in, holding a few hundred MiB where a 5-million-line tree took several GiB, and finishes faster ([#13495](https://github.com/can1357/oh-my-pi/issues/13495))
- Fixed a native compaction speculation that failed for good turning off background compaction for the rest of the cycle. With `compaction.methodOrder` such as `["remote", "soft"]`, speculation now moves to the next configured method and the threshold pass keeps deferring to it, instead of running that method on the blocking path ([#13478](https://github.com/can1357/oh-my-pi/pull/13478) by [@andrebrait](https://github.com/andrebrait)).
- Extensions that register bash through the legacy `createBashTool`/`createBashToolDefinition` with a `spawnHook` no longer make every bash call fail with `ready and env require a service name.` ([#13461](https://github.com/can1357/oh-my-pi/pull/13461) by [@sjawhar](https://github.com/sjawhar))
- Fixed `/new` with automatic thinking starting the new session at the previous session's classified effort instead of the provisional level, both in its first `thinking_level_change` entry and on the wire ([#13383](https://github.com/can1357/oh-my-pi/issues/13383))
- Fixed a corrupt `agent.db` crashing every launch with `no such table` (for example `hint_usage`) instead of being preserved and recreated ([#13530](https://github.com/can1357/oh-my-pi/pull/13530) by [@Hunter-124](https://github.com/Hunter-124))
- Fixed `edit` rejecting a one-line replacement of an `if` opener, `case` label, or function signature with another of the same shape as an "ambiguous boundary" whenever another edit in the same batch broke the file's syntax; it now applies with the usual syntax-error warning. ([#13522](https://github.com/can1357/oh-my-pi/pull/13522))
- Jujutsu status and diffs now report renames and copies (`R`/`C`, `rename from`/`rename to`) the way `jj status` and `jj diff` do, instead of a delete plus an add ([#13406](https://github.com/can1357/oh-my-pi/pull/13406) by [@sjawhar](https://github.com/sjawhar)).
- Fixed a subagent that finished before a later step failed (such as the isolation merge) losing its evidence: the `task` result now names the child's exit status and `agent://` output, keeps that output on disk, and is marked as an error ([#13557](https://github.com/can1357/oh-my-pi/pull/13557) by [@aktanazat](https://github.com/aktanazat))
- Fixed SDK sessions created with `agentDir` loading user rules (`rules/`, `RULES.md`) and custom tools from the default agent dir instead of that `agentDir`; `discoverCustomToolPaths` and `discoverAndLoadCustomTools` accept an `agentDir` argument ([#13558](https://github.com/can1357/oh-my-pi/pull/13558) by [@aktanazat](https://github.com/aktanazat))
- Reduced daemon broker metadata writes for historical services when owners reconnect or the broker restarts ([#13471](https://github.com/can1357/oh-my-pi/pull/13471) by [@Dante-dan](https://github.com/Dante-dan)).
- Fixed compaction re-emitting the whole transcript into native scrollback when `display.collapseCompacted` is off, for both the automatic compaction-end and the manual `/compact` path ([#12140](https://github.com/can1357/oh-my-pi/issues/12140), [#13235](https://github.com/can1357/oh-my-pi/pull/13235) by [@holny](https://github.com/holny))
- Subagents can submit their preceding report with a data-less yield after a finish reminder ([#12837](https://github.com/can1357/oh-my-pi/pull/12837) by [@iliaal](https://github.com/iliaal)).
- Fixed session dispose losing the final message and exit record on SQL/indexed session storage ([#13415](https://github.com/can1357/oh-my-pi/pull/13415) by [@sjawhar](https://github.com/sjawhar))
- Fixed the `recall`, `reflect`, and `memory_edit` tool descriptions naming each other by bare name when those tools are reachable only as `xd://` devices ([#13207](https://github.com/can1357/oh-my-pi/pull/13207) by [@andrebrait](https://github.com/andrebrait)).
- Listed the directories searched for agent files in the `task` tool's unknown-agent error, with the home directory shortened to `~`
- Fixed sessions and subagents of the same agent in different working directories (such as one git worktree per task) never sharing the cached Anthropic system prompt: context files, workspace tree, workspace roots, and other directory-specific sections now come after the static system prompt, which stays a cache hit across directories ([#13104](https://github.com/can1357/oh-my-pi/issues/13104))
- Fixed the startup "What's New" heading and config warnings keeping the dark palette on a light terminal: they were colored before the terminal reported its background, so the heading rendered near-white on white. Both now resolve their color at render time and follow the auto theme switch
- Fixed idle `display: true` custom messages (such as extension `pi.sendMessage` notices sent without starting a turn) not appearing in the transcript until the session was reloaded ([#12718](https://github.com/can1357/oh-my-pi/pull/12718) by [@Broglah1](https://github.com/Broglah1)).
- Fixed `omp usage` ignoring usage providers registered by extensions, which left those accounts listed as having no usage data; `omp usage` now also accepts `-e`/`--extension` and `--no-extensions` ([#13579](https://github.com/can1357/oh-my-pi/issues/13579))
- Fixed a task model saved in `/agents` being ignored for the rest of the session after an Alt+P session-only pick ([#13345](https://github.com/can1357/oh-my-pi/issues/13345)).
- Fixed tool calls made through an `xd://` alias being recorded under the alias, which made OpenAI/OpenRouter Responses replay reject every later request ([#13352](https://github.com/can1357/oh-my-pi/issues/13352)).
- Fixed pasted images in skill invocations not reaching the configured vision model when the main model supports only text ([#13480](https://github.com/can1357/oh-my-pi/issues/13480)).
- A provider listed in `disabledProviders` no longer answers through a retry fallback chain, an advisor or a restored model, and gets no credential however one of its models was selected ([#13194](https://github.com/can1357/oh-my-pi/pull/13194) by [@sjawhar](https://github.com/sjawhar)).
- Fixed `glob` silently clamping `limit` above 200 while advising `Use limit=<clamped>` retries: a clamped request is now disclosed up front and the "Use limit=" advice is dropped once the hard cap is reached ([#13263](https://github.com/can1357/oh-my-pi/issues/13263))
- Fixed subagents that stop to wait for their own background job failing with a missing yield instead of waiting for the job ([#13305](https://github.com/can1357/oh-my-pi/issues/13305)).
- Fixed a failed session append leaving partial bytes behind on Windows, where ftruncate is refused on the append handle: the rollback now reopens the file without O_APPEND and verifies it is still the same file before truncating ([#13362](https://github.com/can1357/oh-my-pi/pull/13362) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed plugin installation failing on Windows outside developer mode by linking the plugin through a directory junction, matching the marketplace link ([#13364](https://github.com/can1357/oh-my-pi/pull/13364) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed the grep tool searching subdirectories for globs whose base path merely resolved to the cwd: only globs spelled without a directory prefix (like `*.ts`) now match at any depth, while `./*.ts` and absolute paths stay scoped to their directory ([#13360](https://github.com/can1357/oh-my-pi/pull/13360) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed the `ask` tool's "Other (type your own)" prompt sending RPC and SDK clients a terminal-rendered title (options with icon glyphs, lines clipped to the terminal width) instead of the question text; the interactive TUI's own ask dialog is unaffected ([#13477](https://github.com/can1357/oh-my-pi/pull/13477) by [@andrebrait](https://github.com/andrebrait))
- Fixed prewalk targets registered by extensions resolving before their provider was loaded. The hand-off now retries after extension registration, preserves role fallback order, and refreshes a cold runtime provider when needed.
- Fixed saving settings on Windows through a symlinked `config.yml` whose target contains `..` writing a file other than the one the link reads, and `agent.db` staying open after its storage is closed ([#13351](https://github.com/can1357/oh-my-pi/pull/13351) by [@Vortex727](https://github.com/Vortex727))
- Fixed grep line ranges (`path:N-M`) returning out-of-range lines for absolute paths with `./` or `..` segments ([#13296](https://github.com/can1357/oh-my-pi/pull/13296) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Fixed service requests the project's service broker cannot parse, such as commands added by a newer omp after an update, waiting 30 seconds to time out; the broker now rejects them immediately with the reason ([#13301](https://github.com/can1357/oh-my-pi/pull/13301) by [@eggpeat](https://github.com/eggpeat)).
- Fixed sessions stopping on "Anthropic stream stalled while waiting for the next event" (and other mid-stream stalls, HTTP/2 resets, premature closes, or sockets closed mid-response) when the connection died after the reply's text had already rendered. Replay was refused to avoid duplicating shown text and the tool-turn continuation needed a tool call, so text-only turns had no recovery; the partial turn is now kept and the model is asked to continue from where it stopped, up to 3 times per prompt when `retry.enabled` is on ([#13333](https://github.com/can1357/oh-my-pi/pull/13333) by [@jerryfane](https://github.com/jerryfane))
- Fixed editing one fallback chain in the model hub, or one agent in `/agents`, saving every chain or agent a `--config` overlay supplies into `config.yml` ([#13308](https://github.com/can1357/oh-my-pi/pull/13308) by [@Vortex727](https://github.com/Vortex727))
- Fixed `omp install --dry-run <local-path>` and `omp plugin link --dry-run` linking the plugin and writing the lockfile instead of only previewing ([#13241](https://github.com/can1357/oh-my-pi/pull/13241)).
- Sessions containing assistant messages with no recorded usage now open with that usage counted as zero, instead of crashing on load with `undefined is not an object (evaluating 'usage.cacheRead')` ([#13386](https://github.com/can1357/oh-my-pi/pull/13386) by [@ParadaCarleton](https://github.com/ParadaCarleton)).
- Fixed rules with an `astCondition` and `interruptMode: always` letting the matching `write` or `edit` run before the interrupt, so the file changed on disk even though the rule fired; the call is now blocked before it executes ([#13303](https://github.com/can1357/oh-my-pi/pull/13303) by [@JYeswak](https://github.com/JYeswak))
- Fixed rules not applying to tool calls made from inside `eval` (for example `tool.write(...)`), which ran without any rule check; they are now checked the same way as direct calls ([#13316](https://github.com/can1357/oh-my-pi/pull/13316) by [@JYeswak](https://github.com/JYeswak))
- Fixed bash calls whose optional fields arrive filled with empty values being rejected as service starts ([#13182](https://github.com/can1357/oh-my-pi/issues/13182)).
- Fixed keyless vLLM providers failing every request with "No API key found" ([#13246](https://github.com/can1357/oh-my-pi/issues/13246)).
- Fixed the Agent Hub usage gauge measuring a subagent against its startup model's context window after a fallback model swap ([#13061](https://github.com/can1357/oh-my-pi/pull/13061)).
- Fixed HTML session exports failing to render offline or under a strict script CSP; the viewer libraries are now inlined ([#12948](https://github.com/can1357/oh-my-pi/issues/12948)).
- Fixed hashline edits rejecting files whose names contain `#` (such as yadm alternate files) ([#13428](https://github.com/can1357/oh-my-pi/pull/13428)).
- Fixed a module created with `write` leaving the importing file stuck on TS2307 in typescript-language-server ([#12925](https://github.com/can1357/oh-my-pi/pull/12925)).
- Fixed startup waiting up to 10s on an unresponsive LM Studio loopback probe; the probe now gives up after 250ms like Ollama and llama.cpp ([#12945](https://github.com/can1357/oh-my-pi/issues/12945)).
- The interactive `/usage` dashboard keeps connected accounts visible when some or all usage lookups fail, showing unavailable usage instead of hiding accounts ([#13476](https://github.com/can1357/oh-my-pi/pull/13476) by [@aktanazat](https://github.com/aktanazat)).
- Fixed multiline pastes splitting into separate submissions after a terminal drops bracketed-paste mode, and text typed right after Enter being erased by the post-submit clear ([#13440](https://github.com/can1357/oh-my-pi/pull/13440) by [@Dante-dan](https://github.com/Dante-dan)).
- Fixed subagents never compacting when the parent sets `compaction.midTurnEnabled: false`; a subagent's run is a single turn, so subagents keep mid-run compaction on unless a spawn overrides it ([#13212](https://github.com/can1357/oh-my-pi/pull/13212)).
- Fixed the exit resume hint so the `omp --resume <id>` command prints on its own line, letting triple-click select just the command ([#12748](https://github.com/can1357/oh-my-pi/pull/12748) by [@F0Rextasy](https://github.com/F0Rextasy)).

## [18.4.0] - 2026-09-28

### Added

- Added the `telemetry.otlpExportEnabled` setting under Settings → Providers → Privacy to disable OTLP trace, log, and metric export even when `OTEL_*` endpoints are configured; exporting remains enabled by default.
- Added a first-launch warning when Python evaluation is enabled but no working Python interpreter is available, with guidance for configuring `python.interpreter` and checking the installation with `omp setup python --check`.

### Changed

- Updated `omp stats` and `/stats` to open the redesigned dashboard immediately while session data synchronizes in the background with live progress; `--json` and `--summary` continue to synchronize before producing output.
- Replaced the stats dashboard’s Behavior page with a Frustration page that can classify messages using the `judge` model role, showing an estimated cost before analysis and recording `/stats` spending in the current session.
- Clarified the `eval` tool documentation to explain that its kernel may be shared with the parent session and concurrent task subagents.

### Fixed

- Fixed `/tree` reopening saved Ask results instead of navigating past them when an optional preview was saved as `null`.
- Fixed the legacy `createGrepTool()` API when searching with both a file path and a `glob` filter.
- Improved task and subagent reliability: eligible saved usage resets are now redeemed automatically when polling is throttled or transient failures occur, concurrent tasks share confirmed resets, headless subagents retain assignments across session transitions, tagged `^model` agents are available to nested subagents, and `wait` returns promptly with information about still-running work when no owned jobs are available.
- Fixed SDK requests using `ApiKeyResolver` to wait for a nearby healthy credential when a drained account’s quota block is about to expire, instead of immediately failing with a multi-hour quota error.
- Fixed Anthropic requests failing after native compaction when experimental context notes were enabled.
- Fixed Windows path handling for 8.3 short paths, including project-directory detection and home-directory display in status, tool labels, and errors.
- Fixed `edit` `PUT >N` producing syntactically invalid code when inserting shallower constructs near closing braces.
- Fixed Windows one-shot commands, including `omp update`, incorrectly reporting successful completion as an error; also fixed this behavior when no user npm or Bun configuration file exists.
- Fixed missing judge token counts corrupting session usage totals and displaying `$NaN`.
- Fixed Cursor sessions under-reporting token usage and cost, compacting based on the wrong context measurement, and applying shell-command timeouts in the wrong units.
- Updated goal mode to wait for user input when all remaining todos are blocked instead of repeatedly requesting approval.
- Fixed `pi-background-tasks` 2.6.0 and later failing to load due to a missing legacy `pi-ai` compatibility export.
- Fixed blob broker requests when `PI_PROXY` is configured.
- Fixed `generate_image` reporting the catalog model instead of the image model actually used by the ChatGPT/Codex backend; saved image metadata now reflects the provider-returned size and quality.
- Fixed fast-model fallback selection so it no longer chooses Gemini or MiniMax models when no `smol` role is configured.
- Fixed extension tool renderers using upstream pi’s `renderCall(args, theme, context)` signature failing to render.
- Fixed Nix flake and NixOS module builds failing because the native package version stamp was not recognized.
- Fixed Nix dependency-lock checks failing after obsolete stats chart dependencies were removed.

## [18.3.5] - 2026-09-27

### Added

- Added API-key-billed OpenAI Responses web search (`openai/gpt-6-luna`, then `openai/gpt-5.6-luna`), tried after every Codex entry in the default search fallback chain so ChatGPT-subscription search is exhausted before any API usage is billed ([#13467](https://github.com/can1357/oh-my-pi/pull/13467) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Added prompt-cache warming, ported from [earendil-works/pi](https://github.com/earendil-works/pi): shortly before a prompt-cache entry expires, the main agent loop replays its last request and cuts the replay off at the first generated token, so idle gaps no longer force a full-prefix cache re-write. A refresh fires only when the expected avoided-miss cost clears its cost by $0.05, and warming stops as soon as a refresh misses the cache. Controlled by `providers.cacheWarming` (`off` / `streaming` / `idle`, default `idle`); idle warming covers 5-minute entries only, and models without a declared `promptCache` lifetime are never warmed. Extensions can override each decision through the `cache_warming_decision` event ([#12699](https://github.com/can1357/oh-my-pi/pull/12699) by [@KamijoToma](https://github.com/KamijoToma)).

## [18.3.4] - 2026-09-27

### Breaking Changes

- Replaced the `task` tool's `complexity` field with `solutionSpace`, a description of how open-ended the subtask is; `auto` thinking for spawned subagents now picks effort from it alone

### Changed

- `auto` thinking now picks effort for every turn by how open-ended the problem is, so large volumes of mechanical work no longer raise it

### Fixed

- Fixed agents looping for hours when every turn spends the whole output limit on reasoning: length-stop retries now tell the model its reasoning was discarded and to act in smaller steps, and a subagent whose length-stop recovery gives up now fails with that error instead of being re-prompted into the same loop
- Fixed tagging a model with `^` mid-session dropping the provider prompt cache for every following turn: new `m<N>` pseudonyms now arrive as a hidden session notice instead of rewriting the `task` description, which only absorbs them at a base-prompt rebuild

## [18.3.3] - 2026-09-27

### Added

- Added a unified predictive text engine with N-gram, SmolLM2, and macOS native providers, including cross-engine blending, background model downloads, and a cross-process prediction daemon.
- Added the `omp predict` command for evaluating completion performance and support for ingesting existing Claude Code and Codex prompt histories to bootstrap predictions on new installations.
- Added `omp skill list [dir] [--json]` to report skills resolved for a session directory, including discovery warnings in JSON output.
- Added a centralized progress display for background tool and model downloads, including support for downloading the SmolLM2-135M word-completion model.
- Added dynamic evaluation guidance through hidden session notices.
- Added a required `complexity` rationale to the `task` tool to improve automatic thinking-depth selection.
- Agents using `task` or `bash` now receive the `wait` tool for background-process coordination, and subagents can receive it when explicitly requested.
- Added context-aware suggestions to empty composers based on agent activity and effort.
- Added optional global or per-project memory scopes to the `retain` and `learn` tools when Mnemopi scoping is enabled.
- Added `/btw` to focused subagent views for asking questions about that agent's transcript with separate side-conversation history.

### Changed

- Completion behavior now uses the N-gram engine for standard `auto` completion across platforms, with blended N-gram and SmolLM confidence scoring where applicable; the SmolLM2 model uses a 145 MB GGUF (Q8_0) download and is prefetched only when explicitly activated.
- Updated `spelling.autocomplete` to use an enum-based engine configuration.
- Completion ghost text is now preserved through manual keystrokes.
- Window input actions now default to background execution; set `takeover: true` to opt into foreground activation, with clarified cross-platform coordinate and activation behavior.
- `omp tiny-models download` can now download the word-completion model.
- Updated `/play` help, read-tool summaries, platform-aware shortcut labels, and other UI hints for clearer interaction guidance.
- Updated the empty-submit behavior to account for live-steered messages and surface pending live-steering status in the UI.
- `ps --all` now includes exited global services, while the default view shows live global services.
- Orchestrator task documentation now follows a Target/Change/Acceptance format.
- Slash-command and hint usage tracking is now persistent and namespaced.

### Fixed

- Preserved MCP `structuredContent` in live tool-result details so evaluation callers can consume server data without reparsing model-facing JSON; spilled results continue to retain an artifact reference without duplicating the payload in session history.
- Fixed Collab hosts becoming unable to reclaim a room after a brief network interruption; hosts now retry room recovery without losing guests or queued updates.
- Fixed one-shot commands that stopped before completing, such as `omp config set` on a fresh Windows profile, incorrectly exiting successfully without output; they now report failure with diagnostic guidance.

## [18.3.2] - 2026-09-25

### Added

- Added `ctx.agent` to the extension context, reporting whether the session is the top-level agent or a subagent, plus its registry id, agent definition name, task depth and parent id, so handlers rebound to subagent sessions can tell which agent they serve ([#13314](https://github.com/can1357/oh-my-pi/pull/13314) by [@andrebrait](https://github.com/andrebrait))
- Added tracking of Anthropic's usage-limit wrap-up allowance for Claude subscription accounts: after the 5-hour or weekly limit is reached, the status line and `/slow status` show `limit reached · wrapping up · resets HH:MM`, and the agent is told to wrap up when neither low priority nor extra usage will continue the work ([#13340](https://github.com/can1357/oh-my-pi/pull/13340) by [@H4vC](https://github.com/H4vC))

### Changed

- `providers.anthropic.slowMode` now controls only the low-priority lane; the usage-limit wrap-up allowance is tracked for every first-party Claude subscription account ([#13340](https://github.com/can1357/oh-my-pi/pull/13340) by [@H4vC](https://github.com/H4vC))
- Enter on the `/model` hub sidebar now moves focus to the model list (like →) instead of acting on the highlighted row ([#13347](https://github.com/can1357/oh-my-pi/pull/13347) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed the Windows bash tool exporting `TEMP`, `TMP`, and `TMPDIR` with 8.3 short names such as `ADMINI~1`, so they now match the long-form `pwd`/`$PWD` after `cd "$TEMP"` ([#13265](https://github.com/can1357/oh-my-pi/pull/13265) by [@CoderTCY](https://github.com/CoderTCY))
- `edit` and `write` no longer refuse handwritten files named `generated.go`, `generated.ts`, `generated.js`, or `generated.py`; these are treated as auto-generated only when their header carries a generated-code marker ([#13138](https://github.com/can1357/oh-my-pi/issues/13138), [#13139](https://github.com/can1357/oh-my-pi/pull/13139) by [@radkawar](https://github.com/radkawar))
- Fixed the `edit` tool warning that valid Go 1.26 `new(expr)` calls (e.g. `new(f(x))`) introduced a syntax error, and `ast_grep`/`ast_edit` reporting parse errors on them ([#13148](https://github.com/can1357/oh-my-pi/issues/13148), [#13149](https://github.com/can1357/oh-my-pi/pull/13149) by [@radkawar](https://github.com/radkawar))
- Fixed hashline `PUT N*` / `CUT N*` on the first statement of a block (for example a Go or Python function that opens with an `if`) also replacing or deleting every statement after it ([#13153](https://github.com/can1357/oh-my-pi/issues/13153), [#13154](https://github.com/can1357/oh-my-pi/pull/13154) by [@radkawar](https://github.com/radkawar))
- Fixed the `Full output: artifact://` link on large background bash and eval results pointing at a truncated copy with `[…elided…]` gaps instead of the complete output ([#13142](https://github.com/can1357/oh-my-pi/issues/13142), [#13143](https://github.com/can1357/oh-my-pi/pull/13143) by [@radkawar](https://github.com/radkawar))
- Fixed `grep` paths like `dir/*.go` also matching files in subdirectories of `dir` ([#13146](https://github.com/can1357/oh-my-pi/issues/13146), [#13150](https://github.com/can1357/oh-my-pi/pull/13150) by [@radkawar](https://github.com/radkawar))
- Fixed auto-compaction re-sending a failed native (server-side) compaction on every turn, re-reading the full context each time; after a failure a retry would repeat, the next configured method runs instead until a compaction succeeds ([#13310](https://github.com/can1357/oh-my-pi/pull/13310) by [@alphastorm](https://github.com/alphastorm))
- Fixed a `/slow off` session resending requests indefinitely when another session had activated the shared Anthropic low-priority lane ([#13340](https://github.com/can1357/oh-my-pi/pull/13340) by [@H4vC](https://github.com/H4vC))

## [18.3.1] - 2026-09-25

### Added

- Added a filter to the Esc Esc rewind selector: press `f` and type to show only items containing every word, then Enter to rewind ([#13295](https://github.com/can1357/oh-my-pi/pull/13295) by [@H4vC](https://github.com/H4vC))
- Added native filesystem support for `local://` and `omp://` URLs across file-search, content-search, AST, shell, and related tools, including support for virtual working directories.
- Added a native `cp` builtin for filesystem copy operations.
- Added IDA Pro integration for opening executables and IDA databases, browsing pseudocode, assembly, imports, exports, strings, and cross-references, and performing database-aware actions such as renaming, commenting, type editing, function creation, saving, and persistent Python execution.
- Added shared, project-scoped IDA database access with broker-managed host processes, configurable concurrency and idle cleanup via `ida.maxOpen` and `ida.idleCloseSec`, automatic autosaving, and universal Mach-O architecture selection with `:@<arch>` syntax and host-architecture detection. IDA features can be configured with `ida.enabled`, `ida.python`, and `ida.installDir`.
- Added the `/slow [on|off|status]` command for opting into lower-priority service tiers on OpenAI, Google, and Anthropic subscription sessions, including automatic continuation when Anthropic session limits are reached.
- Added the `providers.openaiLiveSteering` setting to control whether input can be delivered while a response is in progress.
- Added session-wide approval for configuration changes through an `Always for this session` option in `cfg://` prompts, with clear timeout handling for unanswered prompts.
- Added the `cfg://` protocol and a configuration registry for reading, modifying, unsetting, and reactively managing layered agent settings with approval and precedence feedback.
- Added paged reading for large files, with metadata that allows clients to recover and continue displaying results.
- Added per-agent compaction thresholds for task and evaluation subagents, configurable as percentages or fixed token limits without changing the main session threshold.
- Added trusted additional context for extension and hook tool results, including `ctx.addAdditionalContext()`, allowing instructions to reach the model without altering displayed tool results.
- Added dictation support to `/btw` follow-up input.
- Added support for multiple simultaneous browser instances, including concurrent Chrome and Edge connections.
- Added detailed benchmark phases for measuring single-user throughput, parallel scaling, and prefill performance, with automatic prefill sizing based on model context limits.
- Added opt-in CUDA support to the Nix package for tiny-model inference through ONNX Runtime.
- Added reliable RPC prompt lifecycle reporting with `prompt_result`, structured provider errors, session-settled state, prompt identifiers, event filtering, and `--no-ui` support for non-interactive hosts.
- Added RPC session management through `open_session`, plus corresponding TypeScript and Python client APIs including `openSession`, `setEventFilter`, `onPromptResult`, `onSessionSettled`, and `waitForSettled`.
- Added `attachment://` and `conflict://` resource URL handlers.
- Added a per-server MCP `instructions: false` option to keep a server's guidance out of the system prompt while retaining its tools.
- Added stale tool-result eviction for advisors: before each review, an advisor replaces its own `read`/`grep`/`glob` output from reviews older than the latest one with a short placeholder, so it stops re-sending that output on every request. The deltas it reviews, the notes it wrote, and other tool results such as `recall` are never touched. Turn it off with `advisor.evictStaleResults` ([#13238](https://github.com/can1357/oh-my-pi/pull/13238) by [@alnaggar-dev](https://github.com/alnaggar-dev))

### Changed

- Improved recovery from output-length and context-window limits so truncated but actionable turns can be retained and retries are handled more accurately.
- Shortened the default system prompt by approximately 150 tokens while preserving its guidance.
- Improved Anthropic fallback handling so credit tokens and signed thinking context are preserved across same-provider fallbacks.
- Improved filesystem safety and path consistency across virtual URL protocols, including symlink and containment validation and correct Windows long-path reporting.
- Improved IDA database resource management with project sharing, bounded concurrency, idle cleanup, autosave, and clearer database status in listings.
- Improved runtime configuration behavior with type-safe layered settings, live updates, and safe sequential saves.
- Improved authentication and credential management to support live broker and credential-store changes.

### Fixed

- Fixed concurrent project access by enforcing file locking across processes.
- Fixed Windows file reads with line selectors such as `:1-40`.
- Fixed `omp update` and startup update checks to honor configured npm registries, including scoped registries and authentication tokens.
- Fixed invalid auto-QA grievance reports blocking the rest of the upload queue; rejected reports are now surfaced with the server error while other reports continue.
- Fixed advisor reviews making unnecessary follow-up requests, losing context after pruning, using the wrong thinking effort, or sending excessively large edit diffs.
- Fixed `/login` crashes in source-link and development installs after extension loading.
- Fixed retry fallback loops that could continue indefinitely when the fallback resolved to the same effective request.
- Fixed setup wizard detection for Gemini web search when Antigravity OAuth is active.
- Fixed headless print mode failing to complete an advisor review when a configured fallback reviewer was available.
- Fixed embedded shell startup when the inherited working directory had been deleted.
- Fixed Codex usage displays showing stale subscription plans and corrected usage views that combined separate quota limits.
- Fixed explicit model and provider selections bypassing `disabledProviders`; disabled providers are now refused and skipped during fallback.
- Fixed memory storage errors so failed items and underlying storage failures are identified.
- Fixed malformed user-level `mcp.json` files preventing valid MCP sources from loading.
- Fixed Anthropic server-side fallback requests using invalid model names.
- Fixed large-output model requests failing near the context limit by adjusting the output allowance to the remaining context.
- Fixed tool references in system prompts for tools exposed only through `xd://` devices.
- Fixed dictation remaining active after a recording restart during transcription.
- Fixed automatic account sign-outs going unannounced; sessions now report the affected account and login action through interactive, print, JSON, and RPC output.
- Fixed duplicate MCP tool listings in the system prompt.
- Fixed supervised service exits being missed or repeatedly replayed instead of being delivered to the session that started the service.
- Fixed memory backend failures to identify the affected item and underlying storage error.
- Fixed `write xd://<tool>` validation behavior so devices can return precise schema-mismatch responses.

## [18.3.0] - 2026-09-24

### Breaking Changes

- The `hub` tool is deprecated; use `wait`, `write`, and the `proc://` protocols instead.
- The `irc.timeoutMs` configuration setting has been removed.
- The edit mode syntax now uses `*** Edit File:`, `*** Find`, and `*** Replace` headers instead of `SM:` headers.
- Cancelling a process through `write` now requires an explicit `proc://<id>/kill` target; other write targets validate content normally.

### Added

- Added `omp://` documentation scopes for `find` and `omp find`. Search all embedded harness documentation with `omp://` or a specific document with `omp://<file>.md`; results are returned as canonical URLs that `read` can open, including range selectors.
- Added extension support for ephemeral, `/btw`-style side turns through `ctx.runEphemeralTurn()`, with optional tool suppression and output/context limits without adding the turn to session history.
- Added background job and service management through the `wait` tool and `proc://` URLs, including supervised services in `bash` and direct agent messaging through `agent://` write targets.
- Added `*** Insert Before` and `*** Insert After` edit operations for adding lines without replacing existing code.
- Added the `toks` command for offline token counting, including support for Jev (TypeSafe Jev 1.13) encodings.
- Added automatic discovery of Apple Foundation Models on supported Apple silicon devices.
- Added `/changelog last [N]` for viewing the latest release or a selected number of recent releases.
- Added terminal-based OAuth authentication with `omp login`, including browser-assisted login, account and organization details, and automatic model discovery refresh. Added provider support for `org-scoped-identity`, `oauth-token-env`, and per-account OAuth priority/reserve policies through `auth.accountPolicies`, with policy state shown by `omp usage`.
- Added the `daybreak` badge to `omp usage` for enabled accounts.
- Added `/export` and `/usage` to focused subagent views for exporting a focused transcript and viewing account usage without returning to the main session.
- Pasted clipboard images are now saved in the session artifact directory, allowing agents to read, copy, or upload them by file path.
- Added `/annotate` for attaching notes to diffs, replies, session messages, files, or quoted text and inserting or sending those notes in prompts and reviews.
- Added configurable MCP startup behavior through `MCP_STARTUP_TIMEOUT_MS`/`mcp.startupTimeoutMs` and `OMP_MCP_REQUIRE_READY=1`, allowing headless runs to require MCP servers to become ready before the first turn.
- Added native judgment usage reporting, including error stop reasons and messages, and added `openrouter/~typesafe/jev-latest` as a native judge candidate.

### Changed

- Session compaction now supports native Anthropic snapshot branches and rewinds.
- The default `bash.autoBackground.strategy` is now `catalog`.
- The `Launch` configuration group has been renamed to `Services`.
- Terminal OAuth behavior is now consistent between `omp login` and `omp auth-broker login`.
- Judgment fallback now uses only native candidates, preventing prompted models from replacing failed native judges.
- Browser screenshot comparisons now tolerate minor rasterizer differences.

### Fixed

- Fixed credential-aware API key resolution during authentication rotation.
- Fixed comma-separated line selectors in `read`, `grep` paths, and `fetch`; selectors now read the requested range, while a bare number selects only that line.
- Fixed `write` reporting JavaScript character counts instead of UTF-8 byte counts.
- Fixed background job and service status reporting, including incorrect durations, reused job IDs, stale logs after named-service restarts, and foreground calls incorrectly appearing as background jobs.
- Fixed `wait` and agent messaging so completed subagent results and peer messages are delivered reliably, including when a wait is interrupted by an incoming message.
- Fixed headless print mode dropping or silently ignoring MCP servers that start slowly; it now waits within the configured timeout and warns when a server is not ready.
- Fixed reader-mode `fetch` sending inline SVG icons and base64 images as unreadable model input; alt text is retained instead.
- Fixed long non-Latin judged TTSR output exceeding token limits by applying token-aware truncation.

## [18.2.11] - 2026-09-23

### Fixed

- Fixed nested `eval` Todo updates not being reflected by the Todo tracker, including cases where a cell fails after committing an update.
- Fixed strict-mode structured-output validation for JSON Schemas without a root `type`, preserving their `items` and `required` keywords.
- Improved streamed TTSR whole-buffer matching to avoid repeated scans from the beginning of the buffer.
- Fixed plural browser queries when compiled binaries provide shallow stack traces.
- Fixed browser `tab.fill` timing out on pages whose animation frames stall.
- Fixed the first LSP diagnostics request returning no results while a newly started language server is still analyzing.
- `/shake thinking` now reports the number of tokens freed.

## [18.2.10] - 2026-09-22

### Added

- Added live benchmark results table with real-time model ranking and per-kind performance metrics
- Added dedicated prefill throughput reporting for prefill-focused benchmarks
- Added `/record` slash command to capture terminal sessions as replayable `.ompcast` files
- Added `omp play` CLI for terminal-based playback of session recordings
- Added intent descriptions to judgment batching
- Added live progress tracking for judgment batches in the TUI

### Changed

- Refined AI-assisted git staging verification to reduce false positives
- Updated `omp bench` default profile to `chat` and improved CLI flag documentation
- Coalesced judgment batch drain operations for better performance under high load

## [18.2.9] - 2026-09-22

### Added

- Added Claude saved resets to usage views and `/usage reset`, with automatic blocked-limit recovery and expiring-reset redemption controlled by `claudeResets`.
- Added support for searching embedded harness documentation with `find` and `omp find` using `omp://` scopes, including file-specific searches and `:start-end` selectors; results open directly through canonical `omp://` URLs.

### Changed

- Updated server-side fallback documentation and logic to target claude-opus-5-5
- Added support for claude-opus-5-5 to model priority registry
- Updated the read tool guidance to decode images inline by default and require an explicit `:img` selector for SVG rendering.
- Improved model discovery and fallback behavior: authentication failures are surfaced in the `/models` hub, and models without a matching role-specific fallback now use the default fallback chain.
- Improved resilience for subagents by retrying provider stream failures that occur after partial output and preserving configured ordered model fallbacks at startup.
- MCP OAuth with Google issuers now requests offline access so refresh tokens can be issued; repeated auth-broker token rotations also preserve the required refresh and client metadata.
- MCP servers from omp-plugins now expand `${CLAUDE_PLUGIN_ROOT}` and `${OMP_PLUGIN_ROOT}` in commands, arguments, and working directories.
- `/review` now uses the session's current working directory after `/move` or `/wt`.
- Pasted and dragged image files now retain their original filesystem paths so the agent can act on the source files directly.
- Custom sessions can now be moved across filesystems without losing transcripts or artifacts.
- `hub jobs` now returns a compact, non-consuming status summary instead of replaying completed output or consuming pending auto-delivery.
- The display-reset shortcut now works while the ask dialog has keyboard focus, and `tab.press()` provides a clear error for the legacy argument order.
- Wayland keyboard input now follows the compositor's active XKB layout instead of assuming a US layout.
- LSP diagnostics now refresh when watched files are created or deleted and after a server reload.
- Compiled bytecode binaries now start correctly when bundled dependencies use `import.meta.resolve`.

### Fixed

- Fixed JavaScript `eval` assignments in cells containing top-level `await` so they persist into subsequent cells.
- Fixed skill hints becoming out of sync with the active prompt after discarded rebuilds and in advisor sessions.
- Restored `pi.pi.askToolRenderer` for extensions that replace the built-in ask tool, preserving native rendering.
- Fixed npm plugin upgrades and reinstalls leaving stale or duplicate manifest entries that could break `bun install`.
- Fixed `eval` waits longer than approximately 24.8 days returning immediately because of native timer overflow.
- Fixed deleted sessions being resurrected from stale rewrite backups.
- Fixed `/collab` relay connections honoring `HTTPS_PROXY` and `NO_PROXY`.
- Fixed sessions remaining blocked by queued turns or Hindsight auto-recall after disposal or cancellation.
- Fixed edits to auto-generated files aborting the entire turn; they now return a tool-scoped error.
- Fixed Edit handling of invalid overlapping selections in multibyte text so the worker reports a match error instead of panicking.
- Fixed local memory consolidation on case-insensitive filesystems when project path casing changes between launches.
- Fixed first-time Xcode MCP connections on macOS by allowing the signed `omp` binary to request Apple Events permission.
- Fixed stale or duplicated TTSR trigger events during streaming.
- Fixed MCP OAuth credentials retaining their refresh endpoint and client metadata across repeated token rotations.
- Fixed local model and provider retry behavior for streamed and partially buffered failures.
- Fixed memory and session cleanup issues that could leave stale artifacts or inconsistent state.
- `lsp.formatOnWrite` now prefers a dedicated `isLinter` formatter server when a type-checker also claims the file ([#12847](https://github.com/can1357/oh-my-pi/pull/12847) by [@roboomp](https://github.com/roboomp)).
- `/extensions` no longer shows OMP-installed marketplace capabilities as disabled behind the foreign-plugin opt-in gate ([#12849](https://github.com/can1357/oh-my-pi/pull/12849) by [@roboomp](https://github.com/roboomp)).

### Removed

- Removed support for image query parameters (`?q=`) and bare image paths in the read tool.
- Custom models now honor provider-level `transport: pi-native` and send requests to the native gateway ([#12845](https://github.com/can1357/oh-my-pi/pull/12845) by [@joshrzemien](https://github.com/joshrzemien)).
- Fixed live models that match no `retry.fallbackChains` role primary (e.g. Fable after `/model`) resolving no chain, so a wait longer than `retry.maxDelayMs` aborted the session instead of walking `default` ([#12421](https://github.com/can1357/oh-my-pi/issues/12421)).
- Fixed skill hints drifting from the active prompt after discarded rebuilds or in advisor sessions ([#12148](https://github.com/can1357/oh-my-pi/pull/12148) by [@jerome-benoit](https://github.com/jerome-benoit)).
- Restored `askToolRenderer` on the extension namespace (`pi.pi.askToolRenderer`) after the pi-tui renderer migration dropped it, so extensions that shadow the built-in ask tool can keep the native rendering again. ([#12694](https://github.com/can1357/oh-my-pi/pull/12694) by [@xiechimon](https://github.com/xiechimon))
- Model discovery rejected with 401/403 now surfaces an authentication error in the /models hub instead of a silently empty model list. ([#12436](https://github.com/can1357/oh-my-pi/pull/12436) by [@xiechimon](https://github.com/xiechimon))
- Pasted or dragged image files now reach the agent with their original filesystem path, so it can read and act on the source file directly; clipboard screenshots keep working unchanged. ([#12404](https://github.com/can1357/oh-my-pi/pull/12404) by [@xiechimon](https://github.com/xiechimon))
- `/review` now runs VCS operations against the live session cwd after `/move` or `/wt` instead of the session-start checkout ([#12712](https://github.com/can1357/oh-my-pi/pull/12712) by [@F0Rextasy](https://github.com/F0Rextasy)).
- Reinstalling or upgrading an npm plugin no longer leaves stale or duplicate manifest edges that broke `bun install` ([#12727](https://github.com/can1357/oh-my-pi/pull/12727) by [@F0Rextasy](https://github.com/F0Rextasy)).
- TTSR now emits one `ttsr_triggered` event per streamed violation instead of one per evaluation pass ([#12729](https://github.com/can1357/oh-my-pi/pull/12729) by [@F0Rextasy](https://github.com/F0Rextasy)).
- Eval `wait()` timeouts above ~24.8 days no longer overflow the native timer and return immediately ([#12731](https://github.com/can1357/oh-my-pi/pull/12731) by [@F0Rextasy](https://github.com/F0Rextasy)).
- MCP OAuth against Google issuers now requests `access_type=offline` so refresh tokens are issued ([#12737](https://github.com/can1357/oh-my-pi/pull/12737) by [@F0Rextasy](https://github.com/F0Rextasy)).
- Deleting a session now also removes its stale `.bak` rewrite backups so the picker cannot resurrect it ([#12746](https://github.com/can1357/oh-my-pi/pull/12746) by [@F0Rextasy](https://github.com/F0Rextasy)).
- `/collab` relay WebSockets now honor `HTTPS_PROXY`/`NO_PROXY` like other transports ([#12762](https://github.com/can1357/oh-my-pi/pull/12762) by [@jacobcolyvan](https://github.com/jacobcolyvan)).
- `tab.press()` now rejects the inverted `press(selector, key)` call with a hint naming the corrected `(key, { selector })` form, instead of the key parser's opaque `Unknown key: <selector>` ([#12136](https://github.com/can1357/oh-my-pi/issues/12136)) ([#12266](https://github.com/can1357/oh-my-pi/pull/12266) by [@danilouchoa](https://github.com/danilouchoa)).
- The display-reset shortcut (`app.display.reset`, `alt+l` by default) now fires while the ask dialog holds keyboard focus, instead of being dropped silently; the #11215 global-listener promotion covered the other four editor display actions but missed this one ([#12217](https://github.com/can1357/oh-my-pi/issues/12217)) ([#12262](https://github.com/can1357/oh-my-pi/pull/12262) by [@danilouchoa](https://github.com/danilouchoa)).
- Custom sessions can move across filesystems without losing their transcript or artifacts ([#12360](https://github.com/can1357/oh-my-pi/issues/12360), [#12378](https://github.com/can1357/oh-my-pi/pull/12378) by [@Dante-dan](https://github.com/Dante-dan)).
- Fixed `hub jobs` replaying full output for every settled job and consuming pending auto-delivery; it now returns a compact non-consuming status summary ([#12547](https://github.com/can1357/oh-my-pi/pull/12547) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Compiled bytecode binaries now start correctly when bundled dependencies use `import.meta.resolve` ([#12133](https://github.com/can1357/oh-my-pi/pull/12133) by [@andrebrait](https://github.com/andrebrait)).
- Subagents now retry provider stream errors that arrive after buffered partial output, and such failures are reported as transport errors instead of schema-invalid results ([#12752](https://github.com/can1357/oh-my-pi/pull/12752) by [@bse-ai](https://github.com/bse-ai)).
- Edits targeting auto-generated files now return a tool-scoped rejection instead of aborting the whole turn ([#12499](https://github.com/can1357/oh-my-pi/pull/12499) by [@Dante-dan](https://github.com/Dante-dan)).
- Subagents with an ordered model fallback keep it reachable on startup when the parent default role shares the same primary model ([#12377](https://github.com/can1357/oh-my-pi/pull/12377) by [@Dante-dan](https://github.com/Dante-dan)).
- omp-plugins MCP servers now substitute `${CLAUDE_PLUGIN_ROOT}`/`${OMP_PLUGIN_ROOT}` in `command`, `args`, and `cwd` ([#12801](https://github.com/can1357/oh-my-pi/pull/12801) by [@holny](https://github.com/holny)).

## [18.2.8] - 2026-09-21

### Added

- Added comprehensive browser automation tools for accessibility auditing, React inspection, console and network monitoring, performance tracing, semantic DOM queries, tab management, screen recording with cursor overlays, downloads, custom initialization scripts, persistent storage, and WebMCP cross-frame tool discovery.
- Added support for buffered cloud transcription with OpenAI-compatible models.
- Added visual change detection for video processing, including FFMPEG analysis and SVG overlays.
- Added support for declaring native judges through custom providers using the `typesafe` and `openrouter-decisions` API values, with configurable base URLs, API keys, and headers.

### Changed

- Expanded browser security and resilience controls with configurable HTTPS error handling, domain allow-listing, and automatic tab recycling when security-sensitive state changes.
- Updated background job notifications to deliver output as follow-up messages and discourage unnecessary polling.
- Expanded the bash tool's documented auxiliary utilities and removed its truncation footer notice.

### Fixed

- Improved responsiveness in long sessions by significantly reducing the time required to scan provider context for credential patterns.
- Fixed native judges failing to honor configured request headers, enabling authenticated and header-routed judge providers to work as configured.
- Fixed LSP requests hanging when aborted while waiting for an earlier write to complete.

## [18.2.7] - 2026-09-21

### Breaking Changes

- Image-generation overrides now use model selectors, and web-search CLI overrides use --model instead of --provider.
- Removed the bash tool's env parameter.
- Eval judge(state, questions) is now awaited and returns answers directly; JudgmentHandle and judgment support in wait() have been removed.
- Removed support for the env parameter in the bash tool
- Remapped suspend to Ctrl+Alt+Z so Ctrl+Z can undo input edits.

### Added

- Added `find` tool for semantic workspace searching, allowing agents to locate behaviors and symbols using natural language
- Added `find` CLI command for performing semantic workspace searches
- Added batch evaluation with judge_batch(states, questions) / judgeBatch(...), including bounded background execution, incremental result and status access, per-item failure reporting, and the ability to wait for or reattach to jobs across turns or after a reset.
- Added the jevify magic keyword to have the agent establish an evaluation rubric before classifying bulk items and inspect only items flagged by the judge.
- Added omp web-search as an alias for omp search.
- Added tui.titleSpinner configuration to select the terminal-title working-state spinner (braille, dots, or line).
- Added Handlebars-based system prompt templates through SYSTEM_TEMPLATE.md, --system-prompt-template, and the SDK, with access to live settings and tool data.
- Added configurable image, web, speech, dictation, judge, and memory model roles with ordered fallbacks, legacy backend-setting migration, and omp models --kind filtering.
- Added native OpenRouter image generation, model-selected web-plugin search, and live discovery of TypeSafe judge models.

### Changed

- Updated agent system prompts to prioritize the `find` tool over `grep` and `glob` for behavioral lookups
- Refined system prompt instructions for XML tag handling and agent persona
- Updated sloppy edit tool syntax to use plain text headers instead of XML tags
- Improved startup performance by validating provider-qualified model selectors against only the relevant provider catalog.
- Reduced launch time for npm and compiled builds by embedding the model catalog more efficiently.

### Changed

- Ctrl+Z now restores an input draft cleared by Ctrl+C or trimmed by Command+Backspace, including its attached images and pastes.

### Fixed

- Fixed system prompt configuration validation so systemPromptTemplate and customSystemPrompt cannot conflict with a full systemPrompt replacement, including when values are empty.
- Added browser-relay support for listing eligible pages without attaching to or claiming them.
- Fixed Codex compatibility with the sloppy edit tool.
- Capped concurrent eval judge and completion requests to prevent large fan-outs from overwhelming judge and fallback models.
- Temporarily avoids retrying judgment requests with credentials that recently failed due to authorization or billing errors.
- Fixed image and speech fallback models disappearing after discovery and eliminated incorrect incompatibility warnings for providers without credentials.
- Fixed resume and continue flows to hide empty sessions.
- Fixed edit operations that could loop after empty insertions or fail on Unicode no-op and overlapping duplicate matches.
- Fixed live subagent messages being delayed by agent discovery and roster discovery looping on dot-named transcripts.
- Fixed llama.cpp discovery and routing for PrismML Bonsai 2 27B GGUF models, including support for cached models and the Qwen 3.8 thinking-level ladder.

## [18.2.6] - 2026-09-18

### Fixed

- Fixed clipboard paste stalling on an empty clipboard; image and text clipboard reads now run concurrently so the empty-clipboard status surfaces after the slower read instead of the sum of both.
- Fixed memory recall blocks carrying a minute-resolution `Current time` stamp that dirtied the cached system prompt on every refresh; recall rows already carry dates, so the stamp is removed.
- Fixed `omp auth-broker token` and `omp auth-gateway token` exiting silently without creating a token on Windows when no token file exists yet; token and config reads now use `node:fs` instead of `Bun.file`.

## [18.2.5] - 2026-09-17

### Breaking Changes

- Moved terminal UI modules—including themes, tool renderers, chat, overlay, status-line, composer, setup wizard, and Git/PS/debug apps—to `@oh-my-pi/pi-tui`. The corresponding `@oh-my-pi/pi-coding-agent` subpaths no longer exist; names re-exported from the package root remain unchanged.

### Added

- Added `omp stream` for livestreaming terminal sessions at `live.omp.sh/<your Stencil username>`, with viewer chat, pane-per-session display for sessions in the same directory, screen redaction, and configurable `stream.serverUrl` and `stream.redactPatterns` settings. Use `--server` to override the stream server, `--title` to set a title, and `--no-tui` to retain the line-based log interface.
- Added Stencil account support to `/login`. `omp stream` uses a signed-in Stencil account or `STENCIL_API_KEY` for channel ownership and authentication. Sensitive environment, dotenv, `secrets.yml`, credential-shaped, and configured pattern-matching values are redacted before screen data is transmitted.
- Added faster keyless web search fallback by prioritizing the default keyless Parallel provider ahead of Perplexity.

### Changed

- Improved parent IRC message prompts to make interruption handling more reliable.
- Improved subagent task labels and plan filenames to use concise, action-oriented descriptions.
- Updated CLI byte sizes to use decimal KB units and made duration displays coarser and easier to read.

### Fixed

- Fixed `edit` auto-repair waiting up to 60 seconds when the `smol` model does not respond; it now times out after 20 seconds and reports repair start and timeout details.
- Fixed subagents leaving queued parent messages behind after tool interruptions.
- Fixed a subagent burning its whole run on `yield` calls that never finish it: an incremental-only `yield` turn no longer bypasses the request budget, and the forced final `yield` ends the run ([#12351](https://github.com/can1357/oh-my-pi/pull/12351) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Fixed `browser.open({ app: { relay: true } })` waiting for the full tool timeout when no relay extension is installed or reachable; it now fails promptly with an actionable error while preserving the wait for a connected extension to recover.
- Fixed `edit` handling of ellipsis markers, inline closing tags, copy-ready corrections, and retries, including cases that could insert literal markers, misreport matches, omit the file target, or panic.
- Enabled `edit.enforceSeenLines` by default to reject hashline edits anchored to content that was not displayed, and prevented stale-tag recovery from applying edits to a structurally different duplicate construct ([#12369](https://github.com/can1357/oh-my-pi/pull/12369) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Fixed startup failures when the plugins directory or its manifest cannot be read; inaccessible plugin roots are now skipped with a warning.
- Fixed generation token-rate displays for subagents and restored the main session's reading after switching focus.
- Fixed subagent HUD labels and plan filenames being populated with example prompt text on smaller models.
- Improved shell, file, session, and persistence operations to avoid unnecessary repeated work, improving responsiveness and resource usage.
### Changed

- Ctrl+Z now undoes input edits, including accidental Ctrl+C clears and Command+Backspace deletion; suspend the application with Ctrl+Alt+Z.

## [18.2.4] - 2026-09-17

### Added

- Added an optional live generation speed readout via `composer.tokenRate`, showing smoothed tokens-per-second output in the working row and keeping the rate visible between turns.
- Added TypeSafe provider support through `/login typesafe` or `TYPESAFE_API_KEY`. TypeSafe can power thinking-level detection, unexpected-stop detection, and AI-assisted git staging with calibrated judgment probabilities; configure `providers.judgmentProvider` as `auto`, `typesafe`, or `llm` to select the judgment backend.
- Added the `judge(state, questions)` evaluation helper for Python and JavaScript cell code, supporting typed choice, boolean, and score judgments. It returns a handle whose `.wait()` method provides answers and probabilities, using TypeSafe when configured and available or a fallback chat model otherwise.

### Changed

- Unified thinking-level detection, unexpected-stop detection, and AI-assisted staging around a shared judgment system with automatic fallback across configured models when TypeSafe is unavailable or cannot complete a request. AI-assisted staging now evaluates files as a single batched judgment while preserving one yes/no decision per file.

## [18.2.3] - 2026-09-17

### Breaking Changes

- Config-backed headers now resolve asynchronously through `ModelRegistry.getProviderHeaders()` or `resolveModelHeaders()`; removed the synchronous `config/model-config-values` module.
- Removed the unused `ConfigFile.getMtimeMsAsync()`, `tryLoadAsync()`, `loadAsync()`, and `loadOrDefaultAsync()` methods.
- Custom SQL session clients must support transactions for atomic renames.

### Added

- Type `^` to tag a model for delegation, with atomic display-name chips and session-persisted `m1`, `m2`, … agents available to task and eval.
- Provider login and setup support masked secret prompts; RPC rejects secret prompts rather than requesting ordinary input.

### Changed

- Shell-backed API keys and headers resolve asynchronously without freezing terminal input or running during catalog construction.

### Fixed

- macOS process discovery now retains the complete PID list when locating executables and descendants. ([#12290](https://github.com/can1357/oh-my-pi/pull/12290) by [@iliaal](https://github.com/iliaal))
- Reduced snapshot-recording stalls when a session retains large file histories. ([#12279](https://github.com/can1357/oh-my-pi/pull/12279) by [@iliaal](https://github.com/iliaal))
- Cancelled background jobs remain tracked until execution finishes, so cleanup cannot report completion prematurely after retention expires. ([#12278](https://github.com/can1357/oh-my-pi/pull/12278) by [@iliaal](https://github.com/iliaal))
- Fixed localized edits rewriting unrelated bytes in files with invalid UTF-8; these edits now fail without modifying the file. ([#12277](https://github.com/can1357/oh-my-pi/pull/12277) by [@iliaal](https://github.com/iliaal))
- Fixed sloppy edits crashing with a char-boundary panic instead of reporting a match error when the file contains multibyte (e.g. CJK) text.
- Fixed retry timing reliability in agent sessions by ensuring sleep durations are monotonic
- Fixed data stability issues when processing streamed lines
- Resolved same-path move failures in indexed session storage
- Restricted and revived subagents retain parent-loaded extension hooks without enabling extension-contributed tools.
- Revived subagents honor the owning session's extension-discovery restrictions.
- Secret login answers stay hidden in later prompts and cannot be recovered through undo or yank.
- SQL session renames preserve data on same-path moves, missing sources, and failed overwrites.
- MySQL session writes no longer use deprecated upsert value references.
- MCP SSE requests honor one response deadline and report timeouts correctly without replaying accepted tool calls.
- Legacy extension package-import patterns follow native prefix precedence.
- Bundled extensions observe theme initialization and changes through the existing live `theme` export.
- Configured discovery models retain request-time credentials after offline cache reloads and failed refreshes.
- Runtime API-key overrides retain precedence over configured credentials.
- Element handles returned by `tab.waitForSelector`, `tab.$`, and related selector helpers can now be passed as arguments to `tab.evaluate` inside `tab.run` instead of failing with "JSHandles can be evaluated only in the context they were created".

## [18.2.2] - 2026-09-16

### Added

- Expanded built-in secret obfuscation to detect credentials in connection URLs regardless of environment-variable name, including PostgreSQL, MongoDB, MySQL, Redis, AMQP, and other supported schemes.
- Expanded built-in secret obfuscation to cover AWS access keys, Google API keys, Slack, npm, Stripe secret/restricted keys and webhook secrets, Hugging Face and SendGrid tokens, JWTs, Bearer tokens, and PEM private keys.
- Added the `tui.titleSpinner` setting to choose the terminal-title working-state animation (`braille`, `dots`, `line`, or `pulse`), alongside the existing `tui.titleState` toggle.

### Changed

- Session-stop hooks that block with a reason now keep the session running until they allow it or the user interrupts; explicit aborts are no longer restarted by a stop hook.
- Corrupt agent and prompt-history databases are now backed up before fresh stores are created, allowing startup to continue; credentials may need to be entered again.
- Agent and history database startup errors now identify the affected database file.
- Terminal-title spinner animations now work on native Windows; WSL retains the static separator to avoid unnecessary CPU usage.
- Explicit model refreshes now re-evaluate command-backed API keys and headers, allowing rotated credentials to take effect without restarting.
- Background job entries are removed shortly after their results are consumed or recovered, while unconsumed jobs remain available for inspection.

### Fixed

- Fixed the transcript collapsing into a compact no-spacing layout whenever the prompt, todo HUD, or other below-transcript chrome grew a few rows; the live tail now scrolls off the top instead.
- Fixed transcript layout and rebuilding issues that could collapse blank rows, leave tool calls displayed on one line, or show stale fragments after navigation, display changes, or compaction ([#12177](https://github.com/can1357/oh-my-pi/pull/12177) by [@shivamklr](https://github.com/shivamklr)).
- Fixed the `security-reviewer` agent so valid findings with anchors and remediation details are accepted.
- Stopping a subagent from Agent Hub now settles and reports its parent background job instead of leaving `hub wait` blocked indefinitely.
- Fixed prewalk handoff detection after edits or writes dispatched through Code Mode eval cells.
- Reduced main-thread stalls while streaming large edits by deferring AST-based matching until the edit is complete.
- Corrected the `/handoff` description so it accurately reflects that the command creates a handoff document and compacts the current session.
- Deferred misleading cold-cache `retry.fallbackChains` warnings until provider discovery completes.
- Fixed `--prewalk-into @default` so an explicitly selected startup model does not replace the configured default role, including ordered fallbacks and discovery-backed candidates.
- A corrupted or externally modified session file no longer leaves the session impossible to close; a subsequent Ctrl+C exits without rewriting the session log.
- Fixed silent MCP requests being terminated by an undeclared idle timeout; closing a legacy SSE connection now also cancels pending requests and notifications.
- Fixed browser reuse for Chromium installed behind Linux wrapper scripts and prevented duplicate launches when a profile is locked ([#12236](https://github.com/can1357/oh-my-pi/pull/12236) by [@shivamklr](https://github.com/shivamklr)).

Older entries are archived in [packages/coding-agent/CHANGELOG.md@1e3cc3ab94d0](https://github.com/can1357/oh-my-pi/blob/1e3cc3ab94d05617e79fb12d95711d58161747d3/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@bb90cc8aa23d](https://github.com/can1357/oh-my-pi/blob/bb90cc8aa23db1d5e47fa1332e9dcbaab769681a/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@5041889e64d3](https://github.com/can1357/oh-my-pi/blob/5041889e64d39ab59633bbc45b6dbb143fc936cc/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@4a170f8873d5](https://github.com/can1357/oh-my-pi/blob/4a170f8873d5280780c4057e6b2a5a45cfcf6f39/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@7a1fd37e8229](https://github.com/can1357/oh-my-pi/blob/7a1fd37e82293c8761c19385ffdccd63992b04c8/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@1aace5f8634d](https://github.com/can1357/oh-my-pi/blob/1aace5f8634d376633d7b19035ef5f1ad30f02b0/packages/coding-agent/CHANGELOG.md).
## [19.4.1] - 2026-12-01

### Added

- With `task.crossInstance`, typing in a session gives the omp instances it messaged in the last 10 minutes a fresh 20-message budget, so human-in-the-loop exchanges between sessions are no longer refused. RPC-mode sessions (`--mode rpc`) now join cross-instance messaging, and RPC client prompts also refresh the budget ([#21241](https://github.com/can1357/oh-my-pi/issues/21241))
- Transcript blocks for aborted replies now flag the interruption, including Esc interrupts
- Signing in with `/login` or the setup wizard re-discovers the provider's models and selects a default model when none is set, so the status line no longer shows `no-model`
- Added `toolInterceptor.enabled` and `toolInterceptor.rules` to catch matching tool calls before approval, using regex patterns and/or `judge`-model questions, and redirect the agent with custom guidance ([#19642](https://github.com/can1357/oh-my-pi/pull/19642) by [@asuffield](https://github.com/asuffield))
- Added `hindsight.mentalModelMaxTokens` (env `HINDSIGHT_MENTAL_MODEL_MAX_TOKENS`). The built-in seed budgets went up to 4096 tokens, so mental model refreshes no longer get cut off ([#6300](https://github.com/can1357/oh-my-pi/issues/6300))
- Added the `ssh.multiplexing` setting (env `PI_SSH_MULTIPLEXING`); turning it off uses ssh_config as written, without ControlMaster options ([#17532](https://github.com/can1357/oh-my-pi/issues/17532))
- Status line: the `full` and `nerd` presets now include the `usage` segment, `showResetCredits: false` hides the saved-reset badge, and the model segment gains `showProvider`, `display` and `maxLength` options ([#9929](https://github.com/can1357/oh-my-pi/issues/9929), [#12915](https://github.com/can1357/oh-my-pi/issues/12915), [#20559](https://github.com/can1357/oh-my-pi/pull/20559) by [@Xytronix](https://github.com/Xytronix))
- GitHub tool: added `pr_update` to edit a PR's title, body, base, reviewers, assignees, labels, draft status and open/closed state. `file_read` lists directories and reads line ranges, `search_code` shows the matched line, and `pr_create` suggests the `owner:branch` form for fork branches ([#20968](https://github.com/can1357/oh-my-pi/pull/20968) by [@asuffield](https://github.com/asuffield))
- Added an opt-in `gitlab` tool (`gitlab.enabled`) for projects, files, issues, merge requests, discussions, search and CI pipelines/logs. `mr://` URLs now also support MR listings and cached overviews ([#20396](https://github.com/can1357/oh-my-pi/pull/20396) by [@asuffield](https://github.com/asuffield))
- The shell's `rg` rejects grep-style `-rn`/`-nr` with an error explaining that `-r` means `--replace`
- `edit` accepts `*** Insert Before Block:` and `*** Insert After Block:`
- Bash cards show whether a call read files, wrote them or ran an outside program, and show a diff or the new content for each changed file
- Added the `models.yml` options `compat.promptCacheSessionHeader`/`compat.sessionHeader` to set the session id header, and `compat.neutralizeDeepseekSpecialTokens`. `omp models --json` now reports compat overrides, with `extraBody` values redacted ([#20832](https://github.com/can1357/oh-my-pi/pull/20832) by [@dany-on-demand](https://github.com/dany-on-demand), [#17092](https://github.com/can1357/oh-my-pi/issues/17092))
- Added `--preset <name>` to start a session on a saved model preset ([#20306](https://github.com/can1357/oh-my-pi/pull/20306) by [@nick-maderight](https://github.com/nick-maderight))
- Credentials in `agent.db` can be encrypted with a master key stored in the OS credential vault. Fresh installs encrypt automatically when the vault can be used without a prompt. `auth.encrypt` (or `OMP_AUTH_ENCRYPT`) forces encryption on or off, and `omp auth key` prints or installs the key
- Added OSC 7577 Program Resume Protocol reporting, so supporting terminals can restore omp sessions after a crash or restart
- Added `display.toolActivity` (`detailed`, `concise`, `hidden`), which replaces `display.hideToolActivity` and migrates its saved values. `Ctrl+Shift+O` cycles through the modes ([#2785](https://github.com/can1357/oh-my-pi/issues/2785))
- Added the settings `wait.idleTimeout`, `compaction.summaryMaxTokens`, `find.timeoutMs`, `images.questionRouting: active`, `codexResets.expirySalvage` and `git.childRepoDiscovery` ([#18485](https://github.com/can1357/oh-my-pi/issues/18485), [#20029](https://github.com/can1357/oh-my-pi/issues/20029), [#18688](https://github.com/can1357/oh-my-pi/issues/18688), [#18335](https://github.com/can1357/oh-my-pi/issues/18335), [#18308](https://github.com/can1357/oh-my-pi/issues/18308), [#18232](https://github.com/can1357/oh-my-pi/issues/18232))
- Added `tui.showLinkUrl` to hide the URL shown after clickable named Markdown links ([#13162](https://github.com/can1357/oh-my-pi/pull/13162) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Speech: dictation supports xAI speech-to-text models and the local `local/parakeet-tdt-0.6b-v2` model. `models.yml` speech models accept `voice` and `speechFormats`, and `speech.cloud` speaks output through cloud speech models. Codex's 17 new live voices are available in `live.voice` ([#19184](https://github.com/can1357/oh-my-pi/pull/19184) by [@Xytronix](https://github.com/Xytronix), [#19183](https://github.com/can1357/oh-my-pi/pull/19183) by [@Xytronix](https://github.com/Xytronix))
- `/fast` now switches Devin models to their fast lanes, replacing the separate Devin Fast entries; set `tier.devin: priority` to start every session in fast mode
- The glob tool header shows the globs being searched, with syntax highlighting ([#20616](https://github.com/can1357/oh-my-pi/pull/20616) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Ask forms highlight `<mark>` text in the terminal and in Tern ([#19559](https://github.com/can1357/oh-my-pi/pull/19559) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Added a centered `tui.titleSpinner` style and made it the default; `braille` restores the old spinner ([#20729](https://github.com/can1357/oh-my-pi/issues/20729))
- `omp gc` now includes `tool_approvals` in session statistics and purges ([#20294](https://github.com/can1357/oh-my-pi/pull/20294) by [@asuffield](https://github.com/asuffield))
- Learned skills record where they came from; review them with `/skills learned` and remove one with `/skills forget <name>`. A notice appears when auto-learn creates a skill ([#2189](https://github.com/can1357/oh-my-pi/issues/2189), [#20440](https://github.com/can1357/oh-my-pi/pull/20440) by [@BadAd84](https://github.com/BadAd84))
- Esc hides slash-command output previewed above the editor while the agent streams, without interrupting the turn ([#17954](https://github.com/can1357/oh-my-pi/issues/17954))
- The install scripts can uninstall omp (`--uninstall`/`-Uninstall`); add `--purge` to also remove `~/.omp` ([#3351](https://github.com/can1357/oh-my-pi/issues/3351))
- Added an opt-in `tui.screen: fullscreen` mode with scrollback, search (`Alt+/`), jumping between prompts, and mouse selection and copy ([#2040](https://github.com/can1357/oh-my-pi/issues/2040), [#2103](https://github.com/can1357/oh-my-pi/pull/2103) by [@shoucandanghehe](https://github.com/shoucandanghehe), [#20766](https://github.com/can1357/oh-my-pi/pull/20766) by [@camjac251](https://github.com/camjac251))
- RPC: the `logout` response includes `signOutError` when the provider could not confirm revoking the login, and a new `clear_context` command (`RpcClient.clearContext()`) is available ([#16686](https://github.com/can1357/oh-my-pi/issues/16686))
- Added the `kimi-code-global` provider (kimi.ai) for accounts outside mainland China, and relabeled `kimi-code` as "Kimi Code (China)". `KIMI_API_KEY` and `KIMI_CODE_GLOBAL_API_KEY` authenticate each provider. Quota usage accepts API keys, and web search follows your login region ([#15889](https://github.com/can1357/oh-my-pi/pull/15889) by [@z80dev](https://github.com/z80dev), [#960](https://github.com/can1357/oh-my-pi/pull/960) by [@tsubus](https://github.com/tsubus), [#12405](https://github.com/can1357/oh-my-pi/pull/12405) by [@evanmaranzano](https://github.com/evanmaranzano), [#20509](https://github.com/can1357/oh-my-pi/pull/20509) by [@digi4care](https://github.com/digi4care))
- Copilot sessions show server-reported AI credits, including subagent credits, in the footer, status line, `/session`, `/usage` and RPC stats. Billed attempts that a retry discards now count toward session usage and `omp stats` ([#20667](https://github.com/can1357/oh-my-pi/issues/20667), [#20806](https://github.com/can1357/oh-my-pi/pull/20806) by [@wapenshaw](https://github.com/wapenshaw))
- Extension API additions: `parentToolCallId`/`itemIndex` on `before_subagent_spawn`, `ctx.cancelAsyncJob(id)`, and the `agent_view_changed` event ([#19807](https://github.com/can1357/oh-my-pi/issues/19807), [#18033](https://github.com/can1357/oh-my-pi/issues/18033), [#16546](https://github.com/can1357/oh-my-pi/issues/16546))
- Added an "Insert as editable text" option to the large-paste menu ([#17037](https://github.com/can1357/oh-my-pi/issues/17037))
- `task` results include `model` and `fallback` attributes ([#16017](https://github.com/can1357/oh-my-pi/issues/16017))
- Added a terminal notification when a plan is ready for approval (controlled by `completion.notify`) ([#7724](https://github.com/can1357/oh-my-pi/issues/7724))
- MCP servers can ask you questions during tool calls, `mcp://` reads and prompt commands, shown as a form you can submit, decline or cancel ([#20270](https://github.com/can1357/oh-my-pi/pull/20270) by [@ilayu-blip](https://github.com/ilayu-blip))
- Session reports and toggles (such as `/tools`, `/context`, `/stats` and `/fast`) now run against a focused subagent instead of being refused. Sent to a headless subagent, they run against its session without using a model turn

### Changed

- The working row keeps showing the last tool's intent while the model works
- Opening a compacted session no longer shows a notice; the context gauge shows the compaction count instead
- `/move` and `/wt` interrupt a running turn instead of waiting, and tell the agent its new working directory
- Shell command previews show negation as `!` and draw `until` loops as `until`
- Tern: images the agent reads appear as cards, other files appear as chips, finished background commands show receipts with Show/Re-run, and clicking an agent opens its chat
- Pasted or dropped media shows its chip immediately with load progress instead of blocking typing
- Spotlight limits how much of long source ranges and eval output it shows, and collapses rows written by an edit
- The linux-x64 standalone binary is smaller
- Background results, notices and IRC messages that reach an idle agent within a second of each other now start a single turn
- Auto-QA reports strip personal data and secrets
- Faster rendering of grep, AST grep, LSP hover and folded shell previews; expanded grep always shows the first match ([#21200](https://github.com/can1357/oh-my-pi/pull/21200) by [@JustasMasiulis](https://github.com/JustasMasiulis), [#21199](https://github.com/can1357/oh-my-pi/pull/21199) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- `statusLine.separator` now applies to the plain bar and to `top-rule-chip` ([#19084](https://github.com/can1357/oh-my-pi/issues/19084))
- `tui.motion` `reduced`/`none` skips the setup animations and the splash screen ([#18066](https://github.com/can1357/oh-my-pi/issues/18066))
- Session titles are more reliable with small local models ([#17386](https://github.com/can1357/oh-my-pi/issues/17386))
- The "Could not restore model" warning now explains how to log in again ([#12024](https://github.com/can1357/oh-my-pi/issues/12024))
- The browser tool redacts Authorization, Cookie, Set-Cookie and Proxy-Authorization header values ([#19582](https://github.com/can1357/oh-my-pi/issues/19582), [#20427](https://github.com/can1357/oh-my-pi/pull/20427) by [@JamieJ5926](https://github.com/JamieJ5926))

### Fixed

- `read` directory listings include sockets, FIFOs and device files, and show size, type and age for recently modified entries ([#16014](https://github.com/can1357/oh-my-pi/issues/16014))
- Resuming a session that continued in another file reliably opens the newer copy
- `/extensions` selection is no longer slow ([#21289](https://github.com/can1357/oh-my-pi/issues/21289), [#21101](https://github.com/can1357/oh-my-pi/issues/21101))
- In VS Code's integrated terminal, the terminal title no longer animates, so closing another terminal works on the first click ([#21270](https://github.com/can1357/oh-my-pi/pull/21270) by [@yusufgngor](https://github.com/yusufgngor))
- Esc cancels extension dialogs opened while no turn is running ([#21272](https://github.com/can1357/oh-my-pi/issues/21272))
- An image pasted after a follow-up send no longer merges into the sent message's image chip ([#21267](https://github.com/can1357/oh-my-pi/issues/21267))
- Tool-call loop guard: repeated idle `vibe_wait` calls now trip it, and `tool_result` handlers no longer reset it ([#19938](https://github.com/can1357/oh-my-pi/pull/19938) by [@JamieJ5926](https://github.com/JamieJ5926))
- MCP fixes: resource links include their MIME type, title and description; legacy and handshake-era Streamable HTTP servers connect; results keep images and save binary/audio resources ([#16561](https://github.com/can1357/oh-my-pi/pull/16561) by [@mottopanikeiku](https://github.com/mottopanikeiku), [#21053](https://github.com/can1357/oh-my-pi/pull/21053) by [@ThaddeusJiang](https://github.com/ThaddeusJiang), [#21079](https://github.com/can1357/oh-my-pi/issues/21079), [#14598](https://github.com/can1357/oh-my-pi/issues/14598))
- Session search and `/resume` rank title matches higher and open large histories faster
- Prompts sent through ACP/RPC/SDK while the agent is busy now queue instead of failing
- The first frame of a new launch shows your configured default model and thinking level again
- Tern fixes: messages and receipts are saved where they appeared, resumed sessions keep durations, SVG figures keep their colors, config warnings appear under the composer, All agents opens on phones, and Copy message includes images
- Running `/tan` agents show their current call instead of "Thinking"
- Fixed spacing when typing punctuation after a Tab word completion
- Ask forms: long questions and wide tables wrap, IME input works, forms fit the terminal, arrow keys scroll long text, and rows pushed off screen move into scrollback ([#21231](https://github.com/can1357/oh-my-pi/issues/21231), [#21176](https://github.com/can1357/oh-my-pi/issues/21176), [#21129](https://github.com/can1357/oh-my-pi/pull/21129) by [@loishi](https://github.com/loishi), [#20920](https://github.com/can1357/oh-my-pi/pull/20920) by [@loishi](https://github.com/loishi), [#20788](https://github.com/can1357/oh-my-pi/pull/20788) by [@jaredlyon](https://github.com/jaredlyon), [#20816](https://github.com/can1357/oh-my-pi/issues/20816))
- The localhost-run image backend publishes the correct tunnel URL ([#21147](https://github.com/can1357/oh-my-pi/issues/21147))
- Key hints respect the theme's `key.*` symbol overrides ([#20926](https://github.com/can1357/oh-my-pi/issues/20926), [#21128](https://github.com/can1357/oh-my-pi/pull/21128) by [@JamieJ5926](https://github.com/JamieJ5926))
- A positive `tools.maxTimeout` now caps bash and eval calls that pass `timeout: 0` ([#21164](https://github.com/can1357/oh-my-pi/issues/21164))
- Eval commit helpers: `write()` output is credited to the agent, hooks behave as with `git commit -m`, and selective commits handle deselected edits, session env vars, bare `take(path)` and files moved with `git mv` ([#21165](https://github.com/can1357/oh-my-pi/issues/21165), [#21065](https://github.com/can1357/oh-my-pi/pull/21065) by [@Dangerboi](https://github.com/Dangerboi), [#20397](https://github.com/can1357/oh-my-pi/pull/20397) by [@alphastorm](https://github.com/alphastorm), [#20364](https://github.com/can1357/oh-my-pi/issues/20364), [#20367](https://github.com/can1357/oh-my-pi/pull/20367) by [@Eridanus117](https://github.com/Eridanus117), [#20036](https://github.com/can1357/oh-my-pi/issues/20036), [#20221](https://github.com/can1357/oh-my-pi/pull/20221) by [@JamieJ5926](https://github.com/JamieJ5926), [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#20308](https://github.com/can1357/oh-my-pi/pull/20308) by [@koeria](https://github.com/koeria))
- `issue://`/`pr://` list URLs reject unsupported query parameters and say when results were truncated ([#17536](https://github.com/can1357/oh-my-pi/issues/17536))
- On Windows, sessions started in a temp folder with an 8.3 short path no longer split across two folders ([#18305](https://github.com/can1357/oh-my-pi/issues/18305), [#21127](https://github.com/can1357/oh-my-pi/pull/21127) by [@koeria](https://github.com/koeria))
- Browser fixes: URL queries and credentials are hidden in summaries, Chrome panel and profile tab handling is corrected, named CDP opens attach only matching tabs, `frame.ariaSnapshot` respects `diff`, and cmux `requests` accepts globs ([#17724](https://github.com/can1357/oh-my-pi/issues/17724), [#20447](https://github.com/can1357/oh-my-pi/issues/20447), [#20293](https://github.com/can1357/oh-my-pi/pull/20293) by [@xiaolikt](https://github.com/xiaolikt), [#20865](https://github.com/can1357/oh-my-pi/issues/20865), [#16621](https://github.com/can1357/oh-my-pi/issues/16621), [#16622](https://github.com/can1357/oh-my-pi/issues/16622), [#21007](https://github.com/can1357/oh-my-pi/pull/21007) by [@H4vC](https://github.com/H4vC))
- Table chart fixes for column sizing, label wrapping, day-first dates, non-ASCII units and spurious comparison charts ([#16331](https://github.com/can1357/oh-my-pi/issues/16331))
- Documentation: removed the defunct `PI_TUI_TSP_RECORD` variable, corrected `browser.freezeOnTurnEnd`, and clarified that the checkpoint tool marks a conversation checkpoint, not a Git one ([#21095](https://github.com/can1357/oh-my-pi/issues/21095), [#21098](https://github.com/can1357/oh-my-pi/issues/21098), [#20230](https://github.com/can1357/oh-my-pi/issues/20230), [#20404](https://github.com/can1357/oh-my-pi/pull/20404) by [@JamieJ5926](https://github.com/JamieJ5926))
- `edit` is more robust with deletions, blank lines, multi-file parse failures, empty Replace Block bodies and slightly malformed edits, and gives clearer errors
- Bash `pgrep`/`pkill`/`pidwait` use POSIX extended regex, and `pkill` refuses overly broad signals
- `--restore` and `/restart` no longer re-run interrupted tool calls, and only restart subagents from the last run ([#16868](https://github.com/can1357/oh-my-pi/issues/16868))
- Claude `reasoning_extraction` refusals are retried for unrecognized Claude model ids, including in resumed sessions ([#21172](https://github.com/can1357/oh-my-pi/issues/21172), [#21113](https://github.com/can1357/oh-my-pi/pull/21113) by [@Mannan-Goyal](https://github.com/Mannan-Goyal))
- Long advisor reviews stay within the advisor model's context window
- Recalled memories show the part that matches the task ([#21203](https://github.com/can1357/oh-my-pi/pull/21203) by [@itskaism](https://github.com/itskaism))
- JS eval syntax errors explain backtick escaping problems ([#14275](https://github.com/can1357/oh-my-pi/issues/14275), [#21106](https://github.com/can1357/oh-my-pi/pull/21106) by [@JamieJ5926](https://github.com/JamieJ5926))
- Vibe-mode wait cards no longer cause flicker ([#21243](https://github.com/can1357/oh-my-pi/issues/21243))
- Bash cards show a hoisted `cd` again, draw scripts as the command that ran them, and cap large traces ([#19627](https://github.com/can1357/oh-my-pi/issues/19627), [#20882](https://github.com/can1357/oh-my-pi/issues/20882))
- Large sessions avoid needless temporary transcript copies ([#21102](https://github.com/can1357/oh-my-pi/pull/21102) by [@joshuaswarren](https://github.com/joshuaswarren))
- Saving settings keeps comments and formatting in `config.yml` ([#11477](https://github.com/can1357/oh-my-pi/issues/11477), [#21119](https://github.com/can1357/oh-my-pi/pull/21119) by [@XYZ1024-alt](https://github.com/XYZ1024-alt))
- Ctrl+R no longer closes dialogs shown in the composer's place ([#21072](https://github.com/can1357/oh-my-pi/pull/21072) by [@Dangerboi](https://github.com/Dangerboi))
- Bash commands no longer inherit `OSC7577_TOKEN` ([#21056](https://github.com/can1357/oh-my-pi/issues/21056))
- `--offline` reads X URLs with the active provider ([#21058](https://github.com/can1357/oh-my-pi/pull/21058) by [@Dangerboi](https://github.com/Dangerboi))
- `/rewind` opens on the cancelled prompt ([#20867](https://github.com/can1357/oh-my-pi/issues/20867))
- LSP reports server exits instead of timing out, `lsp reload` restarts TypeScript analysis, and references work across symlinked checkouts ([#19238](https://github.com/can1357/oh-my-pi/issues/19238), [#20459](https://github.com/can1357/oh-my-pi/pull/20459) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#20402](https://github.com/can1357/oh-my-pi/pull/20402) by [@alphastorm](https://github.com/alphastorm))
- Isolated task merge-back no longer fails on a root runtime lock ([#12328](https://github.com/can1357/oh-my-pi/issues/12328), [#20414](https://github.com/can1357/oh-my-pi/pull/20414) by [@JamieJ5926](https://github.com/JamieJ5926))
- RPC stdin rejects commands over 64 MiB and commands that are not valid UTF-8 ([#20410](https://github.com/can1357/oh-my-pi/pull/20410) by [@JamieJ5926](https://github.com/JamieJ5926))
- Switching away from an OpenAI model after a remote compaction no longer fails on long sessions ([#20099](https://github.com/can1357/oh-my-pi/issues/20099), [#20342](https://github.com/can1357/oh-my-pi/pull/20342) by [@lemonleks](https://github.com/lemonleks))
- Fixed grep output highlighting for single-file matches and near hidden context lines ([#21090](https://github.com/can1357/oh-my-pi/pull/21090) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Prompt-cache reuse works again after rewinds, forks, `/tan` clones of vibe sessions and resumed notebook sessions ([#21110](https://github.com/can1357/oh-my-pi/issues/21110), [#16855](https://github.com/can1357/oh-my-pi/issues/16855), [#18836](https://github.com/can1357/oh-my-pi/issues/18836), [#20391](https://github.com/can1357/oh-my-pi/pull/20391) by [@JamieJ5926](https://github.com/JamieJ5926))
- The model picker chart uses the selected row's scores, `/model` fallback chains accept only chat-eligible models, and thinking chips use the symbol preset ([#20897](https://github.com/can1357/oh-my-pi/issues/20897), [#20907](https://github.com/can1357/oh-my-pi/pull/20907) by [@koeria](https://github.com/koeria), [#21016](https://github.com/can1357/oh-my-pi/issues/21016))
- Running tool cards keep updating across turns, and the working row no longer names finished tools ([#11136](https://github.com/can1357/oh-my-pi/issues/11136), [#20313](https://github.com/can1357/oh-my-pi/issues/20313))
- On Linux, prompts no longer hang when `systemd-logind` doesn't respond ([#20307](https://github.com/can1357/oh-my-pi/issues/20307))
- Extension fixes: transcript presenters receive TTSR notices and todo reminders, invalid `context` hook messages are dropped with an error, tools run inside `bash` report `parentToolCallId`, and compiled binaries can import autolearn settings ([#20994](https://github.com/can1357/oh-my-pi/issues/20994), [#20910](https://github.com/can1357/oh-my-pi/issues/20910), [#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#16454](https://github.com/can1357/oh-my-pi/issues/16454))
- Codex auto-reset no longer uses another Team member's saved reset ([#20619](https://github.com/can1357/oh-my-pi/issues/20619))
- Anthropic `compaction_content_mismatch` errors end the turn instead of retrying ([#15377](https://github.com/can1357/oh-my-pi/issues/15377))
- Mouse input works in fullscreen screens when `tui.mouse` is off
- Parallel `web_search` keeps results under `site:` paths and reports engines whose results fell out of scope ([#21082](https://github.com/can1357/oh-my-pi/issues/21082))
- Reduced memory use from subagents, SSE capture, file snapshots, `fd`, service logs and the subagent tray. Service logs collapse in-place redraws, and detached service logs are capped at 25 MiB ([#21030](https://github.com/can1357/oh-my-pi/pull/21030) by [@sjawhar](https://github.com/sjawhar), [#20982](https://github.com/can1357/oh-my-pi/pull/20982) by [@sjawhar](https://github.com/sjawhar), [#20983](https://github.com/can1357/oh-my-pi/pull/20983) by [@sjawhar](https://github.com/sjawhar), [#20981](https://github.com/can1357/oh-my-pi/pull/20981) by [@sjawhar](https://github.com/sjawhar), [#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#21156](https://github.com/can1357/oh-my-pi/pull/21156) by [@sjawhar](https://github.com/sjawhar), [#21152](https://github.com/can1357/oh-my-pi/pull/21152) by [@sjawhar](https://github.com/sjawhar))
- Status line presets: time segments tick, and the `pr`/`cache`/`hostname` segments update ([#20911](https://github.com/can1357/oh-my-pi/issues/20911), [#21014](https://github.com/can1357/oh-my-pi/pull/21014) by [@hyeonggyu](https://github.com/hyeonggyu))
- In-process shell utilities no longer stall other tools, and `fd | head` stops early ([#21050](https://github.com/can1357/oh-my-pi/issues/21050))
- Tool command `--help` lists array item fields, array flags take multiple values, and relative or omitted paths after `cd` are rejected ([#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#20271](https://github.com/can1357/oh-my-pi/issues/20271), [#20288](https://github.com/can1357/oh-my-pi/pull/20288) by [@koeria](https://github.com/koeria))
- `/skill:<name>` CLI prompts run the skill, and the session picker previews them correctly ([#16506](https://github.com/can1357/oh-my-pi/issues/16506), [#16502](https://github.com/can1357/oh-my-pi/issues/16502))
- `/review` and diff views work with reftable repos, and cached PR/MR diffs are refreshed ([#16591](https://github.com/can1357/oh-my-pi/issues/16591), [#20905](https://github.com/can1357/oh-my-pi/pull/20905) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Ollama models without tool support use the text tool-call dialect, LiteLLM reasoning levels follow the deployment, and llama.cpp decision models are available to `judge` ([#21041](https://github.com/can1357/oh-my-pi/issues/21041), [#11353](https://github.com/can1357/oh-my-pi/issues/11353), [#20997](https://github.com/can1357/oh-my-pi/issues/20997))
- The todo reminder no longer auto-continues after a recommendation ([#17253](https://github.com/can1357/oh-my-pi/issues/17253))
- On Windows, calling task/agent tools from Python cells fails clearly instead of deadlocking ([#18644](https://github.com/can1357/oh-my-pi/issues/18644))
- Hindsight recall caps its query length, avoiding HTTP 400 errors ([#17787](https://github.com/can1357/oh-my-pi/issues/17787))
- Eval starts even when the working directory was deleted ([#16376](https://github.com/can1357/oh-my-pi/issues/16376))
- Composer predictions work on reasoning models that can't lower effort, and resumed sessions restore the last prediction ([#20992](https://github.com/can1357/oh-my-pi/pull/20992) by [@shryu1994](https://github.com/shryu1994))
- Git app diffs wrap at word boundaries ([#21020](https://github.com/can1357/oh-my-pi/pull/21020) by [@aleister1102](https://github.com/aleister1102))
- Subagent fixes: costs are counted under `--no-session`, id reuse no longer clobbers live agents, MCP tool views are correct, revived agents stay in the Agent Hub, activity status is accurate, assignments display as written, and the Tape reopens from `/hub` ([#21029](https://github.com/can1357/oh-my-pi/pull/21029) by [@sjawhar](https://github.com/sjawhar), [#21033](https://github.com/can1357/oh-my-pi/pull/21033) by [@sjawhar](https://github.com/sjawhar), [#21031](https://github.com/can1357/oh-my-pi/pull/21031) by [@sjawhar](https://github.com/sjawhar), [#21032](https://github.com/can1357/oh-my-pi/pull/21032) by [@sjawhar](https://github.com/sjawhar), [#20989](https://github.com/can1357/oh-my-pi/pull/20989) by [@sjawhar](https://github.com/sjawhar), [#20922](https://github.com/can1357/oh-my-pi/pull/20922) by [@Xytronix](https://github.com/Xytronix), [#21155](https://github.com/can1357/oh-my-pi/pull/21155) by [@sjawhar](https://github.com/sjawhar), [#21152](https://github.com/can1357/oh-my-pi/pull/21152) by [@sjawhar](https://github.com/sjawhar))
- CPU profiles cover the whole capture and show idle time
- Large outputs with many `{`/`[` lines no longer stall
- Background processes: self-detaching daemons and macOS wrapper-launched services are left alone, reminders are more accurate, and `cmd &` servers survive exit in non-interactive modes ([#20572](https://github.com/can1357/oh-my-pi/issues/20572), [#20828](https://github.com/can1357/oh-my-pi/pull/20828) by [@koeria](https://github.com/koeria))
- `@` completion lists all folder entries and no longer flashes unrelated files
- `bash` reports when `exit` or `set -e` ended a call ([#18879](https://github.com/can1357/oh-my-pi/issues/18879), [#21002](https://github.com/can1357/oh-my-pi/pull/21002) by [@Bensonluo](https://github.com/Bensonluo))
- Sessions with missing images continue with placeholders ([#20903](https://github.com/can1357/oh-my-pi/issues/20903), [#20906](https://github.com/can1357/oh-my-pi/pull/20906) by [@koeria](https://github.com/koeria))
- `!` commands that probe the terminal no longer wait about 5 seconds ([#10214](https://github.com/can1357/oh-my-pi/issues/10214), [#19946](https://github.com/can1357/oh-my-pi/pull/19946) by [@JamieJ5926](https://github.com/JamieJ5926))
- ACP turns interrupted by signals can be resumed, and signal exit codes are reported correctly ([#20446](https://github.com/can1357/oh-my-pi/pull/20446) by [@nick-maderight](https://github.com/nick-maderight), [#20400](https://github.com/can1357/oh-my-pi/pull/20400) by [@JamieJ5926](https://github.com/JamieJ5926))
- Collaboration guests keep history, and large joins no longer close the room ([#20990](https://github.com/can1357/oh-my-pi/pull/20990) by [@sjawhar](https://github.com/sjawhar), [#17286](https://github.com/can1357/oh-my-pi/issues/17286))
- Paged SQLite reads no longer stall on row counts ([#17554](https://github.com/can1357/oh-my-pi/pull/17554) by [@Bensonluo](https://github.com/Bensonluo))
- Timed-out model discovery no longer overwrites the model cache ([#20720](https://github.com/can1357/oh-my-pi/pull/20720) by [@lij113](https://github.com/lij113))
- Cursor sessions no longer compact prematurely, and they show completed tool output after interruptions ([#20510](https://github.com/can1357/oh-my-pi/issues/20510), [#20356](https://github.com/can1357/oh-my-pi/pull/20356) by [@morali](https://github.com/morali))
- Sessions saved with a web-search model restore the default chat model ([#17314](https://github.com/can1357/oh-my-pi/issues/17314), [#20383](https://github.com/can1357/oh-my-pi/pull/20383) by [@JamieJ5926](https://github.com/JamieJ5926))
- SQL/Redis sessions stay writable during rewrites and save idle recaps ([#20740](https://github.com/can1357/oh-my-pi/pull/20740) by [@sjawhar](https://github.com/sjawhar), [#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar))
- `omp --help` works without the native addon ([#20733](https://github.com/can1357/oh-my-pi/pull/20733) by [@Quantum-Quasar](https://github.com/Quantum-Quasar))
- `/usage` shows Z.AI quotas as percentages ([#9979](https://github.com/can1357/oh-my-pi/pull/9979) by [@aleister1102](https://github.com/aleister1102))
- Fixed startup failures when several omp processes start on the same database ([#17968](https://github.com/can1357/oh-my-pi/pull/17968) by [@sjawhar](https://github.com/sjawhar))
- The TUI no longer freezes on unresponsive filesystems or while streaming large edits under TTSR
- Tall SVG figures fit on short SIXEL/iTerm2 terminals ([#20977](https://github.com/can1357/oh-my-pi/issues/20977))
- Python eval tool results can be read as attributes (e.g. `result.text`) as well as keys, and a missing field lists the available ones ([#21210](https://github.com/can1357/oh-my-pi/pull/21210) by [@aktanazat](https://github.com/aktanazat))
- A theme that fails to load now shows a warning with the reason instead of silently falling back to `dark` ([#21185](https://github.com/can1357/oh-my-pi/pull/21185) by [@ahashim](https://github.com/ahashim))
- Interactive sessions whose parent shell and terminal are gone shut down instead of lingering as orphans ([#21135](https://github.com/can1357/oh-my-pi/pull/21135) by [@itskaism](https://github.com/itskaism))
- The bash tool's `compgen -G`/`-f`/`-d` list matching paths, and `compgen -X` matches as bash does ([#21237](https://github.com/can1357/oh-my-pi/pull/21237) by [@itskaism](https://github.com/itskaism))
- `/models` explains why a role or preset name is refused, and Tern shows the naming rule beside the field ([#21226](https://github.com/can1357/oh-my-pi/pull/21226) by [@peterrauscher](https://github.com/peterrauscher))
- Mnemopi first-turn auto-recall no longer holds the first prompt while the embedder is busy; after 10 seconds it recalls by keyword instead ([#21173](https://github.com/can1357/oh-my-pi/issues/21173))
- `timeout` in the bash tool waits for commands that handle its signal, and sends `KILL` only with `-k`, as GNU `timeout` does ([#21166](https://github.com/can1357/oh-my-pi/issues/21166))

## [19.4.0] - 2026-11-30

### Breaking Changes

- System prompt overrides and command templates now use Jinja-style syntax. Plain `{{ variable }}` placeholders and `$1` arguments still work. To migrate Handlebars blocks and helpers, see the system prompt customization guide.
- Subagents no longer start their own subagents by default because `task.maxRecursionDepth` now defaults to `1`. To allow nesting again, set it to `2` or higher, or to `-1` for no limit.

### Added

- Spotlight can rank through an auth gateway: set `spotlight.url` to `<gateway>/v1/spotlight` and `STENCIL_API_KEY` to the gateway token. `omp auth-gateway stdio` serves the route on the CLI's own Stencil login.
- Added `o2ctl mcp` shell commands so agents can mount, inspect, reconnect, and unmount MCP servers at runtime; a server that needs OAuth opens its login page in Tern or your browser
- Added `/schedule <when> <prompt>` to send a prompt later: after a duration (`2h30m`), at a clock time (`14:05`), or when your provider's usage limit resets (`reset`). `/schedule` lists scheduled prompts, `/schedule cancel <id>|all` cancels them, and the status line counts down to the next one. Scheduled prompts are kept when you quit and resume.
- Added `omp mv <source> <destination>` to move a folder on the same filesystem along with its sessions, saved prompts and recaps. Close sessions in the folder before moving it.
- `omp toks` now counts tokens for Gemma 3, Gemma 4 E4B, Qwen 2 / Xiaomi MiMo, MiniMax and Llama 4 / Meta Muse, and adds an offline Gemini 4 count.
- Added `omp debug profile|report|memory <pid>` to debug a running session from another terminal. `profile` captures the main thread and all subagent workers over the same window (`--seconds`, default 10). Results are saved to `~/.omp/reports`. Setting `OMP_JITDUMP=1` makes the dev launcher write a JavaScriptCore jitdump so native profilers can name JIT frames.
- `o2ctl services` now shows service status and recent logs, restarts services with their saved launch commands, and can unregister adopted services without stopping their processes.
- Python `eval` kernels now reclaim memory after five unused turns when usage is above 2 GB, and prompt the agent to reset the kernel at 4 GB. On macOS, freed memory is returned to the system by default.
- Tern agent and job management: tray cards are sorted by urgency, show failure reasons and offer Retry/Re-run actions. Live details can be expanded in the conversation. Finished background agents leave a receipt showing time, cost and lines changed. The card menu adds Steer…, Stop turn and Kill. A new Tape view (`/hub`) shows a timeline of all agents and jobs.
- A draft that starts with an `@agent` chip is sent to that agent without switching views. In Tern, the composer shows the addressed agent and its state, and Esc clears the address.
- Added `tab.act(intent)`/`tab.expect(condition)` for browser tabs and `win.act`/`win.expect` for computer-use windows, so the judge model can run multi-step navigation in one loop. These are controlled by `act.enabled` (default `auto`). Eval `judge()` also supports `box` questions that locate a target in an image.
- `ask` can show quick yes/no questions as a swipeable deck of cards (`<booldeck>`) with images, SVG or Mermaid diagrams, plus skip and undo. `ask` forms also render Mermaid diagrams, and the terminal now displays `<img>` pictures.
- Added the `tui.codeFrame` setting (off by default), which draws terminal code blocks between dashed lines labeled with the language ([#20913](https://github.com/can1357/oh-my-pi/pull/20913) by [@wapenshaw](https://github.com/wapenshaw)).
- In Tern, the `/model` hub can assign an icon to a provider that has no logo. The icon is saved under `providerIcons` in `models.yml`. The model switcher also shows a Frontier chart that plots models by price against intelligence.

### Changed

- `/restart` now cuts off running work the way a crash does, so the relaunch picks up the interrupted turn and every running subagent, foreground or background, exactly like `omp --restore`.
- MCP servers that connect, reconnect with new instructions, or disconnect mid-conversation no longer rewrite the system prompt; the agent learns of the change from a hidden notice before its next request, even mid-turn, so the prompt cache survives.
- When a retry fallback can't read the primary model's server compaction, compaction uses the next configured method instead, so switching back no longer re-reads the full history ([#21114](https://github.com/can1357/oh-my-pi/pull/21114) by [@Mannan-Goyal](https://github.com/Mannan-Goyal)).
- After a fork or branch, the status line's cost starts from zero and shows the session's earlier spend in brackets, such as `$0.42 [$3.10]`.
- The agent no longer refuses related work as out of scope, removes old aliases only when replacing code, and tests every edge case the request names before finishing.
- `/resume` shows compact results with highlighted matches, opens large histories faster, ranks matches better, and can group sessions by folder.
- Improved `@` completion: Tab picks the highlighted row, folder completion lists every entry, and the list no longer flickers while you type.
- `timeout` in the bash tool now also kills processes left running by its command, except `nohup` programs, self-detaching daemons and `timeout --foreground`.

### Fixed

- An HTTP MCP server that answers `resources/templates/list` (or another resource/prompt listing) with 401/403 no longer puts omp into an endless OAuth refresh and re-attach loop; after one refresh the listing is logged and skipped, and the server stays connected ([#21130](https://github.com/can1357/oh-my-pi/issues/21130)).
- `/copy` no longer lists empty assistant turns, such as a cancelled reply, that had nothing to copy ([#20869](https://github.com/can1357/oh-my-pi/issues/20869))
- Fixed mouse input in `/settings` and other fullscreen screens when `tui.mouse` is off.
- Fixed session persistence: large sessions no longer make unnecessary temporary transcript copies, SQL- and Redis-backed sessions stay writable during rewrites, and starting several `omp` processes on one database no longer fails ([#21102](https://github.com/can1357/oh-my-pi/pull/21102) by [@joshuaswarren](https://github.com/joshuaswarren), [#20740](https://github.com/can1357/oh-my-pi/pull/20740) by [@sjawhar](https://github.com/sjawhar), [#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar), [#17968](https://github.com/can1357/oh-my-pi/pull/17968) by [@sjawhar](https://github.com/sjawhar)).
- Saving settings no longer strips comments and formatting from a hand-edited `config.yml` ([#11477](https://github.com/can1357/oh-my-pi/issues/11477), [#21119](https://github.com/can1357/oh-my-pi/pull/21119) by [@XYZ1024-alt](https://github.com/XYZ1024-alt)).
- Fixed model and provider issues: Claude `reasoning_extraction` refusals are no longer repeated after a resume, switching away from OpenAI after a remote compaction no longer fails, Anthropic `compaction_content_mismatch` errors no longer trigger useless retries, and Cursor sessions no longer compact too early ([#21113](https://github.com/can1357/oh-my-pi/pull/21113) by [@Mannan-Goyal](https://github.com/Mannan-Goyal), [#20099](https://github.com/can1357/oh-my-pi/issues/20099), [#20342](https://github.com/can1357/oh-my-pi/pull/20342) by [@lemonleks](https://github.com/lemonleks), [#15377](https://github.com/can1357/oh-my-pi/issues/15377), [#20510](https://github.com/can1357/oh-my-pi/issues/20510), [#20356](https://github.com/can1357/oh-my-pi/pull/20356) by [@morali](https://github.com/morali)).
- Ctrl+R no longer closes dialogs that are shown in place of the composer ([#21072](https://github.com/can1357/oh-my-pi/pull/21072) by [@Dangerboi](https://github.com/Dangerboi)).
- The eval `commit` helper now runs hooks the same way `git commit -m` does ([#21065](https://github.com/can1357/oh-my-pi/pull/21065) by [@Dangerboi](https://github.com/Dangerboi)).
- Commands no longer inherit the terminal's `OSC7577_TOKEN` ([#21056](https://github.com/can1357/oh-my-pi/issues/21056)).
- `--offline` now keeps reads of X URLs on the active model's provider ([#21058](https://github.com/can1357/oh-my-pi/pull/21058) by [@Dangerboi](https://github.com/Dangerboi)).
- Fixed MCP issues: connections to legacy Streamable HTTP servers and servers with empty GET listeners now work, and tool results keep images inline and save other binary content to files ([#21053](https://github.com/can1357/oh-my-pi/pull/21053) by [@ThaddeusJiang](https://github.com/ThaddeusJiang), [#21079](https://github.com/can1357/oh-my-pi/issues/21079), [#14598](https://github.com/can1357/oh-my-pi/issues/14598)).
- Fixed ask forms and dialogs: they now fit the terminal and scroll, and rows they push off screen go to scrollback ([#20920](https://github.com/can1357/oh-my-pi/pull/20920) by [@loishi](https://github.com/loishi), [#20788](https://github.com/can1357/oh-my-pi/pull/20788) by [@jaredlyon](https://github.com/jaredlyon), [#20816](https://github.com/can1357/oh-my-pi/issues/20816)).
- `/rewind` now opens on the cancelled prompt instead of an empty interrupted turn ([#20867](https://github.com/can1357/oh-my-pi/issues/20867)).
- LSP now reports server exits instead of timing out, handles checkouts reached through symlinks, and `lsp reload` restarts TypeScript analysis ([#19238](https://github.com/can1357/oh-my-pi/issues/19238), [#20459](https://github.com/can1357/oh-my-pi/pull/20459) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#20402](https://github.com/can1357/oh-my-pi/pull/20402) by [@alphastorm](https://github.com/alphastorm)).
- Fixed browser tool issues: query strings are hidden from relay status, sensitive headers are redacted in `request(id)`, pages from multiple Chrome profiles are listed, named tabs attach correctly over `app.cdp_url`, `ariaSnapshot({ diff: true })` returns diffs, and `tab.requests` accepts `*` globs ([#20447](https://github.com/can1357/oh-my-pi/issues/20447), [#19582](https://github.com/can1357/oh-my-pi/issues/19582), [#20427](https://github.com/can1357/oh-my-pi/pull/20427) by [@JamieJ5926](https://github.com/JamieJ5926), [#20293](https://github.com/can1357/oh-my-pi/pull/20293) by [@xiaolikt](https://github.com/xiaolikt), [#16621](https://github.com/can1357/oh-my-pi/issues/16621), [#16622](https://github.com/can1357/oh-my-pi/issues/16622), [#21007](https://github.com/can1357/oh-my-pi/pull/21007) by [@H4vC](https://github.com/H4vC)).
- Fixed isolated task merge-back failing on a root runtime lock ([#12328](https://github.com/can1357/oh-my-pi/issues/12328), [#20414](https://github.com/can1357/oh-my-pi/pull/20414) by [@JamieJ5926](https://github.com/JamieJ5926)).
- RPC stdin now rejects oversized or invalid UTF-8 commands as parse errors ([#20410](https://github.com/can1357/oh-my-pi/pull/20410) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed grep output highlighting ([#21090](https://github.com/can1357/oh-my-pi/pull/21090) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Fixed Tern on phones, where All agents didn't open the agent hub, and copying a sent prompt in Tern now includes its images.
- Fixed prompt-cache reuse after rewinds, branches, forks, clones and resumes ([#21110](https://github.com/can1357/oh-my-pi/issues/21110), [#16855](https://github.com/can1357/oh-my-pi/issues/16855), [#18836](https://github.com/can1357/oh-my-pi/issues/18836), [#20391](https://github.com/can1357/oh-my-pi/pull/20391) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed slow selection movement on the `/extensions` ALL tab ([#21101](https://github.com/can1357/oh-my-pi/issues/21101)).
- `web_search` on Parallel now respects `site:` paths and reports engines whose results were all out of scope ([#21082](https://github.com/can1357/oh-my-pi/issues/21082)).
- Fixed memory retention from finished subagents, debug capture, stale file snapshots and `fd` on large trees. `bash` also limits traces of large scripts ([#21030](https://github.com/can1357/oh-my-pi/pull/21030) by [@sjawhar](https://github.com/sjawhar), [#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#20982](https://github.com/can1357/oh-my-pi/pull/20982) by [@sjawhar](https://github.com/sjawhar), [#20983](https://github.com/can1357/oh-my-pi/pull/20983) by [@sjawhar](https://github.com/sjawhar), [#20981](https://github.com/can1357/oh-my-pi/pull/20981) by [@sjawhar](https://github.com/sjawhar), [#20882](https://github.com/can1357/oh-my-pi/issues/20882)).
- Fixed status line segments under built-in presets ([#20911](https://github.com/can1357/oh-my-pi/issues/20911), [#21014](https://github.com/can1357/oh-my-pi/pull/21014) by [@hyeonggyu](https://github.com/hyeonggyu)).
- Fixed shell tool issues: long in-process utilities no longer stall other tools, `fd … | head` exits early, large outputs no longer stall, and `!` commands that probe the terminal no longer hang for about 5 seconds ([#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#10214](https://github.com/can1357/oh-my-pi/issues/10214), [#19946](https://github.com/can1357/oh-my-pi/pull/19946) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Tool commands run inside `bash` now accept multiple values for array flags, validate paths after a `cd`, show array item fields in `--help`, and report `parentToolCallId` ([#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#20271](https://github.com/can1357/oh-my-pi/issues/20271), [#20288](https://github.com/can1357/oh-my-pi/pull/20288) by [@koeria](https://github.com/koeria)).
- A CLI prompt that starts with `/skill:<name>` now runs the skill ([#16506](https://github.com/can1357/oh-my-pi/issues/16506), [#16502](https://github.com/can1357/oh-my-pi/issues/16502)).
- `/review` and diff views now work with reftable repositories, and `/annotate`/`/review` check for newer PR revisions before reusing a cached diff ([#16591](https://github.com/can1357/oh-my-pi/issues/16591), [#20905](https://github.com/can1357/oh-my-pi/pull/20905) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Fixed restore: `omp --restore` restarts only subagents that were active in the last run, and interrupted ACP turns can be resumed ([#16868](https://github.com/can1357/oh-my-pi/issues/16868), [#20446](https://github.com/can1357/oh-my-pi/pull/20446) by [@nick-maderight](https://github.com/nick-maderight), [#20400](https://github.com/can1357/oh-my-pi/pull/20400) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed model discovery: Ollama models without tool support now use text tool calls, llama.cpp exposes decision models to the `judge` role, LiteLLM shows the correct reasoning levels, and a timed-out discovery no longer overwrites the cached model list ([#21041](https://github.com/can1357/oh-my-pi/issues/21041), [#20997](https://github.com/can1357/oh-my-pi/issues/20997), [#11353](https://github.com/can1357/oh-my-pi/issues/11353), [#20720](https://github.com/can1357/oh-my-pi/pull/20720) by [@lij113](https://github.com/lij113)).
- Fixed models hub issues: thinking-level chips follow the symbol preset, and fallback chains list only chat-eligible models ([#21016](https://github.com/can1357/oh-my-pi/issues/21016), [#20897](https://github.com/can1357/oh-my-pi/issues/20897), [#20907](https://github.com/can1357/oh-my-pi/pull/20907) by [@koeria](https://github.com/koeria)).
- Extensions loaded by the compiled binary can now import `autolearn/settings` ([#16454](https://github.com/can1357/oh-my-pi/issues/16454)).
- The todo reminder no longer automatically continues a turn that ends with a recommendation ([#17253](https://github.com/can1357/oh-my-pi/issues/17253)).
- Fixed eval issues: on Windows, subagent calls that previously deadlocked now fail with an explanation, and eval starts even if the working directory was deleted ([#18644](https://github.com/can1357/oh-my-pi/issues/18644), [#16376](https://github.com/can1357/oh-my-pi/issues/16376)).
- Hindsight auto-recall now respects the server's 500-token query limit ([#17787](https://github.com/can1357/oh-my-pi/issues/17787)).
- Fixed table charts with day-first dates and non-ASCII units ([#16331](https://github.com/can1357/oh-my-pi/issues/16331)).
- The bash visualization now shows script shims as the command that ran ([#19627](https://github.com/can1357/oh-my-pi/issues/19627)).
- Composer predictions now work on more reasoning models and reappear after a resume ([#20992](https://github.com/can1357/oh-my-pi/pull/20992) by [@shryu1994](https://github.com/shryu1994)).
- Wrapped diff rows in the git app now break at word boundaries ([#21020](https://github.com/can1357/oh-my-pi/pull/21020) by [@aleister1102](https://github.com/aleister1102)).
- Fixed subagent cost totals, workspace reuse, MCP tool views, and state display in the Agent Hub, HUD and tray ([#21029](https://github.com/can1357/oh-my-pi/pull/21029) by [@sjawhar](https://github.com/sjawhar), [#21033](https://github.com/can1357/oh-my-pi/pull/21033) by [@sjawhar](https://github.com/sjawhar), [#21031](https://github.com/can1357/oh-my-pi/pull/21031) by [@sjawhar](https://github.com/sjawhar), [#21032](https://github.com/can1357/oh-my-pi/pull/21032) by [@sjawhar](https://github.com/sjawhar), [#20989](https://github.com/can1357/oh-my-pi/pull/20989) by [@sjawhar](https://github.com/sjawhar), [#20922](https://github.com/can1357/oh-my-pi/pull/20922) by [@Xytronix](https://github.com/Xytronix)).
- Fixed service logs: progress-bar redraws are collapsed into one line, memory use is bounded, and logs are cleared at 25 MiB. CPU profiles also cover the whole capture.
- Fixed `edit` patch handling and error messages.
- Fixed background process handling: daemons are no longer killed by mistake, and `cmd &` servers keep running after omp exits in non-interactive modes ([#20572](https://github.com/can1357/oh-my-pi/issues/20572), [#20828](https://github.com/can1357/oh-my-pi/pull/20828) by [@koeria](https://github.com/koeria)).
- A `bash` call that ends through `exit` or `set -e` now reports how it ended, and commands killed by a signal report the correct exit code ([#18879](https://github.com/can1357/oh-my-pi/issues/18879), [#21002](https://github.com/can1357/oh-my-pi/pull/21002) by [@Bensonluo](https://github.com/Bensonluo)).
- Sessions with missing images now show placeholders instead of failing ([#20903](https://github.com/can1357/oh-my-pi/issues/20903), [#20906](https://github.com/can1357/oh-my-pi/pull/20906) by [@koeria](https://github.com/koeria)).
- The checkpoint tool description now explains that it creates conversation checkpoints, not Git checkpoints ([#20230](https://github.com/can1357/oh-my-pi/issues/20230), [#20404](https://github.com/can1357/oh-my-pi/pull/20404) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Collaboration guests keep earlier history, and joining a large session no longer closes the room ([#20990](https://github.com/can1357/oh-my-pi/pull/20990) by [@sjawhar](https://github.com/sjawhar), [#17286](https://github.com/can1357/oh-my-pi/issues/17286)).
- Fixed selective commit summaries, hook variables, `take(path)` safety, and files that were moved and then edited ([#20397](https://github.com/can1357/oh-my-pi/pull/20397) by [@alphastorm](https://github.com/alphastorm), [#20364](https://github.com/can1357/oh-my-pi/issues/20364), [#20367](https://github.com/can1357/oh-my-pi/pull/20367) by [@Eridanus117](https://github.com/Eridanus117), [#20036](https://github.com/can1357/oh-my-pi/issues/20036), [#20221](https://github.com/can1357/oh-my-pi/pull/20221) by [@JamieJ5926](https://github.com/JamieJ5926), [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#20308](https://github.com/can1357/oh-my-pi/pull/20308) by [@koeria](https://github.com/koeria)).
- Paged reads of large SQLite tables no longer stall ([#17554](https://github.com/can1357/oh-my-pi/pull/17554) by [@Bensonluo](https://github.com/Bensonluo)).
- Sessions saved with a web-search model selected now restore the default chat model ([#17314](https://github.com/can1357/oh-my-pi/issues/17314), [#20383](https://github.com/can1357/oh-my-pi/pull/20383) by [@JamieJ5926](https://github.com/JamieJ5926)).
- A notice is now shown when auto-learn creates a skill ([#20440](https://github.com/can1357/oh-my-pi/pull/20440) by [@BadAd84](https://github.com/BadAd84)).
- `omp --help` now works without the native addon ([#20733](https://github.com/can1357/oh-my-pi/pull/20733) by [@Quantum-Quasar](https://github.com/Quantum-Quasar)).
- `/usage` now shows percentage-only Z.AI quotas as percentages ([#9979](https://github.com/can1357/oh-my-pi/pull/9979) by [@aleister1102](https://github.com/aleister1102)).
- The TUI no longer freezes on unresponsive filesystems or while streaming large edits with TTSR rules.
- Tall SVG figures now fit on short SIXEL and iTerm2 terminals ([#20977](https://github.com/can1357/oh-my-pi/issues/20977)).
- Lookups by session id now find Chrome side panel sessions ([#20865](https://github.com/can1357/oh-my-pi/issues/20865)).
- Running tool cards keep updating across new turns ([#11136](https://github.com/can1357/oh-my-pi/issues/11136), [#20313](https://github.com/can1357/oh-my-pi/issues/20313)).
- On Linux, prompts no longer hang when `systemd-logind` doesn't respond ([#20307](https://github.com/can1357/oh-my-pi/issues/20307)).
- Extension presenters now receive TTSR notices and todo reminders, and invalid `context` hook output is dropped and reported ([#20994](https://github.com/can1357/oh-my-pi/issues/20994), [#20910](https://github.com/can1357/oh-my-pi/issues/20910)).
- Codex auto-reset no longer uses another Team member's reset ([#20619](https://github.com/can1357/oh-my-pi/issues/20619)).

Older entries are archived in [packages/coding-agent/CHANGELOG.md@b5de5f338a1f](https://github.com/can1357/oh-my-pi/blob/b5de5f338a1f0b261b92a53b45209b4167a94a8d/packages/coding-agent/CHANGELOG.md).
