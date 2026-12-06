# 7-day launch plan

Timezone: America/New_York. Do not skip Day 1 proof fills — Writer is blocked from inventing numbers.

## Day 1 — Business block
- Paste `00-business-block.md` into a Claude Project named **Outbound team**.
- Fill proof lines 2–3 with real client results and numbers (required). Optional #4.
- Confirm “who we turn down” is non-empty (already drafted; edit if needed).
- **Test:** Ask Claude “Summarize who we turn down.” Must match the block.
- **Fix before Day 2:** Empty turn-downs or empty numbered proof → do not continue.

## Day 2 — Watcher on 50 companies
- Finalize 50 company names + domains in the Watcher prompt.
- Create Grok Bot: Watcher, schedule **7:00 AM** weekdays.
- Create Slack `#outbound-flags` (or a shared doc) for flag cards.
- **Test:** Dry-run one company you know hired or posted recently; confirm flag shape (company, what, date, link).
- **Fix:** Noisy flags → tighten trigger copy; missing dates → enforce “no date, no flag.”

## Day 3 — Researcher
- Add Researcher prompt to the Claude Project.
- Feed one real Watcher flag.
- **Test:** Output has quoted 5–10 words from their site + date + DROP behavior on a bad flag.
- **Fix:** Hallucinated quotes → require paste of source URL sentence; still failing → drop that company.

## Day 4 — Writer
- Add Writer prompt. Run on Day 3 research pack.
- **Test:** Approval list has 4 DMs, 4 emails, follow-ups; every proof line traces to business block; no links.
- **Fix:** Invented metrics → delete versions; only ship versions with real proof.

## Day 5 — Sorter
- Create `#outbound-replies`. Paste Sorter prompt.
- **Test:** Feed 5 sample replies (one per tag). Confirm tags + draft with one question + two times + call brief when interested.
- **Fix:** Booking links in drafts → remove; always two concrete times.

## Day 6 — Chief of Staff
- Create second Grok Bot only: Chief of Staff, **8:00 AM** weekdays.
- Connect Google Calendar. Confirm morning message format.
- **Test:** Fake one booked meeting; confirm 3 reminders, last at T−1 hour.
- **Fix:** Do not add a third Grok bot. Calendar auth issues → fix connection, never paste passwords in chat.

## Day 7 — Full flow once
1. Watcher flags (or inject one known-good flag).
2. Researcher → Writer → you approve one DM + one email.
3. You send to a safe test or a real low-risk target.
4. Simulate or await a reply → Sorter → you send answer.
5. Chief of Staff morning brief includes the flag and any meeting.
- **Pass:** Every handoff works; you stayed on market / approve / call; no invented numbers; only 2 Grok bots.
- **Fail → fix before scaling volume:** any silent handoff break, any send without approval, any fabricated proof.
