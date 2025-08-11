#!/bin/bash

# 微信小程序测试脚本
echo "🚀 微信小程序测试指南"
echo ""

echo "📱 推荐测试方式："
echo "1. 使用 HBuilderX（强烈推荐）"
echo "   - 下载 HBuilderX: https://www.dcloud.io/hbuilderx.html"
echo "   - 打开项目: 文件 → 打开目录 → 选择当前项目"
echo "   - 运行到小程序: 运行 → 运行到小程序模拟器 → 微信开发者工具"
echo ""

echo "2. 手动导入微信开发者工具"
echo "   - 打开微信开发者工具"
echo "   - 选择 '小程序' → '导入项目'"
echo "   - 项目目录: $(pwd)"
echo "   - AppID: touristappid (测试号)"
echo "   - 项目名称: 去水印助手"
echo ""

echo "📋 当前项目配置："
echo "   - 项目路径: $(pwd)"
echo "   - AppID: touristappid"
echo "   - 平台: uni-app"
echo ""

echo "📖 详细测试指南："
echo "   请查看: WECHAT_MINIPROGRAM_TEST.md"
echo ""

# 检查微信开发者工具是否安装
if [ -d "/Applications/wechatwebdevtools.app" ]; then
    echo "✅ 检测到微信开发者工具已安装"
    echo "🔧 尝试自动打开微信开发者工具..."
    if command -v "/Applications/wechatwebdevtools.app/Contents/MacOS/cli" &> /dev/null; then
        "/Applications/wechatwebdevtools.app/Contents/MacOS/cli" -o "$(pwd)"
        echo "✅ 已尝试自动打开，请在微信开发者工具中导入项目"
    else
        echo "⚠️  请手动打开微信开发者工具并导入项目"
    fi
else
    echo "⚠️  未检测到微信开发者工具，请先安装："
    echo "   下载地址: https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html"
fi

echo ""
echo "🎯 测试重点："
echo "   - 图片上传功能"
echo "   - 水印检测和去除"
echo "   - 结果预览和保存"
echo "   - 历史记录查看"