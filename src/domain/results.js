function scoreDisplays(record, highestScore) {
  if (!record.sumScore) {
    return { percentage: '0.00', count: '0.00', full: '0.00' }
  }
  const percentage = ((record.sumScore / highestScore) * 100).toFixed(2)
  const count = `${record.pointadd}-${record.pointmin}=${record.sumScore}`
  return { percentage, count, full: `${percentage}(${count})` }
}

function rankGroup(records, descending) {
  const direction = descending ? -1 : 1
  records.sort((a, b) => direction * (a.sumScore - b.sumScore))
  const highestScore = records[descending ? 0 : records.length - 1].sumScore
  const nameCounts = new Map()
  for (const { name } of records) {
    if (name) {
      const key = name.trim()
      nameCounts.set(key, (nameCounts.get(key) || 0) + 1)
    }
  }
  return records.map((record, index) => ({
    record,
    rank: descending ? index + 1 : records.length - index,
    repeatName: nameCounts.get(record.name?.trim()) > 1,
    scores: scoreDisplays(record, highestScore),
  }))
}

// Group copies hold the original records so a displayed row can be removed by identity.
export function rankGames(records, sortOrder) {
  const groups = Object.create(null)
  for (const record of records) {
    const group = groups[record.game] ??= []
    group.push(record)
  }
  return Object.entries(groups).map(([game, group]) => ({
    game,
    rows: rankGroup(group, sortOrder === '1'),
  }))
}
