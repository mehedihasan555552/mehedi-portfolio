// Lets "node --test" find "@/lib/x" and files without their ending, as the site's build does.
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

const src = new URL('../src/', import.meta.url)
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith('@/') && !name.startsWith('.')) return next(name, context)
    const url = name.startsWith('@/') ? new URL(name.slice(2), src) : new URL(name, context.parentURL)
    const found = ['', '.ts', '.tsx'].map(end => new URL(url.href + end)).find(u => existsSync(fileURLToPath(u)))
    return next((found ?? url).href, context)
  },
})
