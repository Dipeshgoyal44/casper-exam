/**
 * Personal interview questions: the "tell us about you" kind that come up at
 * MMI stations and panel interviews. Written for practice. They are common
 * types of question, not questions from any real interview.
 */

import type { Aspect } from "./types";

export type InterviewGroup =
  | "why"
  | "experience"
  | "self"
  | "team"
  | "profession";

export const GROUP_LABEL: Record<InterviewGroup, string> = {
  why: "Why vet science",
  experience: "Your experience",
  self: "Knowing yourself",
  team: "Working with people",
  profession: "The profession",
};

export const GROUP_BLURB: Record<InterviewGroup, string> = {
  why: "Your reasons, in your own words. The most common questions, so have these ready.",
  experience: "What you’ve seen and done, and what you took from it.",
  self: "Strengths, weak spots, and how you handle pressure.",
  team: "Teams, conflict, and people who aren’t like you.",
  profession: "What the job is really like in Aotearoa, and where it’s going.",
};

/** Which of her stories are likely to fit each group of questions. */
export const GROUP_SKILLS: Record<InterviewGroup, Aspect[]> = {
  why: ["motivation"],
  experience: ["motivation", "empathy", "problem-solving", "communication"],
  self: ["self-awareness", "resilience"],
  team: ["collaboration", "communication", "empathy", "fairness"],
  profession: ["ethics", "fairness", "empathy"],
};

