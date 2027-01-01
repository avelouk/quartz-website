---
title: Everything Obsidian can do
description: A summary from the note's properties.
created: 2024-02-06
updated: 2024-05-20
---
First line, with **bold**, *italic*, ~~struck~~, ==highlighted== and `inline code`.
Second line, right under it.  
Kaomoji stay whole ( ˇ෴ˇ ), ( ^ - ^ ), and arrows -> work.  
Third line, after two spaces. It costs $5 a month, or $25-30 a year.

## Links

[[Second]], [[Second|with its own text]], [[Second#A part!|to a heading]], [[#Lists|in this note]], [[Second#^block|to a block]], [[paper_minis_example.jpg|a picture]], [[Nowhere|not written yet]], [outside](https://example.com) and [a file](Second.md). Plain address: https://example.com

## Callouts

> [!info]
> Info without a title.
> Second line of it.

 >[!tip] With a *title*
 >- a list
 >- inside, with [[Second]]

> [!warning]- Folded
> Hidden until you click.

> [!question]+ Open, but can be folded
> Yes?
> > [!success] One inside another
> > Done.

> [!danger] Only a title

> [!example]
>
> | A | B |
> |---|---|
> | 1 | 2 |
>
> ```js
> const stays = "[[Second]] ==raw=="
> ```

> [!quote]
> A quote in a callout.

> A normal quote,
> on two lines.

## Pictures

![[paper_minis_example.jpg|300]]

![[paper_minis_example.jpg|200x120]]
Right under a picture, with a [[Second|link]].
### And a heading

![[paper_minis_example.jpg|A described picture]]

![described|150](assets/paper_minis_example.jpg)

![A video](https://www.youtube.com/watch?v=wiSQ2tc98Yo)

![[Karen_Galstyan_resume.pdf]]

![[Not there.png]]

## Another note, shown here

![[Second]]

![[Second#A part!]]

## Lists

- one
	- nested
	  on two lines
		- deeper
- two

1. first
2. second
	1. nested

- [ ] open task
- [x] done task

## Table

| Colour | Link | Number |
| :-- | :-: | --: |
| 🟠 Orange | [[Second\|a link]] | 10 |
| 🔵 Blue | **bold** | 2000 |

## Code

```python
# a comment stays: [[Second]] ==raw==
def minutes(words: int) -> int:
    return max(1, round(words / 200))
```

A footnote.[^1] And a comment: %%hidden%% gone.

---

### Small heading

#### Smaller heading

Water is H<sub>2</sub>O, press <kbd>Esc</kbd>.

[^1]: The text of the footnote.
