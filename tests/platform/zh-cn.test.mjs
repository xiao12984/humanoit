import test from 'node:test'
import assert from 'node:assert/strict'
import {translateText} from '../../src/app/zh-cn.js'

test('translates the role-creation workflow labels in the navigation and overview',()=>{
  for(const [english,chinese] of [
    ['Human wizard','角色创建向导'],['Ideation','构思'],['Preview assets','预览参考图'],
    ['Body','身体'],['Head','头部'],['Hair','头发'],['Clothing','服装'],
    ['Final fitting','最终拟合'],['Final result','最终结果'],
    ['Final fitting · Locked','最终拟合 · 已锁定'],
    [' Back to editor · Wizard saved in this browser ',' 返回编辑器 · 向导进度已保存在此浏览器 ']
  ]) assert.equal(translateText(english),chinese)
})

test('keeps counts and provider names, translates the consent and setup copy',()=>{
  assert.equal(translateText('Review 3 fits'),'审核 3 项拟合')
  assert.equal(translateText('5 refs'),'5 张参考图')
  assert.equal(translateText('2 in progress · 4 waiting'),'2 项进行中 · 4 项等待中')
  assert.equal(translateText('Open Settings → Integrations → Nano Banana to manage your API key'),
    '前往设置 → 集成 → Nano Banana 管理 API 密钥')
  assert.match(translateText('Approval starts one paid Tripo head scan with your paired assistant.'),/付费 Tripo/)
  assert.equal(translateText('Up to 186 MB of editor files'),'编辑器文件最多 186 MB')
  assert.equal(translateText('MIRX_F06_Override.humanoit'),null)
  assert.equal(translateText('角色创建向导'),null)
})

test('translates menu actions, body-engine warnings and MCP configuration without translating brands',()=>{
  const samples=[
    ['Save as…','另存为…'],['Change Body Engine','切换身体建模引擎'],
    ['Choose a body engine','选择身体建模引擎'],
    ['Copy pairing and wizard instructions','复制配对和向导指令'],
    ['Connected · Inspect only · Browser storage unavailable, pairing lasts for this tab',
      '已连接 · 仅查看 · 浏览器存储不可用，配对仅在此标签页有效'],
    ['Enable Nano Banana','启用 Nano Banana'],['Tripo API key','Tripo API 密钥']
  ]
  for(const [english,chinese] of samples)assert.equal(translateText(english),chinese)
  assert.equal(translateText('Nano Banana'),null)
  assert.equal(translateText('Tripo'),null)
  assert.equal(translateText('Allow the connected assistant to list, open and save projects, load hairstyles, fit meshes and write GLBs in the Projects folder?'),
    '允许已连接的助手列出、打开和保存项目，加载发型、拟合网格，并将 GLB 写入项目文件夹吗？')
})
