/**
 * Short explainers about the vet profession in Aotearoa New Zealand, for
 * interview questions like "What's a big issue facing vets?". Each one links
 * its sources. Facts change: the date says when they were last checked.
 */

export type Source = { label: string; url: string };

export type Explainer = {
  id: string;
  title: string;
  /** One-line summary. */
  summary: string;
  points: string[];
  /** How it might come up, and an angle for answering. */
  inInterview: string;
  sources: Source[];
};

/** When the facts below were last checked against their sources. */
export const PROFESSION_CHECKED = "2026-12-09";

export const EXPLAINERS: Explainer[] = [
  {
    id: "shortage",
    title: "The vet shortage",
    summary: "New Zealand doesn’t have enough vets, and rural areas feel it most.",
    points: [
      "Vets are on Immigration New Zealand’s Long Term Skill Shortage List, so the country relies on vets trained overseas.",
      "Rural and production-animal practices find it hardest to recruit and keep vets.",
      "The NZVA has said funded places for vet students are capped at just over 125 a year, which limits how many new vets graduate.",
      "Massey has reported that about half of New Zealand’s vet workforce works in rural practice.",
    ],
    inInterview:
      "Asked about issues facing the profession, this is a strong pick. Show you understand the effect on farmers, animal welfare and vets’ workloads, not just the numbers.",
    sources: [
      { label: "NZVA: the vet shortage in New Zealand", url: "https://nzva.org.nz/policy-advocacy/advocacy/vet-shortage-nz" },
    ],
  },
  {
    id: "bonding",
    title: "The rural vet bonding scheme",
    summary: "A government scheme that pays new vets to work in rural practice.",
    points: [
      "Run by the Ministry for Primary Industries (MPI) to help with rural vet shortages.",
      "Eligible Massey BVSc graduates who work mainly with production animals or working dogs in an eligible rural practice can receive $55,000 before tax over five years ($11,000 a year).",
      "You apply within 12 months of graduating and must be a New Zealand citizen or permanent resident. Check MPI’s page for the current rules.",
    ],
    inInterview:
      "If asked whether you’d work rurally, you can mention it, but lead with why the work appeals to you. Money alone isn’t a convincing reason.",
    sources: [
      {
        label: "MPI: Voluntary Bonding Scheme for veterinarians",
        url: "https://www.mpi.govt.nz/funding-rural-support/farming-funds-and-programmes/vet-bonding-scheme",
      },
    ],
  },
  {
    id: "amr",
    title: "Antibiotics and resistance",
    summary: "Using antibiotics carefully so they keep working, for animals and for people.",
    points: [
      "Every use of antibiotics gives resistant bacteria a chance to spread. Resistant infections can pass between animals, people and the environment.",
      "The NZVA has an aspirational goal that by 2030 New Zealand won’t need antibiotics to keep animals healthy, except in exceptional circumstances.",
      "In practice this means prevention (vaccination, hygiene, good husbandry), testing before treating, and explaining to clients when antibiotics won’t help.",
    ],
    inInterview:
      "A classic ethics scenario: a client or farmer wants antibiotics that aren’t needed. Show empathy for their worry, explain the wider risk in plain words, and offer what will actually help.",
    sources: [{ label: "NZVA: antimicrobial resistance", url: "https://nzva.org.nz/clinical-resources/general/amr" }],
  },
  {
    id: "welfare-law",
    title: "Animal welfare law",
    summary: "The Animal Welfare Act 1999 and codes of welfare set the rules for how animals are treated.",
    points: [
      "The Animal Welfare Act 1999 says owners and people in charge of animals must meet their physical, health and behavioural needs.",
      "Codes of welfare set minimum standards and recommended best practice for different animals and situations.",
      "MPI and the SPCA enforce the law. Vets often see welfare problems first and play a big part in raising them.",
    ],
    inInterview:
      "For a neglect scenario, show you’d gather facts, talk to the owner where safe, involve a senior colleague, and know that MPI or the SPCA can be contacted.",
    sources: [
      { label: "MPI: codes of welfare", url: "https://www.mpi.govt.nz/animals/animal-welfare/codes-of-welfare/" },
      { label: "Animal Welfare Act 1999", url: "https://www.legislation.govt.nz/act/public/1999/142/en/latest/" },
    ],
  },
  {
    id: "code",
    title: "The Code of Professional Conduct",
    summary: "The standards every registered vet in New Zealand must meet.",
    points: [
      "The Veterinary Council of New Zealand (VCNZ) registers vets and sets the Code of Professional Conduct.",
      "The Code is built around a set of principles, such as animal welfare, honesty, informed consent and looking after your own competence.",
      "Its minimum standards are set under the Veterinarians Act 2005, and the Code is used when complaints about vets are assessed.",
    ],
    inInterview:
      "Useful in ethics scenarios about a colleague’s mistake or honesty with clients. You don’t need to quote it: show that vets are held to clear standards and that speaking up is part of the job.",
    sources: [
      { label: "VCNZ: Code of Professional Conduct", url: "https://hub.vetcouncil.org.nz/code-of-professional-conduct" },
      { label: "Veterinarians Act 2005", url: "https://www.legislation.govt.nz/act/public/2005/126/en/latest/" },
    ],
  },
  {
    id: "te-ao-maori",
    title: "Te ao Māori and the profession",
    summary: "The profession has committed to becoming more inclusive and culturally safe.",
    points: [
      "The NZVA adopted the name Te Pae Kīrehe in 2023.",
      "The NZVA, VCNZ and Massey have made a joint statement committing to an inclusive, culturally safe profession.",
      "Massey’s VetMAP is a pathway into the BVSc for Māori and Pacific students.",
      "Many farms are run by Māori trusts and incorporations, and values like kaitiakitanga (guardianship) can shape how clients think about animals and land.",
    ],
    inInterview:
      "Show openness to learning and respect, rather than reciting facts. Saying you’d ask, listen and build relationships is stronger than claiming to know what’s right.",
    sources: [
      { label: "NZVA: Te Pae Kīrehe and te ao Māori", url: "https://nzva.org.nz/about-us/maori" },
      { label: "Massey: VetMAP", url: "https://www.massey.ac.nz/vetmap" },
    ],
  },
  {
    id: "wellbeing",
    title: "Vet wellbeing",
    summary: "Vet work is rewarding and also hard on mental health. The profession takes this seriously.",
    points: [
      "Burnout is a known problem: long hours, being on call, euthanasia, cost conversations and difficult clients all add up.",
      "The NZVA and VCNZ fund free, confidential counselling for vets in New Zealand.",
      "Good teams, sensible boundaries and asking for help early make a real difference.",
    ],
    inInterview:
      "Questions about stress or burnout are common. Name the pressures honestly, then say concretely how you look after yourself and how you’d notice and support a struggling colleague.",
    sources: [{ label: "NZVA: wellbeing support", url: "https://nzva.org.nz/non-clinical-resources/wellbeing/help" }],
  },
  {
    id: "one-health",
    title: "One Health and zoonoses",
    summary: "Animal health, human health and the environment are linked. Vets work at that join.",
    points: [
      "Zoonoses are diseases that pass between animals and people.",
      "Leptospirosis is an important one in New Zealand. Livestock are the main source, and meat workers and farmers are most at risk. Vets are exposed too.",
      "Vaccinating animals, wearing protective gear and controlling pests like rats all reduce the risk.",
    ],
    inInterview:
      "A good way to show you see the vet’s role as public health too, not just individual animals. It links neatly to antibiotic resistance.",
    sources: [
      { label: "Research on leptospirosis in New Zealand (2022, PubMed Central)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9506980" },
      { label: "NZVA: antimicrobial resistance", url: "https://nzva.org.nz/clinical-resources/general/amr" },
    ],
  },
];
