# Standard lesson template

## Reading hierarchy

Use a separate heading for each topic within a chapter. For related interactive topics, use `TeachingGroup` as in CAA. For simple sections, use an `h3` followed by paragraphs, or an unstyled `section` with its own `h3`.

Keep one main point per paragraph. In plain text a deliberate newline introduces an indented explanation. Keep closely related sentences together. Use a list for peers, `TeachingRows` for named findings and a separate aside for warnings. In custom components that render their own paragraphs, use `readingLines(text)` from `LessonReading.jsx` for multiline copy. Leave decorative markers to the shared CSS to preserve text selection and RTL layout.

## Shell

`StandardLessonShell` is the reusable contract for RadYar lesson pages.

- `Newsreader` is used for editorial headings; `Inter` is used for UI and body copy.
- Every lesson supplies its own ambient `backgroundImage`, compact subject-specific `heroImage`, optional `heroImageOpacity`, and palette through the `theme` prop. The ambient image covers the lesson; the subject image is rendered inside and clipped to the title area.
- Supply translated `heroImageAlt` to render the maintained accessible `LessonHero` with the topic image, title and language. Without this opt-in, existing consumers retain their current decorative CSS hero. No subtitle is introduced.
- `syncHashNavigation` opts a lesson into location synchronization: a direct/changed hash or history navigation opens the matching chapter, or the independently disclosed summary. Returning to an empty hash selects the first teaching chapter. Unknown/malformed hashes leave the current chapter alone. Event listeners are cleaned up when the section set changes or the shell unmounts; language changes retain the current hash target. Existing consumers without this flag retain their previous behavior.
- Hero artwork is displayed at 1.5× scale without being clipped by the title row; it may continue behind the action and progress area, whose controls always stay above it. In Persian/RTL it moves to the left, mirrors, and reverses its fade mask so the artwork remains visible while the title keeps clear reading space.
- The hero action order is Take Home Message, MCQ, then Flashcards. Real lessons provide lesson-specific links; the test page may keep actions inert.
- Only teaching sections count toward progress. The emphasized Take Home Message is a summary and is excluded from read tracking and the learning-path sidebar.
- The first teaching section opens on entry. Opening another teaching section closes the previous one, and Lernpfad navigation aligns the selected section at the top of the viewport.
- Take Home Message starts closed and uses its own disclosure state, independent of the teaching-section accordion.
- `LessonSection` provides the standard accordion and read-state control. Its read-state control is always the final item, including in section bodies that visually reorder examples.
- `TakeHomeList` keeps multiple expanded points open at the same time.
- `LessonSources` belongs below the complete lesson, not inside a single section.
- `InteractiveTeachingGroups` is the standard pattern when one section contains two or more clearly separated teaching sub-sections: topics are selected on the left and their explanation appears on the right. Use its optional visual renderer for a compact diagram or image that changes with the selected topic.
- In Persian/RTL, `InteractiveTeachingGroups` reverses both the desktop layout and its column proportions: the narrower topic selector is on the right and the wider explanation is on the left. The mobile layout remains stacked.
- Page-specific teaching modules, tables, cases, and images stay in the lesson module and inherit the shell typography and color tokens.
