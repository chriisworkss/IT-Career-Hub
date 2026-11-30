# Adding courses

1. Add a course record to `src/content/modules.ts` or the relevant catalog module. Give it a stable slug, source, prerequisite, difficulty, and display color.
2. Write lessons with the existing lesson builder and a distinct stable slug for each. Include meaningful instruction, an original example, terminology, and a three-choice knowledge check with an explanation.
3. Add Markdown, code, or an instructional Mermaid diagram with a text description when useful. Attach a more specific primary source to the lesson when available.
4. Reference the course ID from relevant path milestones. Run `npm run inventory` and open the course, reader, previous and next links, and global search.
