// Plugin v3 applies "paths" only on write. Filter old snapshots before Pinia patches the store.
export function persistFields(...fields) {
  return {
    paths: fields,
    serializer: {
      serialize: JSON.stringify,
      deserialize(text) {
        const saved = JSON.parse(text)
        return Object.fromEntries(fields.filter(field => Object.hasOwn(saved, field))
          .map(field => [field, saved[field]]))
      }
    }
  }
}
