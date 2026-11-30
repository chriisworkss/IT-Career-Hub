# Adding questions

Lesson checks supply the basic single-choice bank. Add standalone questions in `src/content/index.ts` with a unique ID, lesson, subject, topic, level, kind, answer, original explanation, and primary source.

A single, fill, numeric, configuration, or troubleshooting answer uses a string. Multiple choice uses an array of valid choices. Matching uses prompt keys and expected values. Boolean questions supply True and False choices. Keep distractors plausible, independently check calculations, and explain reasoning.

Run the content validator and grading tests. Preserve stable question IDs for existing examination history.
