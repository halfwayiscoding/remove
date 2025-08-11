#!/bin/bash

# 多平台本地部署脚本
echo "🚀 去水印助手 - 多平台本地部署"
echo "=================================="

# 获取本机IP地址
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)

echo ""
echo "📱 手机端体验地址："
echo "=================================="

# H5版本（已启动）
echo "🌐 H5版本（手机浏览器访问）："
echo "   本地地址: http://localhost:8082/"
echo "   手机访问: http://${LOCAL_IP}:8082/"
echo "   状态: ✅ 已启动"

echo ""
echo "📋 其他平台部署："
echo "=================================="

# 微信小程序
echo "📱 微信小程序："
echo "   1. 安装微信开发者工具"
echo "   2. 运行: ./test-miniprogram.sh"
echo "   3. 或直接导入项目到微信开发者工具"
echo "   4. 使用预览功能扫码体验"
echo "   状态: ⚙️  需要微信开发者工具"

echo ""

# iOS App
echo "📱 iOS App："
echo "   1. 安装 HBuilderX"
echo "   2. 打开项目"
echo "   3. 运行 → 运行到手机或模拟器 → iOS"
echo "   4. 或使用云打包生成 iOS 安装包"
echo "   状态: ⚙️  需要 HBuilderX 或 Xcode"

echo ""

# Android App
echo "📱 Android App："
echo "   1. 安装 HBuilderX"
echo "   2. 打开项目"
echo "   3. 运行 → 运行到手机或模拟器 → Android"
echo "   4. 或使用云打包生成 APK"
echo "   状态: ⚙️  需要 HBuilderX 或 Android Studio"

echo ""
echo "🎯 推荐体验顺序："
echo "=================================="
echo "1. 📱 手机浏览器访问 H5 版本（最快）"
echo "   地址: http://${LOCAL_IP}:8082/"
echo ""
echo "2. 📱 微信小程序版本"
echo "   运行: ./test-miniprogram.sh"
echo ""
echo "3. 📱 原生 App 版本"
echo "   使用 HBuilderX 打包测试"

echo ""
echo "📝 注意事项："
echo "=================================="
echo "- 确保手机和电脑在同一局域网"
echo "- H5版本可直接在手机浏览器访问"
echo "- 微信小程序需要微信开发者工具预览"
echo "- App版本需要 HBuilderX 或相应开发环境"

echo ""
echo "🔧 快速操作："
echo "=================================="
echo "停止H5服务: Ctrl+C"
echo "重启H5服务: npm run dev:h5"
echo "测试小程序: ./test-miniprogram.sh"
echo "查看详细文档: cat MINIPROGRAM_QUICK_TEST.md"