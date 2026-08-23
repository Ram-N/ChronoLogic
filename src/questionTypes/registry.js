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

export function pickRandomType(game) {
  const all = getEnabledTypes()
  const pool = game ? all.filter(t => t.game === game) : all
  return pool[Math.floor(Math.random() * pool.length)]
}
