/**
 * What can be scrolled, such as a wide table, needs a name for people who cannot see it. It is made from the chapter
 * that it stands in: "Table: Results". The second one in a chapter is "Table: Results, 2".
 */
export function names(beginning = '') {
  let chapter = beginning
  const used = new Map<string, number>()
  return {
    enter(title: string) {
      chapter = title
    },
    nameFor(kind: string) {
      const name = chapter ? `${kind}: ${chapter}` : kind
      const times = (used.get(name) ?? 0) + 1
      used.set(name, times)
      return times > 1 ? `${name}, ${times}` : name
    },
  }
}
