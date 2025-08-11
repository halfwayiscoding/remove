# 去水印应用技术文档

## 目录
1. [权限管理系统](#权限管理系统)
2. [平台支持](#平台支持)
3. [功能特性](#功能特性)
4. [API 文档](#api-文档)
5. [部署指南](#部署指南)
6. [安全考虑](#安全考虑)
7. [性能优化](#性能优化)
8. [故障排除](#故障排除)

## 权限管理系统

### 概述
应用集成了完整的权限管理系统，确保用户隐私和数据安全。支持多平台权限请求和状态管理。

### 支持的权限类型

#### 1. 剪贴板权限 (clipboard)
- **用途**: 粘贴链接、复制处理结果
- **平台支持**: H5、APP、小程序
- **权限状态**: granted、denied、prompt、unknown

```javascript
// 请求剪贴板权限
const hasPermission = await permissionManager.requestClipboardPermission()
if (hasPermission) {
  // 可以访问剪贴板
  const text = await navigator.clipboard.readText()
}
```

#### 2. 相机权限 (camera)
- **用途**: 拍照上传图片
- **平台支持**: APP、小程序
- **权限状态**: granted、denied、unknown

```javascript
// 请求相机权限
const hasPermission = await permissionManager.requestCameraPermission()
```

#### 3. 相册权限 (album)
- **用途**: 选择本地图片
- **平台支持**: H5、APP、小程序
- **权限状态**: granted、denied、unknown

```javascript
// 请求相册权限
const hasPermission = await permissionManager.requestAlbumPermission()
```

#### 4. 存储权限 (storage)
- **用途**: 保存处理后的图片
- **平台支持**: H5、APP、小程序
- **权限状态**: granted、denied、unknown

```javascript
// 请求存储权限
const hasPermission = await permissionManager.requestStoragePermission()
```

#### 5. 通知权限 (notification)
- **用途**: 处理完成通知
- **平台支持**: H5、APP、小程序
- **权限状态**: granted、denied、unknown

```javascript
// 请求通知权限
const hasPermission = await permissionManager.requestNotificationPermission()
```

### 权限管理器 API

#### 批量请求权限
```javascript
const results = await permissionManager.requestPermissions(['clipboard', 'album', 'storage'])
console.log(results) // { clipboard: true, album: true, storage: false }
```

#### 检查权限状态
```javascript
const status = permissionManager.getPermissionStatus('clipboard') // 'granted' | 'denied' | 'prompt' | 'unknown'
const hasPermission = permissionManager.hasPermission('clipboard') // boolean
```

#### 获取所有权限状态
```javascript
const allPermissions = permissionManager.getAllPermissions()
console.log(allPermissions)
// {
//   permissions: { clipboard: true, camera: false, ... },
//   status: { clipboard: 'granted', camera: 'denied', ... }
// }
```

#### 显示权限说明对话框
```javascript
permissionManager.showPermissionDialog('camera', '需要相机权限来拍照上传图片')
```

## 平台支持

### 支持的平台和链接类型

#### 1. 抖音 (Douyin)
- **域名**: douyin.com, iesdouyin.com
- **支持格式**:
  - `https://www.douyin.com/video/123456789`
  - `https://www.iesdouyin.com/share/video/123456789`
  - `https://v.douyin.com/ABC123`

#### 2. 快手 (Kuaishou)
- **域名**: kuaishou.com, gifshow.com
- **支持格式**:
  - `https://www.kuaishou.com/short-video/123456789`
  - `https://www.gifshow.com/s/ABC123`

#### 3. 小红书 (Xiaohongshu)
- **域名**: xiaohongshu.com, xhslink.com
- **支持格式**:
  - `https://www.xiaohongshu.com/discovery/item/ABC123`
  - `https://www.xiaohongshu.com/explore/ABC123`
  - `https://xhslink.com/ABC123`
  - `http://xhslink.com/ABC123`

#### 4. Instagram
- **域名**: instagram.com, instagr.am
- **支持格式**:
  - `https://www.instagram.com/p/ABC123`
  - `https://www.instagram.com/reel/ABC123`
  - `https://www.instagram.com/tv/ABC123`
  - `https://instagr.am/p/ABC123`

#### 5. 微信公众号 (WeChat)
- **域名**: mp.weixin.qq.com
- **支持格式**:
  - `https://mp.weixin.qq.com/s/ABC123`
  - `https://mp.weixin.qq.com/s?__biz=ABC&mid=123&idx=1&sn=DEF`

#### 6. 微博 (Weibo)
- **域名**: weibo.com, weibo.cn
- **支持格式**:
  - `https://www.weibo.com/123456/ABC123`
  - `https://www.weibo.cn/sinaurl?u=ABC123`

#### 7. 哔哩哔哩 (Bilibili)
- **域名**: bilibili.com, b23.tv
- **支持格式**:
  - `https://www.bilibili.com/video/BV123456789`
  - `https://b23.tv/ABC123`

### URL 解析器 API

#### 验证 URL 格式
```javascript
const isValid = urlParser.isValidUrl('https://example.com') // boolean
```

#### 检查是否为图片 URL
```javascript
const isImage = urlParser.isImageUrl('https://example.com/image.jpg') // boolean
```

#### 从文本中提取 URL
```javascript
const urls = urlParser.extractUrls('这是一个链接 https://example.com 和另一个链接')
// ['https://example.com']
```

#### 从文本中提取图片 URL
```javascript
const imageUrls = urlParser.extractImageUrls('图片链接 https://example.com/image.jpg')
// ['https://example.com/image.jpg']
```

#### 解析网页中的图片
```javascript
const images = await urlParser.parseWebPageImages('https://example.com')
// ['https://example.com/image1.jpg', 'https://example.com/image2.png']
```

#### 智能解析输入内容
```javascript
const result = await urlParser.smartParse('https://www.instagram.com/p/ABC123')
console.log(result)
// {
//   type: 'social_media',
//   platform: 'Instagram',
//   urls: ['https://www.instagram.com/p/ABC123'],
//   message: '检测到Instagram链接'
// }
```

## 功能特性

### 1. 图片上传和处理
- **多种上传方式**: 文件选择、拖拽上传、相机拍照
- **格式支持**: JPG、PNG、GIF、BMP、WEBP
- **大小限制**: 最大 10MB
- **批量处理**: 支持同时处理多张图片

### 2. 链接解析
- **智能识别**: 自动识别平台类型
- **多格式支持**: 支持短链接和完整链接
- **剪贴板集成**: 一键粘贴链接

### 3. 水印去除
- **AI 算法**: 基于深度学习的水印检测和去除
- **多种水印类型**: 文字水印、图片水印、透明水印
- **质量保持**: 最大程度保持原图质量

### 4. 结果保存
- **多种保存方式**: 下载到本地、保存到相册
- **格式选择**: 支持多种输出格式
- **批量保存**: 支持批量下载

## API 文档

### 权限管理器 (PermissionManager)

#### 构造函数
```javascript
const permissionManager = new PermissionManager()
```

#### 方法

##### requestClipboardPermission()
请求剪贴板权限
- **返回值**: `Promise<boolean>`
- **示例**: `const hasPermission = await permissionManager.requestClipboardPermission()`

##### requestCameraPermission()
请求相机权限
- **返回值**: `Promise<boolean>`
- **示例**: `const hasPermission = await permissionManager.requestCameraPermission()`

##### requestAlbumPermission()
请求相册权限
- **返回值**: `Promise<boolean>`
- **示例**: `const hasPermission = await permissionManager.requestAlbumPermission()`

##### requestStoragePermission()
请求存储权限
- **返回值**: `Promise<boolean>`
- **示例**: `const hasPermission = await permissionManager.requestStoragePermission()`

##### requestNotificationPermission()
请求通知权限
- **返回值**: `Promise<boolean>`
- **示例**: `const hasPermission = await permissionManager.requestNotificationPermission()`

##### requestPermissions(permissionList)
批量请求权限
- **参数**: `permissionList` - 权限列表数组
- **返回值**: `Promise<object>`
- **示例**: `const results = await permissionManager.requestPermissions(['clipboard', 'album'])`

##### getPermissionStatus(permission)
获取权限状态
- **参数**: `permission` - 权限类型字符串
- **返回值**: `string` - 权限状态
- **示例**: `const status = permissionManager.getPermissionStatus('clipboard')`

##### hasPermission(permission)
检查是否有权限
- **参数**: `permission` - 权限类型字符串
- **返回值**: `boolean`
- **示例**: `const hasPermission = permissionManager.hasPermission('clipboard')`

##### getAllPermissions()
获取所有权限状态
- **返回值**: `object` - 包含权限和状态的对象
- **示例**: `const allPermissions = permissionManager.getAllPermissions()`

##### showPermissionDialog(permission, reason)
显示权限说明对话框
- **参数**: 
  - `permission` - 权限类型字符串
  - `reason` - 请求原因字符串
- **示例**: `permissionManager.showPermissionDialog('camera', '需要相机权限来拍照')`

##### initPermissions()
初始化权限检查
- **返回值**: `Promise<void>`
- **示例**: `await permissionManager.initPermissions()`

### URL 解析器 (URLParser)

#### 构造函数
```javascript
const urlParser = new URLParser()
```

#### 方法

##### isValidUrl(url)
验证 URL 格式
- **参数**: `url` - URL 字符串
- **返回值**: `boolean`
- **示例**: `const isValid = urlParser.isValidUrl('https://example.com')`

##### isImageUrl(url)
检查是否为图片 URL
- **参数**: `url` - URL 字符串
- **返回值**: `boolean`
- **示例**: `const isImage = urlParser.isImageUrl('https://example.com/image.jpg')`

##### extractUrls(text)
从文本中提取 URL
- **参数**: `text` - 包含 URL 的文本
- **返回值**: `Array<string>` - URL 数组
- **示例**: `const urls = urlParser.extractUrls('文本中的链接 https://example.com')`

##### extractImageUrls(text)
从文本中提取图片 URL
- **参数**: `text` - 包含 URL 的文本
- **返回值**: `Array<string>` - 图片 URL 数组
- **示例**: `const imageUrls = urlParser.extractImageUrls('图片链接 https://example.com/image.jpg')`

##### parseWebPageImages(url)
解析网页中的图片
- **参数**: `url` - 网页 URL
- **返回值**: `Promise<Array<string>>` - 图片 URL 数组
- **示例**: `const images = await urlParser.parseWebPageImages('https://example.com')`

##### smartParse(input)
智能解析输入内容
- **参数**: `input` - 用户输入的内容
- **返回值**: `Promise<object>` - 解析结果对象
- **示例**: `const result = await urlParser.smartParse('https://www.instagram.com/p/ABC123')`

### 图片处理器 (ImageProcessor)

#### 方法

##### getMimeType(base64)
获取图片 MIME 类型
- **参数**: `base64` - Base64 编码的图片数据
- **返回值**: `string` - MIME 类型
- **示例**: `const mimeType = imageProcessor.getMimeType(base64Data)`

##### compressImage(imagePath, quality, maxWidth, maxHeight)
压缩图片
- **参数**: 
  - `imagePath` - 图片路径
  - `quality` - 压缩质量 (0-1)
  - `maxWidth` - 最大宽度
  - `maxHeight` - 最大高度
- **返回值**: `Promise<string>` - 压缩后的图片路径
- **示例**: `const compressedPath = await imageProcessor.compressImage(imagePath, 0.8, 1920, 1080)`

##### getImageInfo(imagePath)
获取图片信息
- **参数**: `imagePath` - 图片路径
- **返回值**: `Promise<object>` - 图片信息对象
- **示例**: `const info = await imageProcessor.getImageInfo(imagePath)`

##### saveBase64ToLocal(base64Data, fileName)
保存 Base64 图片到本地
- **参数**: 
  - `base64Data` - Base64 编码的图片数据
  - `fileName` - 文件名
- **返回值**: `Promise<string>` - 保存的文件路径
- **示例**: `const filePath = await imageProcessor.saveBase64ToLocal(base64Data, 'image.jpg')`

##### saveImageToAlbum(imagePath, fileName)
保存图片到相册
- **参数**: 
  - `imagePath` - 图片路径
  - `fileName` - 文件名
- **返回值**: `Promise<boolean>` - 是否保存成功
- **示例**: `const success = await imageProcessor.saveImageToAlbum(imagePath, 'processed_image.jpg')`

##### batchSaveToAlbum(imagePaths)
批量保存图片到相册
- **参数**: `imagePaths` - 图片路径数组
- **返回值**: `Promise<Array<boolean>>` - 保存结果数组
- **示例**: `const results = await imageProcessor.batchSaveToAlbum([path1, path2, path3])`

## 部署指南

### 环境要求
- **Node.js**: >= 16.0.0
- **npm**: >= 8.0.0
- **uni-app**: >= 3.0.0

### 安装依赖
```bash
npm install
```

### 开发环境
```bash
# Web 开发
npm run dev:h5

# 小程序开发
npm run dev:mp-weixin

# APP 开发
npm run dev:app
```

### 生产构建
```bash
# Web 构建
npm run build:h5

# 小程序构建
npm run build:mp-weixin

# APP 构建
npm run build:app
```

### 部署选项

#### 1. 静态托管服务
- **Vercel**: 推荐用于 Web 版本
- **Netlify**: 适合静态网站部署
- **GitHub Pages**: 免费的静态托管
- **阿里云 OSS**: 国内访问速度快

#### 2. 服务器部署
- **Nginx**: 推荐的 Web 服务器
- **Apache**: 传统的 Web 服务器
- **CDN**: 加速全球访问

#### 3. 小程序发布
- **微信小程序**: 通过微信开发者工具发布
- **支付宝小程序**: 通过支付宝开发者工具发布
- **百度小程序**: 通过百度开发者工具发布

#### 4. APP 发布
- **iOS App Store**: 需要苹果开发者账号
- **Android 应用商店**: 各大安卓应用市场
- **企业内部分发**: 通过企业证书分发

## 安全考虑

### 1. 权限安全
- **最小权限原则**: 只请求必要的权限
- **权限说明**: 向用户清楚说明权限用途
- **权限检查**: 在使用前检查权限状态
- **优雅降级**: 权限被拒绝时提供替代方案

### 2. 数据安全
- **本地处理**: 图片处理在本地进行，不上传到服务器
- **临时文件**: 及时清理临时文件
- **敏感信息**: 不记录用户的图片内容
- **HTTPS**: 所有网络请求使用 HTTPS

### 3. 隐私保护
- **无数据收集**: 不收集用户个人信息
- **无追踪**: 不使用用户行为追踪
- **透明度**: 清楚说明应用的数据使用方式

### 4. 代码安全
- **输入验证**: 验证所有用户输入
- **错误处理**: 妥善处理异常情况
- **依赖安全**: 定期更新依赖包
- **代码审计**: 定期进行安全审计

## 性能优化

### 1. 图片处理优化
- **懒加载**: 按需加载图片
- **压缩算法**: 使用高效的压缩算法
- **缓存策略**: 缓存处理结果
- **批量处理**: 支持批量操作

### 2. 内存管理
- **及时释放**: 及时释放不需要的资源
- **内存监控**: 监控内存使用情况
- **垃圾回收**: 主动触发垃圾回收
- **大文件处理**: 分块处理大文件

### 3. 网络优化
- **请求合并**: 合并多个网络请求
- **缓存策略**: 使用适当的缓存策略
- **超时设置**: 设置合理的超时时间
- **重试机制**: 实现智能重试机制

### 4. 用户体验优化
- **加载状态**: 显示加载进度
- **错误提示**: 友好的错误提示
- **操作反馈**: 及时的操作反馈
- **响应式设计**: 适配不同屏幕尺寸

## 故障排除

### 常见问题

#### 1. 权限相关问题

**问题**: 无法访问剪贴板
**解决方案**:
- 检查浏览器是否支持 Clipboard API
- 确保在 HTTPS 环境下运行
- 检查用户是否拒绝了权限

**问题**: 无法保存图片到相册
**解决方案**:
- 检查存储权限是否被授予
- 确保有足够的存储空间
- 检查文件格式是否支持

#### 2. 平台兼容性问题

**问题**: 某些平台链接无法解析
**解决方案**:
- 检查链接格式是否正确
- 确认平台是否在支持列表中
- 检查网络连接是否正常

**问题**: 小程序环境下功能异常
**解决方案**:
- 检查小程序权限配置
- 确认 API 是否在小程序中可用
- 检查条件编译是否正确

#### 3. 性能问题

**问题**: 图片处理速度慢
**解决方案**:
- 检查图片大小是否过大
- 考虑降低处理质量
- 使用 Web Worker 进行后台处理

**问题**: 内存使用过高
**解决方案**:
- 及时释放不需要的图片资源
- 减少同时处理的图片数量
- 使用图片压缩减少内存占用

### 调试技巧

#### 1. 权限调试
```javascript
// 检查所有权限状态
console.log(permissionManager.getAllPermissions())

// 监听权限变化
permissionManager.onPermissionChange = (permission, status) => {
  console.log(`权限 ${permission} 状态变为 ${status}`)
}
```

#### 2. URL 解析调试
```javascript
// 测试 URL 解析
const testUrls = [
  'https://www.instagram.com/p/ABC123',
  'https://www.xiaohongshu.com/discovery/item/DEF456'
]

testUrls.forEach(async (url) => {
  const result = await urlParser.smartParse(url)
  console.log(`URL: ${url}`, result)
})
```

#### 3. 图片处理调试
```javascript
// 监控图片处理过程
imageProcessor.onProgress = (progress) => {
  console.log(`处理进度: ${progress}%`)
}

imageProcessor.onError = (error) => {
  console.error('处理错误:', error)
}
```

### 日志记录

#### 1. 权限日志
```javascript
// 记录权限请求
console.log(`请求权限: ${permission}`)
console.log(`权限结果: ${result}`)
console.log(`权限状态: ${status}`)
```

#### 2. 性能日志
```javascript
// 记录处理时间
const startTime = Date.now()
// ... 处理逻辑
const endTime = Date.now()
console.log(`处理耗时: ${endTime - startTime}ms`)
```

#### 3. 错误日志
```javascript
// 记录错误信息
try {
  // ... 业务逻辑
} catch (error) {
  console.error('错误详情:', {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  })
}
```

## 更新日志

### v1.0.0 (2024-01-XX)
- ✅ 完整的权限管理系统
- ✅ 支持 Instagram、小红书、微信公众号等平台
- ✅ 智能链接解析和图片提取
- ✅ 多平台兼容 (H5、小程序、APP)
- ✅ 完善的错误处理和用户提示
- ✅ 性能优化和内存管理
- ✅ 安全性增强和隐私保护

## 技术支持

如有技术问题，请通过以下方式联系：

- **GitHub Issues**: [项目地址](https://github.com/your-repo/watermark-remover)
- **邮箱**: support@example.com
- **文档**: [在线文档](https://docs.example.com)

## 许可证

本项目采用 MIT 许可证，详情请参阅 [LICENSE](LICENSE) 文件。