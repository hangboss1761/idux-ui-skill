#!/usr/bin/env node

import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import { fileURLToPath } from 'url'
import fetch from 'node-fetch'
import { extract } from 'zip-lib'
import * as glob from 'glob'

// ESM 环境下获取 __dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * 从命令行参数获取 zip URL
 */
function getZipUrl(): string {
  const args = process.argv.slice(2)
  const urlArg = args.find(arg => arg.startsWith('--url='))

  if (urlArg) {
    return urlArg.replace('--url=', '')
  }

  // 默认使用 Vue3 main 分支
  return 'https://github.com/IDuxFE/idux/archive/refs/heads/main.zip'
}

/**
 * 下载并解压 zip 文件
 */
async function downloadAndExtract(zipUrl: string, tempDir: string): Promise<string> {
  console.log(`📥 开始处理: ${zipUrl}`)

  const zipPath = path.join(os.tmpdir(), `idux-skills-${Date.now()}.zip`)

  try {
    // 判断是本地文件还是远程 URL
    const isLocalFile = !zipUrl.startsWith('http://') && !zipUrl.startsWith('https://')

    if (isLocalFile) {
      // 本地文件：直接复制
      console.log('✅ 检测到本地文件，直接使用')
      if (!fs.existsSync(zipUrl)) {
        throw new Error(`本地文件不存在: ${zipUrl}`)
      }
      fs.copyFileSync(zipUrl, zipPath)
    } else {
      // 远程 URL：下载
      console.log('📥 开始下载远程文件...')
      const response = await fetch(zipUrl, {
        timeout: 180000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        }
      })
      if (!response.ok) {
        throw new Error(`下载失败: ${response.statusText}`)
      }

      console.log('✅ 下载完成，保存到临时文件...')

      // 保存到临时文件
      const fileStream = fs.createWriteStream(zipPath)
      await new Promise<void>((resolve, reject) => {
        response.body.pipe(fileStream)
        response.body.on('error', reject)
        fileStream.on('finish', () => resolve())
      })
    }

    console.log('📦 解压中...')

    // 创建临时目录
    fs.mkdirSync(tempDir, { recursive: true })

    // 解压
    await extract(zipPath, tempDir)

    console.log('✅ 解压完成')

    // 检查解压内容
    const extractedFiles = fs.readdirSync(tempDir)
    if (extractedFiles.length === 0) {
      throw new Error('解压后的目录为空')
    }

    // 如果只有一个目录，平铺该目录下所有内容到tempDir根目录
    if (extractedFiles.length === 1) {
      const onlyDir = path.join(tempDir, extractedFiles[0])
      if (fs.statSync(onlyDir).isDirectory()) {
        const innerFiles = fs.readdirSync(onlyDir)
        for (const file of innerFiles) {
          fs.renameSync(path.join(onlyDir, file), path.join(tempDir, file))
        }
        fs.rmdirSync(onlyDir)
        console.log('✅ 已平铺多余目录层')
      }
    }

    // 清理 zip 文件
    fs.unlinkSync(zipPath)

    return tempDir
  } catch (error) {
    // 清理
    if (fs.existsSync(zipPath)) {
      fs.unlinkSync(zipPath)
    }
    throw error
  }
}

/**
 * 复制文件到目标目录
 */
function copyFiles(sourceDir: string, targetDir: string): void {
  console.log('📋 开始复制文件...')

  // 清理旧的 references 目录
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true })
    console.log('🗑️  清理旧文件')
  }

  // 定义要搜索的模式（支持 components/pro/cdk + 全局文档）
  const patterns = [
    'packages/{components,pro,cdk}/*/demo/*',
    'packages/{components,pro,cdk}/*/docs/*',
    'packages/site/src/docs/*.zh.md'  // 新增：全局文档
  ]

  // 获取所有匹配的文件
  let allFiles: string[] = []
  for (const pattern of patterns) {
    const matchedFiles = glob.sync(pattern, { cwd: sourceDir })
    allFiles = allFiles.concat(matchedFiles)
  }

  // 过滤文件
  const files = allFiles.filter(file => {
    // 使用 path 模块处理路径，兼容不同系统
    const normalizedFile = file.replace(/\\/g, '/') // 统一使用 / 进行字符串匹配
    // 全局文档：只保留 .zh.md
    if (normalizedFile.includes('packages/site/src/docs/')) {
      return file.endsWith('.zh.md')
    }
    // 组件文档：只保留 .zh.md
    if (normalizedFile.includes('/docs/')) {
      return file.endsWith('.zh.md')
    }
    // Demo 文件：保留所有
    return true
  })

  console.log(`📁 找到 ${files.length} 个文件`)

  // 复制文件
  let copiedCount = 0
  let componentFilesCount = 0
  let globalDocsCount = 0

  for (const file of files) {
    const sourcePath = path.join(sourceDir, file)
    let targetPath: string

    // 使用 path 模块处理路径，兼容不同系统
    const normalizedFile = file.replace(/\\/g, '/') // 统一使用 / 进行字符串匹配

    if (normalizedFile.startsWith('packages/site/src/docs/')) {
      // 全局文档：直接放到 global 目录
      const fileName = path.basename(file)
      targetPath = path.join(targetDir, 'global', fileName)
      globalDocsCount++
    } else {
      // 组件文档：按原逻辑处理
      // 使用 path.join 和 path.relative 来正确处理路径
      const relativePath = normalizedFile.replace(/^packages\//, '')
      targetPath = path.join(targetDir, ...relativePath.split('/'))
      componentFilesCount++
    }

    const targetFileDir = path.dirname(targetPath)

    // 确保目标目录存在
    if (!fs.existsSync(targetFileDir)) {
      fs.mkdirSync(targetFileDir, { recursive: true })
    }

    // 复制文件
    fs.copyFileSync(sourcePath, targetPath)
    copiedCount++
  }

  console.log(`✅ 成功复制 ${copiedCount} 个文件`)
  console.log(`   - 组件文档: ${componentFilesCount} 个`)
  console.log(`   - 全局文档: ${globalDocsCount} 个`)
}

/**
 * 清理临时目录
 */
function cleanup(tempDir: string): void {
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true })
    console.log('🗑️  清理临时文件')
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 开始拉取 iDux 文档...\n')

  const zipUrl = getZipUrl()
  const tempDir = path.join(os.tmpdir(), `idux-skills-${Date.now()}-${Math.floor(Math.random() * 10000)}`)
  const targetDir = path.resolve(__dirname, '../references')

  try {
    // 1. 下载并解压
    await downloadAndExtract(zipUrl, tempDir)

    // 2. 复制文件
    copyFiles(tempDir, targetDir)

    console.log('\n✨ 文档拉取完成！')
    console.log(`📂 文件保存在: ${targetDir}`)
    console.log('\n下一步: 运行 npx tsx scripts/gen-llms-text.ts 生成索引文件')
  } catch (error) {
    console.error('\n❌ 错误:', error)
    process.exit(1)
  } finally {
    // 3. 清理临时文件
    cleanup(tempDir)
  }
}

// 运行主函数
main()
