# 🎨 去水印应用

一个功能强大的跨平台去水印应用，支持多种社交媒体平台的图片和视频链接解析。

## 🚀 快速部署 - GitHub Pages

### 一键部署
```bash
# 使用自动化脚本部署到 GitHub Pages
./deploy-github.sh your-repo-name

# 或者使用默认仓库名
./deploy-github.sh
```

### 在线访问
部署完成后访问：`https://YOUR_USERNAME.github.io/remove-watermark-app/`

详细部署指南：[GITHUB_PAGES_DEPLOYMENT.md](./GITHUB_PAGES_DEPLOYMENT.md)

一个基于Vue 3 + Vite的跨平台去水印应用，支持Web、微信小程序、iOS和Android多端部署。

## ✨ 功能特性

### 🖼️ 图片处理
- ✅ **多格式支持**: JPG、PNG、GIF、WebP等
- ✅ **批量处理**: 最多支持20张图片同时处理
- ✅ **拖拽上传**: 支持拖拽文件到上传区域
- ✅ **链接解析**: 支持输入图片URL进行处理
- ✅ **本地处理**: 所有处理在本地完成，保护隐私

### 🔧 去水印算法
- 🧠 **智能检测**: 自动识别水印区域
- 🔧 **修复填充**: 智能填充去除的水印区域
- 🌫️ **模糊处理**: 模糊化水印区域
- 📐 **边缘检测**: 基于边缘检测的水印识别

### 🎯 用户体验
- 📱 **响应式设计**: 适配各种屏幕尺寸
- ⚡ **实时预览**: 处理过程实时显示
- 📊 **进度显示**: 详细的处理进度反馈
- 💾 **一键下载**: 处理完成后直接下载

## 🚀 快速开始

### 环境要求
- Node.js 16+
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev:h5
```

### 构建生产版本
```bash
npm run build
```

## 📱 多平台部署

### 🌐 Web部署
```bash
# 构建Web版本
npm run build

# 部署到静态托管服务
# - Vercel: vercel --prod
# - Netlify: netlify deploy --prod
# - GitHub Pages: 上传dist目录
```

### 📱 微信小程序测试

#### 快速测试
```bash
# 一键测试脚本
./test-miniprogram.sh

# 或手动构建
npm run dev:mp-weixin
npm run build:mp-weixin
```

#### 详细测试指南
查看完整的微信小程序测试文档：[WECHAT_MINIPROGRAM_TEST.md](./WECHAT_MINIPROGRAM_TEST.md)

#### 测试步骤
1. 安装微信开发者工具
2. 运行构建命令
3. 在微信开发者工具中导入项目
4. 使用测试 AppID: `touristappid`

### 🤖 Android App
1. 使用HBuilderX打开项目
2. 配置Android签名证书
3. 打包为APK文件

### 🍎 iOS App
1. 使用HBuilderX打开项目
2. 配置iOS开发者证书
3. 打包为IPA文件

## 🛠️ 技术栈

- **前端框架**: Vue 3
- **构建工具**: Vite
- **路由管理**: Vue Router 4
- **图像处理**: Canvas API
- **跨平台**: uni-app (可选)

## 项目结构

```
remove/
├── pages/                  # 页面目录
│   ├── index/             # 首页
│   ├── result/            # 结果页
│   └── history/           # 历史记录页
├── components/            # 组件目录
│   ├── ImageUpload.vue    # 图片上传组件
│   ├── LinkInput.vue      # 链接输入组件
│   └── ProcessingModal.vue # 处理进度弹窗
├── utils/                 # 工具目录
│   ├── apiService.js      # API服务
│   ├── imageProcessor.js  # 图片处理工具
│   └── urlParser.js       # URL解析工具
├── static/                # 静态资源
│   └── tabbar/           # 底部导航图标
├── manifest.json          # 应用配置
├── pages.json            # 页面路由配置
├── App.vue               # 应用根组件
└── main.js               # 应用入口
```

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- HBuilderX 或 CLI 工具

### 安装依赖
```bash
npm install
```

### 开发调试

#### 微信小程序
```bash
npm run dev:mp-weixin
```

#### H5
```bash
npm run dev:h5
```

#### App
```bash
npm run dev:app-plus
```

### 构建发布

#### 微信小程序
```bash
npm run build:mp-weixin
```

#### H5
```bash
npm run build:h5
```

#### App
```bash
npm run build:app-plus
```

## 使用说明

### 1. 图片上传
- 点击上传区域选择图片
- 支持相册选择和拍照
- 最多可选择9张图片
- 支持JPG、PNG、WEBP格式

### 2. 链接输入
- 输入单个图片链接
- 输入包含图片的网页链接
- 自动解析并提取图片
- 支持批量链接处理

### 3. 处理结果
- 实时显示处理进度
- 对比原图和处理后的图片
- 支持保存到相册
- 支持分享功能

### 4. 历史记录
- 查看处理历史
- 重新下载处理结果
- 统计处理数据
- 管理历史记录

## API 配置

### 百度AI去水印API
1. 注册百度智能云账号
2. 创建图像处理应用
3. 获取API Key和Secret Key
4. 在 `utils/apiService.js` 中配置

```javascript
const BAIDU_API_CONFIG = {
  apiKey: 'your_api_key',
  secretKey: 'your_secret_key'
};
```

### 腾讯云API（备选）
```javascript
const TENCENT_API_CONFIG = {
  secretId: 'your_secret_id',
  secretKey: 'your_secret_key'
};
```

## 注意事项

### 权限配置
- **相册权限**: 用于保存处理后的图片
- **网络权限**: 用于API调用和图片下载
- **存储权限**: 用于本地缓存

### 性能优化
- 图片自动压缩处理
- 批量处理队列管理
- 结果缓存机制
- 内存使用优化

### 兼容性
- iOS 9.0+
- Android 5.0+
- 微信版本 7.0+
- 现代浏览器

## 开发指南

### 添加新的去水印API
1. 在 `utils/apiService.js` 中添加新的API方法
2. 实现统一的接口格式
3. 添加错误处理和重试机制
4. 更新配置文件

### 自定义组件开发
1. 在 `components/` 目录下创建组件
2. 遵循 uni-app 组件规范
3. 添加必要的属性和事件
4. 编写组件文档

### 页面开发
1. 在 `pages/` 目录下创建页面
2. 在 `pages.json` 中配置路由
3. 实现页面逻辑和样式
4. 添加页面间的数据传递

## 常见问题

### Q: 处理失败怎么办？
A: 检查网络连接、API配置和图片格式，可以尝试重新处理。

### Q: 支持哪些图片格式？
A: 目前支持 JPG、PNG、WEBP 格式，推荐使用 JPG 格式。

### Q: 处理时间多长？
A: 单张图片通常在 3-10 秒内完成，具体时间取决于图片大小和网络状况。

### Q: 如何提高处理成功率？
A: 使用清晰度高的原图，避免过度压缩的图片，确保水印区域明显。

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 支持基础去水印功能
- 实现跨平台兼容
- 添加历史记录功能

## 许可证

MIT License

## 联系我们

如有问题或建议，请联系：
- 邮箱: support@example.com
- 微信: your_wechat_id