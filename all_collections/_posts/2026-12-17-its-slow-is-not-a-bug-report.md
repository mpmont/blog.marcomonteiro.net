---
layout: post
title: "\"It's slow\" is not a bug report"
date: 2026-12-17
tag: performance, react, seo
description: Our client's marketing agency said a page took 19 seconds to open. We never managed to reproduce it, and they were still right to insist.
author: Marco Monteiro
categories: [performance, react, seo]
---
Our client's marketing agency sent us the kind of complaint no development team likes to read. The homepage of the marketplace we run took 8 seconds to open. One of the product listings they were using in a campaign took 19. They had tested it on different days, at different times, and they had screenshots. Could we please check the server?

<!--more-->

So we checked the server. It was answering in less than a tenth of a second, and the logs showed no bottlenecks and no downtime. No users had complained either.

This is the moment when a lot of teams reply "works on my machine" and close the ticket. I get the temptation. But part of that complaint was real, and we only found out because they kept insisting.

## What the 8 seconds really were

The 8 seconds came from a report, and the metric was [Speed Index](https://developer.chrome.com/docs/lighthouse/performance/speed-index). It tells you how quickly the visible part of a page fills in. It's a useful number, but it's not the moment the page opens. When we tested the homepage with a simulated slow mobile connection, the first content showed up at 0.8 seconds.

Nobody was lying here. The number just lost its name somewhere between the report and the email.

And the 19 seconds? We never got there. In a normal Chrome, the first product of the campaign listing showed up in about 2 seconds, and most product pages opened faster than that. We did catch one that took 6 seconds on the first try, so I won't tell you everything was perfect.

## The tool was looking at a different website

Then there was the blank page. Sometimes a link opened to nothing, worked on the second try, and went blank again on the third or fourth. We saw it once ourselves, hit refresh, and it was gone.

Here's where it gets interesting. The marketplace is a React app, so the browser gets an almost empty HTML file and JavaScript builds the page. That's fine for people, but not so great for search engines. To get indexed properly, we serve ready-made HTML directly to bots.

An automated testing tool can easily land on the bot side of that fence. Once we tested that version, we could finally reproduce the blank page. At least part of what was being measured was a website that no customer ever sees.

This one is on us. Google calls this [dynamic rendering](https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering), describes it as a workaround, and recommends server-side rendering, static rendering or hydration instead. When we made that choice, server-side rendering wasn't on the table. We solved our indexing problem and, without noticing, ended up with two websites to look after. And one of them can break without a single customer telling you.

We're now considering server-side rendering for a future infrastructure update. I wouldn't rewrite a working marketplace just because of this. But if I was starting a new one today, with SEO and ads being so important, it would be one of the first things I'd put on the table.

## The part we never solved

The agency also saw the blank page in a normal browser, on a fibre connection, opening links straight from the ads. We asked for details and they sent everything: full links, times, device, screenshots, even a video.

We still couldn't reproduce it.

I'd love to tell you that we found the root cause at 2 in the morning and everyone clapped. We didn't. So what do you do when your client can see a problem and you can't?

You can wait for it to happen again, or you can improve everything around it that you *can* measure. We went for the second one. We worked on caching, changed the way all the images are loaded, and audited the platform.

One warning if you're going to do the same: don't just add lazy loading to every image and call it a day. The ones people see first [should load right away](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements), otherwise you're making the page slower exactly where it hurts.

Did that fix the blank page the agency was seeing? I can't prove it, so I'm not going to claim it.

## What I'd do on day one

If the same complaint landed in my inbox tomorrow, I'd do this before opening the code or the logs:

1. **Ask which tool gave you that number, and which metric it is.** "8 seconds" means nothing without a name next to it.
2. **Run the same tool myself.** Not to prove anyone wrong, but to see what the tool is seeing. We would have found the bot version problem much sooner.
3. **Ask for a screen recording with the Network tab open.** It shows if the time is going to the connection, the server, the API or the app itself.

## If you're the one complaining

You don't need to be technical to write a great bug report. Copy this, fill it in and send it to your developers:

    Full link (with everything after the "?"):
    Date, time and time zone:
    Device, operating system and browser:
    Connection (home fibre, office, mobile):
    How I got there (ad, Google, inside the site):
    What I expected and what I saw:
    Tool and metric, if I used one:
    Screen recording:

If they ask you for a HAR file, make sure cookies and session data are removed before you share it.

And if they tell you they can't reproduce it, don't drop it. Ask them what they're going to do anyway. The answer will tell you a lot about the team you're working with.
