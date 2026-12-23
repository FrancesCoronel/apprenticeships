// Free guides for people applying to apprenticeships, shown on /resources.
// Every link was checked in December 2026. Keep each one free to read; if a
// resource ever needs payment, say so in its description or drop it.

export interface Resource {
  title: string;
  // Who publishes it, shown beside the title
  source: string;
  href: string;
  description: string;
}

export interface ResourceGroup {
  id: string;
  title: string;
  intro: string;
  resources: Resource[];
}

export const resourceGroups: ResourceGroup[] = [
  {
    id: "find",
    title: "Find a program",
    intro: "Start here if you’re new to apprenticeships or looking beyond tech companies.",
    resources: [
      {
        title: "Jump start your career through apprenticeship",
        source: "Apprenticeship.gov",
        href: "https://www.apprenticeship.gov/career-seekers",
        description:
          "The US Department of Labor’s guide to Registered Apprenticeships, with a finder for open roles near you.",
      },
      {
        title: "Job search guide",
        source: "Latina Dev",
        href: "https://latina.dev/job-search",
        description: "A step-by-step guide from preparing to negotiating, with job boards and practice sites.",
      },
    ],
  },
  {
    id: "apply",
    title: "Apply",
    intro: "Most programs ask for a resume, and many for a short letter about why you want to join.",
    resources: [
      {
        title: "Writing a software engineer resume",
        source: "Tech Interview Handbook",
        href: "https://www.techinterviewhandbook.org/resume/",
        description: "How to lay out a one-page resume that applicant tracking systems can read.",
      },
      {
        title: "Listing your skills",
        source: "Latina Dev",
        href: "https://latina.dev/job-search/listing-skills",
        description: "How to list skills on your resume and profiles, with a sample list to copy.",
      },
      {
        title: "Cover letter templates",
        source: "Latina Dev",
        href: "https://latina.dev/job-search/cover-letters",
        description: "Templates for when you know someone at the company and when you don’t.",
      },
    ],
  },
  {
    id: "portfolio",
    title: "Show your work",
    intro: "Apprenticeships rarely ask for experience, so a few small projects go a long way.",
    resources: [
      {
        title: "Building your online presence",
        source: "Latina Dev",
        href: "https://latina.dev/job-search/online-presence",
        description: "What recruiters look for on your LinkedIn and GitHub profiles.",
      },
      {
        title: "Build your own developer portfolio website",
        source: "freeCodeCamp",
        href: "https://www.freecodecamp.org/news/how-to-build-a-developer-portfolio-website/",
        description: "A step-by-step tutorial for a portfolio site in HTML, CSS and JavaScript.",
      },
      {
        title: "5 steps to creating a UX design portfolio",
        source: "Nielsen Norman Group",
        href: "https://nngroup.com/articles/ux-design-portfolios/",
        description: "How to show your design process, not just finished screens.",
      },
    ],
  },
  {
    id: "interview",
    title: "Interview",
    intro: "Expect questions about how you learn and work with others as much as technical ones.",
    resources: [
      {
        title: "Interview checklist",
        source: "Latina Dev",
        href: "https://latina.dev/job-search/interview-checklist",
        description: "What to do the day before, the day of and the days after an interview.",
      },
      {
        title: "Behavioral interviews",
        source: "Tech Interview Handbook",
        href: "https://www.techinterviewhandbook.org/behavioral-interview/",
        description: "How to answer questions about past work using the STAR format.",
      },
      {
        title: "Hiring without whiteboards",
        source: "GitHub",
        href: "https://github.com/poteto/hiring-without-whiteboards",
        description: "Companies whose interviews use real work, like pairing or take-home projects, instead of puzzles.",
      },
    ],
  },
  {
    id: "offer",
    title: "Get an offer",
    intro: "Apprenticeships are paid jobs, so it’s fair to ask about pay.",
    resources: [
      {
        title: "Negotiating your salary",
        source: "Latina Dev",
        href: "https://latina.dev/job-search/negotiating-salary",
        description: "What to say when a recruiter asks about pay, and where to research salaries.",
      },
    ],
  },
];
