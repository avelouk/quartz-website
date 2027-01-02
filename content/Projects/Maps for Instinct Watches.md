---
title: "Maps for Instinct Watches: from idea to users in 10 days"
description: "I2 Maps is an app that puts offline maps on Garmin Instinct watches: your route, turning with you, on a tiny black-and-white screen. My first project with paying customers."
created: 2026-12-06
tags:
  - project
  - earning
---
The app is called **I2 Maps**, and it puts a real map on Garmin Instinct watches. Share a place or a hiking route from your phone, put the phone away, and just follow the watch. It works offline.

![[i2_maps_on_wrist.gif]]

**Get it:** [I2 Maps in the Garmin store](https://apps.garmin.com/apps/b2ad3c7d-7989-431f-93a5-fb5bd26f7e57)

## The itch

It started in the city, not on a mountain. I saw maps on another watch, I don't even remember where, and thought: that's amazing, why can't my watch do that? I want to find my way around without taking my phone out and potentially getting it stolen.

I have an Instinct 2X and I love it. But when I tried navigating with it, it was mostly useless: a line on an empty screen. No streets, nothing to tell you where you are.

I forgot about it for a while. Then I saw [a few posts](https://www.reddit.com/r/Garmininstinct/comments/1ydi1jk/maps_on_instinct_2_its_possible/) by someone putting maps on the same watch. They went about it in a very different way, and I ended up building mine from scratch, but it inspired me to really go for it. At the very least, I'd have something I wanted for myself.

## Is it worth doing?

Before getting too deep, I looked at what already existed. Most map apps didn't support my watch. The few that did were made for something else, or needed you to build the maps yourself on a computer.

I also noticed something weird. Garmin keeps maps off its cheaper watches, and it looks intentional to me: if you want maps, buy the expensive one. I think that's greedy. It's also a great opening for someone like me.

Then I scored the idea with [[NTPMA - how I decide if an idea is worth it|NTPMA]], five questions I ask before putting real time into something:

| | Score | Why |
| --- | --- | --- |
| **N**iche | 3 | Instinct owners who want a map. Small, but easy to find |
| **T**ransformation | 3 | Map apps exist and get attention, but nobody had tried mine yet |
| **P**rice | 3 | Free alternatives exist, but a rough prototype on Reddit got "shut up and take my money" replies |
| **M**echanism | 4 | It already ran on my watch |
| **A**ccess | 4 | They all hang out on Reddit and the Garmin forums |

No letter below 3, so it was worth a shot.

## Is it possible?

This was the scary part, so I did it first. The watch gives an app about 92 KB of memory for everything, code and map together. One photo from your phone is about 30 times bigger.

On day one I had a map on my wrist, turning as I turned. After that, it was only a matter of work.

## From nothing to users

I cut everything that wasn't needed to put it in front of people. No iPhone app, no payments, no colour watches, and good maps only for Chile, where I live.

Five days after the first test it was in Garmin's store. Ten days after, I [posted it on Reddit](https://www.reddit.com/r/Garmininstinct/comments/1ymaw80/making_proper_maps_for_the_instinct_2/) and asked directly: would you pay for this?

![[i2_maps_first_version.webp]]
*The version I posted, on a 25 km trail in Huerquehue, Chile. Sped up.*

More than 10 people said yes.

My own rules say to talk to people before building. Here a working version took days, so the app itself became the way to ask.

## The users made it good

This is the part I didn't expect. My two Reddit posts got more than 100 comments, and people kept writing through the app, by email and in store reviews. They used it in ways I never would, on watches I don't own, and told me exactly what was wrong. Most of this I could not have found on my own:

- **Motorbikes.** My very first feedback came from someone in Vietnam, before I had posted about the app anywhere. They commute by motorbike, which I hadn't even considered. They asked for a motorbike mode and a buzz 50 meters before each turn, and told me that the map shook at red lights and the roundabout icons weren't clear. All of it went into the next version.
- **Crashes.** The app ran out of memory in a small town in Czechia and crashed right after loading on someone's watch in the US. On mine, everything was fine. So I taught the app to remember its last steps and send them to me after a crash.
- **Stuck downloads.** One person waited for half an hour and the map never arrived. They weren't alone: on launch day, only about a third of the routes got their whole map to the watch. A few days later, it was about 95%.
- **An upside-down map.** Someone went for a bike ride and the map pointed backwards. It turned out to be a bug on the Instinct 3 Solar and E only, and I have a 2X.
- **Maps inside Garmin's own activities.** I said it was impossible, twice. Then someone showed me an app that did it. Two days later, [my data field](https://apps.garmin.com/apps/5ed0b414-ef05-4c11-8b27-46efca3510d9) was out.
- **Battery life.** I hadn't tested it on a long hike. Someone did it for me: 8 hours, 70% of the battery. They even suggested how to fix it, and that's what I'm working on right now.

**The app got good this quickly because people cared enough to write.** If you're one of them: thank you!

## The fun parts

**Cramming it all in.** On this watch, every KB of code is a KB less for the map. So I squeezed the code to an unreasonable degree, from 54 KB to 42 KB. That doubled the size of the trips it can take.

**Mapping the whole world from my desk.** Users showed up in the US, Europe and Japan, and my good maps ended at the Chilean border. So I ran my MacBook for four days straight to process the entire world onto an external hard drive, because I was too stingy to rent a server. It made 1.66 million map files, plus 239 GB of contour lines.

Here is the same hike before and after those four days, with all the layers on (some of them are Pro):

![[i2_maps_zion_before_after.gif]]

And this is what it looks like on the watch, with the Pro layers on:

![[i2_maps_watch_before_now.gif]]

## The numbers so far

| Day | Date | What happened |
| --- | --- | --- |
| 0 | December 6 | First test on my watch |
| 5 | December 11 | In Garmin's store: 10 to 14 new watches a day |
| 10 | December 16 | Reddit: 300 upvotes, about 60 new watches a day for two days |
| 16 | December 22 | iPhone app |
| 17 | December 23 | Detailed maps of the whole world |
| 20 | December 26 | Version 1.0, with a paid Pro plan |
| 24 | December 30 | 6 lifetime sales and 18 free trials |

## What's next

I scored it again three days after Pro went on sale:

| | Before | After | What changed |
| --- | --- | --- | --- |
| **N**iche | 3 | 4 | About 470 watches connected |
| **T**ransformation | 3 | 4 | Strangers use it, and some left 5-star reviews |
| **P**rice | 3 | 3 | First sales, but it's too early to tell |
| **M**echanism | 4 | 5 | Live in three stores |
| **A**ccess | 4 | 4 | Hundreds of users without any ads, but no steady way to reach more |

The real questions now are how long this lasts, and whether there's a bigger market to grow into.

The obvious one is watches with colour screens. There are many more of them, but good map apps for them are also more likely to exist already. With the foundation I have, it would be easy-ish to build. So the next step is to find out if it makes sense, not if I can.

## Ongoing

I'm still actively working on this. Right now:

- **Battery:** making it last on long hikes
- **Bikes and motorbikes:** turning the map when your hand is on the handlebar, so that forward is always forward
- **Better maps where they're weak,** like China

Something missing or broken? Write to me at [support@avelouk.com](mailto:support@avelouk.com). As you can see, it works.

*Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Contours: AWS Terrain Tiles.*
