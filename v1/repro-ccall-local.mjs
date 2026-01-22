import WaSqliteNodeFactory from './register-noop.mjs'

const iterations = Number.parseInt(process.env.ITERATIONS ?? '5000', 10)

const shouldNeverHappen = (msg, ...args) => {
  console.error(msg, ...args)
  throw new Error(`This should never happen: ${msg}`)
}

const runIteration = async () => {
  const module = await WaSqliteNodeFactory()
  const ccall = module.ccall

  const initRc = module._sqlite3_initialize()
  if (initRc !== 0) {
    return shouldNeverHappen('sqlite3_initialize failed', { initRc })
  }

  const dbPtr = module._malloc(4)
  const nameLength = module.lengthBytesUTF8(':memory:') + 1
  const namePtr = module._malloc(nameLength)
  try {
    module.stringToUTF8(':memory:', namePtr, nameLength)
    module.HEAP32[dbPtr >> 2] = 0

    const rc = module._sqlite3_open(namePtr, dbPtr)
    if (rc !== 0) {
      return shouldNeverHappen('sqlite3_open failed', { rc })
    }

    const db = module.HEAP32[dbPtr >> 2]
    ccall('RegisterExtensionFunctions', 'void', ['number'], [db])
    module._sqlite3_close(db)
  } finally {
    module._free(namePtr)
    module._free(dbPtr)
  }
}

const main = async () => {
  for (let i = 0; i < iterations; i += 1) {
    try {
      await runIteration()
    } catch (error) {
      console.error(`Error at iteration ${i + 1}:`, error)
      return shouldNeverHappen('Iteration failed', { iteration: i + 1, error })
    }
  }
}

main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
})
