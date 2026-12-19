// Humanoit 简体中文运行时翻译层（非侵入式，不改动原界面代码）。
// 用法：在入口最先 import 本模块；默认启用中文，右下角按钮可切换英文。
import {EXACT, NORMALIZE} from './zh-cn-dict.js'
import {GLOSSARY} from './zh-cn-glossary.js'
import {WIZARD_ZH} from './zh-cn-wizard.js'
import {SETTINGS_ZH} from './zh-cn-settings.js'

const STORAGE_KEY = 'humanoit.lang'
const SKIP_SELECTOR = 'script,style,noscript,code,pre,.hw-message p,.hw-apparel-issues,[data-zh-ignore],.zh-ignore'

// ---------- 词典准备 ----------
const exact = new Map()
const exactLower = new Map()
for (const [k, v] of Object.entries({...EXACT, ...WIZARD_ZH, ...SETTINGS_ZH})) {
  const n = NORMALIZE(k).trim()
  const val = v.trim()
  exact.set(n, val)
  if (!exactLower.has(n.toLowerCase())) exactLower.set(n.toLowerCase(), val)
}

// 词汇表：全部小写
const glossary = new Map()
for (const [k, v] of Object.entries(GLOSSARY)) glossary.set(k.toLowerCase(), v)

// 简单复数/词形回退：仅在原词查不到时尝试
function glossWord(w) {
  if (glossary.has(w)) return glossary.get(w)
  if (w.endsWith('ies') && glossary.has(w.slice(0, -3) + 'y')) return glossary.get(w.slice(0, -3) + 'y')
  if (w.endsWith('es') && glossary.has(w.slice(0, -2))) return glossary.get(w.slice(0, -2))
  if (w.endsWith('s') && glossary.has(w.slice(0, -1))) return glossary.get(w.slice(0, -1))
  if (w.endsWith('ing') && glossary.has(w.slice(0, -3))) return glossary.get(w.slice(0, -3))
  return undefined
}

