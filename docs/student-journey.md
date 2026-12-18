# Choosing a programme and starting an application

[Decision #20](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/20) updates [the original journey](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/7). A visitor can know **how** they want to study while still deciding **what** to study. Intent sets the section order. Format adjusts the content. The expected benefits are hypotheses.

## Required journey design (medium effort)

Help visitors start an application for a suitable programme, even if they choose a different programme from the one they first visit. The [journey research](research/journey.md) records the available evidence.

```mermaid
flowchart TD
  A[Search, catalogue or campaign] --> B{Explicit intent in link}
  B -->|Absent or unknown| C[Balanced]
  B -->|explore| D[Exploration]
  B -->|apply| E[Conversion]
  C --> F[Review available study formats]
  D --> G[Explore curriculum and careers]
  E -->|Format unclear or destination unverified| F
  E -->|Known format and verified destination| H[Continue to IU application]
  G --> F
  G --> I[Related programme with compatible format]
  I --> D
  F -->|Verified for this offering| H
  F -->|Unverified| L[Stay with study format details]
  F --> J[Simulate a brochure request locally or seek advice]
  H -->|Only with confirmation from IU| K[Confirmed application start]
```

## Required hierarchies (high effort)

Support these three orders on each of the [five programme pages](requirements.md#required-by-our-design-decisions). Use the same reading and keyboard order on mobile and desktop. Keep the programme name, degree and supported formats visible in the hero. Adapt its introduction and give it one primary action.

| Position | Balanced | Conversion | Exploration |
| --- | --- | --- | --- |
| 1 | Hero | Hero | Hero |
| 2 | Programme overview | Study formats and application | Programme overview |
| 3 | Career prospects | Admission | Curriculum and brochure |
| 4 | Study formats and application | Programme overview | Career prospects |
| 5 | Curriculum and brochure | Curriculum and brochure | Related programmes |
| 6 | Admission | Career prospects | Admission |
| 7 | Related programmes | Related programmes | Study formats and application |
| 8 | FAQ | FAQ | FAQ |
| 9 | Contact | Contact | Contact |

- **Balanced** introduces the subject and potential careers before the decision. “Studienmodelle vergleichen” jumps to the cards. With one format, name it directly.
- **Conversion** brings the application forward. For a selected or sole format, use a verified application link such as “Jetzt fürs duale Studium bewerben”. With several formats and no selection, use “Studienmodell wählen”. If the destination cannot be verified for that programme and format, use “Zum Studienmodell” and show the available details. Label any onward link for its actual destination.
- **Exploration** puts the subject first. “Studieninhalte entdecken” jumps to the curriculum. Give visitors a chance to explore careers and alternatives before the application links.

A [destination](../GLOSSARY.md#visitor-journey) is distinct from its URL and action label. Use [reviewed verification records](adr/0003-evidence.md#destination-checks) for the exact offering. Apply the same rule to cards and shortcuts. Without verification, link to format details with “Zum Studienmodell”. Label external advice and brochure links by their verified purpose.

Keep the brochure secondary, directly after the curriculum, with a shortcut from the hero. Build the single row of section links from the sections present, in reading order. Omit missing optional sections and their links together. Keep the [reviewed navigation and card styling](prototypes/bwl/README.md) across layouts. Use contextual shortcuts instead of a layout selector.

### Information needed before applying

Show critical qualification limits before the first application action, including in the hero when necessary. On [Psychologie](https://www.iu.de/bachelor/psychologie/), explain that this degree cannot lead to psychotherapist licensure even with a subsequent relevant master’s. Place this warning before every application or brochure action, including hero shortcuts, in every hierarchy and fallback. Summarise essential admission conditions and link to authoritative details. Keep admission accessible from the section navigation.

Preserve [IU’s BWL disclosure approach](https://www.iu.de/bachelor/betriebswirtschaftslehre/). Explain who pays and what affects fees in the format cards. Refer visitors to verified IU information for detailed pricing. The simulation delivers no brochure. Do not introduce a price table or separate pricing navigation item. Ask IU about the rationale before changing this approach.

## Required personalisation (medium effort)

Keep three inputs separate so a change in reading order cannot change a factual claim.

| Input | Responsibility |
| --- | --- |
| Programme | Shared facts, curriculum, images, restrictions, supported formats, benefits, destinations and source references |
| Hierarchy | Section order, hero emphasis and primary action using shared components |
| Entry context | Validated intent, supported format and optional section target from the incoming link |

Follow the [entry decision](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/32#issuecomment-7821158554). Resolve the current URL once per page entry. The latest explicit link supplies the context. A section fragment lands on the requested section without changing the hierarchy. A search, campaign or filter alone cannot establish readiness to apply.

| Query | Omitted or invalid | Valid values |
| --- | --- | --- |
| `intent` | Balanced | `explore` selects exploration. `apply` selects conversion. |
| `format` | No format-specific benefit or preselection | `virtual` selects Fernstudium. `dual` selects Duales Studium. |

Validate each field independently against the destination programme. Accept exact values only. Repeated parameters, even identical ones, reset only that field. Ignore unrelated parameters. Unknown fragments cause no jump. For example, `?intent=unknown&format=dual` on BWL retains the dual benefit in the balanced layout. On [Psychologie](https://www.iu.de/bachelor/psychologie/), `?intent=apply&format=dual` retains conversion and drops dual content. Flag unsupported combinations in generated links during validation.

- For [BWL Fernstudium](https://www.iu.de/bachelor/betriebswirtschaftslehre/fernstudium/), highlight flexibility and location independence. For [dual BWL](https://www.iu.de/bachelor/betriebswirtschaftslehre/duales-studium/), use “Dein Praxispartner übernimmt Deine Studiengebühren.” Keep this fact in the dual card too. Verify benefits per programme before showing them in any hierarchy.
- Prioritise the selected format, keep alternatives available and preselect editable form fields. With one supported format, show one card and omit comparison wording and redundant selectors.
- A form edit affects only that form. Keep the page order and reading position stable. A fresh plain URL opens the neutral page. Require no account. Use no cookies, local storage, third-party tracking, visitor identifiers, search history, inferred profiles, global settings or reset controls.
- Related programme links use `intent=explore` and carry the selected format only if supported at the destination. Use the same exploration view for browsing and comparison.

### First display

Follow [static personalisation](adr/0001-static-personalisation.md). Show neutral and script-free entries immediately. For personalised entries, settle the hero, benefits, cards, defaults, related links, section navigation and document order before first display. On failure or expiry of 500 ms from guard activation, reveal the original balanced page with all supported formats, warnings, evidence and links. Reject late changes for that load. Honour valid fragments and subsequent keyboard focus in the final order.

### Local brochure simulation

Follow the [approved simulation](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/32#issuecomment-7821158554). Explain before the fields that this is a demonstration and ask for fictional details only. Prefill editable fictional first name, surname and email, the current programme and any selected format. For a single offering omit the redundant format selector.

Keep activation inert until the handler is ready. Prevent native submission even via Enter if scripts fail. Never send, log, persist or put field values in a URL. Use native validation. On valid activation disable the button, prevent repeats and show a spinner with “Wird gesendet …”. After 2.5 seconds show “Anfrage erfolgreich simuliert.” Announce both states without moving focus away from the form. Nothing goes to IU.

### Required entry scenarios (low effort)

| Visitor need from #7 | Link behaviour | Acceptance check |
| --- | --- | --- |
| Subject first | A Wirtschaft campaign inviting exploration uses `intent=explore`, optionally with a careers fragment. | Find a role and an alternative programme. |
| Programme first | A plain BWL search link opens balanced. An explicit application link uses `intent=apply`. | Reach the verified application or format details without using the simulation. |
| Format first | A filter alone sets only `format`. A catalogue inviting visitors to explore dual programmes also sets `intent=explore`. | See the relevant benefit and change the brochure default. |
| Location first | Link to availability in the balanced view unless the link specifies intent. Preserve any valid format independently. | Distinguish a verified location from one needing confirmation. Keep alternatives visible. |
| Comparison | Open the related programme in exploration with a compatible format. | Compare costs, careers and duration before continuing. |

## Required BWL walkthrough (medium effort)

Use fictional entries and illustrative paths. Check the first screen, section order and destinations on desktop and mobile, including keyboard navigation. Apply the [quality checks](requirements.md#required-quality-checks-for-every-page-and-variant) to every generated variant. Record observed behaviour separately from expected results. Exercise only the local simulation. Never submit a real form.

| Entry | What the reviewer should see and do |
| --- | --- |
| `/bwl` | Balanced. Follow the hero shortcut to both cards. Confirm that the brochure has no format preselected. |
| `/bwl?intent=apply&format=virtual` | Conversion. Verify the flexibility benefit, Fernstudium default and application destination or labelled fallback. |
| `/bwl?intent=apply&format=dual` | Conversion. Check the tuition benefit and either the verified dual application link or “Zum Studienmodell”. Change the brochure to Fernstudium. Confirm the hero and order stay unchanged. |
| `/bwl?intent=explore` | Exploration. Jump to the curriculum, then find the brochure, career examples and alternatives before the format cards. |
| `/bwl?intent=explore&format=dual` | Exploration with the dual benefit and default. Follow a compatible related programme link and verify both persist. Reopen plain BWL to check neutrality. |

Compare the last entry with `/bwl?format=dual`. The latter keeps the same benefit and form default in the balanced order.

On [Psychologie](https://www.iu.de/bachelor/psychologie/), open `/psychologie?intent=apply&format=dual`. Expect conversion with one Fernstudium card, no dual benefit or format selector and the restriction before any application or brochure shortcut. Check the verified Fernstudium action or “Zum Studienmodell”. Repeat the warning check in balanced, exploration and script-free fallback. With scripts disabled, Enter must leave the simulation inert. A visitor who correctly rules out a programme has made an informed decision.

## Required evaluation plan (low effort)

Use one success metric across all hierarchies. **Conversion rate** is the number of programme-page sessions with at least one confirmed application start for any programme divided by all sessions that visited a programme page. Count each session once. A visit to BWL followed by an application start for Wirtschaftspsychologie counts once, even if another start follows in that session.

A brochure simulation, real brochure request, outbound click or visit to a format page cannot confirm a start. If confirmation is unavailable, report the rate as unknown. The challenge needs no live analytics. Understanding, accessibility and navigation are acceptance checks.

## Future discussion outside the submission

Compare each tailored hierarchy with balanced within comparable intent groups using the same conversion rate. Hold format constant. Test changes to pricing disclosure, copy or components separately. Discuss whether starts lead to completed applications and enrolments.

Adapting during a visit might surface relevant information sooner as needs change. It could also disrupt keyboard focus, misinterpret browsing and make a result harder to reproduce. Keep the challenge URL-driven.

Ask IU how a confirmed start could be observed in a future pilot.

## Nice-to-have extensions

- Show a written or visual next step when a visitor rules out a programme (low effort). After the [Psychologie warning](https://www.iu.de/bachelor/psychologie/), offer verified alternatives or study advice.
- Add visual concepts for the written scenarios (medium effort).
- Compare two programmes side by side, then extend the comparison to more programmes (high effort).
