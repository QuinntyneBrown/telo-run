# Definition of done

This applies to every numbered issue in [docs/issues](issues/README.md). An issue is done when every
step that applies is complete, in this order. It adds detail to the summary in
[AGENTS.md](../AGENTS.md#definition-of-done) and must agree with it.

Write `N/A — <reason>` beside a step that does not apply. Never skip one silently.

1. **Requirements.** Add or update the L1 and L2 requirements in `docs/specs/` with the
   [engineering-requirements](../.agents/skills/engineering-requirements/SKILL.md) skill. Each L2 has
   acceptance criteria and a status.
2. **Journeys.** Update `docs/journeys.md`: the journey, its effort and its completion.
3. **Design (UI).** Every affected screen and state exists in the Telo Run file in Magic Patterns,
   linked from [designs.md](designs.md).
4. **HTML mocks (UI).** `docs/mocks/` covers every state and matches the design. Use the
   [writing-html-mocks](../.agents/skills/writing-html-mocks/SKILL.md) skill.
5. **Design system (UI).** `docs/design-system/` covers every new or changed component and token. Use
   the [extracting-design-systems](../.agents/skills/extracting-design-systems/SKILL.md) skill.
6. **Detailed design.** Write it in `docs/detailed-designs/` before the code, with the
   [writing-software-design-documents](../.agents/skills/writing-software-design-documents/SKILL.md)
   skill.
7. **Acceptance tests first.** Work in thin slices with the
   [implementing-incrementally](../.agents/skills/implementing-incrementally/SKILL.md) skill and the
   [test rules](../AGENTS.md#test-rules). For each criterion, see the test fail for the expected
   reason, then pass. All required checks pass.
8. **Visual parity (UI).** Every screen and state the issue changes has zero differing pixels between the approved
   design, the mock and the app, in every size and theme ([L2-114](specs/L2.md#l2-114-visual-parity-with-the-design)).
   Write the totals in the issue. Fix the app, never the design.
9. **Close the loop.** Update the requirement and journey statuses. Set the issue to `Completed` and
   tick its checklist, and tick it in its epic. Push to `main` and verify the commit on GitHub.

Real-device checks do not block an issue. List them in `docs/hardware-checks.md` as unverified.
