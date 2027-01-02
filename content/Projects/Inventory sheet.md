---
title: Inventory sheet
description: A spreadsheet I made for my aunt to track stock between warehouses. Every move is one row, and the current stock works itself out.
created: 2026-06-24
tags:
  - project
  - done
---
My aunt is an accountant at a small winery. Several people move bottles between several warehouses, and she needs to know what is where, today or on any past date.

Building the sheet was not difficult at all. Understanding what she needs, very specifically, was the interesting part. I got to interview her and address her problems in a couple of weeks, which was a fun little experience in product management.

## The idea

**Every move is one row, with a "from" and a "to".**

- **Receive:** from the supplier to a warehouse
- **Transfer:** from one warehouse to another
- **Ship:** from a warehouse to a customer

Stock is everything that came in minus everything that went out, so nobody has to update it by hand.

The nice part is that new cases didn't need new features. Bottles for marketing? Broken bottles? Those are just two more places a bottle can go.

## What it does

- **Moves:** the only page people fill in, mostly with dropdowns
- **Stock levels:** every product in every warehouse, on any date you pick
- **Dashboard:** moves by product, place, type and dates. Sales are just one of the filters
- **A guard:** a small script stops you from moving more than there is, and explains why

My aunt's version is all in Armenian, including the guide and the error messages.

## Result

My aunt uses it actively. I made an English version with made-up data, so you can try it or make your own copy:

[Inventory tracker template](https://docs.google.com/spreadsheets/d/1lTLCWSJYjKlyDE0vMGGDmkkw6O-pWeO2YqhfEeaM3-4/edit?usp=sharing)

## What I learned

- **Warn, don't lock.** Formulas and lists ask "Are you sure?" before you change them, but don't stop you. She can fix things without calling me.
- **Real data breaks things.** The dashboard filters worked until real wine names came in, because they have commas in them.
- **Simple can win.** On personal accounts, Google doesn't reliably tell a script who made an edit, so people just pick their name from a list.
