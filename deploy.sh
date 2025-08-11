#!/bin/bash

echo "🚀 去水印应用部署脚本"
echo "========================"

# 检查Node.js环境
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

echo "✅ Node.js 环境检查通过"

# 安装依赖
echo "📦 安装项目依赖..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败"
    exit 1
fi

echo "✅ 依赖安装完成"

# 选择部署类型
echo ""
echo "请选择部署类型："
echo "1) Web版本 (Vite)"
echo "2) 微信小程序"
echo "3) Android App"
echo "4) iOS App"
echo "5) 全平台构建"

read -p "请输入选择 (1-5): " choice

case $choice in
    1)
        echo "🌐 构建Web版本..."
        npm run build
        echo "✅ Web版本构建完成，文件在 dist/ 目录"
        echo "💡 可以部署到 Vercel、Netlify 或任何静态托管服务"
        ;;
    2)
        echo "📱 准备微信小程序版本..."
        echo "⚠️  请确保已安装 HBuilderX 或 微信开发者工具"
        echo "📝 请在 manifest.json 中填入你的微信小程序 AppID"
        echo "🔧 使用 HBuilderX 打开项目并发布到微信小程序"
        ;;
    3)
        echo "🤖 准备Android版本..."
        echo "⚠️  需要 HBuilderX 和 Android SDK"
        echo "🔧 使用 HBuilderX 打开项目并打包为 Android App"
        ;;
    4)
        echo "🍎 准备iOS版本..."
        echo "⚠️  需要 HBuilderX、Xcode 和 iOS 开发者账号"
        echo "🔧 使用 HBuilderX 打开项目并打包为 iOS App"
        ;;
    5)
        echo "🚀 全平台构建..."
        npm run build
        echo "✅ Web版本构建完成"
        echo "📱 其他平台请使用 HBuilderX 进行构建"
        ;;
    *)
        echo "❌ 无效选择"
        exit 1
        ;;
esac

echo ""
echo "🎉 部署准备完成！"
echo ""
echo "📋 后续步骤："
echo "1. 阅读 deploy-guide.md 获取详细部署说明"
echo "2. 根据目标平台进行相应配置"
echo "3. 测试功能是否正常"
echo "4. 发布到对应平台"
echo ""
echo "⚖️  重要提醒："
echo "- 请确保遵守相关法律法规"
echo "- 添加适当的免责声明"
echo "- 尊重图片版权"