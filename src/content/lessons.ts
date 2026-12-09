import type { Aspect } from "./types";

/**
 * Short lessons, one per aspect Acuity lists as measured by Casper.
 * Written for Paws and Think. Example answers are made up and kept to about
 * the length you could type in ~90 seconds.
 */
export type Lesson = {
  aspect: Aspect;
  oneLiner: string;
  /** Shown in Today's session. One sentence. */
  quickTip: string;
  looksLike: string[];
  traps: string[];
  example: {
    situation: string;
    question: string;
    weak: string;
    strong: string;
    why: string[];
  };
  /** What a 5 looks like, used in the self-rating rubric. */
  rubric: string;
};

export const LESSONS: Lesson[] = [
  {
    aspect: "collaboration",
    oneLiner: "Working with others toward a shared goal, even when it’s messy.",
    quickTip: "Before deciding anything, ask what each person needs. Then look for the plan everyone can live with.",
    looksLike: [
      "Talking to people directly before going over their heads",
      "Sharing work fairly and checking in, not just dividing and disappearing",
      "Giving credit and owning your part when things go wrong",
    ],
    traps: ["Doing it all yourself to “save time”", "Going straight to the boss or lecturer without trying to sort it first"],
    example: {
      situation: "Your volunteer team at an animal shelter keeps arguing about who cleans the kennels on weekends.",
      question: "What would you do?",
      weak: "I’d just do the weekend cleaning myself so there’s no drama. It’s easier than arguing and the animals need it done.",
      strong:
        "I’d suggest a quick chat with the whole team so everyone can say what’s making weekends hard: some might work or have whānau commitments. Then we could build a fair roster together, maybe rotating or swapping, and agree on how to cover if someone can’t make it. I’d happily take extra shifts myself, but I wouldn’t want it to depend on one person, because that isn’t sustainable and the animals need reliable care.",
      why: [
        "Brings everyone in instead of quietly fixing it alone",
        "Considers why people might be struggling",
        "Offers a concrete, fair system and thinks about the long run",
      ],
    },
    rubric: "Involved others, balanced everyone’s needs, and proposed a fair, workable plan.",
  },
  {
    aspect: "communication",
    oneLiner: "Getting your point across clearly and kindly, and really listening.",
    quickTip: "Lead with your main action in the first sentence, then explain why. Raters read fast.",
    looksLike: [
      "Choosing the right time and place (privately, calmly)",
      "Asking questions before assuming",
      "Plain, respectful language, adjusted to the person in front of you",
    ],
    traps: ["Long build-ups before getting to the point", "Confronting someone in front of others"],
    example: {
      situation: "A client at the clinic is upset because their cat’s bill is higher than the estimate.",
      question: "What would you say to them?",
      weak: "I’d explain that estimates aren’t exact and the bill is correct, so they’ll need to pay it.",
      strong:
        "I’d start by acknowledging how stressful an unexpected bill is. Then I’d ask what they were told, and go through the invoice with them line by line so they can see what changed and why. If something wasn’t explained properly beforehand, I’d say so honestly and involve the practice manager about options such as a payment plan. I’d make sure they leave understanding the bill, even if they’re still not happy about it.",
      why: ["Acknowledges feelings first", "Listens before explaining", "Is transparent and offers a next step"],
    },
    rubric: "Clear, kind and well-timed; listened first and adapted to the person.",
  },
  {
    aspect: "empathy",
    oneLiner: "Understanding how someone else feels, and letting that shape what you do.",
    quickTip: "Name at least two possible reasons someone is acting the way they are before you respond.",
    looksLike: [
      "Considering what might be going on for the other person",
      "Acknowledging feelings without judging",
      "Action that actually helps, not just sympathy",
    ],
    traps: ["Assuming the worst about someone", "Empathy that ignores everyone else affected"],
    example: {
      situation: "A coworker snaps at you during a busy shift.",
      question: "How would you respond?",
      weak: "I’d tell them not to speak to me like that, because it’s unprofessional.",
      strong:
        "In the moment I’d stay calm and keep the shift running. Afterwards, I’d check in with them privately. They might be overwhelmed, unwell or dealing with something at home. I’d say something like, “You seemed really stressed earlier — are you okay?” If something is going on, I’d see how I can help, like swapping tasks. If it keeps happening, I’d still let them know how it affected me, kindly.",
      why: ["Considers several reasons for the behaviour", "Responds with care and timing", "Still sets a respectful boundary"],
    },
    rubric: "Recognised others’ feelings and circumstances and responded with genuine care.",
  },
  {
    aspect: "ethics",
    oneLiner: "Doing the right thing when it’s hard, and being honest about it.",
    quickTip: "Name the competing values out loud (honesty vs loyalty, safety vs speed), then explain which you’d prioritise and why.",
    looksLike: [
      "Recognising the ethical issue, not just the practical one",
      "Weighing who is affected: people, animals, the public, trust in the profession",
      "Honesty and accountability, especially about your own mistakes",
    ],
    traps: ["Black-and-white answers with no reasoning", "“I’d report them immediately” without gathering facts first"],
    example: {
      situation: "You realise you gave a dog the wrong amount of food at a boarding kennel you work at. No one noticed.",
      question: "What would you do?",
      weak: "It was only food and the dog seems fine, so I wouldn’t mention it, but I’d be more careful next time.",
      strong:
        "I’d tell my supervisor straight away, even though it’s uncomfortable. Small things can matter, for example if the dog has a medical diet. Being honest means they can check on the dog and let the owner know if needed. I’d also think about why it happened — maybe the labels were confusing — and suggest a fix so it doesn’t happen again. Trust matters more than looking perfect.",
      why: ["Owns the mistake promptly", "Puts the animal’s welfare first", "Looks for a system fix, not just blame"],
    },
    rubric: "Spotted the ethical issue, weighed those affected, and chose honestly with clear reasoning.",
  },
  {
    aspect: "fairness",
    oneLiner: "Treating people justly, including when you don’t know the full story.",
    quickTip: "Before judging, ask: what facts am I missing, and whose voice haven’t I heard yet?",
    looksLike: [
      "Gathering information before making a call",
      "Hearing every side, especially people with less power",
      "Applying rules consistently, and noticing when a rule itself is unfair",
    ],
    traps: ["Picking a side based on who you like", "Treating everyone identically when they need different support"],
    example: {
      situation: "Two classmates both want the last spot on a farm placement.",
      question: "You’re the student rep asked to help decide. What would you do?",
      weak: "I’d give it to whoever asked first, since that’s fair.",
      strong:
        "I’d first check whether there are agreed criteria, like who has had fewer placements or who needs it for their course. I’d talk to both classmates to understand their situations, because one might need it more for reasons I don’t know, such as transport or study requirements. I’d also ask whether another spot could be found. Whatever is decided, I’d make sure the reasons are clear to both, so it feels fair even to the person who misses out.",
      why: ["Looks for criteria and facts first", "Hears both people", "Transparent outcome; considers alternatives"],
    },
    rubric: "Got the facts, heard everyone, and reached a transparent, just decision.",
  },
  {
    aspect: "motivation",
    oneLiner: "Knowing why you want this, and what keeps you going when it’s tough.",
    quickTip: "Swap “I love animals” for a specific moment or experience that showed you what vet work really involves.",
    looksLike: [
      "Specific, honest reasons rooted in real experiences",
      "Awareness of the hard parts of the job",
      "Goals beyond yourself: animals, people, community",
    ],
    traps: ["Generic answers anyone could give", "Romanticising the job"],
    example: {
      situation: "An interviewer asks why you want to be a vet rather than a vet nurse or researcher.",
      question: "How would you answer?",
      weak: "I’ve always loved animals and I want to help them. Being a vet is my dream job.",
      strong:
        "During my clinic work experience I watched a vet work out why a farm dog was losing weight. She talked to the farmer, ran tests and adjusted the plan, and that mix of problem-solving and people skills is what draws me in. Vet nurses do amazing hands-on care, but I want to be the one making diagnostic decisions and taking responsibility for them. I know it comes with long hours and hard conversations, and I’ve talked to vets about how they manage that.",
      why: ["Specific experience", "Shows understanding of different roles", "Realistic about challenges"],
    },
    rubric: "Specific, genuine reasons and a realistic view of the path.",
  },
  {
    aspect: "problem-solving",
    oneLiner: "Breaking a messy situation into steps and choosing a sensible way forward.",
    quickTip: "Use a mini structure: what’s happening, what I need to find out, what I’d do first, then next.",
    looksLike: [
      "Identifying the actual problem (not just the loudest symptom)",
      "Considering more than one option, and their trade-offs",
      "Practical next steps, with a backup plan",
    ],
    traps: ["Jumping to one solution", "Ignoring constraints like time, money or rules"],
    example: {
      situation: "You’re running a pet food drive and half the volunteers cancel on the day.",
      question: "What would you do?",
      weak: "I’d just do my best with whoever turns up.",
      strong:
        "First I’d work out what absolutely has to happen today, like the drop-off point and the sorting, and what can wait. Then I’d reach out to backup people, like friends and the group chat, and be honest about the time needed. I’d shorten the hours or move to one location if needed, and put up clear signs so donors aren’t confused. Afterwards I’d look at why people cancelled and build a backup list for next time.",
      why: ["Prioritises", "Several practical options", "Learns for next time"],
    },
    rubric: "Clear plan with priorities, options and a sensible first step.",
  },
  {
    aspect: "resilience",
    oneLiner: "Bouncing back from setbacks and looking after yourself so you can keep going.",
    quickTip: "When talking about a setback, spend more words on what you learned and did next than on the setback itself.",
    looksLike: [
      "Owning a setback without beating yourself up",
      "Using support: people, routines, rest",
      "Turning it into a concrete change",
    ],
    traps: ["Pretending nothing affects you", "Blaming others for the outcome"],
    example: {
      situation: "You fail a chemistry test you studied hard for.",
      question: "How would you handle it?",
      weak: "I’d be really upset, but I’d just study harder next time.",
      strong:
        "I’d let myself be disappointed for a bit, then look at where I lost marks — was it the content, or running out of time? I’d book a session with the tutor or a study group and change how I study, for example more practice questions instead of re-reading notes. I’d also talk to a friend or whānau so it doesn’t feel as heavy. One test doesn’t define me, but it’s useful information.",
      why: ["Acknowledges feelings", "Diagnoses the cause", "Specific changes and support"],
    },
    rubric: "Acknowledged the setback, used support and made a concrete change.",
  },
  {
    aspect: "self-awareness",
    oneLiner: "Knowing your strengths, limits and biases, and acting on that.",
    quickTip: "Show you can reflect: “Looking back, I would…” is powerful in any answer.",
    looksLike: [
      "Recognising your own role in a situation",
      "Knowing the limits of your knowledge (and asking for help)",
      "Noticing your assumptions or reactions",
    ],
    traps: ["Fake weaknesses (“I work too hard”)", "Overconfidence about what you’d be allowed to do"],
    example: {
      situation: "A friend tells you that you often interrupt people in group discussions.",
      question: "How would you respond?",
      weak: "I’d say I don’t think that’s true, I’m just enthusiastic.",
      strong:
        "I’d thank them, because that’s not an easy thing to say. My first reaction might be to get defensive, so I’d try to just listen and ask for an example. Then I’d watch for it in my next few group sessions, maybe by jotting my point down and waiting, and ask them to tell me if they notice a difference. Being a good team member matters to me, especially in a field where listening to clients is key.",
      why: ["Takes feedback openly", "Notices own reaction", "Concrete plan to change"],
    },
    rubric: "Reflected honestly on own role, limits or bias and how to act on it.",
  },
];

export const LESSON_BY_ASPECT = Object.fromEntries(LESSONS.map((l) => [l.aspect, l])) as Record<Aspect, Lesson>;

export const GENERAL_TIPS = [
  "There’s no single right answer. Raters look at your reasoning, not a magic keyword.",
  "Answer the question asked, first. Then explain why.",
  "Consider the people (and animals) affected, and avoid jumping to conclusions.",
  "Typos don’t lose marks. Raters focus on substance, not spelling or grammar.",
  "In video answers, speak clearly and directly to the camera. Short pauses are fine.",
];
