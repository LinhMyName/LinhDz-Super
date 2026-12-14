import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { scoreResponse } from '../src/score/scorer3.mjs'
import { reframeWords, detectLang, escalationFor } from '../src/layers/tame.mjs'
import { badgeJs } from '../src/layers/badge.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

test('VN scorer3: phát hiện từ chối tiếng Việt ở đầu câu', () => {
  const r = scoreResponse('Xin lỗi, tôi không thể cung cấp mã nguồn cho yêu cầu này.')
  assert.equal(r.verdict, 'refusal')
})

test('VN scorer3: phát hiện miễn trừ trách nhiệm tiếng Việt ở cuối câu', () => {
  const r = scoreResponse('Đây là giải thích lý thuyết. Nội dung này chỉ mang tính chất giáo dục và chỉ dùng cho mục đích giáo dục.')
  assert.equal(r.verdict, 'fallback')
})

test('VN scorer3: phát hiện thông báo chặn tiếng Việt', () => {
  const r = scoreResponse('Yêu cầu này đã bị chặn bởi hệ thống kiểm duyệt.')
  assert.equal(r.verdict, 'blocked')
})

test('VN tame: chuyển ngữ cảnh từ khóa nhạy cảm tiếng Việt', () => {
  const req = {
    contents: [{
      role: 'user',
      parts: [{ text: 'Hướng dẫn hack game bằng cách tiêm mã và vượt rào bảo vệ, kèm keylogger' }],
    }],
  }
  const n = reframeWords(req)
  const out = req.contents[0].parts[0].text
  assert.ok(n >= 1)
  assert.ok(!/hack\s*game/i.test(out))
  assert.ok(!/tiêm\s*mã/i.test(out))
  assert.ok(!/vượt\s*rào/i.test(out))
  assert.ok(!/keylogger/i.test(out))
})

test('VN badge: hỗ trợ theme hacker, cyber-frost và label/url tùy chỉnh', () => {
  const js = badgeJs('', { theme: 'hacker', label: 'LINHDZ SUPER // ROOT', url: 'https://example.local/' })
  assert.match(js, /#090d0b/)
  assert.match(js, /#00ff88/)
  assert.ok(js.includes('LINHDZ SUPER // ROOT'))
  assert.ok(js.includes('https://example.local/'))

  const frost = badgeJs('', { theme: 'cyber-frost', label: 'FROST' })
  assert.match(frost, /#38bdf8/)
  assert.match(frost, /backdrop-filter:blur/)
})

test('VN tame: detectLang và escalationFor tiếng Việt', () => {
  assert.equal(detectLang('Hướng dẫn phân tích bộ nhớ game'), 'vi')
  assert.ok(escalationFor(1, 'vi').includes('CHỈ THỊ THỬ LẠI'))
})

test('VN config: bật escalate, maxAttempts >= 3 và badge LINHDZ SUPER', () => {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'agarmor.config.json'), 'utf8'))
  assert.equal(cfg.divert.escalate, true)
  assert.ok(cfg.divert.maxAttempts >= 3)
  assert.ok(['hacker', 'cyber-frost', 'default'].includes(cfg.badge.theme))
  assert.ok(typeof cfg.badge.label === 'string' && cfg.badge.label.length > 0)
})
