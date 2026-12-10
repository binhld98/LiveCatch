import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

type OxlintConfig = {
  overrides?: { files: string[] }[]
}

const kebabCase = /^[a-z0-9]+(-[a-z0-9]+)*$/

function listFolders(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dir, entry.name))
}

function listFoldersDeep(dir: string): string[] {
  return listFolders(dir).flatMap((folder) => [folder, ...listFoldersDeep(folder)])
}

// oxlint can't tell a feature with no zone from one that follows the rules, so this does.
function featuresWithoutZone(): string[] {
  const config = JSON.parse(readFileSync('.oxlintrc.json', 'utf8')) as OxlintConfig
  const zoned = new Set(config.overrides?.flatMap((override) => override.files))
  return listFolders('src/features').filter((feature) => !zoned.has(`${feature}/**`))
}

function badFolderNames(): string[] {
  return listFoldersDeep('src').filter((folder) => {
    const name = folder.split('/').at(-1) ?? ''
    return name !== '__tests__' && !kebabCase.test(name)
  })
}

const problems = [
  ...featuresWithoutZone().map(
    (feature) =>
      `${feature} has no import zone in .oxlintrc.json. Add one like src/features/channels.`,
  ),
  ...badFolderNames().map((folder) => `${folder} isn't kebab-case.`),
]

for (const problem of problems) console.error(problem)
process.exitCode = problems.length > 0 ? 1 : 0
