# Two BWL page layouts

Open [review.html](review.html) from a local checkout in a browser with JavaScript enabled. No build or server is needed. The review page links to both layouts, a careers shortcut and fictional catalogue selections. Use the A/B links at the top of a prototype to open a neutral version. External links leave the prototype. The brochure preview sends no data.

## What changes

The [IU BWL page](https://www.iu.de/bachelor/betriebswirtschaftslehre/) introduces the programme and brochure before careers and study formats. Both variants keep the black format label, cyan title, section links, career examples, format cards and FAQ. An illustration created for this prototype replaces IU’s photo. The prototypes condense the German copy and omit site-wide navigation.

- **A, career first.** A subject search leads to an overview, job examples and a format comparison. Programme content follows. Admission moves to Details. Try A for visitors who want to connect BWL with a job.
- **B, study choice first.** A campaign or catalogue leads to the formats, careers, overview and admission. Programme content moves to Details. Try B for visitors who already know the subject. They can see practical constraints sooner when scrolling.

Both continue with related programmes, brochure, FAQ, contact and details. A catalogue link jumps to the formats and sets an editable brochure default. The page keeps both formats in view. Neither version infers a preferred location or promises a local offer.

## Simulated walkthrough

Headless Chrome at 320, 390, 768 and 1280 CSS pixels, with a 900 pixel viewport height. Counts start on the neutral page and end at the selected outbound link. They include its activation and exclude scrolling. These are route counts, not measured conversion rates.

| Task | A | B | Friction and recommendation |
| --- | --- | --- | --- |
| Explore careers | Karriere → Projektmitarbeit → Studienmodelle vergleichen → IU format link. Three link activations. | Same three activations. | A introduces the subject before the examples. B puts both format cards before careers, so a mobile visitor can skip them via Karriere. |
| Ready to apply | Studienmodell wählen → IU format link. Two activations. | Same two activations. | Prefer B for scrolling. With the shortcut neither layout saves a click. Both need a further step on IU’s site. |

In each layout, Tab reached the hero link after the two review controls. Enter jumped to the comparison. The next Tab reached Fernstudium. Two more reached Duales Studium. From Karriere, Enter and Tab reached the comparison shortcut. The intervening brochure link adds a Tab between format links. With a dual catalogue entry, the brochure field defaulted to Duales Studium and keyboard input changed it to Fernstudium.

All eight entry links opened the expected state. No horizontal overflow appeared at the four widths. Automated axe-core scans reported no violations of the tested WCAG A and AA rules on neutral entry, dual entry or after a format change with an FAQ open. This was a browser simulation. Screen reader access, physical devices, actual student behaviour and application outcomes remain untested.

## Sources and boundaries

The [BWL introduction, careers, FAQ and details](https://www.iu.de/bachelor/betriebswirtschaftslehre/) support the programme copy. The [format evidence](../../research/journey.md) records duration and the distinction between a campus and a workplace. The [Fernstudium](https://www.iu.de/bachelor/betriebswirtschaftslehre/fernstudium/) and [Duales Studium](https://www.iu.de/bachelor/betriebswirtschaftslehre/duales-studium/) links send visitors to IU for current conditions and costs. Neither link counts as an application start.

[Wirtschaftspsychologie](https://www.iu.de/bachelor/wirtschaftspsychologie/) and [Gesundheitsmanagement](https://www.iu.de/bachelor/gesundheitsmanagement/) are proposed subject alternatives. The four programme destinations and [study advice](https://www.iu.de/beratung/studienberatung/) returned HTTP 200. No forms were submitted.

## Browser previews

| Layout | Desktop | Phone |
| --- | --- | --- |
| A | [1280 px](previews/a1280.png) | [390 px](previews/a390.png) |
| B | [1280 px](previews/b1280.png) | [390 px](previews/b390.png) |

Both previews use the [IU BWL programme](https://www.iu.de/bachelor/betriebswirtschaftslehre/) as their source.
