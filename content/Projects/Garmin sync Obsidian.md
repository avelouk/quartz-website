---
title: Garmin sync and why I like heatmap calendars
description: Workouts go from my watch to my notes and fill in a heatmap calendar.
tags:
  - project
  - done
---
I now track all my workouts with a Garmin watch, and I use Obsidian as my personal OS and used to track workouts there. The two never talked to each other. I wanted the colour-coded heatmap calendar I had in obsidian to show my new workouts as well as import the ones I didn't track since I got the watch.

All in all, this took a few hours to implement using Claude Code. Unfortunately, I am going back to work this week. The party may be over for a while before I get some more free time. 

## How it works

A Python script authenticates against Garmin Connect (once, via OAuth — password never stored), pulls activities, and writes each one as a note in the vault's `workouts/` folder. Every note is pure YAML frontmatter so Dataview can query it.

The script runs automatically every morning at 09:00 and on every login via a macOS launchd job.

Activities are mapped to one of nine broad categories for colour coding, while still storing the specific Garmin activity name for display:

| Colour | Category | Examples |
|--------|----------|---------|
| 🟠 Orange | Strength | Strength training, HIIT, yoga |
| 🔴 Red | Cardio | Running, walking |
| 🟡 Yellow | Cycling | Road, indoor, e-bike |
| 🟢 Green | Team Sports | Football, volleyball |
| 🟣 Purple | Sport | Martial arts, tennis, badminton |
| 🔵 Blue | Water Sports | Surfing, swimming |
| 🩵 Teal | Hiking | Hiking, trekking |
| 🩷 Pink | Climbing | Bouldering, rock climbing |
| ⬜ White | Winter Sports | Skiing, snowboarding |

Category-specific stats are stored per note — pace and distance for running, volume for strength, max speed for skiing, attempts and sends for climbing, and so on.

## The view

![[workout_calendar.png]]

A stacked year-per-year heatmap calendar (via Heatmap Calendar plugin). Below it, there is a last-month log grouped by date showing the key stats per session.

## Result

There is a demo vault in the repository for you to see what it looks like.

https://github.com/avelouk/garmin-sync-obsidian

> **Update, December 2026:** Garmin now has an official API for personal use, so I ditched the third-party tool I used before (garth) and connect directly, which is better. The repo is updated.

## Acknowledgments

- https://github.com/Richardsl/heatmap-calendar-obsidian
- https://www.youtube.com/watch?v=KXtrzfJ-_IM

## Why I like heatmap calendars

If you're an engineer, you might be familiar with a certain green heatmap calendar. Here is my GitHub one for 2026:

![[github_calendar_2026.png]]

It's fun on the surface, but it's also an amazing way to get a bird's-eye view of something that isn't as visible day to day.

Keeping simple habits is hard, and so is seeing your progress. But keeping a heatmap calendar colorful rather than dull and grey is something that just clicks for me, and I hope it will click for you too.