export type InterviewQuestion = {
  id: string;
  group: InterviewGroup;
  question: string;
  /** What a good interviewer is listening for. */
  lookingFor: string;
  /** A shape for the answer, step by step. */
  shape: string[];
  /** Common ways answers go wrong. */
  avoid: string[];
  /** Things an interviewer might ask next. */
  followUps: string[];
};

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // ---- Why vet science ----
  {
    id: "why-vet",
    group: "why",
    question: "Why do you want to be a vet?",
    lookingFor:
      "A reason that is specific to you and grounded in something you’ve actually seen. They want to know you understand the job, not just that you like animals.",
    shape: [
      "One moment or experience that started it, told briefly.",
      "What you learned about the real job since then, including the hard parts.",
      "Why that still draws you: the mix of science, people and animals.",
      "Where you could see yourself working, if you know.",
    ],
    avoid: [
      "“I’ve loved animals since I was little” as the whole answer.",
      "A long childhood story with no link to what the job actually involves.",
      "Sounding rehearsed. Know your points, not a script.",
    ],
    followUps: [
      "What part of the job do you think you’d find hardest?",
      "Why not a vet nurse or a vet tech?",
      "What have you seen of the job that put you off, even a little?",
    ],
  },
  {
    id: "why-not-medicine",
    group: "why",
    question: "Why vet science and not human medicine?",
    lookingFor:
      "That you’ve thought about the difference, and chose vet science for its own sake rather than as a fallback.",
    shape: [
      "Name what’s different: many species, the owner as a go-between, the link to farming and food.",
      "Say which of those draws you, with an example.",
      "Show respect for medicine. It’s not a competition.",
    ],
    avoid: [
      "Saying people are annoying and animals aren’t. Vets spend most of the day talking to people.",
      "Implying vet is easier.",
    ],
    followUps: [
      "How do you feel about the money side of treatment decisions?",
      "What do vets do that doctors don’t?",
      "How would you cope with patients who can’t tell you what’s wrong?",
    ],
  },
  {
    id: "why-massey",
    group: "why",
    question: "Why do you want to study here?",
    lookingFor:
      "That you know a bit about the programme and that it fits what you want to do.",
    shape: [
      "One or two concrete things about the course you’ve looked into.",
      "How they match what you want: for example, the range of species or the rural focus.",
      "Something about the setting or support that matters to you.",
    ],
    avoid: [
      "“It’s the only vet school in New Zealand” on its own.",
      "Getting facts wrong. Only say what you’ve checked.",
    ],
    followUps: [
      "What do you expect to find hardest about the first year?",
      "What do you know about how the course is structured?",
      "Who have you talked to about studying here?",
    ],
  },
  {
    id: "five-years",
    group: "why",
    question: "Where do you see yourself five years after graduating?",
    lookingFor:
      "Realistic thinking about early career, and openness to where the need is.",
    shape: [
      "Be honest about what you know now and what you don’t.",
      "Describe a realistic first job, such as mixed practice, and why.",
      "Mention how you’d keep learning and who you’d learn from.",
    ],
    avoid: [
      "A fixed plan that sounds like you won’t adapt.",
      "Only naming a glamorous niche without knowing what it involves.",
    ],
    followUps: [
      "Would you consider working rurally? Why or why not?",
      "What kind of vet work do you think would suit you least?",
      "How will you keep learning once you’ve graduated?",
    ],
  },
  {
    id: "not-selected",
    group: "why",
    question: "What will you do if you aren’t selected this year?",
    lookingFor:
      "Resilience and commitment, without sounding desperate or careless.",
    shape: [
      "Say it would be disappointing, and that you’d ask for feedback.",
      "Explain how you’d use the year: more experience, study, or work.",
      "Show it wouldn’t change why you want this.",
    ],
    avoid: [
      "“I haven’t thought about it.”",
      "Badmouthing the selection process.",
    ],
    followUps: [
      "What would you do differently next time?",
      "How would you feel, honestly?",
      "Who would you talk to about it?",
    ],
  },

  // ---- Your experience ----
  {
    id: "exp-learned",
    group: "experience",
    question:
      "Tell us about some animal or vet experience you’ve had. What did you learn?",
    lookingFor:
      "Reflection, not a list of places. One experience told well beats five named.",
    shape: [
      "Pick one moment that surprised or changed you.",
      "Say what happened, briefly.",
      "Say what you noticed, especially about people or the team.",
      "Say how it changed your view of the job.",
    ],
    avoid: [
      "Reading out your CV.",
      "Only talking about the animals and not the people around them.",
    ],
    followUps: [
      "What would you have done if you were the vet in that moment?",
      "What surprised you most?",
      "What did you see the vet nurses doing?",
    ],
  },
  {
    id: "exp-hard",
    group: "experience",
    question:
      "Describe something you saw during work experience that was hard to watch.",
    lookingFor:
      "Emotional honesty, and an understanding of why things happened as they did.",
    shape: [
      "Describe it respectfully, without graphic detail.",
      "Say how it affected you.",
      "Say what you understood about the vet’s or owner’s position.",
      "Say how you looked after yourself afterwards.",
    ],
    avoid: [
      "Judging the owner or the vet without knowing the full story.",
      "Saying nothing affects you.",
    ],
    followUps: [
      "How do you think the vet coped with it?",
      "How did you feel afterwards, and what did you do with that?",
      "Would you have handled the owner differently?",
    ],
  },
  {
    id: "exp-farm",
    group: "experience",
    question: "What do you know about the work of a rural or farm vet?",
    lookingFor:
      "That you understand production animals are a big part of New Zealand vet work, and what that involves.",
    shape: [
      "Mention herd health, not only individual animals: for example, lameness, mastitis, or calving.",
      "Mention working with farmers as business owners, and the hours and travel.",
      "Link it to something you’ve seen or read.",
    ],
    avoid: [
      "Treating farm work as the boring part.",
      "Pretending to know more than you do.",
    ],
    followUps: [
      "What do you think farmers want most from their vet?",
      "How is farm work different from a small-animal clinic?",
      "What pressures do farmers face that might affect animal care?",
    ],
  },
  {
    id: "exp-not-animals",
    group: "experience",
    question:
      "Tell us about a job or role you’ve had that had nothing to do with animals.",
    lookingFor:
      "Transferable skills: dealing with the public, reliability, and teamwork.",
    shape: [
      "Name the role and what you did.",
      "Pick one situation with a customer or colleague.",
      "Link the skill straight to vet work.",
    ],
    avoid: [
      "Apologising for it. Retail and hospitality are great preparation.",
      "Leaving out the link to vet work.",
    ],
    followUps: [
      "What was the hardest customer interaction you had?",
      "What skill from that job would help you as a vet?",
      "What did that job teach you about people?",
    ],
  },
  {
    id: "exp-community",
    group: "experience",
    question: "What have you done for your community?",
    lookingFor: "Care for others that goes beyond your own goals.",
    shape: [
      "Pick something real, however small.",
      "Say why you did it.",
      "Say what you learned about people.",
    ],
    avoid: ["Inflating small things.", "Only listing activities for your CV."],
    followUps: [
      "What would you change about how it was run?",
      "Why did you choose that, rather than something else?",
      "What did you get out of it yourself?",
    ],
  },

  // ---- Knowing yourself ----
  {
    id: "self-weakness",
    group: "self",
    question: "What is one weakness you’re working on?",
    lookingFor:
      "Genuine self-awareness, plus evidence you’re actually working on it.",
    shape: [
      "Name a real weakness that matters at work.",
      "Give a time it caused a problem.",
      "Say what you’re doing about it, and how it’s going.",
    ],
    avoid: [
      "A fake weakness like “I work too hard.”",
      "A weakness that would make you unsafe, with no plan.",
    ],
    followUps: [
      "How would a friend describe that weakness?",
      "What have you actually done about it so far?",
      "When did it last cause you a problem?",
    ],
  },
  {
    id: "self-strength",
    group: "self",
    question: "What strength would you bring to the profession?",
    lookingFor: "One strength, backed by evidence, and linked to the job.",
    shape: [
      "Name one strength.",
      "Give a specific example.",
      "Say how it would help clients, animals or the team.",
    ],
    avoid: ["Listing five adjectives.", "Claims with no example."],
    followUps: [
      "When has that strength got you into trouble?",
      "Can you give an example of using it?",
      "How do you know it’s a strength?",
    ],
  },
  {
    id: "self-stress",
    group: "self",
    question: "How do you cope with stress?",
    lookingFor:
      "Healthy, specific habits, and that you know when to ask for help. Vet work has real wellbeing risks.",
    shape: [
      "A real time you were under pressure.",
      "What you did in the moment.",
      "What you do in general: sleep, exercise, people.",
      "That you’d ask for help, and who from.",
    ],
    avoid: ["“I don’t really get stressed.”", "Only coping alone."],
    followUps: [
      "What would you do if you noticed a classmate struggling?",
      "Tell me about the most stressed you’ve been. What happened?",
      "How do you know when you’re getting overwhelmed?",
    ],
  },
  {
    id: "self-failure",
    group: "self",
    question: "Tell us about a time you failed.",
    lookingFor:
      "Ownership and learning. Mistakes will happen in practice: they want to see how you handle them.",
    shape: [
      "Pick a real failure with real stakes.",
      "Own your part without blaming others.",
      "What you did straight after.",
      "What you do differently now.",
    ],
    avoid: ["A disguised success.", "Blaming others or bad luck."],
    followUps: [
      "How would you tell a client you’d made a mistake?",
      "What would you do differently now?",
      "How did you feel about it at the time?",
    ],
  },
  {
    id: "self-feedback",
    group: "self",
    question: "Tell us about a time you got feedback you didn’t like.",
    lookingFor: "That you can hear criticism, think about it, and act on it.",
    shape: [
      "What the feedback was.",
      "Your first reaction, honestly.",
      "What you did with it.",
      "What changed.",
    ],
    avoid: [
      "Saying the feedback was wrong without reflection.",
      "Saying you always love feedback.",
    ],
    followUps: [
      "How do you give feedback to others?",
      "Was the feedback fair, looking back?",
      "What did you change because of it?",
    ],
  },

  // ---- Working with people ----
  {
    id: "team-conflict",
    group: "team",
    question: "Tell us about a time you disagreed with someone in a team.",
    lookingFor:
      "Respectful handling of conflict, and a focus on the shared goal.",
    shape: [
      "What the disagreement was about.",
      "How you tried to understand their view.",
      "What you did and said.",
      "How it ended, and what you’d repeat.",
    ],
    avoid: [
      "Making the other person the villain.",
      "Saying you just went along to keep the peace.",
    ],
    followUps: [
      "What if you were sure you were right and they were senior to you?",
      "How did it end up, and were you happy with that?",
      "What did the other person think, do you reckon?",
    ],
  },
  {
    id: "team-role",
    group: "team",
    question: "What role do you usually take in a team?",
    lookingFor:
      "Self-awareness and flexibility. Vet teams include nurses, techs, reception and farmers.",
    shape: [
      "Your usual role, with an example.",
      "A time you took a different role.",
      "Why flexibility matters in a clinic.",
    ],
    avoid: ["“I’m always the leader.”", "Not giving any example."],
    followUps: [
      "How would you work with a vet nurse who has more experience than you?",
      "When have you had to take a role you didn’t like?",
      "What do you do when nobody is leading?",
    ],
  },
  {
    id: "team-different",
    group: "team",
    question:
      "Tell us about working with someone from a different background to you.",
    lookingFor:
      "Curiosity and respect. Vets serve every community in Aotearoa.",
    shape: [
      "Who, and what was different.",
      "What you learned from them.",
      "How it changed how you work with people.",
    ],
    avoid: [
      "Stereotypes.",
      "Saying you treat everyone exactly the same and leaving it there.",
    ],
    followUps: [
      "How might culture affect an owner’s decision about their animal?",
      "What did you learn from them?",
      "Was there a misunderstanding? How did you sort it?",
    ],
  },
  {
    id: "team-difficult",
    group: "team",
    question: "How would you deal with a client who is angry with you?",
    lookingFor:
      "Calm, listening first, and knowing when to bring in a senior colleague.",
    shape: [
      "Stay calm and find a private spot.",
      "Listen and acknowledge their feelings.",
      "Find out the actual problem.",
      "Say what you can do, and involve a senior if needed.",
    ],
    avoid: [
      "Arguing the facts straight away.",
      "Promising things you can’t deliver.",
    ],
    followUps: [
      "What if they were angry because of a mistake you made?",
      "How would you stay calm yourself?",
      "When would you get someone else involved?",
    ],
  },
  {
    id: "team-communicate",
    group: "team",
    question:
      "How would you explain a complicated diagnosis to a worried owner?",
    lookingFor:
      "Plain words, checking understanding, and care for the person as well as the animal.",
    shape: [
      "Find out what they already know.",
      "Use plain words and small steps.",
      "Check they understood.",
      "Give options and time.",
    ],
    avoid: ["Jargon.", "Rushing to the cost."],
    followUps: [
      "What if they speak limited English?",
      "How would you check they understood?",
      "What if they started crying?",
    ],
  },

  // ---- The profession ----
  {
    id: "prof-issue",
    group: "profession",
    question: "What is one big issue facing vets in New Zealand right now?",
    lookingFor:
      "That you follow the profession. See the Know the profession section for starting points.",
    shape: [
      "Name the issue.",
      "Explain why it matters, briefly.",
      "Show both sides or the trade-offs.",
      "Say what might help.",
    ],
    avoid: ["Picking something you can’t explain.", "Only an overseas issue."],
    followUps: [
      "What could a new graduate do about it?",
      "Where did you learn about it?",
      "Who does it affect most?",
    ],
  },
  {
    id: "prof-amr",
    group: "profession",
    question: "Why does antibiotic use matter for vets?",
    lookingFor:
      "A basic grasp of antimicrobial resistance as a One Health issue.",
    shape: [
      "Overuse helps bacteria become resistant.",
      "That affects animals and people.",
      "Vets help by prescribing carefully and preventing disease.",
      "This can mean explaining to a client why they’re not getting antibiotics.",
    ],
    avoid: ["Getting the science muddled. Keep it simple and correct."],
    followUps: [
      "How would you handle a farmer who insists on antibiotics?",
      "What can pet owners do to help?",
      "Why might a vet feel pressure to prescribe anyway?",
    ],
  },
  {
    id: "prof-wellbeing",
    group: "profession",
    question: "Vets have high rates of burnout. Why do you think that is?",
    lookingFor:
      "Awareness of the pressures, and a plan to look after yourself and others.",
    shape: [
      "Name the pressures: hours, euthanasia, cost conversations, being on call.",
      "Say what helps: support, boundaries, a good team.",
      "Say what you’d do personally.",
    ],
    avoid: ["Dismissing it.", "Sounding scared off by it."],
    followUps: [
      "How would you support a colleague who seemed burnt out?",
      "What will you do to look after yourself as a student?",
      "Whose job is it to fix this: vets, clinics or someone else?",
    ],
  },
  {
    id: "prof-euthanasia",
    group: "profession",
    question: "How do you feel about euthanasia being part of the job?",
    lookingFor:
      "Maturity: seeing it as part of caring for animals, while respecting how hard it is.",
    shape: [
      "It can be the kindest option when suffering can’t be relieved.",
      "It’s emotionally hard, for owners and vets.",
      "Owners need support and time.",
      "You’d use your team and your own supports.",
    ],
    avoid: ["Sounding cold.", "Saying you couldn’t do it."],
    followUps: [
      "What if an owner asked you to put down a healthy animal?",
      "How would you support an owner through it?",
      "How would you look after yourself afterwards?",
    ],
  },
  {
    id: "prof-te-ao-maori",
    group: "profession",
    question: "How might a vet show respect for te ao Māori in their work?",
    lookingFor:
      "Genuine openness to learning, and awareness that relationships, whenua and kaitiakitanga can matter to clients.",
    shape: [
      "Say you’d listen and learn, not assume.",
      "Give one concrete example, such as respecting tikanga around an animal’s death or working with an iwi farm trust.",
      "Mention correct pronunciation and building relationships over time.",
    ],
    avoid: ["Tokenism or a list of te reo words.", "Speaking for Māori."],
    followUps: [
      "What would you do if you weren’t sure what was appropriate?",
      "Why does this matter for animal care?",
      "What does kaitiakitanga mean to you?",
    ],
  },
  {
    id: "prof-welfare",
    group: "profession",
    question:
      "What would you do if you suspected an animal was being neglected?",
    lookingFor:
      "Putting the animal first, fairness to the owner, and knowing the proper channels.",
    shape: [
      "Gather facts and don’t jump to conclusions.",
      "Talk to the owner where it’s safe to.",
      "Involve your senior vet.",
      "Report to the proper authority, such as MPI or the SPCA, if needed.",
    ],
    avoid: [
      "Ignoring it to keep a client.",
      "Accusing the owner straight away.",
    ],
    followUps: [
      "What if the owner was a friend of your family?",
      "How sure would you need to be before acting?",
      "Who would you report it to?",
    ],
  },
];

export const INTERVIEW_BY_ID = Object.fromEntries(
  INTERVIEW_QUESTIONS.map((q) => [q.id, q]),
) as Record<string, InterviewQuestion>;

export const INTERVIEW_GROUPS = Object.keys(GROUP_LABEL) as InterviewGroup[];

/** How long to think, then speak, when practising out loud. */
export const INTERVIEW_TIMING = { thinkSeconds: 20, speakSeconds: 120 };
