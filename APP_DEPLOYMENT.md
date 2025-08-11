# iOS & Android App 部署指南

## 🎯 概述
本指南介绍如何将去水印助手打包为原生 iOS 和 Android 应用

## 📱 支持平台
- ✅ iOS (iPhone/iPad)
- ✅ Android (手机/平板)
- ✅ 微信小程序
- ✅ H5 (手机浏览器)

## 🛠️ 开发环境准备

### 方法一：HBuilderX（推荐）
1. **下载 HBuilderX**
   - 官网：https://www.dcloud.io/hbuilderx.html
   - 选择 App 开发版

2. **安装插件**
   - uni-app 编译器
   - App 真机运行插件
   - iOS/Android 模拟器插件

### 方法二：命令行工具
```bash
# 安装 uni-app CLI
npm install -g @dcloudio/uvm
uvm install latest
```

## 📱 iOS App 部署

### 使用 HBuilderX
1. **打开项目**
   - 启动 HBuilderX
   - 文件 → 打开目录 → 选择项目根目录

2. **配置 iOS**
   - 点击 manifest.json
   - 选择 "App 图标配置"
   - 配置应用图标和启动图

3. **真机调试**
   - 连接 iPhone 到电脑
   - 运行 → 运行到手机或模拟器 → iOS
   - 首次运行需要信任开发者证书

4. **打包发布**
   - 发行 → 原生 App-云打包
   - 选择 iOS 平台
   - 填写应用信息
   - 等待云打包完成

### 使用 Xcode（高级）
1. **导出 iOS 项目**
   ```bash
   # 使用 HBuilderX 导出
   # 或使用 CLI 工具
   ```

2. **Xcode 编译**
   - 打开导出的 .xcworkspace 文件
   - 配置签名和证书
   - 编译并安装到设备

## 🤖 Android App 部署

### 使用 HBuilderX
1. **配置 Android**
   - 打开 manifest.json
   - 配置 App 权限和图标

2. **真机调试**
   - 开启 Android 手机的开发者模式
   - 连接手机到电脑
   - 运行 → 运行到手机或模拟器 → Android

3. **打包 APK**
   - 发行 → 原生 App-云打包
   - 选择 Android 平台
   - 生成 APK 文件
   - 下载并安装到手机

### 使用 Android Studio（高级）
1. **导出 Android 项目**
   ```bash
   # 使用 HBuilderX 导出
   ```

2. **Android Studio 编译**
   - 导入项目
   - 配置签名
   - 生成 APK 或 AAB

## 🚀 快速体验方案

### 1. H5 版本（最快）
```bash
# 已启动，直接访问
手机浏览器打开: http://192.168.31.119:8082/
```

### 2. 微信小程序
```bash
# 运行测试脚本
./test-miniprogram.sh

# 或手动导入微信开发者工具
# 项目目录: 当前项目根目录
# AppID: touristappid
```

### 3. App 真机调试
1. **安装 HBuilderX**
2. **打开项目**
3. **连接手机**
4. **一键运行**

## 📋 App 配置清单

### manifest.json 配置
- [x] App 名称和图标
- [x] 版本信息
- [x] 权限配置
- [x] 启动页配置

### 权限说明
- 📷 相机权限：拍照上传图片
- 📁 存储权限：保存处理结果
- 🌐 网络权限：上传和下载

## 🔧 调试技巧

### 真机调试
1. **iOS**：
   - 需要 Apple 开发者账号
   - 信任开发者证书
   - 使用 Safari 调试 WebView

2. **Android**：
   - 开启开发者模式
   - 允许 USB 调试
   - 使用 Chrome 调试 WebView

### 性能优化
- 图片压缩和缓存
- 网络请求优化
- 内存管理

## 📦 打包发布

### iOS App Store
1. 申请 Apple 开发者账号
2. 配置 App Store Connect
3. 上传 IPA 文件
4. 提交审核

### Android 应用商店
1. 生成签名 APK
2. 上传到各大应用商店
3. 填写应用信息
4. 等待审核

## 🆘 常见问题

### 编译错误
- 检查 Node.js 版本
- 清理缓存重新编译
- 检查依赖包版本

### 真机运行失败
- 检查手机连接
- 确认开发者模式已开启
- 检查驱动程序

### 功能异常
- 检查权限配置
- 查看控制台日志
- 测试网络连接

## 📞 技术支持
- HBuilderX 官方文档：https://hx.dcloud.net.cn/
- uni-app 官方文档：https://uniapp.dcloud.net.cn/
- 社区论坛：https://ask.dcloud.net.cn/