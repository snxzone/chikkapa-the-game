import { readFileSync, writeFileSync } from 'node:fs'
const notices = ['three', '@fontsource/fredoka', '@fontsource/nunito']
  .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
  .join('\n')
const html = readFileSync('dist/index.html', 'utf8')
const text = notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
writeFileSync(
  'dist/index.html',
  html.replace('</body>', '<pre id="third-party-notices" hidden>' + text + '</pre></body>'),
)
