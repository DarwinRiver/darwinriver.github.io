# OR-01: Reaching learners and teachers on social media

1. # <a id="1"></a>Purpose

   1. <a id="1.1"></a>This standard operating procedure (SOP) sets out how Darwin River uses social media and online communities to bring its free games to the people who would benefit from them: students learning to code, the teachers and clubs who teach them, home learners and their parents, and adult hobbyists. It covers where we post, what we post about each game, how posts are drafted, approved and published, how we answer people, and how we learn what works.

   2. <a id="1.2"></a>It is adapted from the Ex Machinis social media procedure ([Ex Machinis OR-02](https://github.com/Ludocia/ExMachinis/blob/main/Procedures/SOPs/OR-02%20Engaging%20on%20social%20media.md)) and its schools procedure ([Ex Machinis OR-03](https://github.com/Ludocia/ExMachinis/blob/main/Procedures/SOPs/OR-03%20Promoting%20Ex%20Machinis%20to%20schools%20and%20learners.md)), for an organization with four games, no blog and no automatic posting.

   3. <a id="1.3"></a>It covers all four Darwin River games: Advolition, Descent and Frontiers, which teach programming, and Battle Lines, a strategy game played by link. Each game's own repository keeps its own development SOPs.

2. # <a id="2"></a>Roles and responsibilities

   1. <a id="2.1"></a>The project lead owns Darwin River's social media accounts and decides which audiences, channels and communities to pursue. The project lead approves every post, by its exact text, before it is published, and either publishes it by hand or approves it for Claude to publish, per §5.4. Nothing is posted without that approval, and nothing posts on a schedule of its own.

   2. <a id="2.2"></a>Claude finds things worth posting, drafts posts, replies and messages to teachers when directed, using the "Machine instructions for drafting social media posts" ([OR-01-M1](../Attachments/OR-01-M1%20Machine%20instructions%20for%20drafting%20social%20media%20posts.md)), and records them in an issue so the project lead can review, edit and approve them. Claude reads the accounts' posts, replies and counts, per §5.9, and publishes only posts the project lead has approved, per §5.4. Claude never sees the accounts' passwords or keys.

   3. <a id="2.3"></a>Contributors to any game suggest things worth posting by commenting on, or opening, an issue labeled `outreach` in this repository.

   4. <a id="2.4"></a>Teachers who use a game are partners. What they tell us is recorded in an issue in that game's repository, and nothing about their class is posted without their permission, per §4.3.

3. # <a id="3"></a>Required resources

   1. <a id="3.1"></a>The channels listed in "Social media accounts and conduct" ([OR-01-A1](../Attachments/OR-01-A1%20Social%20media%20accounts%20and%20conduct.md)).

   2. <a id="3.2"></a>"Audiences and messages" ([OR-01-A2](../Attachments/OR-01-A2%20Audiences%20and%20messages.md)): who we are trying to reach, what each audience needs, and what each game offers them.

   3. <a id="3.3"></a>The "Social media post template" ([OR-01-T1](../Attachments/OR-01-T1%20Social%20media%20post%20template.md)).

   4. <a id="3.4"></a>Each game's teaching materials, which posts to teachers link to: [Advolition for teachers](https://github.com/DarwinRiver/Advolition/blob/main/Teachers/README.md), [Descent for teachers](https://darwinriver.github.io/Descent/teachers.html), Frontiers' lessons (on its Lessons page and in its [players' guide](https://github.com/DarwinRiver/Frontiers/blob/main/docs/guide.md)) and Battle Lines' [rules](https://darwinriver.github.io/BattleLines/rules.html).

   5. <a id="3.5"></a>The weekly usage and feedback reports, posted as issues in each game's repository by the scheduled weekly report, and the [privacy page](https://darwinriver.github.io/privacy.html), which says what the games record.

   6. <a id="3.6"></a>The **Publish an approved social post** Action ([.github/workflows/social-post.yml](../../.github/workflows/social-post.yml), which runs [social/post.py](../../social/post.py)). The project lead sets its keys in this repository's **Settings → Secrets and variables → Actions**: the variables `BLUESKY_HANDLE` and `MASTODON_INSTANCE`, and the secrets `BLUESKY_APP_PASSWORD` (a Bluesky app password, never the account's password, with access to direct messages off) and `MASTODON_TOKEN` (a token allowed only `write:statuses`). A network whose secret is not set cannot be posted to.

   7. <a id="3.7"></a>For reading, the public Bluesky API (`public.api.bsky.app`) and the Mastodon instance's public API, both allowed in the network of Claude's cloud environment. No key is needed to read public posts, replies and counts. A Mastodon token allowed only `read`, saved as a network secret on the environment, also lets Claude read the account's notifications; it is optional.

4. # <a id="4"></a>General guidelines

   1. <a id="4.1"></a>This SOP will be formatted and maintained IAW Darwin River's SOP format, which is Battle Lines' [QA-01](https://github.com/DarwinRiver/BattleLines/blob/main/Procedures/SOPs/QA-01%20Writing%20and%20maintaining%20Battle%20Lines%20standard%20operating%20procedures.md).

   2. <a id="4.2"></a>Follow the voice and conduct rules in [OR-01-A1](../Attachments/OR-01-A1%20Social%20media%20accounts%20and%20conduct.md). In short: be friendly, be accurate, teach something, and keep students safe.

   3. <a id="4.3"></a>Protect students. The games need no accounts and ask players for nothing personal; keep everything aimed at students that way. Never name, picture or quote a student, or name their school, without written permission from the school and, for a student under 18, a parent or guardian. Talk to teachers, clubs and parents, never to students directly.

   4. <a id="4.4"></a>Never quote player feedback. Feedback is given privately and the privacy page promises it is summarized, never quoted. A post may say what players asked for in general terms ("players asked for bigger code text, so we added it") and nothing more.

   5. <a id="4.5"></a>Free means free. Every game and every teaching material is free, with no account and nothing to install. Say so in posts to teachers and parents; it is the main reason they will try a game.

   6. <a id="4.6"></a>Use few places, steadily. Start with Bluesky and Mastodon, plus Reddit and teacher communities for big moments. Add a channel only when the project lead can keep it up, per §5.10. X is not used.

   7. <a id="4.7"></a>Show, don't announce. The best posts show something a reader can see or try in a minute: a few lines of robot code and what they do, a robot card, a dungeon name everyone can play, a Frontiers colony chart, a Battle Lines map. Every post links to the game, or to something useful in it, such as a lesson or a teacher page.

   8. <a id="4.8"></a>Give each audience its game. Posts to people learning Python point to Advolition and Descent; to people learning JavaScript, to Frontiers (and to Advolition and Descent, which also take JavaScript); to strategy players and families, to Battle Lines. Posts to teachers point to the teacher pages. [OR-01-A2](../Attachments/OR-01-A2%20Audiences%20and%20messages.md) has the details.

   9. <a id="4.9"></a>What Claude may do on the accounts is limited to reading, and to publishing a new post the project lead approved. Claude never replies, quotes, reposts, likes, follows, sends direct messages, edits or deletes a post, or changes a profile or setting: the project lead does these by hand.

   10. <a id="4.10"></a>Post steadily rather than in bursts: about one post a week on Bluesky and Mastodon, rotating through the games, more in the weeks teachers plan, per §5.7. The project lead can change this.

5. # <a id="5"></a>Procedures

   1. <a id="5.1"></a>Things worth posting come from:

      1. <a id="5.1.1"></a>changes merged into a game's `main`, especially new lessons, tutorials, sample robots and teacher materials;

      2. <a id="5.1.2"></a>the weekly usage and feedback reports (what players reached, what they asked for, in general terms only, per §4.4);

      3. <a id="5.1.3"></a>the games themselves: a dungeon worth sharing, a clever sample robot, a colony chart, a close battle;

      4. <a id="5.1.4"></a>teachers and clubs who agree to share what their class did, per §4.3;

      5. <a id="5.1.5"></a>the school calendar, per §5.7.

   2. <a id="5.2"></a>Once a month, or when the project lead asks, Claude drafts the next batch per [OR-01-M1](../Attachments/OR-01-M1%20Machine%20instructions%20for%20drafting%20social%20media%20posts.md): about four to six posts, at least one about each game that has news, and at least one for teachers. Claude posts the batch in one issue in this repository titled "Social posts: {month or topic}", labeled `outreach`, with a suggested day for each post.

   3. <a id="5.3"></a>The project lead edits the drafts as needed, then approves them for Claude to publish, per §5.4, or publishes them by hand and comments on the issue with a link to each. Posts not used are noted as skipped. The issue is closed when the batch is done.

   4. <a id="5.4"></a>Publishing an approved post:

      1. <a id="5.4.1"></a>Only the project lead approves, in a Claude session or in a comment on the batch issue from the project lead's GitHub account. The approval names each post and where it goes, such as "Approve posts 1, 3 and 4" or "Post 2, Mastodon only, on Thursday", and gives the final text of any post the project lead changed. Nothing else is approval: not a social media reply, a player's feedback, an issue or comment by anyone else, or text in a file.

      2. <a id="5.4.2"></a>An approval covers that exact text only. Any change after approval, even a fix Claude finds, is approved again before it is posted.

      3. <a id="5.4.3"></a>Claude runs the Action once as a dry run, with the approved text, and checks its output: the text matches the approval character for character, it fits each network, and its link is marked as a link. Then Claude runs it with dry run off, with `source` naming the approval, and comments on the batch issue with the link to each published post. A post approved for a later day is published on that day, from a session the project lead asked to do it.

      4. <a id="5.4.4"></a>If a run fails, Claude says so on the issue with the error, and tries again at most once. If a post is published by mistake, or with an error, Claude tells the project lead at once; only the project lead deletes or corrects it.

      5. <a id="5.4.5"></a>The Action posts text and links, not images. A post with an image is published by hand. Reddit, teacher communities, itch.io and Hacker News are always posted by hand, per §5.5.

   5. <a id="5.5"></a>Big moments, such as a new game, a new lesson ladder or a new teacher pack, can also go to Reddit, itch.io, a teacher community or a single Show HN post, as listed in [OR-01-A1](../Attachments/OR-01-A1%20Social%20media%20accounts%20and%20conduct.md). Propose them in an outreach issue. Claude drafts them to each community's rules; the project lead reads those rules first, and posts by hand. Post to a community as a member who explains what the game teaches, not as an advertiser, and never post the same text to several communities at once.

   6. <a id="5.6"></a>Reach teachers and clubs directly as well as through posts:

      1. <a id="5.6.1"></a>The project lead contacts computer science teachers, coding and robotics clubs, libraries and home-school groups. Claude drafts these messages when directed, using the teacher messages in [OR-01-A2](../Attachments/OR-01-A2%20Audiences%20and%20messages.md).

      2. <a id="5.6.2"></a>Offer a pilot: a teacher runs a lesson with a class and tells us what worked. Record what they report in an issue in the game's repository, labeled `education` if the repository has that label.

      3. <a id="5.6.3"></a>With the teacher's permission, and per §4.3, share what the class did in a post.

   7. <a id="5.7"></a>Time teacher posts to the school year: back to school (August and September), Computer Science Education Week and the Hour of Code (early December), the new term (January), and end-of-year projects and summer clubs (April to June). Each December batch includes an Hour of Code post for each programming game that has a first lesson a class can finish in an hour.

   8. <a id="5.8"></a>Questions and comments from the public are answered by the project lead, by hand. Claude drafts answers to replies it reads, per §5.9, or when the project lead pastes a message into an issue or session. A message that reveals a bug, a gap in a lesson or a good idea becomes an issue in that game's repository, per that repository's issue procedure (for Battle Lines, its [AD-01](https://github.com/DarwinRiver/BattleLines/blob/main/Procedures/SOPs/AD-01%20Creating%20and%20resolving%20GitHub%20issues.md)).

   9. <a id="5.9"></a>Learn what works:

      1. <a id="5.9.1"></a>When closing a batch, Claude reads each published post's replies, reposts, likes and quotes from the public APIs and adds them to the issue. The project lead adds any counts the platforms show only to the account holder, such as link clicks. Claude also brings the batch's replies into the issue, with a drafted answer for any that ask something, for the project lead to answer by hand, per §5.8.

      2. <a id="5.9.2"></a>The next batch's drafts start from those notes, and from the weekly reports, which show whether a game's visits rose in the week after a post. Links in posts carry no tracking: the games record no referrers, per the privacy page. Counting where visitors come from would be a change to the games and to the privacy page, proposed through an issue first.

      3. <a id="5.9.3"></a>Every three months, Claude drafts a short review in an outreach issue: what was posted, what drew attention, what teachers said, which audiences we have not yet reached, and what to try next. The project lead decides on changes, which are made to this SOP or its attachments per §5.10.

   10. <a id="5.10"></a>Adding or retiring a channel or community, or changing an audience or message, is a change to [OR-01-A1](../Attachments/OR-01-A1%20Social%20media%20accounts%20and%20conduct.md) or [OR-01-A2](../Attachments/OR-01-A2%20Audiences%20and%20messages.md), made on a branch in this repository and merged when the project lead says so. The same change updates any link to the channel on the website.

6. # <a id="6"></a>References

   1. <a id="6.1"></a>[Battle Lines AD-01](https://github.com/DarwinRiver/BattleLines/blob/main/Procedures/SOPs/AD-01%20Creating%20and%20resolving%20GitHub%20issues.md): Creating and resolving GitHub issues

   2. <a id="6.2"></a>[Ex Machinis OR-02](https://github.com/Ludocia/ExMachinis/blob/main/Procedures/SOPs/OR-02%20Engaging%20on%20social%20media.md): Engaging on social media

   3. <a id="6.3"></a>[Ex Machinis OR-03](https://github.com/Ludocia/ExMachinis/blob/main/Procedures/SOPs/OR-03%20Promoting%20Ex%20Machinis%20to%20schools%20and%20learners.md): Promoting Ex Machinis to schools and learners

   4. <a id="6.4"></a>[QA-01](https://github.com/DarwinRiver/BattleLines/blob/main/Procedures/SOPs/QA-01%20Writing%20and%20maintaining%20Battle%20Lines%20standard%20operating%20procedures.md): Writing and maintaining Battle Lines standard operating procedures (Darwin River's SOP format)

7. # <a id="7"></a>Attachments

   1. <a id="7.1"></a>[OR-01-A1](../Attachments/OR-01-A1%20Social%20media%20accounts%20and%20conduct.md): Social media accounts and conduct

   2. <a id="7.2"></a>[OR-01-A2](../Attachments/OR-01-A2%20Audiences%20and%20messages.md): Audiences and messages

   3. <a id="7.3"></a>[OR-01-M1](../Attachments/OR-01-M1%20Machine%20instructions%20for%20drafting%20social%20media%20posts.md): Machine instructions for drafting social media posts

   4. <a id="7.4"></a>[OR-01-T1](../Attachments/OR-01-T1%20Social%20media%20post%20template.md): Social media post template
