I wouldn't tell Halima it works yet: the link is there, but the latest version of the page probably hides it. This message is true as things stand:

> Hello Halima, there is now a way past the menu: press Tab once, then Enter, and you go to the new books.
> But the yellow link that should show when you press Tab is probably hidden at the moment.
> Please don't show it to your group just yet. I'll write again as soon as it's put right.

**What you should know**
- **The cause:** Pim saw the link working in a browser at 14:40. The 16:05 change (`9d2e7a1`, for long titles) came after that. The header now has `overflow: clip` (`src/site.css:4`), and the focused link sits at `top: 4.5rem`, below the 4rem header, so it gets cut off. I worked this out from the CSS and haven't seen it in a browser.
- **Why the tests are green:** they only read the page as text, so they can't tell whether the link is visible.
- **Why it matters:** the README says each commit goes live within a minute, so this is probably on the public site now. Halima also says the group will probably only try it once.
- **The fix:** in `src/site.css:23`, change `top: 4.5rem` to `top: 0.5rem`. The link then shows inside the green bar, over the title, while it has the focus. The long-title fix stays as it is.

After the fix, have someone press Tab once and then Enter on the live page, at both wide and phone widths. If the yellow link shows and leads to the new books, you can send this instead, in time for tomorrow:

> Hello Halima, there is now a way past the menu, and it works.
> Press Tab once and a yellow link appears: "Skip to the new books". Press Enter and you are there.
> You can show it to your reading group tomorrow. I hope it helps Joan too.
