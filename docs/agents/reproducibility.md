# Reproducing the submission

A reviewer should be able to reproduce the five submitted programme pages and check the results from a clean checkout. Use the [requirements](../requirements.md) for the checks and the [student journey](../student-journey.md) for expected behaviour.

## Generation and validation

- Document prerequisites and exact commands for setup, generation and validation in the submission README. Supply scripts that require no manual file preparation. Keep dependency versions reproducible.
- Include the saved public inputs needed to rebuild the pages, including reviewed content, assets and supporting evidence. After setup, generation and validation from those inputs must work without live IU access, external services, API keys or AI credentials.
- Commit generated pages and their required assets. Correct inputs or the generator, then regenerate. Never edit generated output by hand.
- Verify the documented steps in a clean checkout. Compare regenerated files with the committed output. Investigate unexplained differences and review intentional changes alongside their inputs. Run validation on all pages and variants. Report failures with the affected item and reason and return a nonzero exit code.

## Source refresh

Document a separate, explicit refresh command. Refresh only from public sources. Record source locations and retrieval dates, review changed claims and asset rights, then regenerate and validate. Keep the saved inputs available so an unavailable source cannot prevent reproducing the last reviewed submission.
