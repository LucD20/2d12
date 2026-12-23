# Testing by hand when the list is too long (not a game topic)

**Asked 2026-12-23** (Lucas, about Foundry's Test checklist: "I know they have to be tested but 100+ is quite a bit at once and I feel there is a better way, I just dont know how"). What it means for his list: `foundry/checklist-plan.md`. A quick pass: [checked] = the page was opened through a fetch tool that summarizes it; [lead] = only a search result.

## Takeaways

1. **A long script finds no more faults than a short, focused session.** A 2013 experiment repeated an earlier one: 51 students tested the same editor with prepared test cases or by exploring it. Faults found per person: 6.06 with cases, 5.47 without, no significant difference. With the time to write the cases counted, 0.33 faults an hour against 1.49. The cases also gave more false reports. [checked] The testers were students on a small program, and their own cases had to be written first; Claude writes Lucas's.
2. **The unit is a session with one mission.** Session-based testing works in uninterrupted sessions of 45 minutes to 2 hours, each with a charter ("what we are testing, or what problems we are looking for") and a short report. The session is counted, not the test case. [checked]
3. **Join single tests into a scenario.** One sequence a user would really do, in the order that sets up each next check; tests that share a setup merge. The cost: a wrong order blocks what comes after. [checked]
4. **Choose by risk.** Risk = how likely it is to break (what changed, how complex, what automated tests cover) times how bad it would be. A game tester's version: start from what changed, then what it could touch, then what is expensive if broken. [checked]
5. **A smoke test is about five checks in five minutes,** for what would be a disaster, not for subtle bugs. [checked]
6. **When testing is the slowest stage, limit what enters it.** A cap at the bottleneck makes the earlier stages wait instead of piling work up. [checked, an article on software teams]
7. **One action, one expected result.** A step is one action; TestRail lets each step carry its own result; a test near 15 steps should be split; the starting position goes in preconditions. [checked]
8. **Other Foundry systems.** Dungeon Crawl Classics publishes its release checklist: 11 items by hand, few with a result to expect. Quench runs automated tests inside Foundry. A developer asking on Discord had "yet to see any [automated tests] in the wild". [checked] How dnd5e and pf2e test their releases was not found.

## Sources

- Itkonen and Mäntylä, "Are test cases needed? Replicated comparison between exploratory and test-case-based software testing" (Empirical Software Engineering, 2013): https://mmantyla.github.io/ESEJ_ET%20Replication_Itkonen_2013.pdf
- Jonathan Bach, "Session-Based Test Management": https://www.ida.liu.se/~TDDD04/labs/2019/exploratory_testing/stqe-sbtm.pdf ; https://en.wikipedia.org/wiki/Session-based_testing
- OpenClassrooms, "Assemble your test cases into scenarios": https://openclassrooms.edu/en/courses/8734966-design-a-testing-strategy/8740585-assemble-your-test-cases-into-scenarios
- Dave Froslie (Microsoft), "Testing is infinite": https://learn.microsoft.com/en-my/archive/blogs/dave_froslie/testing-is-infinite
- Kelina Cowell, risk-first regression for games: https://dev.to/kelina_cowell_qa/regression-testing-workflow-the-risk-first-checks-that-keep-releases-stable-3ed1
- Bugnet, "Smoke tests: the five minute check": https://bugnet.io/blog/smoke-tests-the-five-minute-check-before-every-build
- AWS, "Deliver faster by limiting work in progress": https://aws.amazon.com/blogs/enterprise-strategy/deliver-faster-by-limiting-work-in-progress
- TestRail, separate steps and results: https://support.testrail.com/hc/en-us/articles/7101746388500 ; Infinum's QA handbook: https://infinum.com/handbook/qa/basics/writing-test-cases
- DCC system testing manual: https://foundryvtt-dungeon-crawl-classics-user-guide.readthedocs.io/en/stable/DCC-System-Testing-Manual/ ; Quench: https://ethaks.github.io/FVTT-Quench ; the Discord question: https://www.answeroverflow.com/m/1284878465295847525
