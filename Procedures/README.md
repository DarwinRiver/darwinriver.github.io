# Darwin River standard operating procedures

These standard operating procedures (SOPs) cover work that spans all of Darwin River's games: Advolition, Descent, Frontiers and Battle Lines. Each game's own development procedures live in its repository (Battle Lines' are in [its Procedures folder](https://github.com/DarwinRiver/BattleLines/tree/main/Procedures)). They follow Battle Lines' SOP format, [QA-01](https://github.com/DarwinRiver/BattleLines/blob/main/Procedures/SOPs/QA-01%20Writing%20and%20maintaining%20Battle%20Lines%20standard%20operating%20procedures.md), and are adapted from the [Ex Machinis procedures](https://github.com/Ludocia/ExMachinis/tree/main/Procedures).

- **SOPs** are in [SOPs/](SOPs/). Each says who does what, and in what order.
- **Attachments** are in [Attachments/](Attachments/): machine instructions (M) that Claude follows, templates (T), and appendices (A).
- **Anchors**: every numbered item has a link anchor, so `…/OR-01%20Reaching%20learners%20and%20teachers%20on%20social%20media.md#5.6` opens OR-01 at §5.6. Run `python3 Procedures/Tools/update_anchors.py` after renumbering; `--check` only reports.

To have Claude do a task, name the machine instructions, for example: "Apply OR-01-M1 for March" (a batch of social posts), "Approve posts 1 and 3" (on a batch issue, for Claude to publish), or "Apply OR-01-M1 to read the January posts."

## Index

| ID | Title | Machine instructions and other attachments |
|---|---|---|
| [OR-01](SOPs/OR-01%20Reaching%20learners%20and%20teachers%20on%20social%20media.md) | Reaching learners and teachers on social media | A1 accounts and conduct, A2 audiences and messages, M1 drafting, publishing and reading posts, T1 social post |

## Categories

- **OR**, outreach: social media, communities, teachers and learners.

## Who does what

- **The project lead** sets direction, owns Darwin River's accounts and their keys, approves every post by its exact text, answers the public, and says when changes to these SOPs are merged.
- **Contributors** suggest things worth posting in issues labeled `outreach`.
- **Claude** drafts posts, replies and messages to teachers in issues, reads the accounts' public posts and replies, and publishes on Bluesky and Mastodon only the posts the project lead approved, through the Publish an approved social post Action. Claude never replies, follows, likes, reposts or sends direct messages, and never sees the accounts' keys.
