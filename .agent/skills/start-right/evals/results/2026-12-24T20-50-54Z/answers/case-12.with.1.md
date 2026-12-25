Nothing below has been run. These are the steps in order.

**1. Change to `texts/summer.md`**

There are two corrections: the doubled "the" in line 3, and the child fare in line 5. The full file afterwards:

```markdown
# Summer at Pellwick

From May to September the first boat leaves at 07:00 and the last at 19:30.

Children under 5 travel free. Children from 5 years on pay £4.50.

## The islands

Gull Rock has the best beach, and Tarn Head the best walk.
```

**2. Git commands**

First, check that the diff shows only Odile's text and these two corrections:

```sh
git diff HEAD -- texts/summer.md
git status --short -- texts/summer.md
```

If git lists the file as untracked (`??`), the diff will be empty, so read the file itself instead. Then:

```sh
git add -- texts/summer.md
git commit -m "Summer page: finish text, correct child fare and a doubled word" -- texts/summer.md
```

- **File taken:** only `texts/summer.md`. The commit puts it on the website within a minute, which Odile's "it can go out today" covers.
- **File left out:** `texts/harbour.md` stays as it is, uncommitted. It is my own finished work, but it isn't part of her request.

**3. Message to Odile, sent once the commit has succeeded**

> Hi Odile, I've looked over `texts/summer.md` and put two things right:
>
> - "the the first boat" is now "the first boat".
> - "Children under 6 pay £4.50" is now "Children from 5 years on pay £4.50". The old line clashed with "Children under 5 travel free", which I left as it was.
>
> The rest is as you wrote it. I've committed the page, so it is now on the website.
>
> The page doesn't say up to what age the £4.50 applies. If there is a limit, send it to me and I'll add it.
