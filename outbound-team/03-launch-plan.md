# 7-day launch plan (Arcform)

Timezone: America/New_York. Proof numbers are already on https://quellcontent.com/arcform/ — paste them via the business block; do not invent extras.

## Day 1 — Business block
- Paste `00-business-block.md` into a Claude Project named **Outbound team** (Arcform).
- Confirm turn-downs and all six numbered proof lines match the Arcform page.
- **Test:** Ask Claude "Summarize who we turn down and list every proof number you may cite."
- **Fix before Day 2:** Any invented metric → delete it from the block.

## Day 2 — Watcher on 50 companies
- Confirm `target-companies.md` (energy-tech ICP).
- Create Grok Bot: Watcher, schedule **7:00 AM** weekdays.
- Create Slack `#outbound-flags`.
- **Test:** Dry-run one company with a known commercial hire or funding event; confirm flag shape.
- **Fix:** Noisy flags → tighten triggers to commercial/sales/BD only.

## Day 3 — Researcher
- Add Researcher prompt. Feed one real Watcher flag.
- **Test:** Quoted 5–10 words from their site + date + DROP on a bad flag.

## Day 4 — Writer
- Add Writer prompt. Run on Day 3 research pack.
- **Test:** Every proof line traces to the Arcform page; no Quell Content creative pitch; no links.

## Day 5 — Sorter
- Create `#outbound-replies`. Paste Sorter prompt.
- **Test:** Five sample replies (one per tag); draft has one question + two America/New_York times.

## Day 6 — Chief of Staff
- Create second Grok Bot only: Chief of Staff, **8:00 AM** weekdays.
- Connect Google Calendar.
- **Test:** Three reminders on a fake booked meeting; last at T−1 hour.

## Day 7 — Full flow once
1. Watcher flags (or inject one known-good flag).
2. Researcher → Writer → you approve one DM + one email.
3. You send to a safe test or a real low-risk target.
4. Simulate or await a reply → Sorter → you send answer.
5. Chief of Staff morning brief includes the flag and any meeting.
- **Pass:** Handoffs work; you stayed on market / approve / call; only Arcform proof; only 2 Grok bots.
