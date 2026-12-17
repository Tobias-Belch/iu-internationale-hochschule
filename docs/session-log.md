# IU Programme Page Challenge | Session log

17 December 2026 · UTC · Candidate and Codex

The first session covers research and requirements. The second covers page quality, student journeys and the BWL prototypes. A separate agent read the challenge brief to identify quality requirements.

The sessions span about six hours from the first request to the second export request. This includes waits and review time. It does not measure active work.

## Review guide

| UTC | Decision | Result |
| --- | --- | --- |
| 08:08 | The candidate separated required work from optional work. | [Requirements](requirements.md) |
| 08:14 | The candidate requested review before issue closure or merge. Codex reopened the first research ticket. | [Journey research](research/journey.md) and [design research](research/design.md) |
| 08:35 | The candidate excluded production operations from the submission and presentation. | [Revised role research](research/role.md) |
| 08:46 | The candidate required both study formats on at least one page. | [Page requirements](requirements.md#required-by-our-design-decisions) |
| 09:04 | Codex incorporated two inline review comments about runnable scripts and source links. | [Review requirements](requirements.md#required-by-our-review-process) |
| 09:22 | The candidate made critical accessibility failures blocking errors. | [Page validation](requirements.md#required-accessibility-validation) |
| 09:27 | The candidate requested a pull request for each issue result. | [Review workflow](agents/issue-tracker.md#issue-review-and-delivery) |
| 10:24 | A journey can succeed when a visitor applies for a different programme. | [Evaluation plan](student-journey.md#required-evaluation-plan-medium-effort) |
| 10:33 | Section links and editable defaults replaced global preferences. | [Student journeys](student-journey.md) |
| 12:15 | The candidate requested a combined programme section and direct application links. | [Prototype](prototypes/bwl/index.html) |
| 12:58 | The candidate moved the combined section after the format cards in A. | [Walkthrough](prototypes/bwl/README.md) |
| 13:53 | The candidate approved both prototypes and left the timing of the application prompt in A open for review. | [Layout comparison](prototypes/bwl/review.html) |

## Conversation

Each transcript includes candidate messages, Codex replies and progress updates through its export request. The sessions overlap because the first export request came after the second session began. Messages stay in their original sessions so each reply follows its context.

The transcripts exclude tool traces, internal instructions, separate agent sessions and environment metadata. Repository references replace local paths and account URLs. Earlier proposals remain visible so readers can follow the revisions.

## Research and requirements

### 07:56:03 · Candidate

$wayfinder  I am given a challenge for my application process at IU. As preparation, I need to:

1. Clarify the requirements of the challenge.
2. Check the job description and company profile for additional, unmentioned focus points and requirements, that might impact my process or deliverable.
3. Prepare this workspace with the relevant domain terms and potentially extend the AGENTS.MD with conventions, relevant for this challenge.

### 07:56:05 · Codex update

I’ll use Wayfinder with the grilling and domain-modeling skills to review the workspace and pin down what preparation needs to cover.

### 07:56:10 · Codex update

I found the challenge PDF, role description, company profile, and focus notes. I’ll use the PDF skill to compare IU’s brief with the other materials.

### 07:56:28 · Codex

I reviewed the [challenge brief](assets/IU-Programme-Page-Challenge.pdf), [company profile](1-company.md), [job description](2-lead-product-engineer.md), and [existing focus points](3-challenge-focus-points.md).

My initial assessment is that IU is evaluating three things simultaneously.

| Dimension | What you need to demonstrate |
|---|---|
| Product engineering | Understand prospective students, their decisions, and how to measure success. |
| Technical leadership | Design a trustworthy, reproducible pipeline and explain architectural trade-offs. |
| AI-assisted development | Demonstrate how you delegate, review, correct, and take responsibility for AI-generated work. |

The job description adds particular weight to stakeholder management, incremental migration, engineering leadership, and independent prioritization. These are potential evaluation criteria beyond the explicit deliverables.

##### First round — defining our destination

Before creating the Wayfinder map, I want to settle four decisions with you.

###### Q1. Where does preparation end?

I recommend that we finish preparation with:

- A clarified requirements specification with acceptance criteria.
- A distinction between explicit requirements, inferred expectations, and optional opportunities.
- A prioritized set of questions to ask IU.
- A domain glossary and challenge-specific agent conventions.
- An agreed scope and evaluation strategy.

We leave architecture selection, prototyping, and implementation for a subsequent effort.

Do you agree?

###### Q2. How ambitious should the submission be?

I recommend aiming for a production-minded demonstration within a deliberately limited scope. Every major decision should be defensible in a technical interview, while production infrastructure and unnecessary features stay outside the implementation.

Do you agree?

###### Q3. How should we handle ambiguity?

IU explicitly welcomes questions and considers asking good questions part of the job.

I recommend distinguishing between questions that warrant contacting IU, decisions you should make independently as the prospective lead, and assumptions that we can validate through research.

Do you agree?

###### Q4. Should our preparation process itself become interview evidence?

I recommend treating this session as part of the challenge. We can document decisions, time spent, agent involvement, rejected recommendations, and corrections from the beginning. We can also establish conventions for keeping sensitive information out of the submission.

Do you agree?

You can answer **yes to all** or adjust individual recommendations. Once we settle the destination, we'll explore the outstanding decisions and chart the GitHub map.

### 08:02:57 · Candidate

yes to all, with one addition: IU said design isn't as important as delivering a working anddefendable pipeline. However: The pages should work well on multiple device types and be accessible. We need a solution, that will produce accessible and responsive pages, consistently from the beginning. Additionally, when choosing the right tools, providing a consistent design is relatively cheap.

### 08:03:13 · Codex

Agreed. We'll treat accessibility, responsiveness, and visual consistency as properties of the pipeline's output from the beginning.

A reusable design system could make all three relatively inexpensive while demonstrating engineering judgment. IU's preference for a defensible pipeline still determines where we invest our time.

##### Second round — defining the preparation scope

###### Q1. Accessibility

I recommend targeting WCAG 2.2 Level AA, with automated accessibility tests and manual verification of keyboard navigation, focus behavior, screen reader usability, and zoom.

This is our proposed quality standard, separate from IU's explicit requirements.

Do you agree?

###### Q2. Responsive design

I recommend a mobile-first approach that supports phones, tablets, and desktops, including intermediate viewport sizes. We should establish repeatable tests across all five generated pages.

Do you agree?

###### Q3. Visual identity

I recommend researching IU's existing visual identity and design conventions, then establishing a small, reusable design system that feels native to IU. We can depart from the existing layout where it improves the student experience.

Do you agree?

###### Q4. Student journey

I recommend investigating the complete prospective student journey, including acquisition channels, decision-making, conversion, and subsequent enrollment steps. Implementation remains limited to the requested programme pages.

Do you agree?

###### Q5. Content integrity

I recommend treating factual accuracy, source traceability, content freshness, and image usage rights as first-class requirements. We should establish how the pipeline handles missing, conflicting, or outdated information.

Do you agree?

###### Q6. Personalisation

I recommend investigating personalisation from the perspective of student needs, available signals, privacy, transparency, and measurable usefulness. We should defer choosing a specific personalisation mechanism until we understand those factors.

Do you agree?

###### Q7. Additional engineering quality criteria

Given the Funnel Engineering role, I recommend investigating the following areas as potential evaluation criteria:

- Search engine optimization and discoverability.
- Performance and Core Web Vitals.
- Analytics and experimentation.
- Maintainability and extensibility.
- Reproducibility and automated testing.
- Incremental migration and rollback.
- AI operating costs and reliability.

We'll distinguish what needs implementation from what deserves discussion during the presentation.

Do you agree?

###### Q8. Workspace conventions

I recommend establishing a small set of persistent documents.

| File | Purpose |
|---|---|
| `AGENTS.md` | Working conventions and quality expectations for every agent. |
| `GLOSSARY.md` | Shared business and domain terminology. |
| `docs/adr/` | Significant architectural decisions and their rationale. |
| `docs/agents/` | Detailed instructions for recurring engineering and review activities. |
| GitHub Issues | Requirements, specifications, research findings, and Wayfinder decisions. |
| Session log | Evidence of how we worked, reviewed outputs, and made decisions. |

Do you agree?

###### Q9. Time investment

IU explicitly leaves the time investment open. I recommend tracking actual effort from the beginning and establishing a provisional implementation budget after preparation, once we understand the scope.

Do you agree, or do you already have a deadline or time budget in mind?

### 08:08:39 · Candidate

I agree to all of these. However, we should split goals and requirements into two categories: required and nice-to-have. Reason: When deciding on scope and time budget, we might have to cut some. Example: When it comes to accessibility, a required goal could be to use an established accessibility solution (e.g. a component library) and a nice-to have could be providing a full test suite that proves the accessibility goals have been met.

### 08:08:42 · Codex update

I’ll use “required” and “nice-to-have” throughout the map and record where each item came from. That will keep IU’s instructions distinct from the quality standards we choose.

### 08:10:17 · Codex update

The repository is public, so I’ve kept the map focused on the challenge and left out personal application details. The map separates basic accessibility checks from optional broader testing.

### 08:14:15 · Codex update

The journey research found conflicting campus information for Wirtschaftspsychologie. That gives us a concrete case for deciding what the pipeline must do when IU’s own sources disagree.

### 08:14:40 · Candidate

Before results are merged and gh issues are closed, I want to review the results.

### 08:14:47 · Codex update

The journey research ticket was already closed. I’ll reopen it, check the other tickets, and record your review requirement on the map. Nothing has been merged.

### 08:15:20 · Codex

I’ve recorded your review requirement in the Wayfinder map (issue #1).

From now on, I'll present findings for your review and wait for explicit approval before closing issues or merging changes.

All nine issues are open again. Nothing has been merged into `main`.

Three research drafts are available for review:

- [Student journey and programme facts](research/journey.md)
- [Design and accessibility patterns](research/design.md) (local draft)
- [Funnel Engineering leadership expectations](research/role.md)

We'll review each individually before accepting its conclusions.

### 08:16:08 · Candidate

Please open pull requests for every result

### 08:16:10 · Codex update

I’ll check the three research branches, commit the local design draft, and open a review PR for each result. I’ll keep the issues open and leave all changes unmerged.

### 08:16:15 · Codex update

I’ll use the PR skill to summarize the evidence and review questions in each draft. I’ll link the research tickets without adding automatic closing instructions.

### 08:17:09 · Codex

Opened three draft pull requests for your review.

| Pull request | Commit |
|---|---|
| Student journey and programme facts (PR #10) | `6266bd8` |
| Responsive design and accessibility (PR #11) | `0643882` |
| Funnel Engineering leadership expectations (PR #12) | `2f33e89` |

All three PRs are open, all nine issues remain open, and `main` is unchanged.

I'll wait for your review before proceeding with any merge or issue closure.

### 08:17:25 · Candidate

How do 9 issues map to 3 PRs?

### 08:17:34 · Codex

The nine issues consist of one planning map, three research tickets, and five pending decision tickets. Only the research tickets have produced results so far.

| GitHub issue | Pull request |
|---|---|
| Prepare the IU Programme Page Challenge (issue #1) | Planning map |
| Trace the student journey and programme facts (issue #2) | PR #10 |
| Identify reusable IU design and accessibility patterns (issue #3) | PR #11 |
| Assess expectations for the Funnel Engineering lead (issue #4) | PR #12 |
| Set the requirements and questions for IU (issue #5) | Pending |
| Define the minimum quality of every generated page (issue #6) | Pending |
| Choose the student decision and measure success (issue #7) | Pending |
| Agree on domain terms and agent conventions (issue #8) | Pending |
| Set the time budget and submission scope (issue #9) | Pending |

The five pending tickets depend on research findings and subsequent decisions we'll make together.

Each future result that changes repository files will receive its own pull request for your review.

### 08:24:32 · Candidate

I reviewed PR #10. Please merged it and close the related issue.

### 08:24:38 · Codex update

I’ll check the reviewed branch, merge the student journey PR, then close its research ticket and update the Wayfinder map.

### 08:29:59 · Codex

Merged Student journey and programme facts (PR #10) into `main` and closed the related issue (issue #2).

Updated the Wayfinder map (issue #1) with the approved findings.

The other two PRs remain open for your review.

### 08:30:01 · Candidate

I reviewed PR #11. Please merged it and close the related issue.

### 08:30:03 · Codex update

I’ll verify that the design PR still matches the reviewed commit, then merge it, close the related issue, and update the Wayfinder map.

### 08:30:57 · Codex

Merged Responsive design and accessibility (PR #11) into `main`, closed the related issue (issue #3), and updated the Wayfinder map (issue #1).

The final research PR, Funnel Engineering leadership expectations (PR #12), remains open for your review.

### 08:35:05 · Candidate

For PR 12, I left a comment (PR #12, review comment 7800147144) which I want addressed, before the PR gets merged.

### 08:35:07 · Codex update

I’ll read your comment and the current PR, then update the branch and leave it open for review.

### 08:35:29 · Codex update

I’ll keep the findings and mark all five production proposals as out of scope. I’ll also remove the fallback demo recommendation, which suggests extra work even when time is short.

### 08:35:49 · Codex

Addressed your comment on PR #12.

- Preserved the research findings.
- Explicitly marked all five production proposals as out of scope for both the submission and presentation.
- Removed the recommendation to demonstrate additional production capabilities.
- Updated the PR description accordingly.

Commit `f94e419` — `docs(research): exclude production proposals from the challenge`

The PR and related issue remain open for your review.

### 08:36:23 · Candidate

please merge and close the issue

### 08:36:25 · Codex update

I’ll verify the revised commit, merge PR #12, and close its research ticket. I’ll also record the scope decision on the Wayfinder map.

### 08:36:51 · Codex

Merged PR #12 into `main` and closed the related issue (issue #4).

The Wayfinder map (issue #1) now records all five production proposals as out of scope.

All three research tickets are complete. The next decision is Set the requirements and questions for IU (issue #5).

### 08:37:28 · Candidate

let's go

### 08:37:31 · Codex update

I’ll use Wayfinder, grilling, and domain-modeling to start the requirements ticket. I’ll compare the brief with the approved research and bring you the decisions that could change the submission.

### 08:38:09 · Codex

I’ve claimed Set the requirements and questions for IU (issue #5). All prerequisite research is complete.

The goal of this round is to distinguish explicit requirements, decisions we can make independently, and questions worth asking IU before implementation.

##### 1. Requirements we already know

These come directly from the [challenge brief](assets/IU-Programme-Page-Challenge.pdf).

| Requirement | Priority |
|---|---|
| Working, reproducible pipeline | Required |
| Five generated programme pages with text and images | Required |
| Public IU programme pages as sources | Required |
| Traceability of every factual claim | Required |
| Plain German and informal Du | Required |
| One clear next step per page | Required |
| Journey diagram | Required |
| Reasoned personalisation on at least one programme | Required |
| Public data only, no real personal data | Required |
| Short README with execution instructions | Required |
| Agent transcripts or session logs | Required |
| Presentation covering reasoning, architecture, process and trade-offs | Required |
| Approximate time spent | Required |

IU explicitly leaves the technology stack, page structure and time investment open.

##### 2. Decisions we need to make

###### Q1. Programme and study format coverage

Our research revealed an important distinction between a programme (*Studiengang*) and a study format (*Studienmodell*).

| Programme | Fernstudium | Duales Studium |
|---|---|---|
| Soziale Arbeit | Yes | Yes |
| Psychologie | Yes | No |
| Betriebswirtschaftslehre | Yes | Yes |
| Gesundheitsmanagement | Yes | Yes |
| Wirtschaftspsychologie | Yes | Yes |

This gives us five programmes but nine programme and study format combinations.

I recommend generating five programme pages that cover all applicable study formats. This preserves the visitor's ability to compare options without expanding the deliverable to nine pages.

I would also ask IU to confirm this interpretation because it affects the entire content model.

Do you agree?

###### Q2. What constitutes a pipeline?

The brief leaves considerable room for interpretation. We could manually prepare structured data and generate pages from it, or automate everything from source acquisition to publication.

I recommend the following boundary.

| Capability | Priority |
|---|---|
| Acquire content from public IU sources programmatically | Required |
| Transform source material into structured programme data | Required |
| Generate pages from structured data | Required |
| Validate generated output | Required |
| Reproduce output from saved source material | Required |
| Refresh source material on demand | Required |
| Scheduled updates | Nice-to-have |
| Incremental regeneration | Nice-to-have |
| Automatic detection of source structure changes | Nice-to-have |

This demonstrates the complete production process while keeping it executable locally.

Do you agree?

###### Q3. How much AI belongs in the pipeline?

The challenge encourages agent-assisted work but does not explicitly require AI inside the resulting pipeline.

I recommend separating AI-assisted development from AI-assisted content generation.

| Capability | Priority |
|---|---|
| Use agents during development | Required |
| Document delegation, verification and corrections | Required |
| Generate pages without requiring paid AI credentials | Required |
| Use AI for content extraction or transformation where beneficial | Nice-to-have |
| Use AI for image generation | Nice-to-have |
| Generate personalised content at runtime using AI | Nice-to-have |

We can decide later whether AI adds sufficient value to justify its inclusion in the pipeline.

Do you agree?

###### Q4. How should we handle incomplete or contradictory information?

The Wirtschaftspsychologie page provides a real example. Its study format card advertises physical locations, while its FAQ refers exclusively to the virtual campus.

I recommend establishing a conservative publication policy.

- Never invent missing information.
- Never silently resolve conflicting claims.
- Omit unsupported, nonessential claims.
- Prevent generation of a page when essential information cannot be established.
- Produce an actionable validation report.

I would treat all five as required and handle this independently without asking IU.

Do you agree?

###### Q5. What does traceability mean?

IU requires every claim to be traceable, but does not prescribe how visitors or reviewers access that evidence.

I recommend the following.

| Capability | Priority |
|---|---|
| Associate factual claims with their exact source | Required |
| Preserve the supporting source excerpt or equivalent evidence | Required |
| Record when the source was retrieved | Required |
| Trace generated claims back to source material during the presentation | Required |
| Provide a dedicated visual interface for inspecting provenance | Nice-to-have |
| Display citations directly on student-facing pages | Nice-to-have |

Do you agree?

###### Q6. How should we source images?

Public availability does not establish permission to redistribute an image. This matters because our repository is public.

I recommend using original or appropriately licensed images, documenting their origin and usage rights, and ensuring they accurately represent the programme.

We can ask IU whether they provide approved assets or permit reuse of their existing imagery. In the absence of confirmation, we proceed independently.

Do you agree?

###### Q7. What level of personalisation is sufficient?

I recommend demonstrating a neutral default experience and at least two distinct visitor scenarios on one programme.

| Capability | Priority |
|---|---|
| Neutral default experience | Required |
| Two distinct personalised experiences | Required |
| Explicit, voluntary visitor preferences | Required |
| Ability to change or reset preferences | Required |
| Explanation of why the experience changes | Required |
| Personalisation across all five programmes | Nice-to-have |
| Persistent preferences across visits | Nice-to-have |

This gives us a meaningful demonstration without requiring tracking infrastructure or real personal data.

Do you agree?

###### Q8. What should the primary action accomplish?

IU requires one clear next step per page. It does not require us to implement the subsequent funnel.

I recommend linking to an existing, relevant IU destination, such as a study format detail page, brochure request or consultation page. We should verify the destination but avoid submitting forms or collecting personal data ourselves.

The exact action belongs to our subsequent student journey decision.

Do you agree?

###### Q9. How much should we ask IU?

I recommend keeping our communication with IU deliberately short. Asking good questions should demonstrate ownership and judgment.

Based on the current research, I see two worthwhile questions.

1. Does IU expect each programme page to cover all available study formats, or is focusing on a single study format acceptable?
2. Are existing IU images and brand assets available for use in the challenge, particularly if the submitted repository is public?

I would take ownership of the remaining decisions and document our assumptions.

Do you agree, or is there anything else you would specifically like to clarify with IU?

---

You can accept all nine recommendations together or challenge individual ones. Once we settle these, we'll examine any remaining ambiguities before preparing the requirements specification for your review.

### 08:46:46 · Candidate

This looks pretty good. What we are missing is the UI design of the generated pages. Will we discuss this at a later time, or should we clarify potential reauirements now? On top of that I definitely want one programm page at least, to cover both study formats. A nice-to have would be to do it for all 5.

### 08:47:05 · Codex

We should clarify UI design requirements now and make concrete design decisions later.

The distinction matters because our requirements will influence technology selection, component architecture, content modelling, and testing. We want to establish those constraints before committing to a solution.

##### 1. Revised study format requirements

I'll adjust Q1 to reflect your preference.

| Requirement | Priority |
|---|---|
| Generate five programme pages | Required |
| Cover at least one applicable study format per programme | Required |
| Cover both study formats on at least one programme page | Required |
| Cover every available study format across all five programmes | Nice-to-have |
| Support multiple study formats in the underlying content model | Required |

Psychologie currently offers only Fernstudium, so complete coverage means nine programme and study format combinations.

I also recommend using the programme that supports both formats for our personalisation demonstration. This gives us a natural decision scenario and reduces implementation effort.

##### 2. UI design requirements

I would establish the following requirements now.

###### Q10. Visual quality and consistency

I recommend aiming for a professional, cohesive experience that could plausibly belong to IU.

| Requirement | Priority |
|---|---|
| Shared design system across all five pages | Required |
| Consistent typography, colours, spacing and component behaviour | Required |
| Recognisable alignment with IU's visual identity | Required |
| Reusable, accessible component library or equivalent | Required |
| Exact reproduction of IU's existing design | Nice-to-have |
| Custom illustrations and decorative elements | Nice-to-have |
| Animations and micro-interactions | Nice-to-have |

Do you agree?

###### Q11. Responsive design

I recommend a mobile-first approach with the following acceptance criteria.

| Requirement | Priority |
|---|---|
| Functional layouts on mobile, tablet and desktop | Required |
| No unintended horizontal scrolling at 320 CSS pixels | Required |
| Responsive images | Required |
| Touch-friendly interactive elements | Required |
| Readable content without zooming | Required |
| Automated responsive layout tests | Nice-to-have |
| Visual regression tests across multiple viewport sizes | Nice-to-have |

Do you agree?

###### Q12. Accessibility

I recommend WCAG 2.2 AA as our design target, supported by established accessible components.

| Requirement | Priority |
|---|---|
| Semantic HTML and meaningful heading hierarchy | Required |
| Keyboard-accessible interactions | Required |
| Visible focus indicators | Required |
| Sufficient colour contrast | Required |
| Appropriate alternative text for images | Required |
| Accessible personalisation controls | Required |
| Basic manual accessibility verification | Required |
| Automated accessibility testing | Nice-to-have |
| Comprehensive accessibility audit | Nice-to-have |

We should avoid claiming WCAG conformance without sufficient evidence.

Do you agree?

###### Q13. Information architecture

IU explicitly allows us to depart from the current page structure. I recommend designing around the decisions prospective students need to make.

| Requirement | Priority |
|---|---|
| Clear programme identity and degree | Required |
| Programme overview | Required |
| Study format and duration | Required |
| Career prospects and relevant limitations | Required |
| Clear primary action | Required |
| Direct comparison when multiple study formats are available | Required |
| Admission requirements | Nice-to-have |
| Tuition fees and financing | Nice-to-have |
| Detailed curriculum | Nice-to-have |
| Frequently asked questions | Nice-to-have |
| Testimonials | Nice-to-have |

Do you agree with this minimum content scope?

###### Q14. Design flexibility and content resilience

This is particularly relevant to a generation pipeline. A design that works for one carefully prepared page can break when another programme supplies different content.

I recommend requiring that generated layouts accommodate:

- Short and long programme names.
- Different numbers of available study formats.
- Variable text lengths.
- Different image aspect ratios.
- Missing optional content.
- Personalised content variations.

No programme-specific CSS corrections or manual layout adjustments after generation should be necessary.

Do you agree?

###### Q15. Design process

I recommend introducing a dedicated Wayfinder design decision after we establish the requirements, covering:

1. Analysis of IU's visual identity.
2. Information architecture and content hierarchy.
3. Design system and component strategy.
4. Mobile and desktop prototypes.
5. Personalisation interactions and states.
6. Visual review before implementation.

This would become a separate prototype ticket with its own reviewable result. We would defer choosing frameworks and component libraries until we understand the design requirements.

Do you agree?

##### 3. Impact on our existing Wayfinder map

I propose the following sequence.

| Decision | Status |
|---|---|
| Research | Complete |
| Requirements and questions for IU | In progress |
| Minimum generated page quality | Pending |
| Student journey and personalisation | Pending |
| UI design and interaction prototype | New proposed ticket |
| Domain terms and agent conventions | Pending |
| Time budget and submission scope | Pending |

One final strategic consideration: I would favour a distinctive, restrained IU-aligned design over pixel-perfect reproduction. That gives us room to demonstrate product thinking while keeping the design effort proportionate to the challenge.

### 08:50:47 · Candidate

Yes, agreed

### 08:50:49 · Codex update

I’ll turn the agreed UI and study format requirements into a draft specification and add the prototype decision to the map. I’ll flag the earlier recommendations that still need your confirmation.

### 08:51:18 · Codex update

The draft now separates IU’s requirements, our agreed design decisions, and the proposed safeguards. I’ll use the PR skill to prepare it for review and update the map so the prototype follows the quality and journey decisions.

### 08:54:27 · Codex

Opened PR #13 — Programme page requirements and questions for IU for your review.

The specification includes:

- Required and nice-to-have priorities.
- Acceptance criteria and relative effort estimates.
- Accessibility, responsiveness and visual consistency.
- Both study formats on at least one programme page.
- Proposed technical safeguards and questions for IU.

I also created the UI design and interaction prototype ticket (issue #14) and updated the Wayfinder map (issue #1) with its dependencies.

The PR and requirements issue remain open. No implementation has started.

### 09:03:39 · Candidate

If left 2 inline comments in PR 13. Please update the result accordingly. Then merge and close the issue.

### 09:03:42 · Codex update

I’ll read both inline comments, update the specification, and verify the changes before merging the PR and closing the requirements ticket.

### 09:04:25 · Candidate

try again

### 09:04:28 · Codex update

I’ll retry the GitHub review query and check both the inline threads and the PR discussion.

### 09:04:40 · Codex update

I found both comments. I’ll require runnable scripts for setup, generation, and validation, plus source links wherever facts appear. For formats that can’t carry clickable links, I’ll require a visible URL or a keyed source list.

### 09:05:17 · Codex

Addressed both inline comments in PR #13.

- Reviewers must be able to run scripts for setup, generation and validation without manual intermediate steps.
- Every factual reference must have a source link, including documents, code, tests, structured data, generated pages, diagrams and presentations.

Commit `d5fab66` — `docs: require runnable review scripts and linked sources`

Merged the PR, closed the requirements issue (issue #5), updated the Wayfinder map and synchronized local `main`.

The next decision is Define the minimum quality of every generated page (issue #6).

### 09:18:05 · Candidate

Please export this conversation, as required for the challenge

## Page quality, student journeys and BWL prototypes

### 09:06:04 · Candidate

Let's continue with the next open issue

### 09:06:05 · Codex update

I’ll check the repository’s issue rules and open issues to see which one comes next.

### 09:06:16 · Codex update

Issues #6 and #7 are unblocked. I’ll check their order on the project map and use the grilling and domain-modeling skills to work through the first decision. I’ll leave the issue open for review.

### 09:10:00 · Codex update

The map puts #6 first. The requirements already cover source links, image rights, responsive layouts and accessibility. I’ll focus the review on what blocks a page and how much testing each variant needs.

### 09:10:15 · Codex

I’ve picked up Define the minimum quality of every generated page (issue #6), the next unblocked issue.

The existing requirements give us a baseline. Four decisions remain for the first round.

##### 1. When must generation fail?

I recommend blocking an affected page when essential evidence is missing or contradictory. Omit unsupported optional claims, record the reason and continue generating unaffected pages. The submission passes only when all five pages pass.

Do you agree?

##### 2. What must every image demonstrate?

I recommend requiring programme relevance, documented usage rights, appropriate alternative text and responsive sizing. Reject misleading imagery, including images that imply an unverified campus or facility.

Do you agree?

##### 3. What quality checks must run automatically?

I recommend making these checks required from the first generation.

- Required content and source coverage.
- Valid links and image references.
- Exactly one primary next step.
- Automated accessibility checks.
- Layout overflow at mobile, tablet and desktop widths.

Keep screenshot regression testing and extensive browser coverage optional. This raises the minimum automation requirement compared with our existing specification.

Do you agree?

##### 4. How much manual review is necessary?

I recommend reviewing every page and personalised variant for factual accuracy, natural German, visual consistency and the clarity of its next step. Test keyboard navigation, focus, text resizing and screen reader access for every distinct interaction pattern.

Record the results without claiming full WCAG 2.2 AA conformance.

Do you agree?

You can answer all four together or challenge individual recommendations. The issue stays open until you approve the outcome.

### 09:16:28 · Candidate

Yes, but: It would be nice-to-have to have automatic tests cover keyboard navigation and screen reader integration. On top of that, maybe we can use a linter or something similar to ensure the correct usage of semantic HTML with the necessary attributes to support these accessibility features.

### 09:16:31 · Codex update

I’ll keep automated keyboard and screen reader tests optional and check how semantic HTML linting fits the required review scripts.

### 09:16:39 · Codex

I agree. A semantic HTML linter fits naturally into the required validation script.

I propose the following split.

| Accessibility check | Priority |
|---|---|
| Automated semantic HTML validation | Required |
| Automated accessibility checks | Required |
| Manual keyboard navigation testing | Required |
| Manual screen reader testing | Required |
| Automated keyboard navigation testing | Nice-to-have |
| Automated screen reader integration testing | Nice-to-have |
| Visual regression testing | Nice-to-have |

##### Semantic HTML validation

The linter must detect issues such as:

- Missing accessible names and form labels.
- Missing image alternative attributes.
- Invalid element nesting.
- Incorrect or unsupported ARIA attributes.
- Interactive elements without appropriate semantics.
- Missing document language declarations.

Run these checks against the generated HTML for every page and variant. Fail validation on rule violations.

We can choose the specific tooling once we select the technology stack.

##### One remaining decision

Do we require native HTML elements whenever they provide the necessary functionality, with custom accessible components permitted only when native elements cannot meet the interaction requirements?

I recommend yes. This reduces implementation complexity and gives us a stronger accessibility baseline from the first generation.

### 09:22:00 · Candidate

Yes, also:
- Promote critical accessibility rules to "error": Treat missing alt attributes on `<img>`, unlabeled form inputs (`<label>` / accessible names), invalid ARIA roles/properties, and missing `<html lang="...">` as hard errors rather than silent warnings.
- Favor native elements over custom `<div>`/`<span>` hacks: Enforce rules that discourage attaching click/key handlers to non-interactive elements (no-static-element-interactions, click-events-have-key-events) and encourage native semantic elements (`<button>`, `<nav>`, `<main>`, `<label>`).
- Add custom rules for team conventions: Linters excel at project-specific standards—such as requiring a single `<main>` landmark per page, disallowing skipped heading jumps where applicable, or banning unapproved custom wrapper components when a native semantic element exists.
- Rendered DOM & axe-core checks: Run automated accessibility checks against rendered pages or component stories/tests to catch issues introduced at runtime, dynamic state changes, or contrast problems.

### 09:22:02 · Codex update

I’ll update the draft requirements to separate source linting from axe-core checks on rendered pages, then review the diff and commit it locally for review.

### 09:22:27 · Codex update

The shared workspace switched to a transcript branch while I was editing. I’ll use a separate Git worktree to commit the requirements on `docs/page-quality` and keep the transcript commit separate.

### 09:24:46 · Codex

Updated the [draft requirements](requirements.md) with all four additions.

Required from the first generation:

- Critical accessibility violations fail validation.
- Native semantic elements take precedence over custom controls.
- Project-specific lint rules enforce landmark and heading conventions.
- axe-core runs against rendered pages and dynamic states.

Automated keyboard navigation and screen reader integration tests remain nice-to-have. Manual testing remains required.

The documentation passed whitespace and local link checks. Implementation remains outside this preparation phase.

Committed locally on `docs/page-quality`:

`5527a09 docs: define minimum quality checks for programme pages`

Issue #6 remains open for your review. Nothing was pushed or merged.

### 09:27:27 · Candidate

Please create a PR and also add that to the local AGENTS conventions: A result of an issue should always be published as a PR. I will comment on PRs on Github. The agent will then implement potentially requested changes, merge the PR and close the issue.

### 09:27:30 · Codex update

I’ll add the PR review workflow to the repository’s agent instructions and open a PR for the page quality requirements. I’ll check the branch state first so the transcript work stays separate.

### 09:28:02 · Codex

Created PR #15 for your review.

Updated `AGENTS.md` to establish the following workflow for every issue:

1. Publish the result as a PR.
2. Collect your review comments on GitHub.
3. Implement requested changes and push updates.
4. Merge after your approval and successful checks.
5. Close the issue with a summary and link to the merged PR.

The PR contains two commits:

- `5527a09` docs: define minimum quality checks for programme pages
- `da7b732` docs: require pull request review for every issue result

The PR and issue remain open for your review.

### 09:31:52 · Candidate

I submitted my review. Please address the change request

### 09:31:54 · Codex update

I’ll read the review and inline comments on PR #15, then update the same branch and run the relevant checks.

### 09:40:20 · Codex

Addressed your review on PR #15.

Moved the review workflow into `docs/agents/issue-tracker.md` and updated the cross-reference in `git-commits.md`. `AGENTS.md` remains unchanged from main.

Pushed `f445f4c` — `docs: move the PR workflow to the issue tracker guide`.

The PR remains open for approval.

### 09:41:04 · Candidate

please merge the PR

### 09:41:08 · Codex update

I’ll check the latest PR revision and required checks, then merge it, close the linked issue and update the project map.

### 09:41:49 · Codex

Merged PR #15 into `main` (`360aac2`).

Closed issue #6 and updated the project map (issue #1).

Next up is Choose the student decision and measure success (issue #7).

### 09:42:36 · Candidate

let's do it

### 09:42:39 · Codex update

I’ll read the student decision issue and the existing journey research, then use the grilling and domain-modeling skills to identify which choices still need your input.

### 09:43:03 · Codex

I’ve claimed Choose the student decision and measure success (issue #7).

Our [journey research](research/journey.md) gives us a starting point. Let's settle the product decisions before defining success metrics.

##### 1. Who is our primary visitor?

I recommend prospective students who are interested in a particular subject but unsure whether the programme fits their circumstances.

They need to understand career prospects, study formats, duration and practical constraints.

Do you agree?

##### 2. What decision must the page support?

I recommend centring every page on one question:

> Passt dieser Studiengang zu mir und meinem Alltag?

A visitor who correctly concludes that a programme is unsuitable also represents a successful outcome.

Do you agree?

##### 3. Which entry paths should we cover?

I recommend three paths in the journey diagram:

- Organic search results.
- IU's programme catalogue.
- A marketing campaign landing directly on a programme page.

Treat these as hypotheses until IU provides traffic data.

Do you agree?

##### 4. What is the primary next step?

I recommend **„Kostenloses Infomaterial anfordern“** as the primary action, where supported by IU's programme pages.

Keep study format details and personal advisory services available as secondary links. Avoid competing primary actions and premature application prompts.

Do you agree?

##### 5. Which programme should demonstrate personalisation?

I recommend Betriebswirtschaftslehre (BWL). Its two study formats provide a useful comparison.

| Visitor preference | Page adaptation |
|---|---|
| No preference | Neutral comparison |
| „Ich möchte neben dem Beruf studieren.“ | Prioritise flexible distance learning |
| „Ich möchte Theorie und Praxis verbinden.“ | Prioritise dual study |

Explain each adaptation, preserve both alternatives and offer a reset. Use voluntary preferences without collecting personal data or inferring circumstances.

Do you agree?

Once we settle these five decisions, we'll define how to measure student understanding, conversion quality and the effectiveness of personalisation.

### 09:57:04 · Candidate

Overall I agree, but let's revisit:
1. Yes, but here we might distingusih between students who are looking at a specific field or program and students who might be looking a a specific format. For example: A student might be set on duales Studium but not know for sure what they are looking for. On the other hand, a student might be set on wanting to study something with Wirthschaft and wanting to compare different programs. So at least as a concept image, we could provide these 2 funnels too and therefore adjust the personalised experience. For example by listing closly related programs, or if they come from a location based funnel, listing other programs that match the location and format.
2. I'm not so sure aboit this one. For a student, yes, does this fit me (would also include pricing) is one of the core results. However, it could also be to make enlisting as easy as possible. And from a business, IUs perspective, I assume that having a high conversion rate, is a strong goal. And the brief has especially higjhlighted to focus on the next action. So I would treat enlisting, or something similar, as the next action and primary and treat the clarification for the fit of the student and program, as secondary.
3. I'm referring back to my comment on 1. A search could be handled by program, or by format first. So we should have the information from the funnel available to distinguish the path of the student, e.g. based on the filter and sort of the search and catalog. A landing page can also be addressing one more over the other.
4. As written in 1. I disagree with that. Students might land on the page, ready to pull the trigger and are simply trying to enlist. Highlighting more information material would be in the way of the student and the conversion rate.
5. agreed

### 09:57:21 · Codex

I agree that we need to distinguish visitor intent from acquisition channels. A visitor arriving through Google could be exploring a subject, looking for a specific study format or ready to enrol.

I would revise our product direction as follows.

##### 1. Support multiple discovery journeys

| Journey | Visitor example | Personalised experience |
|---|---|---|
| Programme-first | „Ich möchte BWL studieren.“ | Compare available study formats. |
| Subject-first | „Ich möchte etwas mit Wirtschaft studieren.“ | Show related programmes and their differences. |
| Format-first | „Ich möchte dual studieren.“ | Prioritise dual study details and compatible programmes. |
| Location-first | „Ich möchte in Hamburg studieren.“ | Show verified local options and compatible alternatives. |

These journeys can overlap. A visitor could be looking for a dual business programme in Hamburg.

I recommend documenting all four in the journey diagram and illustrating them in the design prototype. Implementing every combination can remain nice-to-have.

##### 2. Make conversion the primary objective

I propose this product goal:

> Help prospective students take the next step towards enrolment with as little friction as possible, while giving them enough information to make an informed decision.

This gives us a clear hierarchy.

| Priority | Objective |
|---|---|
| Primary | Enable visitors to start the appropriate application or enrolment process. |
| Secondary | Help visitors evaluate programme suitability, costs and study conditions. |
| Supporting | Help undecided visitors discover suitable alternatives. |

We can treat conversion as a business hypothesis until IU confirms its actual objectives.

##### 3. Preserve journey context

The programme page could receive context from catalogue filters, search selections or campaign landing pages.

For example, a visitor who explicitly filtered for dual study and Hamburg could see:

> Du hast nach einem dualen Studium in Hamburg gesucht. Wir zeigen Dir passende Studienmöglichkeiten zuerst.

The visitor can change or reset these preferences. We must distinguish explicit preferences from inferred interests and avoid promising unverified availability.

##### 4. Prioritise enrolment

I recommend a persistent primary action, including on mobile, with wording appropriate to the actual destination.

- „Jetzt einschreiben“
- „Jetzt bewerben“
- „Studium starten“

We need to establish which action IU actually supports for each format. Requesting information, contacting an advisor and exploring related programmes remain secondary actions.

##### Round 2 — Decisions to settle

1. **Should we require all four discovery journeys in the conceptual design?** I recommend yes, with BWL as the implemented personalisation example.

2. **Should enrolment or application be the primary conversion goal?** I recommend yes, with the exact destination determined by the programme and study format.

3. **Should pricing become required information?** I recommend yes, provided we can accurately establish applicable fees, conditions and study models. Otherwise, provide a direct route to authoritative pricing information.

4. **Should we support journey-based personalisation in the working implementation?** I recommend accepting simulated catalogue context alongside explicit visitor preferences. Building an actual catalogue or search system remains outside scope.

5. **Should related programmes be required in the working implementation?** I recommend requiring them in the conceptual design and treating their implementation as nice-to-have.

6. **Should completed applications or enrolments be our primary business success metric?** I recommend yes, with application starts as an intermediate measure. Student understanding, application quality and misleading recommendations serve as safeguards against optimising conversion at the student's expense.

### 10:11:54 · Candidate

Look at the order and hierarchy of https://www.iu.de/bachelor/betriebswirtschaftslehre:
1. Hero
2. Intro and "Studienbroschüre anfordern"
3. Job prospects (That's actually really important!)
4. Study format and CTA to enlisting
5. The actualy for reqzesting the Studienbroschüre (linked to from 2.)
6. FAQ
7. Contact
8. Details (related to Job prospects, content of the program and why studying in general)

I trust that IU knows what they are doing, but in the same time, I'm looking for easing into a more conversion focused page. So how about following the same strategy of linking to the sections on the page and ordering the sections according to priority and level of detail. We want to start with high level content and CTAs and allow the student to dive deeper into more detailed information. Please propose 2 alternatives to the original hierarchy and briefly explain how that would align with which journey.

### 10:11:59 · Codex update

I’ll check the live BWL page and its action links, then propose two layouts for visitors at different stages of their decision.

### 10:12:20 · Codex

I would retain IU’s progressive disclosure strategy but give visitors more control over how quickly they reach their goal.

The [current IU BWL page](https://www.iu.de/bachelor/betriebswirtschaftslehre/) already supports this through section navigation, career examples, study model cards and a separate brochure request. Interestingly, its study model cards lead to the respective format pages, so choosing a format is itself an important conversion step.

#### Alternative A — Career-first

*What can I achieve with this degree?*

This approach builds motivation before asking for a commitment.

| Order | Section | Content and actions |
|---|---|---|
| 1 | Hero | Programme, degree, value proposition, **Studienmodell wählen** |
| 2 | Programme overview | Short introduction, duration, formats, costs overview |
| 3 | Career prospects | Example jobs, responsibilities and career opportunities |
| 4 | Study formats | Comparison, availability, pricing, **Jetzt bewerben** where applicable |
| 5 | Programme content | Modules, specialisations, practical experience |
| 6 | Related programmes | Alternatives within the same subject area |
| 7 | Free brochure | Information request |
| 8 | FAQ and contact | Remaining questions and personal advice |
| 9 | Further details | Extended career and programme information |

**Best suited to**

- Subject-first visitors exploring business-related degrees.
- Visitors arriving through career-oriented campaigns.
- Visitors comparing several programmes.

**Conversion rationale:** Career prospects establish the value of the degree early. The hero allows determined visitors to skip directly to study formats. Exploratory visitors receive a reason to continue before encountering the application decision.

**Trade-off:** Visitors primarily concerned with location, cost or study format need to jump ahead.

#### Alternative B — Study choice first

*How can I study this programme?*

This approach prioritises practical feasibility and reduces the distance to conversion.

| Order | Section | Content and actions |
|---|---|---|
| 1 | Hero | Programme, degree, short introduction, **Studienplatz sichern** |
| 2 | Study formats | Format selection, duration, location, costs and application action |
| 3 | Career prospects | Example jobs and career opportunities |
| 4 | Programme overview | Learning outcomes and programme highlights |
| 5 | Admission and application | Requirements, application process and next steps |
| 6 | Related programmes | Alternatives matching known preferences |
| 7 | Free brochure | Information request |
| 8 | FAQ and contact | Remaining questions and personal advice |
| 9 | Further details | Curriculum, specialisations and extended career information |

**Best suited to**

- Programme-first visitors who already know what they want.
- Format-first visitors looking for dual or distance learning.
- Location-first visitors with geographical constraints.
- Returning visitors ready to apply.

**Conversion rationale:** Visitors can immediately establish whether and how they can enrol. Known preferences can preselect the relevant study format while keeping alternatives accessible.

**Trade-off:** Visitors unfamiliar with the programme encounter practical decisions before fully understanding its value.

#### Shared navigation concept

Both alternatives would use the same persistent section navigation.

```text
Überblick   Karriere   Studienmodelle   Inhalte   FAQ   Kontakt

                                      [Studienplatz sichern]
```

The primary action jumps to the relevant study format or application section. The brochure remains available as a secondary action.

Each section starts with a concise answer and offers additional detail through expandable content or anchor links.

#### Comparison

| Dimension | Alternative A | Alternative B |
|---|---|---|
| Primary motivation | Career opportunities | Practical feasibility |
| Conversion strategy | Build motivation | Remove friction |
| Career prospects | Early | Immediately after formats |
| Study format selection | After career prospects | Immediately after hero |
| Subject-first journey | Excellent | Moderate |
| Programme-first journey | Good | Excellent |
| Format-first journey | Moderate | Excellent |
| Location-first journey | Moderate | Excellent |

#### My recommendation

Use both alternatives as the basis for our personalisation strategy.

- **Alternative A** becomes the default experience for visitors with unknown intent and subject-first journeys.
- **Alternative B** becomes the personalised experience for visitors with explicit programme, format or location preferences.

Both share the same components, factual content, visual design and navigation. Only the section order, emphasis and relevant recommendations change.

This also gives us a meaningful personalisation demonstration for the challenge. We can explain exactly why the page changes, how the visitor benefits and how we would measure whether the change improves conversion.

### 10:17:20 · Candidate

Please create a prototype ticket to create a re-organized version of the original programme page, regarding to the proposed structure alternatives and accompanied by a brief funnel description and rational.

### 10:17:22 · Codex update

I’ll check the existing prototype ticket and project map so the new ticket covers the two BWL layouts without duplicating the design review.

### 10:17:48 · Codex

Created #16 – Prototype career-first and study-choice-first layouts for the IU BWL page.

The ticket covers:

- Both proposed layouts based on the original IU page.
- Mobile and desktop clickable prototypes.
- Brief funnel descriptions and conversion rationale.
- Personalisation based on visitor intent.
- Comparison against the original hierarchy.

It's labelled `wayfinder:prototype` and linked to the challenge map, with references to issues #7 and #14.

### 10:18:02 · Candidate

Given the content we established, let's continue with the current issue

### 10:18:15 · Codex

Let's continue with #7 – Choose the student decision and measure success.

We now have a product direction, four discovery journeys and two proposed page hierarchies. The remaining decisions concern measurement, personalisation and privacy.

#### Round 3 — Measuring success

##### 1. What is our primary success metric?

I recommend the **application start rate** as our primary page-level metric.

> Percentage of programme page visitors who start an application.

Completed applications and eventual enrolments remain downstream business outcomes. We distinguish these because the programme page cannot control the entire application process.

Do you agree?

##### 2. How do we measure conversion quality?

Optimising application starts alone could encourage misleading or premature applications.

I recommend these additional measures:

| Metric | What it tells us |
|---|---|
| Application completion rate | Whether applicants follow through |
| Enrolment rate | Whether applications translate into students |
| Application abandonment rate | Whether visitors encounter unexpected friction |
| Programme suitability comprehension | Whether visitors understand their chosen programme |

These are proposed production metrics. We currently lack IU's baseline data.

Do you agree?

##### 3. How do we measure personalisation effectiveness?

I recommend proposing an A/B experiment that compares the neutral experience with the personalised experience within each discovery journey.

Measure whether personalisation improves:

- Application start rate.
- Time to find a suitable study format.
- Understanding of programme requirements.
- Successful completion of the intended task.

We would describe the experiment in the challenge without implementing a production experimentation platform.

Do you agree?

##### 4. How do we demonstrate success during the challenge?

Without production traffic, I recommend a small scenario-based usability evaluation.

| Scenario | Expected outcome |
|---|---|
| Subject-first | Identify suitable career prospects and related programmes |
| Programme-first | Find and start the appropriate application |
| Format-first | Identify compatible programmes and study conditions |
| Location-first | Establish verified local availability |
| Unsuitable programme | Recognise a disqualifying career restriction before applying |

Record task completion, time, errors and observed friction. Clearly distinguish simulated walkthroughs from tests with actual prospective students.

Do you agree?

##### 5. How far should personalisation go?

I recommend three levels.

| Level | Example | Priority |
|---|---|---|
| Explicit preferences | Visitor selects a preferred study format | Required |
| Journey context | Previously selected catalogue filters influence the page | Required, simulated |
| Behavioural inference | Browsing history influences recommendations | Out of scope |

Every personalised experience must explain the adaptation, allow changes and provide a reset.

Do you agree?

##### 6. What privacy safeguards should we require?

I recommend that the challenge implementation:

- Uses fictional visitor scenarios.
- Requires no account or personal information.
- Keeps preferences within the current session.
- Uses no third-party tracking.
- Allows visitors to reset their preferences.
- Works completely without personalisation.

Production analytics and consent management would remain presentation topics.

Do you agree?

### 10:24:55 · Candidate

1. Yes, but similar to the search/catatlog/landing page funnel, that carries over the intention, I want to add exploring different programmes from a related field as an intention and a) allow the student to get a comparison and b) include that in the metric. So a user that lands on programme page a, moves to programme page b and enrolls there, shouldn't be considered a loss for programm page a. So when judging success, we should widen the scope beyond the single page.
2. Yes: And how often they ask for the Broschüre
3. Yes
4. Yes
5. Yes and everything that goes beyond those, should be documented, either as a visual concept or as a written scenario description

### 10:25:09 · Codex

That changes our measurement model from individual programme page performance to the success of the overall programme discovery journey.

#### 1. Cross-programme conversion

Consider this journey:

```text
Google: Wirtschaft studieren
             ↓
           BWL
             ↓
   Compare related programmes
             ↓
   Wirtschaftspsychologie
             ↓
      Start application
             ↓
          Enrolment
```

Both programme pages contributed to a successful outcome.

I recommend distinguishing three conversion metrics:

| Metric | Definition |
|---|---|
| Journey conversion rate | Percentage of programme discovery journeys resulting in an application start for any programme |
| Direct conversion rate | Percentage of journeys resulting in an application start for the programme currently viewed, without visiting another programme |
| Assisted conversion rate | Percentage of journeys involving a programme that subsequently convert through another programme |

Journey conversion becomes our primary metric. Direct and assisted conversions help us understand individual page contributions without counting the same application twice in the overall result.

#### 2. Revised success metrics

| Priority | Metric |
|---|---|
| Primary | Journey application start rate |
| Secondary | Application completion rate |
| Secondary | Enrolment rate |
| Secondary | Brochure request rate |
| Secondary | Assisted conversion rate |
| Diagnostic | Programme comparison usage |
| Diagnostic | Application abandonment rate |
| Safeguard | Programme suitability comprehension |

I'd also measure how frequently brochure requests eventually lead to applications, where privacy-preserving attribution permits it.

#### 3. Additional visitor intention

We now support five discovery intentions:

- Programme-first
- Subject-first
- Format-first
- Location-first
- Programme comparison

Comparison can also emerge during any of the other four journeys.

For example, someone exploring BWL could discover Wirtschaftspsychologie and compare career prospects, curriculum, duration, available study formats and costs before deciding.

#### 4. Remaining decisions

##### Q1. How much programme comparison should we implement?

I recommend the following scope:

| Capability | Priority |
|---|---|
| Discover related programmes | Required |
| Navigate between generated programme pages | Required |
| Preserve explicit preferences across pages | Required |
| Side-by-side comparison of two programmes | Nice-to-have |
| Visual concept of the comparison experience | Required |
| Comparison of more than two programmes | Nice-to-have |

Do you agree?

##### Q2. How should we define a journey for measurement?

I recommend using a single anonymous session as the initial measurement boundary. Count each successful journey once, regardless of how many programmes the visitor explored.

Document cross-session attribution as a future production capability, subject to privacy and consent requirements.

Do you agree?

##### Q3. What privacy safeguards should we require?

This remains open from the previous round. I recommend:

- Fictional visitor scenarios.
- No personal information or account required.
- Session-scoped preferences.
- No third-party tracking.
- Transparent personalisation with a reset option.
- A fully functional neutral experience.

Do you agree?

##### Q4. How should we document personalisation beyond the implementation?

I recommend a required personalisation catalogue covering each proposed scenario through a visual concept or written description.

Each entry records the visitor's intention, available context, page adaptation, rationale, expected benefit, success metric and privacy implications.

This lets us demonstrate the broader product vision while keeping implementation manageable.

Do you agree?

### 10:29:51 · Candidate

1. yes
2. yes
3. yes
Q1: yes, but the visual concept for the comparison experience is a nice to have.
Q2: yes
Q3: yes, but what do you mean by transparent personalisation and reset option?
Q4: yes, written description: required, visual concept: nice-to-have

### 10:30:01 · Codex

By transparent personalisation, I mean that students can understand **what changed, why it changed and how to change it themselves**.

##### Example 1 — Explicit preference

A student selects „Ich möchte neben dem Beruf studieren.“

The page prioritises distance learning and displays a short explanation:

> **Auf Dich abgestimmt**
> Du möchtest neben dem Beruf studieren. Deshalb zeigen wir Dir das flexible Fernstudium zuerst.
>
> [Präferenzen ändern] · [Zurücksetzen]

Both study formats remain accessible.

##### Example 2 — Catalogue context

A student arrives through a catalogue filtered by dual study and Hamburg.

> **Deine Studienwahl**
> Duales Studium · Hamburg
>
> Wir berücksichtigen Deine Auswahl aus der Studiengangssuche.
>
> [Auswahl ändern] · [Zurücksetzen]

This context carries over when the student explores related programmes.

##### What does reset mean?

Selecting „Zurücksetzen“ would:

- Clear the current session's personalisation preferences.
- Restore the default section hierarchy.
- Restore neutral programme recommendations.
- Remove any preselected study format.
- Keep the student on the current programme page.

I recommend keeping this lightweight. A small contextual indicator or removable preference chips would be sufficient. We don't need a dedicated personalisation settings panel.

##### Two final decisions

**Q1. Should personalisation be transparent and reversible as described above?**

I recommend yes, particularly when preferences carry over between programme pages.

**Q2. Should inferred intentions also be visible?**

For example, someone arriving through a career-focused campaign might receive the career-first hierarchy without having explicitly selected that preference.

I recommend distinguishing between:

- **Explicit preferences:** Always visible, editable and removable.
- **Editorial variations based on entry context:** No mandatory personalisation notice, provided all information remains accessible and no personal profile is created.
- **Behavioural profiling:** Outside the implementation scope. Document as a potential future scenario.

Do you agree?

I've also incorporated your priority changes: written personalisation scenarios are required, while visual concepts for additional personalisation and programme comparison are nice-to-have.

### 10:33:38 · Candidate

I think that would be too much noise. A user wants a simple UX that helps them reach their goal. Any extra content distracts. So no, we won't add that. However: I don't envision personalisation as this app global state that locks the user into a specific experience. Similar as to the existing page, we should work with links to sections (e.g. jumping to a section ahead, if that matches the intention of the user) and setting relevant defaults (e.g. preselecting the study format in the Borschüre form). The alternatives always stay available and are not hidden, they are simply not presented as the first and primary option.

### 10:33:42 · Codex update

I’ll capture that in the draft for issue #7. Links can take visitors straight to a relevant section, and forms can suggest an editable default. I’ll also update the earlier requirements that still call for a reset control.

### 10:34:22 · Codex update

The draft now gives BWL credit when a visitor continues to Wirtschaftspsychologie and starts an application there. I also found reset instructions in both prototype tickets. I’ll align those with the link and form behaviour you described.

### 10:42:46 · Codex

Created PR #17 – Define student journeys and measure conversion across programmes.

The proposed personalisation now follows three principles:

- Section links take visitors directly to relevant content.
- Editable defaults reduce unnecessary input.
- All alternatives remain visible and accessible.

No global preference state, personalisation notices or reset controls.

I also updated prototype tickets #14 and #16 accordingly.

Commit `ef3dc1f` — `docs: define student journeys and cross-programme conversion`.

The PR is ready for your review.

### 10:56:50 · Candidate

I added an addition to the PR. Please implement that change request, then merge the PR.

### 10:56:52 · Codex update

I’ll read the latest review and inline comments, implement the addition, then check and merge PR #17.

### 11:02:58 · Codex update

PR #17 is merged. The addition makes a written or visual concept for suitable alternatives optional. If no verified match exists, the concept directs visitors to study advice. I’ll close the issue and update the project map now.

### 11:03:22 · Codex

Implemented your change request and merged PR #17 into `main` (`f6d1385`).

The requirements now include an optional written or visual concept for recommending suitable alternatives when a student rules out a programme.

- Commit `3441379` — `docs: suggest suitable alternatives after ruling out a programme`
- Local link and whitespace checks passed.
- Issue #7 closed and the project map updated.

### 11:04:30 · Candidate

What's next?

### 11:04:32 · Codex update

I’ll check the live project map for the next unassigned issue with no open blockers.

### 11:04:43 · Codex

Next is #14 – Review the programme page design and interactions.

However, I recommend starting with #16 – Prototype the two BWL layouts, since its results will inform the broader design review.

| Order | Issue | Status |
|---|---|---|
| 1 | #16 – Prototype both BWL layouts | Ready |
| 2 | #14 – Review design and interactions | Ready |
| 3 | #8 – Agree on domain terms and agent conventions | Blocked by #14 |
| 4 | #9 – Set time budget and submission scope | Blocked by #8 |

For #16, we'll create clickable career-first and study-choice-first prototypes, each with mobile and desktop layouts, based on the original IU page.

### 11:04:59 · Candidate

Okay, please do #16

### 11:05:05 · Codex update

I’ll claim #16, check the current IU page and design research, then build and test both layouts before opening a PR.

### 11:07:11 · Codex update

IU’s BWL cards lead to study format pages. I’ll label those links accordingly and keep the brochure form local, with an editable study format and no personal data fields.

### 11:08:00 · Codex update

Both versions now share one set of content and links. The layout switch changes the reading order as well as the visual order, so keyboard users follow the same sequence. I’ll test the catalogue links, brochure defaults and narrow screens next.

### 11:54:46 · Codex update

The keyboard walkthrough reached both IU format links and changed the brochure selection. The accessibility test lost its scanner when it opened a new page, so I’ll fix the test setup and rerun all eight layout and screen-size combinations.

### 11:55:35 · Codex update

Both layouts passed the Chrome checks at 320, 390, 768 and 1280 pixels. The hero shortcut takes the same number of actions in both layouts. The difference is what visitors see when they scroll. I’ll record that finding and the limits of the walkthrough in the PR.

### 12:00:25 · Codex

Created PR #18 – Compare two clickable BWL page layouts.

[Open the interactive prototype locally](prototypes/bwl/review.html) or [review the screenshots and walkthrough on GitHub](prototypes/bwl/README.md).

Both layouts include desktop and mobile versions, section navigation, editable brochure defaults and simulated catalogue journeys.

| Layout | Recommended audience |
|---|---|
| A – Career first | Visitors exploring subjects and career opportunities |
| B – Study choice first | Visitors with an established study preference |

Both reached the IU study format page in two clicks from the hero.

Chrome, keyboard and automated accessibility checks passed at four viewport widths. Physical devices, screen readers and actual conversion outcomes remain untested.

Commit `fdfc74d` — `docs: prototype career-first and study-choice-first BWL pages`

The PR remains open for your review.

### 12:15:53 · Candidate

I asked for a few changes: PR #18, comment 7805612508

### 12:15:55 · Codex update

I’ll read the linked comment and check for other feedback on PR #18, then update and retest the prototypes.

### 12:16:45 · Codex update

I found and verified IU’s application links for both formats. I’ll use those directly and keep the programme information on the prototype itself. Version A will lead with careers, then the combined programme and brochure section, then study models. Contact will come last in both versions.

### 12:37:16 · Codex update

All eight layout and viewport combinations passed. I also checked that the form ends the combined section, Contact comes last, and neither prototype links back to a BWL information page. I’ll refresh the screenshots and walkthrough before pushing.

### 12:38:24 · Codex

Addressed all four requests in PR #18.

- Removed links to the original BWL information pages. Application buttons now lead directly to IU’s application forms.
- Combined the programme overview, curriculum and brochure form into one section.
- Placed that combined section before the study models in version A.
- Moved Contact to the end of both versions.

[Open the updated prototypes locally](prototypes/bwl/review.html).

All eight layout and viewport combinations passed the automated checks. Screenshots and documentation are updated.

Commit `ec5ca63` — `docs: combine BWL content and link directly to applications`

The PR remains open for review.

### 12:47:00 · Candidate

please remove the borders of the section element

### 12:47:02 · Codex update

I’ll remove the section borders in both layouts, refresh the previews and push the change to PR #18.

### 12:48:14 · Codex

Removed the section borders from both layouts and pushed the change to PR #18. All eight browser checks passed.

`c0b4596` — `docs: remove section borders from both BWL prototypes`

### 12:58:07 · Candidate

Please implement this change request: PR #18, comment 7806669268

### 12:58:10 · Codex update

I’ll read the linked comment, then update and test the prototypes on the existing PR branch.

### 12:58:25 · Codex update

I’ll move the combined programme section after the format cards in A and keep the hero identical in both layouts. For catalogue entries, I’ll move the selected card first on narrow screens so the visual and keyboard order agree.

### 12:59:53 · Codex update

At 390 × 844, both catalogue entries now show the selected application button in full without scrolling. On neutral entry, A shows the first career example 1,243 pixels earlier, while B shows the first application button 817 pixels earlier. I’ll add the measurements and their limits to the walkthrough.

### 13:00:22 · Codex

Implemented all four requested changes and pushed them to PR #18.

- Moved the combined programme and brochure section after the study formats in A.
- Simplified navigation and standardised both hero sections.
- Added comparable study format details and direct access to study advice.
- Prioritised the selected format on mobile, preserving keyboard order.

The updated walkthrough at 390 × 844 confirms that A reveals career examples 1,243 pixels earlier, while B reveals the first application button 817 pixels earlier. Both catalogue entries now show the selected application button without scrolling.

[Open the updated prototypes](prototypes/bwl/review.html) · [Review the measurements and screenshots](prototypes/bwl/README.md)

Commit `f0bfe65` — `docs: prioritise BWL format comparison and catalogue selections`

The PR remains open for review.

### 13:53:33 · Candidate

I'm not 100% convinced, because I think in Option A) the enrolment funnel might come too early. But these are prototypes and the actual layout can be optimised later. Please merge the PR.

### 13:53:36 · Codex update

I’ll merge PR #18 as reviewed and record the timing of the application prompt in A as an open question for the design review.

### 13:56:35 · Candidate

Please export this conversation according to the local conventions
