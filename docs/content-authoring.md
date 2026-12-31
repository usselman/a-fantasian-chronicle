# Writing a folio

Start in `src/content/documents`. A new page needs a reason to exist for someone in this world.

## The mystery

In `mysteries.ts`, give a mystery a concrete object, a miracle, a command that can be acted upon, an invocation, a response, a hidden teaching, a physical consequence and a marginal observation. Write a second account for the same object in `rivals`. If the miracle changes, change the evidence left behind. The page glyph comes from the seed automatically.

The sign must be a lower-case past-tense clause that can follow both “when” and “they say that”. Keep the command in the imperative without a final stop. The other sentences carry their own punctuation. Check the response by reading it aloud after each stanza.

## The voices

`leaf.ts` holds the people and material details shared by a seed. Keep related choices together. A glassblower's small gift, habitual gesture, and its effect are chosen as one unit. Add a writer to the registry in `families.ts` and use the typed helpers for paragraphs, verse, rubrics, quotations, lists, genealogies and damage.

| File | What to keep together |
| --- | --- |
| `voices.ts` | The threshold and return of a dream. The occasion, consequence, request and closing of a letter. |
| `songs.ts` | A call and its answering voice. A loss and the physical detail that comes back in the last stanza. |
| `tales.ts` | A parable’s problem and reversal, a missing property of the world and its origin, a vow and a relic. |
| `records.ts` | A decree and its aftermath, a rule and its exception, an animal and its teaching, a line of descent and the reason it breaks, a cycle and its observances. |
| `readings.ts` | A saying and the gesture that transmits it, a problem of interpretation and its cost, an omen and its fulfillment. |

Choose a stable movement name for the return value. Use the short, long and dense flags to vary how much of the event is witnessed. Never put the only request, answer or reversal behind a length flag. Keep at least one paragraph or stanza for the annotator. The annotation pass finds the sign or the object in the actual text and links a witness to that passage.

Only myths, parables and hymns carry a separate title. Keep each set of possible titles with its plot or choir and choose one with `l.heading`. That draw is independent of the story, so editing a title leaves the reading intact. Other forms open directly or carry their own rubric, such as the dedication of a lament. The mystery’s name still identifies the observance in a calendar.

## Reading aloud

These commands compare three versions of one event. Omit `--exact` and add `--count 10` to read ten different events in a single form.

```sh
npm run sample -- --family dream --seed reading-3 --exact
npm run sample -- --family epistle --seed reading-3 --exact
npm run sample -- --family hymn --seed reading-3 --exact
npm run validate:content
npm run check
```
