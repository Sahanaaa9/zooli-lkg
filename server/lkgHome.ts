import { cpSync, existsSync, mkdirSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

/**
 * Build only: makes the Zooli LKG English app (zooli-lkg-english/app) the home page of the site.
 * The React demo keeps working at /demo. To go back to the demo as the home page, remove
 * lkgHome() from vite.config.ts.
 */
export function lkgHome(): Plugin {
  let out = 'dist'
  let root = process.cwd()
  return {
    name: 'zooli-lkg-home',
    apply: 'build',
    configResolved(c) {
      root = c.root
      out = resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const app = resolve(root, 'zooli-lkg-english/app')
      if (!existsSync(app) || !existsSync(resolve(out, 'index.html'))) return
      mkdirSync(resolve(out, 'demo'), { recursive: true })
      renameSync(resolve(out, 'index.html'), resolve(out, 'demo/index.html'))
      cpSync(app, out, { recursive: true })
    },
  }
}
