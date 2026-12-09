# Using fewer tokens with Claude Code on a large repository

**The question (Lucas, 2026-12-09):** Claude Code sessions in this repository use a lot of the weekly usage.
Which techniques cut token use on a large repository, and which of them are stated by Anthropic's own
documentation rather than by blogs? The plan that applies this note: `token-trim-plan.md` (repository root).

**Sources, how far to trust them.** Read 2026-12-09.

- **[read] Anthropic's Claude Code documentation** (code.claude.com/docs): the pages on memory (CLAUDE.md),
  costs, prompt caching, the context window, skills, subagents, features overview, large codebases,
  best practices, model configuration and the tools reference. Three long pages were cut by the reader
  before their end: skills (the last 12,000 characters), subagents (the last 13,500) and the API's prompt
  caching page (the last 56,000). Nothing below depends on the unread parts.
- **[read] The Claude API's prompt caching page** (platform.claude.com): the price multipliers.
- **[checked] Three community articles**, opened and read: Composio (2026-05-29), KDnuggets (2026-05-04),
  a DEV Community post (gentic news, May, year not shown). Their numbers are the authors' estimates,
  not measurements; each is marked below.
- **[lead] Other blog posts** seen only as search results (DEV Community, Medium, Firecrawl, two "Claude
  Code Guide" sites). Their savings claims ("60%", "63%", "65%") are one author's own setup. Not used.

"The docs say" below means Anthropic's documentation. "Community" means the three articles. "Claude's
arithmetic" means a calculation made for this note, not a published figure.

## Takeaways

### 1. How CLAUDE.md is loaded (the docs say)

1. **The root CLAUDE.md is loaded whole at the start of every session and stays in every request.**
   "CLAUDE.md | Session start | Content of each file that loads at session start | Every request"
   (features overview, "Context cost by feature").
2. **It is sent as a message, not as the system prompt, and it is not enforced.** "CLAUDE.md content is
   delivered as a user message after the system prompt [...] there's no guarantee of strict compliance,
   especially for vague or conflicting instructions."
3. **The target is under 200 lines.** "Longer files consume more context and reduce adherence." The best
   practices page: "every line in it takes a little of Claude's attention on *every* task". And: "If Claude
   keeps ignoring a line that *is* in `CLAUDE.md`, adding IMPORTANT probably won't fix it. Either the file
   has grown long enough that the line gets lost, or the line is a rule that can't have exceptions, in
   which case it belongs in a hook."
4. **A CLAUDE.md in a subdirectory loads lazily.** "CLAUDE.md and CLAUDE.local.md files in the directory
   hierarchy above the working directory are loaded at launch. Files in subdirectories load on demand."
   The trigger: "Claude Code loads each one once Claude reads, writes, or edits another file in that
   subdirectory." A Bash read counts when it is `cat`, `nl`, `bat`, `head`, `tail`, `sed -n 'X,Yp'`,
   `grep`, `egrep`, `fgrep` or `rg` "run on one file with no pipes or redirects" (tools reference).
   The docs do not list the Grep tool, or a piped command, as a trigger.
5. **`@path` imports are loaded eagerly and save nothing.** "Imported files are expanded and loaded into
   context alongside the CLAUDE.md that references them." "Imports help you organize a long file but
   don't reduce its context cost." Maximum depth: four hops. A path in backticks is not imported.
6. **`.claude/rules/*.md` with a `paths:` list load only when a matching file is read or edited.** "These
   conditional rules only apply when Claude is working with files matching the specified patterns."
   A rule file with no `paths:` loads at launch like CLAUDE.md. `paths:` is the only field read.
7. **Lazy files have a size limit and are forgotten by compaction.** A nested CLAUDE.md or a path-scoped
   rule over 40,000 characters (on a 200K context window) is cut and Claude gets only its start. After a
   compaction: "Project-root CLAUDE.md survives compaction [...] Nested CLAUDE.md files in subdirectories
   and rules with `paths:` frontmatter load again on demand", that is, at the next matching file read.
   "If a rule must persist across compaction, drop the `paths:` frontmatter or move it to the project-root
   CLAUDE.md."
8. **Block-level HTML comments in CLAUDE.md are stripped before it is sent**, so a note for the human
   maintainer costs no tokens.
9. **A `# Compact instructions` section in CLAUDE.md** tells compaction what to keep (costs page).
10. **Checking tools:** `/context` (what fills the context, per file with `/context all`), `/memory`
    (which instruction files loaded), `/usage` (on a subscription it lists recommendations such as
    "Trim ~/code/api/CLAUDE.md · 49k tokens per request"), `/doctor` (proposes trims for a checked-in
    CLAUDE.md) and `/doctor prompt-audit` (finds outdated or conflicting instructions). A subdirectory
    file shows a `Loaded` line in the terminal when it loads; the `InstructionsLoaded` hook can log it.

### 2. Prompt caching, and when the context is sent again (the docs say)

1. **Every request re-sends everything.** "Claude Code sends your full conversation with every request,
   and each time Claude uses tools it sends another request carrying that batch of tool results." So one
   user message that causes 30 tool calls is about 30 requests, each carrying the whole context.
2. **The cache makes the repeat cheap, not free.** The unchanged start of the request (the prefix) is read
   at the cached rate. API prices (platform.claude.com): a cache read costs 0.1 times the normal input
   price (0.025 times on Fable 5.2, 0.05 times on Opus 5.5 and Sonnet 5.5); writing to the cache costs
   1.25 times (5-minute lifetime) or 2 times (1-hour lifetime).
3. **Cache lifetime.** On a subscription, inside the plan's usage, the main conversation gets one hour;
   subagents get five minutes. On usage credits or an API key, five minutes. "your first message after a
   break longer than the cache lifetime misses the cache and reprocesses your full context."
4. **What breaks the cache mid-session:** switching the model, changing the effort level (not on Fable 5.1
   or later, Opus 5.5, Sonnet 5.5, Haiku 5.5 with a subscription), fast mode, `/compact`, a Claude Code
   upgrade. **What does not:** editing files, editing CLAUDE.md mid-session (it is re-read only after
   `/clear`, `/compact` or a restart), invoking a skill, starting a subagent, `/rewind`.
5. **`/clear` costs nothing; `/compact` is itself a large request.** "`/compact` reads the conversation it
   summarizes [...] When you want a fresh start instead of continuity, `/clear` costs nothing." Compacting
   after the cache expired is the most expensive case. The tip: "Pick your model and effort level at the
   top of a session, then save `/compact` for natural breaks between tasks."
6. **Automatic compaction.** On the current models with a 1M window the default is to compact near
   400,000 tokens ("at about 367K tokens"). `/autocompact 200k` makes it happen sooner; "Your later
   requests are smaller when compaction runs sooner, so long sessions use fewer tokens." On the one-hour
   cache, a session past about 200K tokens that sits idle is compacted shortly before the cache expires.
7. **After a compaction** the root CLAUDE.md is re-read from disk, up to five recently changed files are
   re-read (a file over 5,000 tokens comes back as a path only), and invoked skills are re-attached
   (the first 5,000 tokens of each, 25,000 in total).
8. **Why a long session costs more than it seems** (costs page, "Why usage climbs in a long session"):
   long context, cache misses after a break, scheduled tasks, background check-ins, subagents, compaction.

### 3. Skills (the docs say)

1. **Only the description is always loaded; the body loads when the skill is used.** "Unlike CLAUDE.md
   content, a skill's body loads only when it's used, so long reference material costs almost nothing
   until you need it." The costs page has a section named "Move instructions from CLAUDE.md to skills".
2. **`disable-model-invocation: true`** keeps even the description out of the context: zero cost until
   Lucas types the command. (The three house skills here already use it.)
3. **Once loaded, a skill stays in the conversation** ("every line is a recurring token cost"), so a skill
   body should be short too: "Keep `SKILL.md` under 500 lines. Move detailed reference material to
   separate files."
4. **A model-invoked skill depends on Claude noticing that it applies.** "If descriptions are vague or
   overlap, Claude may load the wrong skill or miss one that would help." A path-scoped rule does not
   depend on that: it loads when a matching file is read.
5. **When to use which:** CLAUDE.md for "always do X" rules; a path-scoped rule for what matters in one
   part of the tree; a skill for a procedure or reference needed sometimes; a hook for what must happen
   every time without exception.

### 4. Subagents (the docs say)

1. **A subagent has its own context; only its summary comes back.** Good for "a side task [that] would
   flood your main conversation with search results, logs, or file contents you won't reference again".
2. **It is not free.** "each subagent spends tokens of its own while it runs"; "Subagents are still great
   for parallel work, keeping noisy output out of your way, and independent review, but each of those
   costs extra tokens." A fresh subagent "first has to gather context your conversation already had".
3. **A custom subagent loads the whole CLAUDE.md again** ("every level of the CLAUDE.md hierarchy the
   main conversation loads"). The built-in Explore and Plan agents start without it. So a long CLAUDE.md
   is paid once more for every subagent started.
4. **A cheaper model for simple subagents:** `model: haiku` in the subagent's definition, or
   `CLAUDE_CODE_SUBAGENT_MODEL`. "Ask for short summaries back, so twenty results don't fill your context
   anyway."

### 5. Model and effort (the docs say)

1. **Prices by model** (per million tokens, input / output): Fable 5.2 $8 / $40; Opus 5.5 $4 / $20;
   Sonnet 5.5 $2 / $10; Haiku 5.5 $0.10 / $0.50 (prompts up to 100K). The docs: "the default Opus 5.5
   handles most coding well and Sonnet costs less on routine work."
2. **Effort is the control for how much Claude thinks**, and thinking is billed as output. Default
   `medium` on the current models. `/effort low` for quick back-and-forth; `high` or `xhigh` where edge
   cases matter; "`max` [...] tends to overthink, so you pay more for an answer that may be no better".
3. **The docs do not publish how a subscription's weekly limit weighs each kind of token or each model.**
   They say only that usage "draws from" the allowance and that `/usage` shows the breakdown. The API
   prices above are the nearest published measure.

### 6. Reading less (the docs say, plus community)

1. **File reads and tool output stay in the conversation for the rest of the session** and are re-sent
   with every later request, like CLAUDE.md. A Read call returns at most 25,000 tokens and refuses a whole
   file over 256 KB; a Bash result is inlined up to about 30,000 characters.
2. **Search before reading.** The docs' Read tool error itself says to "search for specific content with
   Grep instead". Community (KDnuggets): "One of the fastest ways to waste tokens is to ask Claude to
   'look around the repo'"; point at files and line ranges.
3. **Filter output before Claude sees it.** The costs page shows a hook that keeps the last 100 lines of
   a test run. Community (Composio): "Raw logs are garbage for context."
4. **A grep prints whole lines.** This is Claude's own observation, not from a source: one match on a
   6,000-character line costs about 1,500 tokens, so very long lines make every search expensive.
5. **Specific prompts.** "Vague requests like 'improve this codebase' trigger broad scanning."
6. **Plan first on big tasks**, so a wrong direction is caught before the expensive part.
7. **`Read` deny rules** in `.claude/settings.json` keep generated or archived files out of reads and out
   of the built-in search (large codebases page).

### 7. What the community adds [checked]

- "If Claude does not need it in 80% of sessions, it does not belong in `CLAUDE.md`." (Composio; a rule of
  thumb, not measured.)
- A "repo map" document that says where things are, so Claude reads only the files it needs (Composio).
- "A 5,000-token CLAUDE.md costs 5,000 tokens on every single turn, whether you send 2 messages or 200."
  (KDnuggets. True as a count of tokens sent; it leaves out that they are read at the cached rate.)
- "A 1,000-line CLAUDE.md burns 7,000-10,000 tokens per turn [...] instead of burning 7,000 tokens on
  every turn, you're burning maybe 50" with skills (DEV Community; an estimate from the line count, no
  measurement shown).
- "Subagents are not automatically cheaper." (KDnuggets; agrees with the docs.)
- Run `/compact` early, at a clean point, not when Claude starts forgetting (KDnuggets; agrees with the
  docs' tip).

### 8. What the docs say is no longer worth doing

From the best practices page, "What you can stop doing": managing the context window aggressively for
fear of running out (it rarely runs out now; `/clear` between tasks "is still worth doing, because a
focused context gets you better answers and costs less"); writing IMPORTANT or capitals; using a subagent
"for a better answer"; "think harder" in the prompt; describing the architecture and file layout in
CLAUDE.md ("Claude reads the repo itself. Only write down what isn't in there.").

## How they apply to 2d12

Sizes measured on 2026-12-09 (bytes; tokens at about 4 characters each).

1. **CLAUDE.md is 26,419 bytes (about 6,600 tokens) in 65 lines.** It is short in lines but ten times the
   docs' example in weight: one line has 2,540 characters. It is sent with every request and again to
   every custom subagent (the Fable mockup agents, the pricing agents). Its domain sections (magic,
   Talents, the Bestiary, cards, the look, research, the ruler) fit the docs' description of what to move
   out: "only matters for one part of the codebase". Takeaways 1.4 and 1.6 confirm two lazy ways to do it;
   1.5 rules out `@` imports.
2. **Path-scoped rules fit this repository better than nested CLAUDE.md files.** The design records sit
   side by side in `book/` (`magic-design.md`, `talents-design.md`, `bestiary-design.md`), so one
   `book/CLAUDE.md` could not tell magic from Talents. A rule with `paths: book/magic-*.md` can.
3. **HANDOFF.md is 64,273 bytes (about 16,100 tokens) and is read at the start of every session**, so it
   costs like CLAUDE.md: it rides in every later request. One of its lines has 25,676 characters. Its own
   header says it holds the current state only.
4. **The first three files a session reads cost about 26,000 tokens before any work** (CLAUDE.md,
   HANDOFF.md, MASTER-PLAN.md at 13,295 bytes).
5. **Very long lines are this repository's special cost** (takeaway 6.4). The changelog
   (`foundry/twod12/docs/reference.md`, 892,772 bytes) has 102 entries over 2,000 characters; the rules
   backlog has 81 such lines holding 247 KB; a grep for one version number in HANDOFF.md returns a
   25,000-character line.
6. **The two backlogs are mostly finished work.** `foundry/foundry-backlog.md`: 489,584 bytes, 827 ticked
   items (346 KB) against 49 open ones (18.5 KB). `book/rules-backlog.md`: 646,887 bytes, 420 ticked
   (472 KB) against 86 open (93.5 KB). Every search in them returns old lines among the live ones.
7. **The sessions run on Fable 5.2**, the most expensive model per token (takeaway 5.1). Which packs need
   it is Lucas's call; routine packs (a checklist's fixes, a changelog, a merge) are the docs' "routine
   work".
8. **One pack per session already matches the docs' advice** to clear between tasks. What it adds: start a
   new session rather than resume one after a break of more than an hour (takeaway 2.3), and do not switch
   the model mid-pack (2.4).
9. **The house skills already use `disable-model-invocation: true`** (takeaway 3.2): nothing to change.
10. **A worked example (Claude's arithmetic, API list prices as a stand-in for plan usage):** a pack of
    200 requests at an average context of 150,000 tokens, with 150,000 output tokens, on Fable 5.2:
    cached reads 30M tokens × $0.20 = $6.00; cache writes about 300K × $16 = $4.80; output 150K × $40 =
    $6.00. The 26,000 fixed tokens are about a sixth of the cached reads plus their first write: about
    $1.50 of $17, or 9%. So trimming the fixed files is worth doing but is not the largest lever; output
    (thinking included), cache writes after a break, the model, and the size the conversation grows to
    each weigh as much or more.

## Sources

Anthropic's documentation [read]:

- Memory and CLAUDE.md: https://code.claude.com/docs/en/memory
- Costs: https://code.claude.com/docs/en/costs
- Prompt caching in Claude Code: https://code.claude.com/docs/en/prompt-caching
- The context window: https://code.claude.com/docs/en/context-window
- Skills: https://code.claude.com/docs/en/skills
- Subagents: https://code.claude.com/docs/en/sub-agents
- Features overview (CLAUDE.md, rules, skills, hooks compared): https://code.claude.com/docs/en/features-overview
- Large codebases: https://code.claude.com/docs/en/large-codebases
- Best practices: https://code.claude.com/docs/en/best-practices
- Model configuration (effort, the auto-compact window): https://code.claude.com/docs/en/model-config
- Tools reference (Read, Grep, Bash limits; which Bash commands count as a read): https://code.claude.com/docs/en/tools-reference
- The API's prompt caching page (prices): https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- "Lessons from building Claude Code: Prompt caching is everything" (Thariq Shihipar, 2026-04-30), linked
  from the prompt caching page as https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything
  (on 2026-12-09 that address redirected to claude.dev, where it was read).

Community [checked]:

- Composio, "9 Ways to Cut Token Consumption in Claude Code" (Harsh, 2026-05-29): https://composio.dev/blog/ways-to-cut-token-consumption-in-claude-code
- KDnuggets, "7 Practical Ways to Reduce Claude Code Token Usage" (Kanwal Mehreen, 2026-05-04): https://www.kdnuggets.com/7-practical-ways-to-reduce-claude-code-token-usage
- DEV Community (gentic news), "CLAUDE.md wastes 7k tokens per turn, skills cut to 50": https://dev.to/gentic_news/claudemd-wastes-7k-tokens-per-turn-skills-cut-to-50-41hf

Leads, not opened [lead]: https://www.firecrawl.dev/blog/claude-code-token-efficiency ;
https://dev.to/aslammhdms/i-cut-my-claude-code-token-usage-by-65-with-a-simple-file-structure-change-1hmk ;
https://dev.to/derrickpedranti/stop-overloading-your-claudemd-simplicity-wins-and-saves-tokens-e07 ;
https://ytrofr.github.io/claude-code-guide/docs/guide/15-progressive-disclosure.html
