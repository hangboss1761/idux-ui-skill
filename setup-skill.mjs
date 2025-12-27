#!/usr/bin/env node

/**
 * 创建 idux-ui skill 的软链接到项目的 .claude/skills 目录
 * 自动检测操作系统并执行对应的命令
 */

import { execSync } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const SKILL_SOURCE = path.resolve(__dirname, 'idux-ui')
const SKILL_TARGET_DIR = path.resolve(__dirname, '.claude', 'skills')
const SKILL_TARGET = path.join(SKILL_TARGET_DIR, 'idux-ui')

console.log('🔗 正在设置 idux-ui skill 软链接...\n')

// 检查源目录是否存在
if (!fs.existsSync(SKILL_SOURCE)) {
  console.error(`❌ 源目录不存在: ${SKILL_SOURCE}`)
  process.exit(1)
}

// 创建目标目录
if (!fs.existsSync(SKILL_TARGET_DIR)) {
  console.log(`📁 创建目录: ${SKILL_TARGET_DIR}`)
  fs.mkdirSync(SKILL_TARGET_DIR, { recursive: true })
}

// 检测操作系统
const platform = process.platform

// 删除已存在的内容
if (fs.existsSync(SKILL_TARGET)) {
  console.log(`🗑️  删除已存在的目标`)
  try {
    fs.rmSync(SKILL_TARGET, { recursive: true, force: true })
  } catch (err) {
    // Windows 可能需要不同的删除方式
    if (platform === 'win32') {
      try {
        execSync(`rmdir /S /Q "${SKILL_TARGET}"`, { stdio: 'inherit' })
      } catch {}
    }
  }
}

// 根据平台创建软链接
try {
  if (platform === 'win32') {
    // Windows: 使用 mklink（需要管理员权限）
    console.log('🪟 检测到 Windows 系统')
    try {
      execSync(`mklink /D "${SKILL_TARGET}" "${SKILL_SOURCE}"`, { stdio: 'inherit' })
    } catch (error) {
      console.error('\n❌ 创建软链接失败，需要管理员权限')
      console.error('\n请以管理员身份运行 PowerShell 或 CMD，然后执行：')
      console.error(`  cd "${__dirname}"`)
      console.error(`  node setup-skill.mjs`)
      process.exit(1)
    }
  } else {
    // macOS/Linux: 使用 ln -s
    console.log(`🍎 检测到 ${platform === 'darwin' ? 'macOS' : 'Linux'} 系统`)
    execSync(`ln -sf "${SKILL_SOURCE}" "${SKILL_TARGET}"`, { stdio: 'inherit' })
  }

  console.log(`\n✅ 软链接创建成功!`)
  console.log(`\n📍 源路径: ${SKILL_SOURCE}`)
  console.log(`🔗 链接路径: ${SKILL_TARGET}`)
  console.log(`\n✨ 现在可以在 Claude Code 中使用 idux-ui skill 了!`)
} catch (error) {
  console.error('\n❌ 创建软链接失败:', error.message)
  process.exit(1)
}
