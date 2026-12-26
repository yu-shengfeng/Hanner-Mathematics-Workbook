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

export function searchBook(book, { text = '', page, chapter } = {}) {
  const query = normalize(text)
  const result = []
  for (const section of book.chapters) {
    const chapterNumber = section.folder.split('/').at(-1).match(/^\d+/)?.[0]
    if (chapter && Number(chapterNumber) !== chapter) continue
    const wholeChapter = normalize(section.title).includes(query)
    const matches = (item) =>
      wholeChapter ||
      normalize(
        [
          item.title,
          item.source,
          item.note,
          item.provenance,
          item.folder.slice(section.folder.length + 1),
        ]
          .filter(Boolean)
          .join(' '),
      ).includes(query)
    const topics = section.topics.filter(
      (item) => matches(item) && (!page || pageMatch(item, page)),
    )
    const activities = section.activities.filter(
      (item) =>
        (!page || pageMatch(item, page)) &&
        (matches(item) ||
          topics.some(
            (t) =>
              item.folder === t.folder ||
              item.folder.startsWith(t.folder + '/'),
          )),
    )
    if (
      activities.length ||
      topics.length ||
      (wholeChapter && (!page || section.page === page))
    ) {
      result.push({
        ...section,
        topics,
        activities,
        hasActivities: section.activities.length > 0,
      })
    }
  }
  return result
}
