# Three BWL page layouts

## Design review for issue #14

**Try C for a first visit.** It keeps the [IU heading and format patterns](../../research/design.md) and A’s career examples. Readers who scroll see the curriculum and admission before the application links. They also wait longer to see costs. Compare that trade-off with A and B. The hero shortcut still reaches either application in two link activations. This is a proposal for review, with no evidence yet about student preferences.

Open C in [review.html](review.html). Use the bottom arrows or Left and Right to cycle through `?variant=a`, `b` and `c`. Switching reloads the original catalogue choice and keeps the current fragment. The header opens neutral layouts without review controls.

| [IU BWL](https://www.iu.de/bachelor/betriebswirtschaftslehre/) example | Desktop | Phone | What to check |
| --- | --- | --- | --- |
| Betriebswirtschaftslehre | [1280 px](previews/c1280.png) | [390 px](previews/c390.png) | Follow the wrapped heading, careers, curriculum and admission to both format cards. |
| BWL, partial coverage | [1280 px](previews/c1280single.png) | [390 px](previews/c390single.png) | One full-width card, no redundant selector, comparison prompt, FAQ or related programme links. |

Use the same hero, section navigation, career list, format cards and brochure block across layouts. Build links from the sections present, in reading order. Keep the contact link available when FAQ is absent. The compact example deliberately shows only Fernstudium and discloses the other offer.

Try the dual catalogue link. On a phone the dual card comes first. Follow its brochure link, press Tab and type F to choose Fernstudium. Only the form changes. A fresh neutral entry leaves the field blank. No preference is stored.

Headless Chrome at 320, 390, 768 and 1280 CSS pixels found no horizontal overflow or dangling internal links across the three layouts and four entries (neutral, dual, distance and compact). Enter on the hero shortcut then Tab reached the first application. Switching C to A preserved the dual entry and section. Axe-core reported no WCAG A or AA violations in C on these entries or after editing the dual default. Screen reader and physical device checks remain open.

Open [review.html](review.html) from a local checkout in a browser with JavaScript enabled. No build or server is needed. The review page links to three layouts, a careers shortcut and fictional catalogue selections. Use the A/B/C links at the top of a prototype to open a neutral version. External links leave the prototype. The brochure preview sends no data.

## What changes

The [IU BWL page](https://www.iu.de/bachelor/betriebswirtschaftslehre/) introduces the programme and brochure before careers and study formats. All three variants keep the black format label, cyan title, section links, career examples, format cards and FAQ. An illustration created for this prototype replaces IU’s photo. The prototypes condense the German copy and omit site-wide navigation.

- **A, career first.** A subject search leads to job examples and then the format comparison. The overview, curriculum and brochure form follow. Try A for visitors who want to connect BWL with a job.
- **B, study choice first.** A campaign or catalogue leads to the formats, careers and the combined programme section. Programme content moves to Details. Try B for visitors who already know the subject. They can see practical constraints sooner when scrolling.

A and B finish with admission, related programmes, FAQ and contact. The brochure form closes the programme section in both versions. A catalogue link jumps to the formats and sets an editable brochure default. At widths up to 850 CSS pixels, the selected card comes first in both reading and keyboard order. Desktop keeps the cards side by side. The page keeps both formats in view. Neither version infers a preferred location or promises a local offer.

### Review updates

All three layouts use tighter spacing and alternate full-width white and light grey sections in reading order. The study format cards, related programmes and brochure retain their pale cyan backgrounds. Career cards keep their cyan top border. Full-width blue highlight sections are deferred.

Section links stay on one row. On narrow screens, swipe horizontally or use the chevrons to reveal more links. In C, Tab and Shift+Tab kept each focused link visible at 320, 390 and 768 CSS pixels. Enter on Kontakt reached the contact section. At 1280 pixels all links fit without chevrons.

## Earlier A and B walkthrough (issue #16)

The distances below describe the original #16 prototypes before the spacing and navigation changes. The previews show the revised layouts.

Headless Chrome covered both layouts at 320, 390, 768 and 1280 CSS pixels. The detailed walkthrough below used 390 × 844 and 1280 × 900. Each journey used a neutral entry and both catalogue links. No application was submitted.

### Scrolling from neutral entry

The table gives the minimum downward scroll in CSS pixels to reveal the entire first job title (Projektmitarbeit), format heading or application button. Each value is the bottom edge of that element minus the viewport height, with a minimum of zero. The heading marks the start of the comparison. On a phone, visitors must scroll further to read the second card.

| Width | Layout | First job title | Format heading | Fernstudium button | Duales Studium button |
| --- | --- | ---: | ---: | ---: | ---: |
| 390 | A | 76 | 721 | 1183 | 1702 |
| 390 | B | 1319 | 0 | 366 | 885 |
| 1280 | A | 0 | 235 | 687 | 687 |
| 1280 | B | 626 | 0 | 182 | 182 |

A puts careers first and lets readers scroll straight into the comparison. In B, the comparison shortcut after the jobs saves scrolling back up. B shows the first application button 817 pixels earlier on mobile and 505 pixels earlier on desktop. These distances do not establish an effect on application rates.

### Catalogue entry and keyboard routes

Both catalogue links open at the format comparison. In both layouts the selected application button was fully visible without scrolling. On mobile its bottom edge was 571–572 pixels from the top for Fernstudium and 617–618 for Duales Studium. On desktop both buttons ended at 568 pixels. To explore careers from this entry, scroll up in A or down in B.

- **Explore careers.** Activate Karriere, read the example, then activate Studienmodelle vergleichen and the intended application link. That takes three link activations.
- **Ready to apply.** From the hero, activate Studienmodelle vergleichen and the application link. That takes two activations. A catalogue entry already at the cards needs only the application link.

In all twelve combinations of layout, entry and viewport, Enter on either comparison shortcut followed by Tab reached the first application link. With a stacked dual entry this was Duales Studium. Otherwise it was Fernstudium. Two more Tabs reached the second application link via the first brochure link. The walkthrough stopped at the verified destination URL. The brochure selection remained editable.

All eight review links opened the expected state. No horizontal overflow appeared at the four widths. Automated axe-core scans reported no violations of the tested WCAG A and AA rules on neutral entry, dual entry or after a format change with an FAQ open. Screen readers, physical devices and real student outcomes remain untested.

## Sources and boundaries

The [BWL introduction, careers, FAQ and details](https://www.iu.de/bachelor/betriebswirtschaftslehre/) support the programme copy. The [format evidence](../../research/journey.md) records duration and the distinction between a campus and a workplace. The [Fernstudium](https://www.iu.de/bachelor/betriebswirtschaftslehre/fernstudium/) and [Duales Studium](https://www.iu.de/bachelor/betriebswirtschaftslehre/duales-studium/) pages document the study conditions. These references are for reviewers. The prototype links directly to the [distance learning application](https://www.iu.de/obw/fs/) and [dual study application](https://www.iu.de/obw/ds/).

[Wirtschaftspsychologie](https://www.iu.de/bachelor/wirtschaftspsychologie/) and [Gesundheitsmanagement](https://www.iu.de/bachelor/gesundheitsmanagement/) are proposed subject alternatives. Both application forms, both related programmes and [study advice](https://www.iu.de/beratung/studienberatung/) returned HTTP 200. No forms were submitted.

## Browser previews

| Layout | Desktop | Phone |
| --- | --- | --- |
| A | [1280 px](previews/a1280.png) | [390 px](previews/a390.png) |
| B | [1280 px](previews/b1280.png) | [390 px](previews/b390.png) |

Both previews use the [IU BWL programme](https://www.iu.de/bachelor/betriebswirtschaftslehre/) as their source.
