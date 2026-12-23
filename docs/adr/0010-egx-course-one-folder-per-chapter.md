# 0010. The EGX course keeps each chapter in one folder

- Status: accepted
- Date: 2026-12-23

## Context

The course had one chapter. Its text was in two folders by language, its quiz and myths in TypeScript, its words in a shared
glossary, and its place in the course in another list. The owner wants to finish the course, edit it in code and in /admin,
and let friends take over single chapters.

## Decision

- **One folder per chapter** with `index.en.mdx`, `index.ar.mdx`, `practice.en.yaml` and `practice.ar.yaml`. The folder is
  everything a friend needs, and the list of chapters, the glossary and the final quiz are built from the folders.
- **Practice is data.** Words, myths, checks, games and quizzes are YAML, so /admin can edit them. The number of the right
  answer is written in both files and must match.
- **The build is the safety net.** Different right answers, a missing language, an unknown word or a repeated chapter number
  stops the build with a sentence that names the chapter.
- **Changing numbers live once** in `src/data/egx-facts.json`.
- **Figures stay in code**, with their own words, because their text and behaviour belong together.
- **Text in /admin is edited as raw text**, because the visual editor doesn't know the figures inside it.
- **Wide pages.** The text fills the window, with the contents on one side and the score and key words on the other.

## Consequences

- New chapters are created with `npm run new:chapter`, not in /admin, because a chapter is four files.
- Changing the words inside a figure needs a code edit.
- Text lines are long on very wide screens. That is what the owner asked for; the size of the text grows to balance it.
