const types = new Map()

export function registerQuestionType(type) {
  if (types.has(type.id)) {
    console.warn(`Question type "${type.id}" already registered`)
    return
  }
  types.set(type.id, type)
}

export function getQuestionType(id) {
  return types.get(id)
}

export function getEnabledTypes() {
  return [...types.values()]
}

export function pickRandomType() {
  const all = getEnabledTypes()
  return all[Math.floor(Math.random() * all.length)]
}
