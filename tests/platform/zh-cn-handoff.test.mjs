import test from 'node:test'
import assert from 'node:assert/strict'
import {wizardInstructions} from '../../src/wizard/handoff.js'
import {firstPairCopyZh,pairingLaunchZh,reconnectCopyZh} from '../../src/automation/pairing-copy.js'

const origin='http://127.0.0.1:5848',id='fixture-wizard'

test('copied instructions have Chinese prose and preserve pairing line, interface names and events',async()=>{
  const line='配对示例（测试用）'
  const calls=[]
  const assistant={enabled:true,paired:false,async pairingLine(zh){calls.push(zh);return line}}
  const en=await wizardInstructions(id,origin,assistant,false)
  const zh=await wizardInstructions(id,origin,assistant,true)
  assert.deepEqual(calls,[false,true])
  assert.equal(zh.split('\n')[1],line)
  assert.match(en,/^Start or resume building/)
  assert.match(zh,/^现在就在 Humanoit/)
  assert(zh.includes(origin))
  assert(zh.includes(JSON.stringify({wizardId:id})))
  for(const key of new Set(en.match(/humanoit_[a-z_]+|humanoit:\/\/[a-z-]+/g)))assert(zh.includes(key),key)
  for(const event of ['{"type":"progress","nodeId":"ideation","status":"working","summary":"Reviewing your references"}','{"type":"scan","nodeId":"head"}'])
    assert(zh.includes(event))
  assert(zh.includes('waitMs:25000'))
  assert(zh.includes('不要保存或复述一次性配对码'))
})

test('the Chinese pairing and reconnect instructions preserve the exact machine inputs',()=>{
  const profile='--profile=fixture-only'
  const config={command:'node',args:['mcp/server.mjs',origin,profile]}
  const launch=pairingLaunchZh(config,origin,[profile])
  assert(launch.endsWith(JSON.stringify(config)))
  const first=firstPairCopyZh(launch,'fixture-code',5867)
  assert.match(first,/humanoit_pair，code 为 fixture-code，port 为 5867/)
  assert(first.includes('humanoit_inspect'))
  const linked=reconnectCopyZh(launch,true)
  assert(linked.includes(JSON.stringify(config)))
  assert(!linked.includes('fixture-code'))
  assert(pairingLaunchZh(null,origin,[profile]).includes('node mcp/server.mjs '+origin+' '+profile))
})
