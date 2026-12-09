/**
 * Example strong answers for some scenarios. Original, written for practice.
 * Each is one good way to answer, not the only one, and the length is realistic
 * for 3.5 minutes of typing.
 */
export type ModelAnswer = { answers: [string, string]; why: string[] };

export const MODEL_ANSWERS: Record<string, ModelAnswer> = {
  "vet-001": {
    answers: [
      "I’d stay calm and get her somewhere safe first: “Let’s get her onto the table and keep pressure on that leg.” I’d be honest that I’m a student, not a vet, so I can’t say how serious it is, but the vet will see her as soon as surgery finishes, and I’d let the vet know straight away so they can decide if she needs to be seen sooner. On cost, I wouldn’t guess a number. I’d say I understand money is tight, and that the vet or reception can talk through the options and payment plans before anything is done.",
      "I’d ask: is this within what I’ve been trained and allowed to do here? Is it safe for the animal and for me? Would I be giving advice only a vet should give? Comforting the farmer, basic first aid I’ve been shown, and getting the vet’s attention are fine. Diagnosing, promising outcomes or quoting prices aren’t. When I’m unsure, I’d say so and ask, because guessing could hurt the dog and the farmer’s trust in the clinic.",
    ],
    why: [
      "Acts first on the dog’s safety, then the farmer’s feelings.",
      "Honest about being a student, without being unhelpful.",
      "Doesn’t make up a price or a prognosis.",
      "Gives a clear way to decide limits, not just “I’d ask someone”.",
    ],
  },
  "vet-002": {
    answers: [
      "I’d talk to them privately, not comment on the post. I’d say something like: “I get it’s meant to be funny, but the clinic’s tagged, and the owner might see their dog sedated and feel really upset. Could you take it down?” Most people would, once they think about it from the owner’s side. If they refused, I’d tell our supervisor, because it affects the clinic and the owner, not just us.",
      "Owners trust a clinic with their animals at a vulnerable moment. Even unnamed, an owner could recognise their pet, and a sedated animal being joked about could feel disrespectful and make people lose trust. Photos can also reveal other clients’ information, and clinics have to protect their reputation. Rules make the line clear for everyone, so it doesn’t come down to each person’s idea of what’s harmless.",
    ],
    why: [
      "Chooses a private, kind approach before escalating.",
      "Explains the impact from the owner’s point of view.",
      "Has a clear next step if the first one doesn’t work.",
    ],
  },
  "vet-003": {
    answers: [
      "I’d quietly say: “I know we’re busy, but this is how they welcome guests here. We’re on their marae, and they’ve invited us. Taking the time is how we show respect, and it’ll help people trust us with their dogs.” I’d suggest we use the time after the whakatau well, maybe by setting up quickly as a team, and I’d follow the kaumātua’s lead on timing rather than rushing.",
      "Turn up when you say you will, and follow local tikanga, even when it’s slower. Listen to what the community actually wants rather than assuming. Work with local people so the help continues after you leave, and be open about what you can and can’t do. Coming back, and following through on what you said, matters more than one big day.",
    ],
    why: [
      "Respects tikanga without lecturing the teammate.",
      "Links respect to the practical goal (trust, more dogs seen).",
      "Thinks about relationships beyond a single visit.",
    ],
  },
  "vet-004": {
    answers: [
      "I’d thank them for being honest and ask what has made it so hard, because they clearly need to vent and I can learn from it. I might ask what they would change if they could, and whether there are parts of the job they still enjoy. I wouldn’t argue or brush it off. I’d also say it sounds like a really tough day, and check they’re okay.",
      "I want to be a vet because I love solving problems that matter to animals and the people who rely on them, and my time on a farm and at a clinic showed me how much difference a good vet makes. I know about the long hours, hard clients and euthanasia. I’d look after myself by keeping the things that ground me, like sport and time with whānau, by debriefing after hard cases, and by asking for help early instead of pushing through.",
    ],
    why: [
      "Responds to the vet as a person, not just the question.",
      "Motivation is specific and grounded in experience.",
      "Self-care is concrete and realistic, not generic.",
    ],
  },
  "vet-008": {
    answers: [
      "Yes, carefully. A tenfold dose error is serious, and the tiredness suggests it could happen again. As a student, I’d raise it with my placement supervisor or the head nurse privately, sticking to what I saw rather than accusing anyone: “I noticed a dose error earlier and the vet seems really exhausted today. I’m worried about patient safety.” They’re better placed to check on the vet and the workload.",
      "People speak up when they know they won’t be blamed or laughed at for it, and when leaders thank them, like the vet did here. Systems help too: double-checking doses, reasonable rosters, and talking about near-misses openly so the team learns. And it helps when senior staff admit their own mistakes, so juniors feel they can too.",
    ],
    why: [
      "Puts patient safety first without being harsh on the vet.",
      "Goes through the right channel for a student.",
      "Thinks about the system, not just one person.",
    ],
  },
  "study-001": {
    answers: [
      "I’d message Ana back with kindness first: “Sorry to hear things are hard. Don’t stress about the report, we’ll figure it out.” Then I’d ask if there’s a small part she could manage, and suggest she contact the lecturer about her situation, since extensions exist for this. My other group member and I would split her section so we meet the deadline. I wouldn’t tell the lecturer she “did nothing”. If it affected marking, I’d ask the lecturer how to handle the contribution fairly, honestly, without sharing her private details.",
      "I start by assuming people have a reason, and I ask what’s going on. Then I separate the person from the task: I can be flexible about how someone contributes or when, while still being clear about what has to be done. If it keeps happening, I’d have an honest conversation or involve someone who can help, rather than either covering forever or blaming.",
    ],
    why: [
      "Leads with empathy, then makes a practical plan.",
      "Respects Ana’s privacy while staying honest.",
      "Balances fairness to the group with support for Ana.",
    ],
  },
  "study-002": {
    answers: [
      "I wouldn’t use it. Even if everyone else does, I want my grade to show what I actually know, and in vet science that knowledge matters later. I’d tell my friend that honestly, without preaching: “Nah, I’d rather just see how I go.” I’d also let the lecturer know answers are going around, without naming anyone, so they can fix it for the class.",
      "In my part-time job I gave a customer too much change and noticed after they left. The easy thing was to say nothing, but I told my manager and we sorted it out. It was a bit embarrassing, but it meant they trusted me with closing up later. Being honest early is usually easier than having to explain it later.",
    ],
    why: [
      "Clear decision with a reason linked to future patients.",
      "Handles the friend without judging them.",
      "The example is specific, with a real outcome and a lesson.",
    ],
  },
  "work-001": {
    answers: [
      "I’d say: “I really want to help, but I’ve got a test first thing and I’ve already done two extra shifts this month, so I can’t close tomorrow.” I’d suggest options: maybe I could cover an earlier part of the shift, or help message other staff. If I couldn’t help at all, I’d still say no clearly and kindly, rather than saying yes and resenting it.",
      "I try to notice early when I’m stretched, and say no before I burn out, because I’m no use to anyone exhausted. I protect a few things, like sleep and study time, and I offer help in ways I can sustain. I also try to be reliable, so when I do say no, people know it’s for a real reason.",
    ],
    why: [
      "Sets a boundary while still being helpful.",
      "Gives the manager alternatives.",
      "Shows self-awareness about limits.",
    ],
  },
  "work-002": {
    answers: [
      "I’d say: “Actually, I’m not sure, so let me check before you buy it.” I’d look for the ingredient list or ask the bakery staff, and if no one could confirm it, I’d say: “I can’t guarantee it’s nut-free, so I wouldn’t risk it for your son.” A severe allergy could be life-threatening, so it’s better to lose a sale than guess.",
      "Yes, privately and calmly. I’d say I’m not having a go, but some carrot cakes have walnuts and we nearly gave wrong information about an allergy. I’d suggest we both check labels in future, and that we ask the manager to put allergen info on the shelf so it doesn’t happen again.",
    ],
    why: [
      "Acts immediately to prevent harm.",
      "Corrects the coworker without embarrassing them in front of the customer.",
      "Suggests a fix to the system.",
    ],
  },
  "friendship-001": {
    answers: [
      "I’d take it seriously, not laugh along. I’d sit with him and say: “That sounds really heavy. What do you mean by given up?” I’d listen without trying to fix everything, and ask directly if he’s had thoughts of hurting himself. If he had, I’d stay with him and get help right away. Either way, I’d encourage him to see student health or call 1737, offer to go with him, and maybe cook dinner together tonight.",
      "Be there, but don’t try to be someone’s only support. Help them connect with friends, whānau and professionals. Be honest about what you can manage, and keep doing the things that keep you well. If I were worried, I’d talk to someone I trust about how to help, so I’m not carrying it alone.",
    ],
    why: [
      "Recognises warning signs and asks directly about safety.",
      "Names real support (student health, 1737).",
      "Balances care with healthy limits.",
    ],
  },
  "ethics-001": {
    answers: [
      "I wouldn’t accuse Mia, because there’s no evidence it was her. I’d recount the float and check the sales sheet for mistakes, like miscounted sales or change given wrongly. I’d ask everyone who handled money what they remember, including Mia, in a calm way that isn’t an interrogation. If we still couldn’t explain it, I’d tell the rescue honestly and set up better cash checks next time.",
      "Gather what facts you can, and hear from everyone involved. Be aware of your own assumptions, like blaming the youngest person. If you still don’t know, don’t punish anyone. Focus on fixing the process so it can’t happen again, and treat people with the respect you’d want if you were suspected.",
    ],
    why: [
      "Refuses to blame without evidence.",
      "Checks for simple mistakes first.",
      "Turns the problem into a better system.",
    ],
  },
  "vet-005": {
    answers: [
      "I’d quietly offer her a private room or a quieter seat, plus tissues and a glass of water, and tell her to take all the time she needs. I wouldn’t rush her or fill the silence with clichés. I’d check gently that she’s okay to drive, or offer to call someone. I’d keep the puppy family moving at the counter and, if needed, ask them kindly to give her some space.",
      "I’d talk about hard days with my team instead of bottling them up, use the support available, and keep a life outside work that refuels me. I’d also notice signs I was getting numb or overwhelmed, and ask for help early.",
    ],
    why: [
      "Practical comfort and privacy, without clichés.",
      "Thinks about her safety (driving).",
      "Balances both clients in the room.",
    ],
  },
  "vet-006": {
    answers: [
      "I’d be respectful: “I understand it’s a lot of hassle and you’re worried about your calves.” But I’d be honest that I agree with the vet and can’t change the decision. I’d explain briefly that overusing antibiotics makes them stop working when animals really need them. I’d suggest he talk with the vet about prevention plans, like colostrum, hygiene and vaccination, which might save him time and money too.",
      "Antibiotic resistance makes infections harder to treat in animals and people. If we use antibiotics just in case, we lose them for when they matter most. NZ vets have set a goal of not needing antibiotics to keep animals healthy, so careful use protects animals, farmers and our export reputation.",
    ],
    why: [
      "Acknowledges the farmer’s real concerns.",
      "Doesn’t undermine the vet or overstep.",
      "Offers a helpful alternative, not just a no.",
    ],
  },
  "vet-015": {
    answers: [
      "I’d say: “I’m so sorry. This is a really hard spot, and you’re clearly trying to do right by him.” I’d make sure the vet explains all the options, not just surgery: there may be other treatments, payment plans or charities that can help. I’d be gentle but clear that he can’t be left without treatment, because the blockage is painful and dangerous. Whatever he decides, I’d support him without judgement.",
      "Animal welfare has to come first: an animal shouldn’t be left suffering. But vets can offer a range of care, not just the most expensive option, and be upfront about costs. It helps when clinics have payment plans and know about charities. Sometimes euthanasia is the kindest choice when treatment isn’t possible, and owners shouldn’t be shamed for that.",
    ],
    why: [
      "Compassionate and non-judgemental.",
      "Covers the full range of options honestly.",
      "Keeps the cat’s welfare central.",
    ],
  },
  "vet-023": {
    answers: [
      "I’d listen first. He clearly loves the dog and is in a hard spot. Then I’d ask if he’s looked at options like breed rescues, rehoming groups, pet-friendly rentals or temporary fostering, and offer to help find contacts. I’d let the vet lead the decision. If it went ahead and I disagreed, I’d respect the team and talk it through afterwards.",
      "I think vets should be able to decline to euthanise a healthy animal, as long as they explain why and help the owner find alternatives. It protects the animal and the vet’s own wellbeing. But it shouldn’t become judging owners: the aim is to find the best outcome for the dog.",
    ],
    why: [
      "Explores alternatives before refusing.",
      "Respects the team and the vet’s role.",
      "Gives a balanced view with reasons.",
    ],
  },
  "vet-028": {
    answers: [
      "I’d tell the vet straight away: “I’m sorry, I forgot to confirm fasting with Max’s owner, and he’s eaten.” I wouldn’t make excuses or hope it doesn’t matter, because anaesthetising a dog with a full stomach can be dangerous. I’d ask how I can help fix it, like phoning the owner or helping reschedule.",
      "Own it quickly, fix what you can, and learn from it. I’d ask what I could do differently and suggest a checklist so it doesn’t happen again. I’d accept that people may be frustrated, but try not to spiral. Mistakes are how you learn, as long as you’re honest about them.",
    ],
    why: [
      "Speaks up immediately because of patient safety.",
      "No excuses, just accountability and action.",
      "Turns the mistake into a better system.",
    ],
  },
  "study-004": {
    answers: [
      "I’d let myself be disappointed for a day, then look at where I lost marks. I’d go to the lecturer or a tutor to understand what went wrong, change how I study (more practice questions, less rereading), and set a realistic plan for the next assessments. I’d also talk to whānau or friends, so I’m not carrying it alone.",
      "Asking what I can learn, rather than what it says about me, helps. Breaking the next step into something small and doable gets me moving. And remembering past setbacks that turned out okay reminds me one result isn’t the whole story.",
    ],
    why: [
      "Acknowledges feelings, then acts.",
      "Specific changes, not just “study harder”.",
      "Shows a healthy, growth-focused mindset.",
    ],
  },
  "study-013": {
    answers: [
      "First, sleep and food. I can’t study well running on empty. I’d make a list of what’s due and what can wait, then talk to my lecturers early about the papers I’m behind in. I’d book in with student health or a counsellor, and add back one thing that helps, like the gym twice a week. I’d also tell someone close to me how I’m really going.",
      "If I’ve tried pushing through and I’m still not coping, or it’s affecting sleep, eating or mood, that’s the sign to ask for help. Getting help early isn’t weakness. It’s what I’d want a colleague to do in a stressful job.",
    ],
    why: [
      "Recognises warning signs and prioritises basics.",
      "Uses real support early.",
      "Links self-care to the long term and to vet work.",
    ],
  },
  "work-009": {
    answers: [
      "I’d say: “I’m so sorry about your great-uncle. Of course you need to be there.” I’d look at how to make it work: maybe two days of bereavement leave plus annual leave or unpaid leave, and I’d try to arrange shift swaps. If I needed my manager to approve it, I’d go to them with a plan, not just a problem.",
      "Policies are a starting point, but they can’t cover everything. Tangihanga can last several days, and attending is a real obligation. Workplaces can be fair by being flexible, using leave options and shift swaps, and explaining to others that fairness doesn’t always mean the same treatment.",
    ],
    why: [
      "Shows empathy first.",
      "Finds a practical solution within the rules.",
      "Understands cultural obligations respectfully.",
    ],
  },
  "friendship-006": {
    answers: [
      "I’d thank her for trusting me, and listen without panicking or judging. But I’d be honest that I care about her too much to keep it secret if she’s at risk, and that I’d want us to get help together. I’d help her contact the school counsellor, her GP or 1737, and offer to go with her or sit with her while she calls. If she were in immediate danger, I’d call for help straight away.",
      "When keeping it could lead to someone being harmed. A promise matters, but someone’s safety matters more. I’d try to be upfront about that, so they don’t feel betrayed behind their back.",
    ],
    why: [
      "Puts safety ahead of the promise, kindly and honestly.",
      "Involves professional help with her, not against her.",
      "Knows what to do if there’s immediate danger.",
    ],
  },
  "ethics-005": {
    answers: [
      "I’d return the wallet with all the cash. I’d hand it in at the supermarket service desk or a police station, or drop it at the address if that felt safe. Even though I’m short on money, it isn’t mine, and the owner might really need it. I’d tell my friend: “Imagine if it was yours.”",
      "No. Honesty shouldn’t depend on getting caught. Who you are when no one is watching is who you really are, and in a job like vet work, people trust you when they’re not there to check.",
    ],
    why: [
      "Clear, principled decision.",
      "Acknowledges the temptation honestly.",
      "Links integrity to professional trust.",
    ],
  },
  "friendship-005": {
    answers: [
      "I wouldn’t let her drive, and I wouldn’t get in the car. I’d say: “I love you, but you’re not driving. Let’s sort another way.” I’d suggest she stays over, or we find a sober driver, a taxi, or call a parent. I’d take the keys if I could, and if the others still got in, I’d call someone to stop them. Getting in trouble with parents is much better than a crash.",
      "Make it about caring, not judging. Stay calm, offer a way out that saves face, and talk properly when everyone’s sober. Real friends usually come round once the moment has passed.",
    ],
    why: [
      "Safety comes first, and it’s firm.",
      "Offers real alternatives.",
      "Keeps the friendship in mind.",
    ],
  },
  "study-010": {
    answers: [
      "I’d say quietly but clearly: “It’s a mihi. It’s respectful, and it’s part of being here in Aotearoa. Give it a minute.” I wouldn’t make a scene. Afterwards, I’d tell the presenter I enjoyed their presentation, and check if they heard the comment.",
      "Te reo and tikanga are part of Aotearoa, and many vets will work with Māori farmers, iwi land trusts and communities. Understanding te ao Māori helps vets build trust, communicate better and give care that fits people’s values. It’s part of doing the science well here.",
    ],
    why: [
      "Challenges the comment without humiliating anyone.",
      "Supports the person affected.",
      "Connects bicultural practice to vet work.",
    ],
  },
  "ethics-012": {
    answers: [
      "I’d stop planting and listen. I’d apologise that we didn’t ask first, and support the teacher in following the hapū member’s guidance. I’d help explain to the other students why it matters, without blaming anyone. Then I’d ask if there’s a way to put things right and work together properly.",
      "Mana whenua have connections and responsibilities to the land that go back generations. Good intentions don’t replace asking. Consulting properly builds trust, avoids harm to places that are tapu, and often makes the project better, because local knowledge matters.",
    ],
    why: [
      "Stops and listens, rather than defending.",
      "Apologises and follows guidance.",
      "Understands Te Tiriti and kaitiakitanga in practice.",
    ],
  },
};
