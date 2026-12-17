# IU Programme Page Challenge focus points

Show how a prospective student uses a program page to make an informed decision. Then show how another engineer can regenerate the page, trace one claim to the exact public IU source, and see what the pipeline does when it lacks evidence. This ties IU's goal of making education accessible to the role's responsibility for website quality and the steps visitors take toward enrollment. [Programme Page Challenge](assets/IU-Programme-Page-Challenge.pdf) · [IU Careers](https://www.iu-careers.com/) · [IU job posting](https://www.iu-careers.com/jobs/data-ai/lead-product-engineer-m-w-d-r026649/)

## What IU asks you to submit

- [ ] A pipeline that runs and the five program pages it generates, each with text and images. Use the public IU program pages as sources. You can choose any technology stack and run the pipeline locally. [Soziale Arbeit](https://www.iu.de/bachelor/soziale-arbeit/) · [Psychologie](https://www.iu.de/bachelor/psychologie/) · [Betriebswirtschaftslehre](https://www.iu.de/bachelor/betriebswirtschaftslehre/) · [Gesundheitsmanagement](https://www.iu.de/bachelor/gesundheitsmanagement/) · [Wirtschaftspsychologie](https://www.iu.de/bachelor/wirtschaftspsychologie/)
- [ ] One diagram that shows how visitors reach a program page and where they go next.
- [ ] A personalized experience for different visitors on at least one program. Explain why you made each change.
- [ ] A short README that explains how to run the pipeline.
- [ ] Agent transcripts or a session log that shows how you worked. IU accepts unedited logs.

Use only public data and make every factual claim traceable across all five pages. Write in plain German, use the informal Du, and give each page one clear next step. Use personalization to help visitors decide without pressure or misleading cues. IU reserves one hour for the session, with about half for the presentation. You can spend as much time as you need on the build. Report roughly how long you spent. [Programme Page Challenge](assets/IU-Programme-Page-Challenge.pdf)

## Where to spend your effort

### 1. Build a pipeline another engineer can run and review

Show how you would take responsibility for the website's technical quality. Start with one program. Collect the sources, capture facts and their evidence in structured fields, draft the text, and select images. Validate the content before rendering the page. Once the full process works, use it for the other four programs. Give each program and study format an explicit identifier to prevent facts from one offering from appearing in another. If you choose one study format for the prototype, name it and explain why you chose it.

- For each factual claim, record the source URL and the passage or data field that supports it. Record when you retrieved the source and make sure that the evidence supports the wording on the page.
- Define what the pipeline does when evidence is missing, unclear, or out of date. Omit an optional claim if the evidence does not support it. If the claim is required, flag it for review. Pay particular attention to fees, eligibility, degrees, study formats, career prospects, and recognition.
- Record where each image came from or how you generated it. Include any known terms for reuse. Write meaningful alt text and use evidence to support any visual suggestion that an image depicts an actual IU campus, classroom, or person.
- Run the pipeline from a clean starting point and make sure that it generates all five pages. Test a deliberately unsupported claim and make sure that the pipeline rejects or omits it as intended. Explain how your technology choices affect local runs, review effort, and maintenance by a small team.

### 2. Help prospective students decide what to do next

Choose the question a prospective student needs to answer after reading the page. Diagram a few plausible ways to reach the page, such as a search result, a catalog listing, or a campaign link. Show the decision the page helps the visitor make and what they can do next. If you lack IU data for a route, label it as a hypothesis. Test the main journey on mobile and with a keyboard. These choices show how you apply IU's values of student success and inclusion.

- For one program, show a default page and a version that responds to a choice the visitor makes. For example, on a distance-learning page, a visitor who selects “Ich möchte neben dem Beruf studieren” could see scheduling details earlier if IU's sources support them. Use fictional visitor scenarios for the demo and let the visitor return to the default view.
- Keep information that affects the visitor's decision easy to find in every version. Use the same sources for any changes to the text. Choose one primary action per page, such as requesting program information if the visitor is still exploring.
- Propose a way to test whether the design helps. For example, ask prospective students to find information about their study format and explain what they can do next. For a future pilot, propose measuring how often visitors complete the primary action and whether it produces a useful result, such as relevant advising inquiries.

### 3. Show how the team can review work done with AI

Give agents tasks with results that people can review, such as drafting from approved facts, flagging unsupported statements, or proposing tests for content variants. A person needs to be able to review the evidence and the decision to publish. Use agent feedback to find possible issues and rely on public IU sources to decide what the page can claim. Show how that review gives the team a way to give feedback and learn from the work.

Keep a record of what you delegated, what you reviewed, and what you corrected and why. If you catch an error or reject a weak suggestion, include one concrete example. Use only public inputs and fictional visitor scenarios. Make sure that the log you submit contains no secrets or personal data.

In the README, include the run command, prerequisites, and steps for refreshing sources and adding or editing a program. Give a teammate enough information to reproduce the output and see which decisions require their judgment.

### 4. Explain a scope decision and how you would roll out the pages

Explain one scope decision you made during the challenge and one trade-off you expect in production. For example, you might limit personalization to one example with well-supported claims so that you have time to make sure that all five pages regenerate reliably. For a future pilot, explain how you would respond if Marketing wanted more visitors to take the primary action while prospective students still needed clearer cost or eligibility information.

Propose starting with one program and running its new page alongside the existing one. Compare the content, URLs, and search metadata, and test the transition to the next step. Before expanding, agree on the minimum quality you will accept and when to revert to the existing page.

Name the people you would involve. For example, ask admissions or content owners to review sensitive claims, Marketing and Go-to-Market to help choose the primary action, and engineers to plan the release and rollback. Explain how you would collect feedback and who would make the final decision.

## A 30-minute presentation outline

| Time | Show |
| --- | --- |
| 4 min | Explain who the pages serve, what those visitors need to decide, and how you would measure success. |
| 8 min | Walk through the pipeline. Trace one claim to its source, show what happens when validation fails, and explain why you chose the architecture. |
| 7 min | Show the journey diagram, the default and personalized pages, and the next step. Explain which visitor choice changes the page and why that change helps. |
| 5 min | Share one example from your agent or session log. Explain how you determined whether the result was correct. |
| 6 min | Explain the main trade-offs, what you left out, what you would do next as the owner, and roughly how long you spent. |

Use the rest of the session to discuss trade-offs. If you ask IU a question before you start, focus on a choice that could change the submission. For example, ask whether IU expects a single study format per program or a page that covers multiple formats. [Programme Page Challenge](assets/IU-Programme-Page-Challenge.pdf)