// 按词表组合翻译：要求所有英文单词都能在词表中找到，否则返回 null（保留英文，避免半中半英的乱译）
function composeGlossary(core) {
  if (!core || core.length > 64) return null
  if (/[.,;:!?"“”()]/.test(core) && !/^\w+\s*\([^)]{1,12}\)$/.test(core)) return null
  const alpha = []
  const re = /[A-Za-z]+(?:'[A-Za-z]+)?/g
  let m
  while ((m = re.exec(core))) alpha.push({word: m[0], start: m.index, end: m.index + m[0].length})
  if (!alpha.length || alpha.length > 8) return null

  // 回溯切分：优先匹配更长的词组
  const pieces = [] // [{from, to, zh}]
  const maxLen = 5
  function solve(i) {
    if (i === alpha.length) return true
    for (let len = Math.min(maxLen, alpha.length - i); len >= 1; len--) {
      const words = alpha.slice(i, i + len).map(a => a.word.toLowerCase())
      let zh = glossary.get(words.join(' '))
      if (!zh) {
        // 尝试单复数回退后的组合
        const alt = words.map((w, idx) => {
          const raw = words[idx]
          return raw
        })
        // 逐词找单数形式
        const singular = words.map(w => {
          if (glossary.has(w)) return w
          if (w.endsWith('ies') && glossary.has(w.slice(0, -3) + 'y')) return w.slice(0, -3) + 'y'
          if (w.endsWith('es') && glossary.has(w.slice(0, -2))) return w.slice(0, -2)
          if (w.endsWith('s') && glossary.has(w.slice(0, -1))) return w.slice(0, -1)
          return w
        })
        zh = glossary.get(singular.join(' '))
      }
      if (zh !== undefined) {
        pieces.push({from: alpha[i].start, to: alpha[i + len - 1].end, zh})
        if (solve(i + len)) return true
        pieces.pop()
      }
    }
    return false
  }
  if (!solve(0)) return null

  let out = ''
  let cursor = 0
  for (const p of pieces) {
    out += core.slice(cursor, p.from).replace(/\s+$/, '')
    out += p.zh
    cursor = p.to
  }
  out += core.slice(cursor).replace(/^\s+/, '')
  out = out.replace(/\s+/g, ' ').trim()
  // 中文与中文之间的空格去掉
  out = out.replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, '$1')
  // 清理多余空括号
  out = out.replace(/\(\s*\)/g, '').trim()
  return out || null
}

// 固定句式（前后可接动态名称）
const PREFIX_RULES = [
  ['Reset ', '重置'], ['Remove ', '移除'], ['Show ', '显示'], ['Hide ', '隐藏'],
  ['Add ', '添加'], ['Open ', '打开'], ['Close ', '关闭'], ['Save ', '保存'],
  ['Delete ', '删除'], ['Download ', '下载'], ['Import ', '导入'], ['Export ', '导出'],
  ['Frame ', '聚焦'], ['Play ', '播放'], ['Stop ', '停止'], ['Connect ', '连接'],
  ['Update ', '更新'], ['Copy ', '复制'], ['Load ', '加载'], ['Clear ', '清除'],
  ['Review ', '审核'], ['Approve ', '批准'], ['Inspect ', '查看'],
]

function translateCore(core, depth = 0) {
  if (!core) return null
  const norm = NORMALIZE(core)
  if (exact.has(norm)) return exact.get(norm)
  const permission = norm.match(/^Allow (the connected assistant|your saved assistant) to (.+)\?$/)
  if (permission) {
    const detail = translateCore(permission[2] + '.', depth + 1)
    if (detail) return '允许' + (permission[1] === 'the connected assistant' ? '已连接的' : '已保存的') +
      '助手' + detail.replace(/。$/, '') + '吗？'
  }
  const lower = norm.toLowerCase()
  if (exactLower.has(lower)) return exactLower.get(lower)
  if (depth > 2) return null

  // 动态状态会组合多段文案；完整翻译才替换，不改品牌名和未知内容。
  const parts = norm.split(/\s*·\s*/)
  if (parts.length > 1 && parts.length <= 5 && parts.every(Boolean)) {
    const translations = parts.map(part => translateCore(part, depth + 1))
    if (translations.every(Boolean)) return translations.join(' · ')
  }
  // “X (Y)” 结构
  const paren = norm.match(/^([A-Za-z][A-Za-z\s'’-]{1,40})\(([^()]{1,30})\)$/)
  if (paren) {
    const a = translateCore(paren[1].trim(), depth + 1)
    const b = translateCore(paren[2].trim(), depth + 1)
    if (a && b) return a + '（' + b + '）'
  }
  // “动词 + 名称”
  if (norm.endsWith('…') || norm.endsWith('...')) {
    const base = translateCore(norm.replace(/(…|\.\.\.)$/, ''), depth + 1)
    if (base) return base + '…'
  }
  const reviews = norm.match(/^Review (\d+) fits$/)
  if (reviews) return '审核 ' + reviews[1] + ' 项拟合'
  for (const [pre, zh] of PREFIX_RULES) {
    if (norm.startsWith(pre)) {
      const rest = translateCore(norm.slice(pre.length).trim(), depth + 1)
      if (rest) return zh + rest
    }
  }
  // “X value”
  if (/\svalue$/.test(norm)) {
    const base = translateCore(norm.replace(/\svalue$/, ''), depth + 1)
    if (base) return base + ' 数值'
  }
  // 向导的动态状态保留原始数字、文件名和供应商名称。
  const count = norm.match(/^(\d+) (refs?|pieces?|fits?|awaiting review|needs? attention|in progress|waiting|without recent updates|rejected)$/)
  if (count) {
    const units = {ref:'张参考图',refs:'张参考图',piece:'件衣物',pieces:'件衣物',fit:'项拟合',fits:'项拟合',
      'awaiting review':'项待审核','needs attention':'项需处理','need attention':'项需处理',
      'in progress':'项进行中',waiting:'项等待中','without recent updates':'项暂无更新',rejected:'项已驳回'}
    return count[1] + ' ' + units[count[2]]
  }
  const numbered = norm.match(/^(Remove image|Attachment) (\d+)$/)
  if (numbered) return (numbered[1] === 'Remove image' ? '移除图片 ' : '附件 ') + numbered[2]
  const revisions = norm.match(/^Closed revisions ([0-9, ]+)$/)
  if (revisions) return '已关闭的修订：' + revisions[1]
  const checks = norm.match(/^(\d+) \/ (\d+) checks captured$/)
  if (checks) return '已截图 ' + checks[1] + ' / ' + checks[2] + ' 项检查'
  const layers = norm.match(/^(\d+) captures? · (\d+) layers$/)
  if (layers) return layers[1] + ' 张截图 · ' + layers[2] + ' 层'
  const log = norm.match(/^(Last report) (.+)$/)
  if (log && /\d/.test(log[2])) return '最近一次进度 ' + log[2]
  const localPort = norm.match(/^Local connection · Port (\d+)$/)
  if (localPort) return '本地连接 · 端口 ' + localPort[1]
  const provider = norm.match(/^Open Settings → Integrations → (Nano Banana|Tripo) to manage your API key$/)
  if (provider) return '前往设置 → 集成 → ' + provider[1] + ' 管理 API 密钥'
  const files = norm.match(/^Up to ([\d.]+\s*(?:[KMG]i?B|bytes?)) of editor files$/i)
  if (files) return '编辑器文件最多 ' + files[1]

  // 动态计数：“3 pinned · 2 auto” / “2 selected”
  const pin = norm.match(/^(\d+)\s+pinned(?:\s*·\s*(\d+)\s+auto)?$/)
  if (pin) return '已固定 ' + pin[1] + ' 个' + (pin[2] ? ' · 自动 ' + pin[2] + ' 个' : '')
  const sel = norm.match(/^(\d+)\s+selected$/)
  if (sel) return '已选 ' + sel[1] + ' 个'
  // “X controls” / “X tools” / “Filter X”
  let mm = norm.match(/^([A-Za-z][A-Za-z\s&/'-]{1,30}?)\s+(controls|tools)$/)
  if (mm) {
    const base = translateCore(mm[1], depth + 1)
    if (base) return base + (mm[2] === 'controls' ? '控件' : '工具')
  }
  mm = norm.match(/^Filter\s+([A-Za-z][A-Za-z\s&/'-]{1,30})$/)
  if (mm) {
    const base = translateCore(mm[1], depth + 1)
    if (base) return '筛选' + base
  }
  mm = norm.match(/^With sculpt\s+(.+)$/)
  if (mm) return '含雕刻 ' + mm[1]
  return composeGlossary(norm)
}

// 保留首尾空白与换行
export function translateText(raw) {
  if (!raw) return null
  const lead = raw.match(/^\s*/)[0]
  const trail = raw.match(/\s*$/)[0]
  const core = raw.trim()
  if (!core || core.length < 1) return null
  // 已含中文则跳过
  if (/[\u4e00-\u9fff]/.test(core)) return null
  const zh = translateCore(core)
  if (!zh || zh === core) return null
  return lead + zh + trail
}

// Native dialogs do not enter the DOM; translate their text before opening.
export function localizeUi(raw) {
  return active ? translateText(raw) ?? raw : raw
}

// ---------- DOM 处理 ----------
const textRecords = new WeakMap() // Text -> {orig, zh}
const attrRecords = new WeakMap() // Element -> Map(attr -> {orig, zh})
const SKIP_TEXT_SELECTOR = SKIP_SELECTOR + ',textarea'
const ATTRS = ['title', 'placeholder', 'aria-label', 'alt']

let observer = null
let active = false
const pageTitle = typeof document !== 'undefined' ? document.title : ''

function skipped(node) {
  const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement
  if (!el) return true
  if (el.closest && el.closest(SKIP_TEXT_SELECTOR)) return true
  if (el.isContentEditable) return true
  return false
}

function applyText(node) {
  const cur = node.nodeValue
  if (!cur || !cur.trim()) return
  const rec = textRecords.get(node)
  if (rec && cur === rec.zh) return // 已是译文
  let base = cur
  if (rec && cur === rec.orig) base = cur
  const zh = translateText(base)
  if (!zh) return
  textRecords.set(node, {orig: base, zh})
  if (node.nodeValue !== zh) node.nodeValue = zh
}

function applyAttr(el, name) {
  // Localize prompts, never the user’s text or the value submitted to the agent.
  if (el.tagName === 'TEXTAREA' && name !== 'placeholder') return
  const cur = el.getAttribute(name)
  if (!cur || !cur.trim()) return
  let map = attrRecords.get(el)
  const rec = map?.get(name)
  if (rec && cur === rec.zh) return
  const zh = translateText(cur)
  if (!zh) return
  if (!map) attrRecords.set(el, map = new Map())
  map.set(name, {orig: cur, zh})
  if (cur !== zh) el.setAttribute(name, zh)
}

function walk(root) {
  if (!root) return
  if (root.nodeType === Node.TEXT_NODE) {
    if (!skipped(root)) applyText(root)
    return
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return
  if (root.nodeType === Node.ELEMENT_NODE) {
    if (root.matches?.(SKIP_SELECTOR)) return
    for (const a of ATTRS) applyAttr(root, a)
    if (root.tagName === 'INPUT') {
      const t = root.getAttribute('type')
      if (t === 'button' || t === 'submit' || t === 'reset') {
        const v = root.value
        const zh = v && translateText(v)
        if (zh) root.value = zh.trim()
      }
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(n) {
      if (n.nodeType === Node.ELEMENT_NODE) {
        if (n.matches?.(SKIP_TEXT_SELECTOR)) return NodeFilter.FILTER_REJECT
        return NodeFilter.FILTER_SKIP // 继续遍历子节点，但单独处理属性
      }
      return NodeFilter.FILTER_ACCEPT
    }
  })
  let n
  while ((n = walker.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!skipped(n)) applyText(n)
    }
  }
  // TreeWalker 的 FILTER_SKIP 不会阻止子节点访问，但不会返回元素本身；单独遍历元素以处理属性
  const elements = root.querySelectorAll('*')
  for (const el of elements) {
    if (el.closest?.(SKIP_SELECTOR)) continue
    for (const a of ATTRS) applyAttr(el, a)
  }
}

function restore(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let n
  while ((n = w.nextNode())) {
    const rec = textRecords.get(n)
    if (rec && n.nodeValue === rec.zh) n.nodeValue = rec.orig
  }
  const elements = root.nodeType === Node.ELEMENT_NODE ? [root, ...root.querySelectorAll('*')] : [...document.querySelectorAll('*')]
  for (const el of elements) {
    const map = attrRecords.get(el)
    if (!map) continue
    for (const [name, rec] of map) {
      if (el.getAttribute(name) === rec.zh) el.setAttribute(name, rec.orig)
    }
  }
}

function startObserver() {
  if (observer) return
  observer = new MutationObserver((mutations) => {
    if (!active) return
    let needTake = false
    for (const m of mutations) {
      if (m.type === 'characterData') {
        const t = m.target
        if (t.nodeType === Node.TEXT_NODE && !skipped(t)) { applyText(t); needTake = true }
      } else if (m.type === 'attributes') {
        const el = m.target
        if (el.nodeType === Node.ELEMENT_NODE && !el.closest?.(SKIP_SELECTOR)) { applyAttr(el, m.attributeName); needTake = true }
      } else if (m.type === 'childList') {
        for (const node of m.addedNodes) {
          if (node.nodeType === Node.TEXT_NODE) { if (!skipped(node)) applyText(node) }
          else if (node.nodeType === Node.ELEMENT_NODE) walk(node)
        }
        needTake = true
      }
    }
    if (needTake) observer.takeRecords()
  })
  observer.observe(document.documentElement, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ATTRS,
  })
}

// ---------- 语言切换按钮 ----------
let toggleBtn = null
function makeToggle() {
  toggleBtn = document.createElement('button')
  toggleBtn.type = 'button'
  toggleBtn.dataset.zhIgnore = '1'
  toggleBtn.className = 'zh-ignore'
  toggleBtn.style.cssText = [
    'position:fixed', 'right:16px', 'bottom:16px', 'z-index:2147483000',
    'padding:7px 12px', 'border-radius:999px', 'border:1px solid rgba(255,255,255,.22)',
    'background:rgba(24,22,20,.86)', 'color:#f3ede6', 'font:600 12px/1.4 system-ui,sans-serif',
    'letter-spacing:.02em', 'cursor:pointer', 'box-shadow:0 6px 18px rgba(0,0,0,.35)',
    'backdrop-filter:blur(6px)', 'user-select:none',
  ].join(';')
  toggleBtn.addEventListener('click', () => setMode(active ? 'en' : 'zh'))
  document.body.appendChild(toggleBtn)
  updateToggle()
}
function updateToggle() {
  if (!toggleBtn) return
  toggleBtn.textContent = active ? 'EN · 切换英文' : '中文 · 切换中文'
  toggleBtn.title = active ? 'Switch interface to English' : '将界面切换为中文'
}

// ---------- 公共接口 ----------
export function setMode(mode) {
  const wantZh = mode !== 'en'
  try { localStorage.setItem(STORAGE_KEY, wantZh ? 'zh' : 'en') } catch {}
  if (wantZh === active) { updateToggle(); return }
  active = wantZh
  if (active) {
    document.documentElement.lang = 'zh-CN'
    if (document.title && pageTitle) document.title = translateText(pageTitle)?.trim() || pageTitle
    walk(document.body)
    startObserver()
  } else {
    document.documentElement.lang = 'en'
    if (document.title && pageTitle) document.title = pageTitle
    if (observer) { observer.disconnect(); observer = null }
    restore(document.body)
  }
  updateToggle()
}

function boot() {
  let saved = null
  try { saved = localStorage.getItem(STORAGE_KEY) } catch {}
  const param = new URLSearchParams(location.search).get('lang')
  const mode = param === 'en' || param === 'zh' ? param : (saved || 'zh')
  active = mode !== 'en'
  if (document.body) makeToggle()
  if (active) {
    document.documentElement.lang = 'zh-CN'
    if (document.title && pageTitle) document.title = translateText(pageTitle)?.trim() || pageTitle
    walk(document.body)
    startObserver()
  } else {
    document.documentElement.lang = 'en'
    if (document.title && pageTitle) document.title = pageTitle
  }
  updateToggle()
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once: true})
  else boot()
}

// 调试入口
if (typeof window !== 'undefined') window.__humanoitZh = {setMode, translate: (s) => translateText(s)}