#!/usr/bin/env node

import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

// ESM 环境下获取 __dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

interface ComponentEntry {
  name: string
  type: 'components' | 'pro' | 'cdk'
  hasDocs: boolean
  hasDemo: boolean
}

interface GlobalDocEntry {
  name: string
  fileName: string
}

/**
 * 扫描全局文档
 */
function scanGlobalDocs(referencesDir: string): GlobalDocEntry[] {
  const globalDir = path.join(referencesDir, 'global')

  if (!fs.existsSync(globalDir)) {
    return []
  }

  const files = fs.readdirSync(globalDir)
    .filter(f => f.endsWith('.zh.md'))
    .sort()

  return files.map(file => ({
    name: path.basename(file, '.zh.md'),
    fileName: file
  }))
}

/**
 * 扫描 references 目录，获取组件列表
 */
function scanReferences(referencesDir: string): ComponentEntry[] {
  const entries: ComponentEntry[] = []

  // 支持的类型
  const types: Array<'components' | 'pro' | 'cdk'> = ['components', 'pro', 'cdk']

  for (const type of types) {
    const typeDir = path.join(referencesDir, type)

    if (!fs.existsSync(typeDir)) {
      continue
    }

    // 读取该类型下的所有组件目录
    const components = fs.readdirSync(typeDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name)

    for (const componentName of components) {
      const componentDir = path.join(typeDir, componentName)
      const docsDir = path.join(componentDir, 'docs')
      const demoDir = path.join(componentDir, 'demo')

      entries.push({
        name: componentName,
        type,
        hasDocs: fs.existsSync(docsDir) && fs.readdirSync(docsDir).length > 0,
        hasDemo: fs.existsSync(demoDir) && fs.readdirSync(demoDir).length > 0
      })
    }
  }

  return entries
}

/**
 * 生成 llms.txt 内容
 */
function generateLlmsText(globalDocs: GlobalDocEntry[], componentEntries: ComponentEntry[]): string {
  const lines: string[] = []

  lines.push('# iDux UI Documentation')
  lines.push('')

  // 全局文档章节
  if (globalDocs.length > 0) {
    lines.push('## Global Docs')
    for (const doc of globalDocs) {
      lines.push(`- [${doc.name}](./references/global/${doc.fileName})`)
    }
    lines.push('')
  }

  // 按类型分组
  const types = [
    { key: 'components', title: '## Components' },
    { key: 'pro', title: '## Pro Components' },
    { key: 'cdk', title: '## CDK' }
  ]

  for (const { key, title } of types) {
    const typeEntries = componentEntries.filter(e => e.type === key)

    if (typeEntries.length === 0) {
      continue
    }

    lines.push(title)

    // 排序
    typeEntries.sort((a, b) => a.name.localeCompare(b.name))

    for (const entry of typeEntries) {
      // 根据 type 生成组件名前缀
      let componentPrefix = entry.name
      if (entry.type === 'pro') {
        componentPrefix = `pro-${entry.name}`
      } else if (entry.type === 'cdk') {
        componentPrefix = `cdk-${entry.name}`
      }

      // API 文档链接
      if (entry.hasDocs) {
        lines.push(`- [${componentPrefix}:api](./references/${entry.type}/${entry.name}/docs/)`)
      }

      // Demo 链接
      if (entry.hasDemo) {
        lines.push(`- [${componentPrefix}:demo](./references/${entry.type}/${entry.name}/demo/)`)
      }
    }

    lines.push('')
  }

  return lines.join('\n')
}

/**
 * 主函数
 */
function main() {
  console.log('🚀 开始生成 llms.txt 索引文件...\n')

  const referencesDir = path.resolve(__dirname, '../references')
  const outputPath = path.resolve(__dirname, '../llms.txt')

  // 检查 references 目录是否存在
  if (!fs.existsSync(referencesDir)) {
    console.error('❌ 错误: references 目录不存在')
    console.error(`   路径: ${referencesDir}`)
    console.error('   请先运行: npx tsx scripts/pull-docs.ts')
    process.exit(1)
  }

  try {
    // 1. 扫描目录
    console.log('📁 扫描 references 目录...')
    const globalDocs = scanGlobalDocs(referencesDir)
    const componentEntries = scanReferences(referencesDir)
    console.log(`✅ 找到 ${componentEntries.length} 个组件`)
    console.log(`✅ 找到 ${globalDocs.length} 个全局文档`)

    // 统计
    const stats = {
      components: componentEntries.filter(e => e.type === 'components').length,
      pro: componentEntries.filter(e => e.type === 'pro').length,
      cdk: componentEntries.filter(e => e.type === 'cdk').length
    }
    console.log(`   - Components: ${stats.components}`)
    console.log(`   - Pro: ${stats.pro}`)
    console.log(`   - CDK: ${stats.cdk}`)
    console.log(`   - Global Docs: ${globalDocs.length}`)

    // 2. 生成内容
    console.log('\n📝 生成索引内容...')
    const content = generateLlmsText(globalDocs, componentEntries)

    // 3. 写入文件
    fs.writeFileSync(outputPath, content, 'utf8')
    console.log(`✅ 索引文件已生成: ${outputPath}`)

    console.log('\n✨ 完成！')
  } catch (error) {
    console.error('\n❌ 错误:', error)
    process.exit(1)
  }
}

// 运行主函数
main()
