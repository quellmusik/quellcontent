# AI outbound team — Quell Content

Full setup from the Claude Fable 5.2 “AI outbound team architect” prompt. Built for **Quell Content** so you can stand this up in one week: 5 bots, paste-ready instructions, schedules, workflow, and launch plan.

You keep three jobs: **pick the market**, **approve every message**, **take the call**.

## Intake answers used (edit if wrong)

| Question | Suggested answer locked into this pack |
| --- | --- |
| What you sell + result | Finished feed-ready content (short video, UGC, social, product images, ads, written/SEO) on a fixed price and delivery date — without hiring an in-house team |
| Who you sell to | DTC/consumer brands, local/service businesses, creators who already sell and need consistent content |
| Who you turn down | White-label agencies with no client access; strategy-only; same-day no-brief rushes; explicit adult mandates; no product/audience yet |
| Job title that owns it | Founder, Head of Marketing, Brand Manager, Social Media Manager |
| Results with numbers | Portfolio range on quellcontent.com is live; **you must fill 2–3 numbered client results in `00-business-block.md` before Writer goes live** (never invent) |

## Files

| File | What to do |
| --- | --- |
| [00-business-block.md](./00-business-block.md) | Paste into Claude Project **Outbound team** first; fill proof numbers Day 1 |
| [01-team-map.md](./01-team-map.md) | Who owns what |
| [02-workflow.md](./02-workflow.md) | End-to-end flow + your touchpoints |
| [03-launch-plan.md](./03-launch-plan.md) | Days 1–7 |
| [target-companies.md](./target-companies.md) | Day 2: 50 companies for Watcher |
| [runs/](./runs/) | Dry-run logs (flags or “no flags”) |
| [bots/watcher.md](./bots/watcher.md) | Grok Bot · 7:00 AM weekdays |
| [bots/researcher.md](./bots/researcher.md) | Claude |
| [bots/writer.md](./bots/writer.md) | Claude |
| [bots/sorter.md](./bots/sorter.md) | Claude |
| [bots/chief-of-staff.md](./bots/chief-of-staff.md) | Grok Bot · 8:00 AM weekdays · main morning bot |

## Schedules (America/New_York)

- **7:00 AM weekdays** — Watcher (Grok)
- **8:00 AM weekdays** — Chief of Staff (Grok)
- Researcher / Writer / Sorter — on demand when flags, research packs, or replies arrive

## Hard rules (all bots)

- Never invent a fact, date, result, or number
- Never send, publish, or book without your approval
- Exactly **2** Grok bots (Watcher + Chief of Staff)
- Never ask for passwords or secrets in chat

## Start now

1. Fill proof lines in `00-business-block.md`
2. Follow `03-launch-plan.md` Day 1 → Day 7
3. Paste each `bots/*.md` block into the matching bot
