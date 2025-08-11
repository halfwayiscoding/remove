#!/bin/bash

# 生成二维码脚本
echo "📱 生成手机访问二维码"
echo "===================="

# 获取本机IP地址
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
H5_URL="http://${LOCAL_IP}:8080/"

echo "🌐 H5访问地址: $H5_URL"
echo ""

# 检查是否安装了 qrencode
if command -v qrencode &> /dev/null; then
    echo "📱 扫描下方二维码访问："
    echo ""
    qrencode -t ANSI "$H5_URL"
    echo ""
    echo "或者手动输入地址: $H5_URL"
else
    echo "⚠️  未安装 qrencode，无法生成二维码"
    echo "安装方法: brew install qrencode"
    echo ""
    echo "📱 请在手机浏览器中输入："
    echo "$H5_URL"
fi

echo ""
echo "💡 使用说明："
echo "- 确保手机和电脑在同一WiFi网络"
echo "- 使用手机浏览器扫码或输入地址"
echo "- 支持微信内置浏览器访问"