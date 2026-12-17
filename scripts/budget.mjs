import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { strict as assert } from 'node:assert'

assert.deepEqual(readdirSync('dist'), ['index.html'], 'The offline release must be self-contained')
const file = readFileSync('dist/index.html')
const gz = gzipSync(file).length
console.log(`Offline file ${file.length} B · gzip ${gz} B`)
assert(file.length < 1_600_000 && gz < 800_000, 'Review asset size before releasing')
