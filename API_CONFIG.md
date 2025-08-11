# 去水印API服务配置指南

本项目支持多种去水印服务，包括专业API服务和本地算法。以下是各服务的配置方法：

## 支持的服务

### 1. OpenCV.js 高级算法（默认推荐）
- **服务名称**: OpenCV.js 高级算法
- **描述**: 基于本地OpenCV.js的专业图像修复算法
- **优点**: 
  - 完全免费开源
  - 无需网络连接（库文件已本地化）
  - 隐私安全（完全本地处理）
  - 使用专业的图像修复算法（inpainting）
  - 支持自动水印检测
  - 多种算法组合（阈值化、形态学操作、双边滤波等）
  - 加载速度快（本地文件）
- **技术特点**: 
  - 库文件大小：约8.4MB（已优化）
  - 支持离线使用
  - 处理速度优化
- **配置**: 无需配置，使用本地OpenCV.js库文件

### 2. 基础本地算法（备选）
- **服务名称**: 基础本地算法
- **描述**: 基于Canvas的基础图像处理
- **优点**: 免费、无需网络、隐私安全、加载快速
- **缺点**: 效果有限，适合简单水印
- **配置**: 无需配置，开箱即用

### 3. PixelBin (WatermarkRemover.io)
- **服务名称**: 专业AI去水印服务
- **描述**: 基于云端AI的专业去水印服务

### 4. Remove.bg
- **服务名称**: 背景移除和对象移除服务
- **描述**: 专业的背景和对象移除API

### 5. PicWish
- **服务名称**: 图片编辑和对象移除服务
- **描述**: 多功能图片处理API服务

## 配置方法

### 1. PixelBin配置

```javascript
// 在主页面或应用初始化时配置
const { WatermarkRemover } = await import('./utils/watermarkRemover.js')
const remover = new WatermarkRemover()

remover.setApiConfig('pixelbin', {
  cloudName: 'your-cloud-name',
  zone: 'your-zone',
  apiKey: 'your-api-key' // 可选
})

remover.setCurrentService('pixelbin')
```

### 2. Remove.bg配置

```javascript
remover.setApiConfig('removebg', {
  apiKey: 'your-remove-bg-api-key'
})

remover.setCurrentService('removebg')
```

### 3. PicWish配置

```javascript
remover.setApiConfig('picwish', {
  apiKey: 'your-picwish-api-key'
})

remover.setCurrentService('picwish')
```

## API服务获取方法

### PixelBin (推荐)
- 访问：https://www.pixelbin.io/
- 注册账号并创建项目
- 获取cloudName和zone信息
- 支持免费额度，付费计划功能更强

### Remove.bg
- 访问：https://www.remove.bg/api
- 注册开发者账号
- 获取API密钥
- 每月50张免费处理

### PicWish
- 访问：https://picwish.com/api
- 注册开发者账号
- 获取API密钥
- 提供多种图片处理功能

## OpenCV.js 技术细节

### 算法原理
1. **自动水印检测**: 使用阈值化和形态学操作检测可能的水印区域
2. **图像修复**: 使用inpainting算法填补水印区域
3. **质量优化**: 结合去噪和双边滤波提升图像质量
4. **智能降级**: 检测处理效果，自动选择最佳算法

### 支持的处理方法
- **INPAINT_TELEA**: 基于快速行进方法的图像修复
- **fastNlMeansDenoisingColored**: 彩色图像去噪
- **bilateralFilter**: 双边滤波平滑
- **morphologyEx**: 形态学操作
- **threshold**: 自适应阈值化

### 性能优化
- 自动内存管理，避免内存泄漏
- 智能算法选择，平衡效果和性能
- 错误恢复机制，确保稳定性

## 使用建议

1. **首选方案**: 使用OpenCV.js高级算法，效果好且完全免费
2. **网络环境差**: 如果网络不稳定，OpenCV.js仍可正常工作（仅首次需要下载）
3. **隐私要求高**: OpenCV.js和基础算法都是本地处理，完全保护隐私
4. **专业需求**: 如需更高级的效果，可配置专业API服务作为补充
5. **成本控制**: OpenCV.js完全免费，无使用限制

## 注意事项

1. **本地部署**: OpenCV.js库文件（8.4MB）已集成到项目中，支持完全离线使用
2. **浏览器兼容**: 现代浏览器都支持OpenCV.js，建议使用Chrome、Firefox、Safari等
3. **图片格式**: 支持JPEG、PNG、WebP、BMP等常见格式
4. **图片大小**: 建议单张图片不超过10MB，以确保处理速度和内存使用
5. **内存管理**: 系统自动管理OpenCV内存，避免内存泄漏
6. **性能优化**: 大图片会自动进行适当的预处理以提升速度
7. **API密钥安全**: 如使用API服务，请妥善保管密钥
8. **法律合规**: 请确保去水印行为符合相关法律法规和版权要求

## 当前状态

目前项目默认使用本地算法，如需使用专业API服务，请按照上述方法进行配置。