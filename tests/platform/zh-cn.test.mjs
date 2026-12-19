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
