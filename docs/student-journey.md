# Choosing a programme and starting an application

These candidate decisions for [issue #7](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/7) supplement the [page requirements](requirements.md). The routes and expected benefits are hypotheses. The [journey research](research/journey.md) records the available evidence.

## Required journey design (medium effort)

Help visitors start an application for a suitable programme, even if they choose a different programme from the one they first visit. Give career prospects, costs and study conditions enough prominence to support that choice. Link to authoritative pricing when a price depends on unresolved conditions.

```mermaid
flowchart TD
  A[Search, catalogue or campaign] --> B[Programme overview]
  A --> C[Relevant section via a direct link]
  B --> C
  C --> D[Compare careers, formats and costs]
  D --> E[Explore a related programme]
  E --> D
  D --> F[Choose a supported format]
  F --> G[Continue to IU]
  G --> H[Start an application]
  D --> I[Request a brochure or seek advice]
```

Use one primary action. If IU requires a format choice first, link to that section. Label the next link for its actual destination. A visit to a format page alone does not establish an application start. Keep the brochure request secondary.

## Required personalisation (medium effort)

Use ordinary section links and editable form defaults. Keep the same page structure and all supported alternatives available. A direct visit opens the neutral page. A link can carry an explicit choice to a related programme if it still applies. A later selection takes precedence. Ignore unsupported values. Do not store a global preference, infer a profile or add a notice, settings panel or reset control.

Demonstrate a neutral [BWL](https://www.iu.de/bachelor/betriebswirtschaftslehre/) visit and two fictional routes. A visitor following a careers link lands on career examples. A visitor choosing Duales Studium in a simulated catalogue lands on study formats and sees that option preselected in the brochure form. Switching to Fernstudium must work immediately. Opening the plain URL again must show the neutral page.

### Required written scenarios (low effort)

Explain each adaptation here for reviewers. The entry channel alone does not tell us the visitor’s intent.

| Intent and context | Page behaviour and rationale | Evidence of success |
| --- | --- | --- |
| Subject first, from a Wirtschaft campaign | Link to careers so visitors can assess jobs before choosing a degree. | Identify a relevant role and an alternative programme. |
| Programme first, from a BWL search | Offer a direct link to format selection so applicants can skip introductory material. | Reach the correct IU destination without opening the brochure. |
| Format first, from a catalogue filter | Carry the selected format into the brochure form to avoid asking twice. | Find the selected format and change it without leaving the form. |
| Location first, from a city filter | Link to availability and show only verified local matches as such. Keep other options visible. | Distinguish a confirmed location from one that needs clarification. |
| Comparison, from a related programme link | Link between generated pages and retain a compatible format in that link so visitors can compare like with like. | Compare costs, careers and duration, then continue with either programme. |

Use fictional inputs only. Require no account, personal data or third-party tracking. Pass only the relevant public section or option in a link. Do not pass visitor identifiers or search history. Do not submit forms.

## Required evaluation plan (medium effort)

Walk through the five scenarios on mobile and with a keyboard. Record completion, time, errors and friction. Also test whether a visitor spots the [Psychologie qualification restriction](https://www.iu.de/bachelor/psychologie/) before proceeding. Correctly ruling out a programme counts as task success. Label simulated results separately from observations with real participants.

For a future pilot, compare neutral and tailored entry links within each intent group. Randomly assign eligible sessions within each group. Compare application starts, task completion, time to find the right format and understanding of requirements. The prototype needs no live analytics.

| Measure | Definition |
| --- | --- |
| Primary conversion | Anonymous sessions with at least one confirmed application start for any programme divided by all sessions that visited a programme page. Count each session once. |
| Page contribution | For each page, divide sessions where it led directly to the first start or assisted a different programme’s first start by sessions visiting that page. Report direct and assisted rates separately. Never sum page credits to calculate journey conversion. |
| Secondary outcomes | Report completed applications per start, enrolments per completed application and sessions with a brochure request per programme session. |
| Diagnostics and safeguards | Track sessions exploring related programmes, incomplete applications at the end of the observation period and the share of participants who correctly explain programme requirements. |

For example, BWL → Wirtschaftspsychologie → application start counts as one converted journey, one assist for BWL and one direct conversion for Wirtschaftspsychologie. A brochure request alone is a secondary outcome. If IU cannot confirm a start, report outbound clicks separately. Mark unavailable outcomes as unknown. Do not join sessions to infer later enrolments.

## Nice-to-have extensions

- Show a suitable next step when a visitor rules out a programme (low effort). Provide a written scenario or a visual concept. For example, after the [Psychologie qualification warning](https://www.iu.de/bachelor/psychologie/), offer to compare routes that lead to the visitor’s intended profession. Show which requirement each alternative meets and link to the evidence. If no verified match is available, offer study advice. Keep the warning visible. This concept needs no working comparison feature.
- Add visual concepts for the written scenarios and programme comparison (medium effort).
- Compare two programmes side by side, then extend the comparison to more programmes (high effort).
- Describe how a future pilot could attribute later outcomes across sessions, including privacy and consent questions (medium effort).
