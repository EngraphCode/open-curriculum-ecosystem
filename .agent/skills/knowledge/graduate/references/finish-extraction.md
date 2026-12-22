# Graduate: finish extraction

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this in either mode, before the first
source is read.

Extraction is a stage of its own. It is finished before any lesson is placed, because lessons are
found much faster than they can be placed.

Where a numbered step both reads a source and homes what it finds, its reading belongs to this
stage, and its homing waits until this stage is finished.

Extraction is finished when all four hold:

1. Every source in scope is listed. Any kind of source left out is named, with the reason.
   In a dedicated pass the owner's measure sets the scope ([`until-done.md`](until-done.md)). In a
   `session-completion` pass the scope is the sources that hold the session's fresh learning, and
   the buffers left out are named.
   Each source also says whether it can vanish, and when: many tools delete their own logs and
   session files after a set time. Copy what would go first before you read anything else.
2. Every source has been read, and a script has checked that each one has a verdict: it holds
   lessons, it holds none, or it is identical to a named source.
   Before paying to read again what held no lesson, search the whole set for a sample of what the
   first reading missed: the same lesson is often told in several sources, so a high miss rate in
   one source can mean almost nothing lost.
3. Every lesson is stated whole, with its source: what to do or know, why, and when an agent would
   need it. A quote is tested by script against its source. Line numbers are put into the text before
   an agent is given it, since the reading tool numbers what it shows, which may be a part of the
   source.
4. All of this is stored as data, somewhere private enough for text that nobody has assessed.

Extraction does not judge whether a lesson is new or already said: that belongs to placing. No
lesson is dropped because its home is not known.

Several agents may share the reading, for finding lessons only.
