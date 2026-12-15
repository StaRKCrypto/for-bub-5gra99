/*
 * memories-app content file.
 * Edit ONLY this file to change names, dates, photos and messages.
 *
 * Add a memory: copy one { ... } block in "memories", put your photo in the
 * photos/ folder, and fill in:
 *   {
 *     date: "2024-02-14",             // YYYY-MM-DD, or month-only "2026-03" (shows "March 2026")
 *     title: "Our first date",        // short title
 *     caption: "The day we...",       // a line or two about the moment
 *     photo: "photos/first-date.jpg", // path to the photo (jpg/png/webp)
 *     place: "Cafe name, City"        // optional; use "" to hide
 *     focus: "50% 25%",               // optional; which part of the photo to keep
 *                                     //   when cropped to the square (object-position)
 *     fit: "contain"                  // optional; "contain" shows the WHOLE photo in a
 *                                     //   tall 9:16 frame instead of cropping to a square
 *   },
 *
 * Add a video memory: same shape, but use "video" instead of "photo", plus a
 * poster image (a still frame shown before play):
 *   {
 *     date: "2020-11-08",
 *     title: "A title",
 *     caption: "",
 *     video: "photos/clip.mp4",
 *     poster: "photos/clip-poster.jpg",  // make one with:
 *                                        //   ffmpeg -ss 1 -i photos/clip.mp4 -frames:v 1 -q:v 2 photos/clip-poster.jpg
 *     focus: "50% 15%",                  // optional, as above
 *     place: ""
 *   },
 *
 * A memory with several photos/videos: use "media" (shown as a swipeable gallery):
 *     media: [
 *       { photo: "photos/a.jpg", fit: "contain" },
 *       { video: "photos/b.mp4", poster: "photos/b-poster.jpg" }
 *     ],
 *
 * featured: true   // optional; highlights the card and adds an anniversary badge
 *                  //   computed from today, e.g. "6 years ago today" / "6 years ago"
 * example: true    // optional; marks a placeholder
 * Memories are shown in date order automatically (oldest first).
 */
