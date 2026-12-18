# Which programme fits my plans?

A student can be sure about studying alongside a job and still be choosing a subject. The [journey design](../student-journey.md) gives them one prominent next step while keeping the other routes open.

![From a search, catalogue or campaign to three reading orders and a choice of next steps. The text below describes each route.](journey.svg)

## How to read the diagram

Search results, catalogue filters and campaigns can all lead to the same programme. Only [explicit intent in the current link](../student-journey.md#required-personalisation-medium-effort) changes the reading order. A section link can take someone straight to availability without implying readiness to apply. Show which locations still need confirmation.

These are **hypotheses** about how the [three hierarchies](../student-journey.md#required-hierarchies-high-effort) might help students.

- **Balanced** — With no clear intent, an overview and career examples may help a student judge the subject before comparing formats. The main shortcut leads to the format cards.
- **Exploration** — A subject campaign with `intent=explore` leads with an overview and curriculum. Jumping straight to study content may help someone connect modules to careers and consider alternatives before seeing application options.
- **Conversion** — With `intent=apply`, formats and admission come first after the introduction. Someone who has decided may save steps by going directly to a verified application for their selected or sole offering. With several options and no preference, ask them to choose a format first.

In every order, compare duration, tuition arrangements and admission conditions. A related programme opens in exploration and carries over a preferred format only where supported. Students can stop, seek verified advice or try the optional [local brochure simulation](../student-journey.md#local-brochure-simulation) after the curriculum. It uses fictional details and sends nothing. Nobody needs to fill in a form to see their options.

Only offer a direct application when [verification](../adr/0003-evidence.md#destination-checks) shows that the IU destination preserves both programme and format through redirects. Otherwise “Zum Studienmodell” leads to format details. This applies to every card and shortcut.

## What changes with the link?

These [illustrative entries](../student-journey.md#required-bwl-walkthrough-medium-effort) describe expected behaviour. A supported format highlights its benefit, puts its card first and sets an editable brochure default. Alternatives remain available. Missing, invalid or repeated values reset only the affected field. A fresh plain link starts again without profiling the visitor.

| Entry | What the student can do |
| --- | --- |
| `/bwl` | Start balanced, compare [both BWL formats](https://www.iu.de/bachelor/betriebswirtschaftslehre/) and leave the brochure format open. |
| `/bwl?format=dual` | Stay balanced with Duales Studium selected. See that the [practice partner covers tuition](https://www.iu.de/bachelor/betriebswirtschaftslehre/duales-studium/). |
| `/bwl?intent=explore` | Jump to the curriculum, then find the brochure, career paths and related programmes before comparing formats. |
| `/bwl?intent=explore&format=dual` | Explore with the same dual benefit and default. Follow a compatible alternative to see its own dual terms. Reopen plain BWL to clear the preference. |
| `/bwl?intent=apply&format=virtual` | See [flexible, location-independent study](https://www.iu.de/bachelor/betriebswirtschaftslehre/fernstudium/) and the Fernstudium default. Continue to its verified application or format details. |
| `/bwl?intent=apply&format=dual` | Take the equivalent dual route with the tuition benefit. Changing the brochure from Duales Studium to Fernstudium leaves the introduction, order and reading position intact. |

### When the right decision is to stop

At `/psychologie?intent=apply&format=dual`, keep conversion and discard the unsupported preference. [IU lists only Fernstudium for Psychologie](https://www.iu.de/bachelor/psychologie/). Show one card, no dual benefit and no format selector. Apply the same verification rule to Fernstudium.

[This degree cannot lead to psychotherapist licensure even after a relevant master’s](https://www.iu.de/bachelor/psychologie/). A student aiming for that profession needs to know before committing time or sharing information. Put the warning before every application and brochure action, including introductory shortcuts, in all three orders and the [balanced fallback](../adr/0001-static-personalisation.md#first-display-and-recovery) for unavailable, failed or late scripts. Ruling out an unsuitable degree is an informed decision.

## How would we measure success?

Use [one conversion rate](../student-journey.md#required-evaluation-plan-low-effort) across all three orders. Divide sessions with a programme page visit and at least one IU-confirmed application start for any programme by all sessions with a programme page visit. A student who visits BWL and starts applications for Wirtschaftspsychologie and BWL in one session contributes **one** to each count.

A click, a format page visit, a brochure request or simulated success cannot establish a start. Without confirmation from IU the rate is **unknown**.
