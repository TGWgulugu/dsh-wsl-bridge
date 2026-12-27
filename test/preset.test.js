// Keep the WSL preset loadable when DSH retires built-in plugins.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

assert.doesNotMatch(patch, /@deepseek-ai\/dsh-tool-subagent-control\/list-agents/u)
assert.match(patch, /name: '@deepseek-ai\/dsh-tool-subagent-control'/u)
console.log('ok   preset: subagent control uses the current package entry')

const legacy = patch.match(/- id: legacy-workflow\r?\n([\s\S]*?)(?=\r?\n {10}- id:)/u)?.[1]
assert.ok(legacy)
assert.doesNotMatch(patch.replace(legacy, ''), /dsh-workflow-ptc|dsh-tool-workflow|workflowEngine/u)
assert.doesNotMatch(legacy, /tool-subagent/u)
const condition = legacy.match(/disabled: !!js >-\r?\n([\s\S]*?)\r?\n +isolate:/u)?.[1]
assert.ok(condition)
function workflowDisabled(missing) {
  function resolve(name) {
    if (name === missing) throw new Error('module unavailable')
    return name
  }
  const modules = { createRequire: () => ({ resolve }) }
  return runInNewContext(condition, { process: { getBuiltinModule: () => modules }, baseUrl: import.meta.url })
}
assert.equal(workflowDisabled('@deepseek-ai/dsh-workflow-ptc'), true)
assert.equal(workflowDisabled('@deepseek-ai/dsh-tool-workflow'), true)
assert.equal(workflowDisabled(), false)
console.log('ok   preset: workflow needs both legacy packages and is independent of subagents')

const subagent = patch.match(/- id: tool-subagent\r?\n([\s\S]*?)(?=\r?\n +- id:)/u)?.[1]
assert.equal(typeof subagent, 'string')
assert.match(subagent, /provider: spawn\s+toolName: subagent\b/u)
assert.match(subagent, /modelSelection: true/u)
assert.match(subagent, /modelDiscovery: true/u)
assert.match(patch, /- id: tool-subagent-fork[\s\S]+?provider: fork\s+toolName: subagent_fork/u)
assert.doesNotMatch(patch, /modelSelectionSettings/u)
console.log('ok   preset: spawned subagents use the current model options')

assert.equal(pkg.engines.dsh, '>=0.2.2-rc.1')
assert.equal(pkg.dsh.engines.dsh, pkg.engines.dsh)
assert.equal(pkg.peerDependencies['@deepseek-ai/dsh'], pkg.engines.dsh)
console.log('ok   preset: all compatibility gates require the supported DSH version')

console.log('4 preset checks passed')
