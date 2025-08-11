#!/bin/bash

# GitHub Pages 部署脚本
# 使用方法: ./deploy-github.sh [repository-name]

set -e

echo "🚀 开始部署到 GitHub Pages..."

# 获取仓库名称
REPO_NAME=${1:-"remove-watermark-app"}
echo "📦 仓库名称: $REPO_NAME"

# 检查是否在 Git 仓库中
if [ ! -d ".git" ]; then
    echo "❌ 错误: 当前目录不是 Git 仓库"
    echo "请先运行: git init && git remote add origin YOUR_REPO_URL"
    exit 1
fi

# 检查是否有远程仓库
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "❌ 错误: 没有配置远程仓库"
    echo "请先运行: git remote add origin YOUR_REPO_URL"
    exit 1
fi

# 更新 vite.config.js 中的 base 路径
echo "🔧 更新配置文件..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|base: process.env.NODE_ENV === 'production' ? '/[^/]*/|base: process.env.NODE_ENV === 'production' ? '/$REPO_NAME/|g" vite.config.js
else
    # Linux
    sed -i "s|base: process.env.NODE_ENV === 'production' ? '/[^/]*/|base: process.env.NODE_ENV === 'production' ? '/$REPO_NAME/|g" vite.config.js
fi

# 安装依赖
echo "📦 安装依赖..."
npm install

# 运行测试
echo "🧪 运行测试..."
npm run test:run

# 构建生产版本
echo "🏗️ 构建生产版本..."
NODE_ENV=production npm run build:h5

# 创建 .nojekyll 文件
echo "📄 创建 .nojekyll 文件..."
touch dist/.nojekyll

# 提交当前更改
echo "💾 提交更改..."
git add .
git commit -m "Deploy to GitHub Pages: $(date)" || echo "没有新的更改需要提交"

# 推送到远程仓库
echo "📤 推送到远程仓库..."
git push origin main

echo "✅ 部署完成！"
echo ""
echo "📋 接下来的步骤:"
echo "1. 进入你的 GitHub 仓库设置"
echo "2. 点击 'Pages' 选项"
echo "3. 在 'Source' 中选择 'GitHub Actions'"
echo "4. 等待 Actions 完成部署"
echo ""
echo "🌐 部署完成后访问: https://YOUR_USERNAME.github.io/$REPO_NAME/"
echo ""
echo "📚 详细说明请查看: GITHUB_PAGES_DEPLOYMENT.md"