window.MEMORIES = {
  herName: "Disha",
  nickname: "bub",            // optional pet name; set "" to hide
  hisName: "Avnish",

  togetherSince: "2020-10-25", // optional YYYY-MM-DD (the day we first met). Set "" to hide the counter.

  intro: "Before you close this, please let me show you something.",

  memories: [
    {
      date: "2020-10-25",
      title: "First time we met",
      caption: "The day it all began, bub. The first page of our story.",
      photo: "photos/2020-10-25-first-met-clean.jpg", // original with dark edges kept as photos/2020-10-25-first-met.jpg
      focus: "50% 25%",  // optional object-position for the crop; keeps both faces in frame
      place: ""
    },
    {
      date: "2020-11-08",
      title: "8 November 2020",
      caption: "",
      video: "photos/2020-11-08.mp4",
      poster: "photos/2020-11-08-poster.jpg",
      focus: "50% 15%",
      place: ""
    },
    {
      date: "2020-11-23",
      title: "Date nights",
      caption: "Every date night with you, bub, is one I hold close.",
      photo: "photos/2020-11-23-date-nights.jpg",
      fit: "contain",   // show the whole photo (no cropping) in a tall frame
      place: ""
    },
    {
      date: "2020-12-06",
      title: "6 December 2020",
      caption: "",
      media: [
        { photo: "photos/2020-12-06.jpg", fit: "contain" },  // tall photo, keeps the "BLESS UP" sticker
        { video: "photos/2020-12-06.mp4", poster: "photos/2020-12-06-poster.jpg", fit: "contain" }
      ],
      place: ""
    },
    {
      date: "2020-12-15",
      title: "Special day",
      caption: "A special day with you, bub, one I hold close to my heart.",
      photo: "photos/2020-12-15-special-day.jpg",
      fit: "contain",   // tall photo, keeps the "mine" heart sticker
      featured: true,   // larger card, soft gold/rose glow, anniversary badge
      place: ""
    },
    {
      date: "2020-12-28",
      title: "Hyderabad",
      caption: "Close to you, bub, then and always.",
      media: [
        { photo: "photos/2020-12-28-hyderabad.jpg", fit: "contain" },  // keeps the "28/12/20 HYDERABAD" overlay
        { photo: "photos/2020-12-28-mirror.jpg", crop: "top-square" }  // show the top square of the photo, drops the dresser
      ],
      place: "Hyderabad"
    },
    {
      date: "2021-02-14",
      title: "Valentine's Day",
      caption: "My favourite Valentine, then and always, bub.",
      photo: "photos/2021-02-14-valentines.jpg",
      fit: "contain",   // show the full framed image, gold hearts and "Love" script included
      featured: true,   // larger card, rose glow, anniversary badge
      place: ""
    },
    {
      date: "2021-03-13",
      title: "13 March 2021",
      caption: "",
      photo: "photos/2021-03-13.jpg",
      focus: "50% 0%",  // crop from the top so both faces and the dark hearts stay in frame
      place: ""
    },
    {
      date: "2021-03-22",
      title: "22 March 2021",
      caption: "",
      video: "photos/2021-03-22.mp4",
      poster: "photos/2021-03-22-poster.jpg",
      focus: "50% 55%",
      place: ""
    },
    {
      date: "2021-04-12",
      title: "12 April 2021",
      caption: "",
      photo: "photos/2021-04-12.jpg",
      focus: "50% 0%",  // crop from the top so both faces and the "AVNISH" sticker stay in frame
      place: ""
    },
    {
      date: "2021-08-19",
      title: "19 August 2021",
      caption: "",
      video: "photos/2021-08-19.mp4",
      poster: "photos/2021-08-19-poster.jpg",
      focus: "50% 30%",
      note: "every 19th of August",
      place: ""
    },
    {
      date: "2022-08-19",
      title: "19 August 2022",
      caption: "",
      photo: "photos/2022-08-19.jpg",
      focus: "50% 0%",   // crop from the top so both faces stay in frame
      brighten: true,    // gentle CSS brightness/contrast lift for this dark night photo
      note: "every 19th of August",  // small tag shared by the three 19 August memories
      place: ""
    },
    {
      date: "2023-03-19",
      title: "19 March 2023",
      caption: "",
      photo: "photos/2023-03-19.jpg",
      fit: "contain",   // tall photo, keeps the whole couple and the pink wave line in frame
      place: ""
    },
    {
      date: "2023-08-19",
      title: "TrueLove @ Neverland",
      caption: "Surrounded by huskies, bub.",
      photo: "photos/2023-08-19-huskies.jpg",
      focus: "50% 0%",  // crop from the top so the sign and both faces stay visible
      note: "every 19th of August",
      place: ""
    },
    {
      date: "2026-03",   // month only: shows "March 2026", sorts at the end of March 2026
      title: "March 2026",
      caption: "You and the pup, bub.",
      photo: "photos/2026-03-pup.jpg",
      fit: "contain",   // tall photo, shown whole
      place: ""
    },
    {
      date: "2026-09-28",
      title: "Hospital bed",
      caption: "You, right there by my side, bub.",
      photo: "photos/2026-09-28-hospital.jpg",
      focus: "50% 0%",  // crop from the top so both faces stay in frame
      brighten: true,   // gentle lift
      place: ""
    }
  ],

  // Final message. Each line is revealed one by one; a blank line adds a pause/gap.
  // A line starting with "Yes, I was wrong." gets that opening softly highlighted in rose.
  finalGreeting: "Bub,",
  finalSignOff: "\u2014 Avnish",
  finalMessage: "Yes, I was wrong. But couldn't we sit down and talk about it?\nInstead of turning your back on everything we built?\n\nYes, I was wrong. But did I never do anything right?\nWas there nothing worth saving?\n\nYes, I was wrong. But did my mistakes deserve a lifetime without you?\n\nI wasn't asking you to forget my flaws.\nI was asking you to help me understand them.\nCorrect me. Teach me. Tell me where I failed you.\nI was willing to learn. I was willing to change.\nI just didn't know that one day, you'd rather lose me than work through it with me.\n\nYes, I was wrong. But God, I wish we had talked.",

  // Short apology section shown after the timeline, before the final lines.
  sorry: {
    title: "I'm sorry, bub",
    paragraphs: [
      "I'm sorry, Disha. I was wrong, and I take responsibility for that. No excuses.",
      "We've shared six years of memories since 25 October 2020, and every one of them means so much to me.",
      "When I was in the hospital on 28 September 2026, you were there by my side. I haven't forgotten that.",
      "I want to listen, learn and do better. And whatever you decide, I'll always be grateful for us."
    ]
  },

  // Gentle ending choices (purely on-page; nothing is sent anywhere).
  ending: {
    talkLabel: "Can we talk?",
    talkReply: "Whenever you're ready, I'm here. Just message me. \u2665",
    timeLabel: "I need time",
    timeReply: "I understand. Take all the time you need. I'll always be grateful for us."
  }
};
