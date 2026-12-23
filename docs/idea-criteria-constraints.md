# Idea, acceptance criteria and constraints

> Written on 2026-12-23 from the prototype approved the same day and from what was asked while it was being drawn. The
> decisions are in the [ADRs](adr/README.md).

## 1. The idea

**The problem.** A CV on paper is a list of products and dates. It does not show how a person thinks about a system,
which is what an architect is chosen for.

**Who it is for.** For those who choose whom to work with: they have a minute, often on a phone, and they compare. And
for engineers, who will look at how the page itself is made.

**What it becomes.** One page that can be read in a minute and explored for longer: the design of a system that can be
put to the test, the jobs, the projects, a home run as a small data center, the skills and the contacts.

**When it is done.** When all the criteria in section 2 are met.

## 2. Acceptance criteria

### Content

- **C1.** The first screen says who I am, what I do, where I work and how to reach me.
- **C2.** The page speaks of engineering and architecture first. The names of products come after, in the jobs and in
  the skills.
- **C3.** The main drawing has eight problems, all solved at work. The products it names belong to one system, except in
  an answer that comes from another job: there the list beside the drawing names the job.
- **C4.** The home is told by what each part does, without names of programs, versions or addresses. Its security is
  there, without details.
- **C5.** There are no email address and no phone number, on the page or in this repository.

### Use

- **U1.** The page opens in English, and one click leads to the Italian one, at the section being read.
- **U2.** It works from 320 px up, on light and dark screens, with no horizontal scrolling.
- **U3.** It can be read without JavaScript. For those who ask for less motion nothing moves, and every drawing is
  complete.
- **U4.** What the mouse can pick or drag, the keyboard or a single tap can too, and axe finds nothing wrong on the
  page.
- **U5.** The drawings move once when they come into view, and again when they are pointed at: nothing moves forever.
- **U6.** Every text can be read with letters twice as large, with more space between letters, words and lines, and in
  high contrast.
- **U7.** Each page gives search engines a title, a description, a profile and the address of its translation, made of
  what the page shows. Lighthouse gives it 100 for performance, accessibility, best practices and SEO, on a phone and on
  a computer.

### Engineering

- **E1.** No request leaves for another site, the font included. No cookies, no analytics.
- **E2.** The weight of each kind of file has a limit, and a build that goes over it fails.
- **E3.** What goes online is what the checks have seen, byte by byte.
- **E4.** A push to `main` reaches the site by itself, and an older version comes back with one command.

## 3. Constraints

- One maintainer, no money spent on services.
- The repository is public: only the project goes in it.
- The site is served by a machine of mine, whose network stays closed: GitHub does not enter it and knows no password of
  it. Which machine, and how it is reached, is not written here.
