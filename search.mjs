// Shared by the desktop shelf and the agent's read-only lookup command.
function pageMatch(item, page) {
  return String(item.pdf)
    .split(',')
    .some((range) => {
      const [first, last = first] = range.trim().split(/[–-]/).map(Number)
      return page >= first && page <= last
    })
}
function normalize(value) {
  return value
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[-_\s]+/g, ' ')
    .trim()
}

export function searchBook(
  book,
  { text = '', page, chapter, question = '' } = {},
) {
  const query = normalize(text)
  const words = query.split(' ')
  // A complete suffix matches "Example 6(a)" but not "Example 16(a)".
  const target = question.trim().toLowerCase()
  const result = []
  for (const section of book.chapters) {
    const chapterNumber = section.folder.split('/').at(-1).match(/^\d+/)?.[0]
    if (chapter && Number(chapterNumber) !== chapter) continue
    const wholeChapter = normalize(section.title).includes(query)
    const matches = (item) => {
      if (wholeChapter) return true
      const description = normalize(
        [
          section.title,
          item.id,
          item.title,
          item.source,
          item.question,
          item.note,
          item.provenance,
          ...(item.descriptions || []),
          item.folder.slice(section.folder.length + 1),
        ]
          .filter(Boolean)
          .join(' '),
      )
      return words.every((word) => description.includes(word))
    }
    const topics = section.topics.filter(
      (item) => matches(item) && (!page || pageMatch(item, page)),
    )
    const activities = section.activities.filter(
      (item) =>
        (!target ||
          (' ' + (item.question || '').trim().toLowerCase()).endsWith(
            ' ' + target,
          )) &&
        (!page || pageMatch(item, page)) &&
        (matches(item) ||
          topics.some(
            (t) =>
              item.folder === t.folder ||
              item.folder.startsWith(t.folder + '/'),
          )),
    )
    if (target && !activities.length) continue
    if (
      activities.length ||
      topics.length ||
      (wholeChapter && (!page || section.page === page))
    ) {
      result.push({
        ...section,
        topics: target ? [] : topics,
        activities,
        hasActivities: section.activities.length > 0,
      })
    }
  }
  return result
}
