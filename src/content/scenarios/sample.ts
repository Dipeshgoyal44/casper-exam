import type { Scenario } from "../types";

/**
 * Sample set for review. All scenarios are original and made up for practice.
 * None are copied or adapted from real Casper tests or paid prep material.
 */
export const SAMPLE_SCENARIOS: Scenario[] = [
  {
    id: "vet-001",
    title: "The worried farmer",
    setting: "vet",
    aspects: ["empathy", "communication", "ethics"],
    presentation: "scene",
    role: "You are a student doing work experience at a rural clinic in the Waikato.",
    prompt: [
      "It’s 6pm. The only vet on duty is in surgery. A farmer rushes in carrying a huntaway with a badly cut leg.",
      "FARMER: She went through a wire fence. Is she going to be okay? Just tell me straight.",
      "FARMER: And how much is this going to cost? Things are tight this season.",
    ].join("\n"),
    questions: [
      "What would you say to the farmer right now?",
      "You’re not a vet yet. How do you decide what you can and can’t say or do in a situation like this?",
    ],
    followUps: [
      "The farmer gets angry that no one will give him an answer. What do you do?",
      "Later the vet says the treatment will be expensive. How could the clinic support someone who can’t afford it?",
      "Tell me about a time you had to help someone while being honest about what you didn’t know.",
    ],
    consider: [
      "Acknowledge the farmer’s worry first, calmly and kindly.",
      "Be honest that you can’t diagnose or quote prices. Don’t guess or give false reassurance.",
      "Practical help within your role: tell the vet or nurse, help keep the dog calm and comfortable if asked, keep the farmer updated.",
      "Money worries are real for farmers. The vet can talk through options, so don’t dismiss them.",
      "Knowing the limits of your role protects the animal, the farmer and the clinic.",
    ],
    tags: ["rural"],
  },
  {
    id: "vet-002",
    title: "The funny photo",
    setting: "vet",
    aspects: ["ethics", "collaboration", "communication"],
    presentation: "word",
    prompt:
      "You and another student are doing work experience at a small-animal clinic. During your break you see they’ve posted a photo on Instagram of a sedated dog with its tongue hanging out. The caption reads “Monday mood 😂”, and the clinic is tagged in the post.",
    questions: [
      "What, if anything, would you do?",
      "Why might clinics have rules about sharing photos of patients, even when no one is named?",
    ],
    followUps: [
      "Your classmate says, “Chill, it’s just a dog and it’s cute.” How do you respond?",
      "The post already has 200 likes. Does that change anything?",
      "Would your answer be different if the owner had commented “Haha love it”?",
    ],
    consider: [
      "Talk to the classmate privately and soon. Assume good intent, but be clear.",
      "The owner didn’t consent. Sedated animals can look distressing to others.",
      "The post affects trust in the clinic and in the students it hosts.",
      "If they won’t remove it, it may need to go to the supervising vet. That’s not ‘dobbing’, it’s professional responsibility.",
      "Think about your own social media habits too.",
    ],
  },
  {
    id: "vet-003",
    title: "Welcome first",
    setting: "vet",
    aspects: ["fairness", "collaboration", "communication"],
    presentation: "scene",
    role: "You are a volunteer on a student-run mobile animal health day at a marae in Te Tai Tokerau.",
    prompt: [
      "Your team arrives in a van full of gear. Whānau are already waiting with their dogs. The kaumātua greets you and explains there will be a whakatau to welcome the team before you set up.",
      "TEAMMATE (quietly to you): Seriously? That’s going to take ages. People are waiting and we’ve got 60 dogs to vaccinate. Can’t we just skip it?",
    ].join("\n"),
    questions: [
      "What would you say to your teammate?",
      "When a group visits a community to help, what can they do to earn that community’s trust?",
    ],
    followUps: [
      "Your teammate still thinks it’s a waste of time. How do you handle that?",
      "During the day you’re unsure about the right protocol for something. What do you do?",
      "Tell me about a time you were a guest in someone else’s space and had to adapt.",
    ],
    consider: [
      "You are manuhiri (guests) on the marae. The hosts lead the day, and their tikanga guides it.",
      "A welcome isn’t a delay before the work. It is how relationships start, and trust is what makes the work possible.",
      "Your teammate’s worry about people waiting is fair. You can raise it respectfully with the organiser, not by skipping the welcome.",
      "If you’re unsure what to do, ask. Watching and learning from your hosts shows respect.",
      "Think about how this links to building lasting relationships between vets and communities, not one-off visits.",
    ],
    tags: ["te-ao-maori", "rural", "mmi"],
  },
  {
    id: "study-001",
    title: "The silent group member",
    setting: "study",
    aspects: ["collaboration", "empathy", "problem-solving"],
    presentation: "word",
    prompt:
      "Your first-year chemistry lab report is due in two days. It’s a group of three, and one member, Ana, hasn’t done her section. When you message her, she replies: “So sorry, family stuff has been really hard. I don’t think I can do it.” The other member says you should tell the lecturer Ana did nothing.",
    questions: [
      "What would you do?",
      "How do you balance being supportive of someone with making sure work gets done fairly?",
    ],
    followUps: [
      "Ana asks you not to tell anyone about her family situation. Does that change your plan?",
      "What if this was the third time Ana hadn’t delivered?",
      "Describe a time you had to work with someone who wasn’t pulling their weight.",
    ],
    consider: [
      "Respond to Ana with care first. Find out what she can manage, if anything.",
      "Find a practical plan: share out the work, ask for an extension, or both.",
      "Encourage Ana to contact the lecturer or student support herself. Don’t share her private details.",
      "Hear out the third member’s frustration. Find a fair way to show who did what without punishing someone who is struggling.",
      "Avoid jumping to conclusions about effort.",
    ],
  },
  {
    id: "study-002",
    title: "The leaked answers",
    setting: "study",
    aspects: ["ethics", "fairness", "self-awareness"],
    presentation: "word",
    prompt:
      "The night before an online quiz worth 5% of your grade, someone posts a document in the class group chat that they say has all the answers. A few people react with “legend 🙌”. Your friend messages you privately: “Are you using it? Everyone else is.”",
    questions: [
      "What would you do, and why?",
      "Tell us about a time you had to choose between what was easy and what was right.",
    ],
    followUps: [
      "Your friend uses it and gets 100%. You get 70%. How do you feel, and what do you do?",
      "Should you report the group chat? What are the risks either way?",
      "What would you do if you found out about it after you’d already sat the quiz?",
    ],
    consider: [
      "Using it is cheating, even if “everyone” does. It’s unfair to students who don’t.",
      "Think about who is affected: classmates, the course, future clients who rely on your knowledge.",
      "Options: not using it, talking to your friend, letting the lecturer know about the leak so it can be fixed (without naming people, if you prefer).",
      "Be honest that it’s tempting. Self-awareness is about owning that and still choosing well.",
      "Vets are trusted with a lot. Integrity starts with small choices.",
    ],
  },
  {
    id: "work-001",
    title: "One more shift",
    setting: "work",
    aspects: ["self-awareness", "communication", "resilience"],
    presentation: "scene",
    role: "You work part-time at a café in Palmerston North.",
    prompt: [
      "MANAGER: Hey, I’m really stuck. Can you cover the close tomorrow night? You’re the only one I can ask.",
      "You have a cell biology test the next morning. You’ve already covered two extra shifts this month.",
    ].join("\n"),
    questions: [
      "What would you say to your manager?",
      "How do you look after your own wellbeing when other people depend on you?",
    ],
    followUps: [
      "Your manager says, “If you can’t be flexible, maybe this job isn’t for you.” What now?",
      "What would make you say yes?",
      "Tell me about a time you said no to something, and how it went.",
    ],
    consider: [
      "Be polite and honest. Explain why tomorrow doesn’t work.",
      "Offer what you can: a different shift, helping find cover, or a few hours early.",
      "Saying no sometimes is healthy and sustainable. Burnout helps no one.",
      "Understand the manager’s pressure too. It’s not personal.",
      "Vet school and vet work both need you to set boundaries to last.",
    ],
  },
  {
    id: "work-002",
    title: "“Nah, it’s fine”",
    setting: "work",
    aspects: ["ethics", "problem-solving", "communication"],
    presentation: "scene",
    role: "You work at the bakery counter of a supermarket.",
    prompt: [
      "CUSTOMER: Does this carrot cake have nuts in it? My son has a really bad nut allergy.",
      "COWORKER (before you can answer): Nah, it’s fine, it’s just carrot cake.",
      "You aren’t sure. Some carrot cakes contain walnuts, and the label isn’t on the shelf.",
    ].join("\n"),
    questions: [
      "What would you do in this moment?",
      "Afterwards, would you say anything to your coworker? Why or why not?",
    ],
    followUps: [
      "The customer is in a hurry and says, “I’ll just risk it.” What do you do?",
      "Your coworker is your supervisor. Does that change your approach?",
      "Tell me about a time you had to correct someone in front of others.",
    ],
    consider: [
      "Safety comes first. Politely say you’d like to double-check before they buy.",
      "Find the ingredients list or ask the bakery staff. If you can’t confirm, say so honestly.",
      "Correct the information without embarrassing your coworker in front of the customer.",
      "Talk to the coworker privately afterwards. It’s about safety, not blame.",
      "The same idea matters in vet work: never guess when it comes to safety.",
    ],
  },
  {
    id: "friendship-001",
    title: "Flatmate on the couch",
    setting: "friendship",
    aspects: ["empathy", "communication", "resilience"],
    presentation: "word",
    prompt:
      "Your flatmate Jayden hasn’t been to lectures in two weeks. He’s mostly on the couch gaming, and he’s skipping meals. When you ask how he’s going, he laughs and says, “Honestly, I’ve kind of given up on everything.”",
    questions: [
      "How would you respond to Jayden?",
      "How can you support a friend who is struggling while also looking after yourself?",
    ],
    followUps: [
      "Jayden says, “I’m fine, stop making it a big deal.” What do you do?",
      "When would you involve someone else, and who?",
      "Tell me about a time you supported someone through a tough time.",
    ],
    consider: [
      "Take the comment seriously, even if it’s said as a joke. Check in gently and privately.",
      "Listen more than you fix. Let him know you care and you’ve noticed.",
      "Encourage support: a GP, uni health and counselling, or 1737 (free call or text, 24/7 in NZ).",
      "If you think he might be at risk of harming himself, get help straight away (call 111 in an emergency).",
      "You can’t carry it all alone. Getting support for yourself is part of helping well.",
    ],
    tags: ["wellbeing"],
  },
  {
    id: "ethics-001",
    title: "The sausage sizzle float",
    setting: "ethics",
    aspects: ["fairness", "problem-solving", "ethics"],
    presentation: "word",
    prompt:
      "You organised a sausage sizzle outside the local hardware store to raise money for an animal rescue. At the end of the day you count the cash and it’s $40 short of what the sales sheet says. A 15-year-old volunteer, Mia, looked after the float for most of the afternoon. Another volunteer says, “It was obviously Mia.”",
    questions: [
      "What would you do?",
      "How do you make a fair decision when you don’t have all the facts?",
    ],
    followUps: [
      "Mia gets upset and says she’s being accused. How do you respond?",
      "The rescue’s manager asks you what happened. What do you tell them?",
      "How would you set up the next fundraiser differently?",
    ],
    consider: [
      "Don’t assume guilt. There are many possible explanations: wrong change, a miscount, or sales not written down.",
      "Recount the cash and check the sheet with another person present.",
      "If you talk to Mia, be kind and curious, not accusing. She’s young and a volunteer.",
      "Be honest with the rescue about the shortfall. You’re responsible as the organiser.",
      "Learn from it: two people on the float, EFTPOS, and a clear tally.",
    ],
    tags: ["community"],
  },
  {
    id: "vet-004",
    title: "“I wouldn’t do it again”",
    setting: "vet",
    aspects: ["motivation", "resilience", "self-awareness"],
    presentation: "scene",
    role: "You are shadowing an experienced vet for the day.",
    prompt: [
      "After a long run of appointments, the vet slumps in a chair.",
      "VET: Honestly? If I could go back, I wouldn’t become a vet. The hours, the clients, the burnout. It’s not what people think. Are you sure you want this?",
    ].join("\n"),
    questions: [
      "How would you respond to the vet?",
      "Knowing the challenges, why do you want to become a vet, and how will you look after yourself?",
    ],
    followUps: [
      "What do you think is the hardest part of being a vet?",
      "What would you do if you started to feel burnt out at vet school?",
      "What have you done so far to find out what the job is really like?",
    ],
    consider: [
      "Respond with empathy. The vet is being honest, and they might need a kind word too.",
      "Don’t argue or brush it off. Ask what has been hardest, and learn from it.",
      "Your motivation should be specific and realistic, not just “I love animals”.",
      "Name real strategies for wellbeing: support people, rest, interests outside work, asking for help.",
      "Show you’ve thought about the tough parts too: euthanasia, difficult clients, long hours, rural pressure.",
    ],
    tags: ["mmi"],
  },
];
