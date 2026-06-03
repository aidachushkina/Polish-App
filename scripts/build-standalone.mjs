// Собирает автономный однофайловый билд: встраивает CSS и JS прямо в HTML,
// чтобы приложение открывалось двойным щелчком без сервера.
// Запуск: npm run build && node scripts/build-standalone.mjs
import fs from 'node:fs'
import path from 'node:path'

const dist = 'dist'
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const assets = path.join(dist, 'assets')

for (const file of fs.readdirSync(assets)) {
  const content = fs.readFileSync(path.join(assets, file), 'utf8')
  if (file.endsWith('.css')) {
    html = html.replace(new RegExp('<link[^>]*' + file + '[^>]*>'), () => `<style>\n${content}\n</style>`)
  } else if (file.endsWith('.js')) {
    html = html.replace(
      new RegExp('<script[^>]*' + file + '[^>]*></script>'),
      () => `<script type="module">\n${content}\n</script>`,
    )
  }
}

fs.writeFileSync('polski-app.html', html)
const remaining = (html.match(/assets\/index/g) || []).length
console.log(`polski-app.html written (${(html.length / 1024).toFixed(0)} KB), external asset refs: ${remaining}`)
if (remaining > 0) process.exit(1)
