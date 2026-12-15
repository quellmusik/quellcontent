# Team map — 5 bots, one job each

| Bot | Runs on | Schedule | One job | Never does | Input | Output | Hands to |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Watcher** | Grok Bot | Weekdays **7:00 AM** America/New_York | Flag companies with a real trigger | Research deep pages, write outreach, talk to you | Target list of ~50 companies + trigger rules | Flag cards: company, what happened, date, link | Researcher (only when flagged) |
| **Researcher** | Claude | On each new flag | Turn one flag into an angle + 3 people | Write DMs/emails, approve, send | One Watcher flag | Change + date, pressure team, 5–10 word phrase from their site, 3 titles + one-line angle | Writer |
| **Writer** | Claude | On each research pack | Draft LinkedIn DMs + cold emails + follow-ups onto one approval list | Send, invent proof, pick the market | Research pack + business block | 4 DM versions, 4 emails, 4 follow-ups/channel, all on approval list | You (approval) → send by you |
| **Sorter** | Claude | On each reply in Slack | Sort replies + draft your answer + call brief | Book calls, send without you | Reply thread from LinkedIn/email → Slack | Tag + draft reply (1 question + 2 times) + call brief | You (call) |
| **Chief of Staff** | Grok Bot | Weekdays **8:00 AM** America/New_York | One morning brief + meeting reminders | Research, write copy, approve | Watcher flags + Google Calendar + repeat-flag log | Morning message; 3 reminders per booked meeting (last = 1h before) | You |

**You hear from:** Chief of Staff every morning. Writer via the approval list. Sorter when a reply lands. Watcher only if something flagged (via Chief of Staff digest). All five also talk live in the **Agent War Room** (`04-war-room.md`).

**Grok Bot limit:** Keep exactly these 2 Grok bots (Watcher + Chief of Staff). Do not add more Grok bots — handoffs burn weekly allowance.

**Collaboration bus:** Prefer War Room handoffs over silent docs. Slack remains the human reply inbox (`#outbound-replies`) and optional mirror.
