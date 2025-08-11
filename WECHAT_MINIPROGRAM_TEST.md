# 微信小程序测试指南

## 📱 测试环境准备

### 1. 安装微信开发者工具
1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 安装并启动微信开发者工具
3. 使用微信扫码登录

## 🚀 快速测试

### 方法一：使用 HBuilderX（强烈推荐）

#### 1. 下载 HBuilderX
- 访问 [HBuilderX 官网](https://www.dcloud.io/hbuilderx.html)
- 下载并安装 HBuilderX

#### 2. 导入项目
1. 打开 HBuilderX
2. 文件 → 导入 → 从本地目录导入
3. 选择项目根目录：`/Users/a1/Documents/vue-remove/remove`

#### 3. 运行到微信小程序
1. 在 HBuilderX 中右键项目根目录
2. 选择 "运行" → "运行到小程序模拟器" → "微信开发者工具"
3. 首次运行会自动打开微信开发者工具

### 方法二：使用命令行（需要额外安装工具）

#### 1. 安装 uni-app CLI
```bash
# 全局安装 uni-app CLI（官方工具）
npm install -g @dcloudio/uvm
uvm install latest

# 或者使用 HBuilderX CLI
npm install -g @dcloudio/cli
```

#### 2. 构建微信小程序版本
```bash
# 使用 HBuilderX CLI
cli publish --platform mp-weixin

# 或者直接使用项目脚本（需要先安装 CLI）
npm run dev:mp-weixin
npm run build:mp-weixin
```

#### 3. 在微信开发者工具中打开
1. 打开微信开发者工具
2. 选择 "小程序" → "导入项目"
3. 项目目录选择：`/Users/a1/Documents/vue-remove/remove/dist/build/mp-weixin`
4. AppID 选择 "测试号"（或填入 `touristappid`）
5. 项目名称：去水印助手

> **注意**: 命令行方式需要额外配置，推荐使用 HBuilderX 进行开发和测试。

## 🔧 配置说明

### 1. AppID 配置
当前配置为测试用的 `touristappid`，可以直接用于开发测试：

```json
// manifest.json
"mp-weixin": {
    "appid": "touristappid",  // 测试用 AppID
    // ... 其他配置
}
```

### 2. 权限配置
已配置的小程序权限：
- `chooseImage`: 选择图片
- `saveImageToPhotosAlbum`: 保存图片到相册
- `scope.userLocation`: 位置权限（可选）

### 3. 功能适配
项目已针对微信小程序进行适配：
- ✅ 图片上传和处理
- ✅ 权限管理
- ✅ 本地存储
- ✅ 分享功能
- ✅ 剪贴板操作

## 🧪 功能测试清单

### 基础功能测试
- [ ] **页面加载**: 首页正常显示
- [ ] **导航栏**: 标题和样式正确
- [ ] **底部导航**: 首页/历史页面切换正常

### 图片处理测试
- [ ] **图片选择**: 点击上传按钮能正常选择图片
- [ ] **权限请求**: 首次使用时正确请求相册权限
- [ ] **图片预览**: 选择的图片能正常显示
- [ ] **去水印处理**: 图片处理功能正常
- [ ] **结果显示**: 处理结果页面正常显示

### 链接解析测试
- [ ] **剪贴板粘贴**: 能正常粘贴链接
- [ ] **链接识别**: 支持的平台链接能正确识别
- [ ] **图片提取**: 从链接中提取图片正常

### 保存功能测试
- [ ] **保存到相册**: 处理后的图片能保存到手机相册
- [ ] **权限处理**: 保存时正确请求相册权限
- [ ] **批量保存**: 多张图片能批量保存

### 历史记录测试
- [ ] **记录保存**: 处理记录能正常保存
- [ ] **记录显示**: 历史页面正常显示记录
- [ ] **记录详情**: 点击记录能查看详情
- [ ] **记录操作**: 删除、分享等操作正常

### 分享功能测试
- [ ] **微信分享**: 能正常分享到微信
- [ ] **复制链接**: 分享失败时能复制到剪贴板

## 🐛 常见问题排查

### 1. 微信开发者工具无法打开项目
**问题**: 提示项目目录不存在或无效
**解决**:
```bash
# 确保先构建项目
npm run dev:mp-weixin

# 检查构建输出目录
ls -la dist/dev/mp-weixin/
```

### 2. 权限相关错误
**问题**: 图片选择或保存失败
**解决**:
- 检查 `manifest.json` 中的权限配置
- 在微信开发者工具中清除缓存重新编译
- 确认在真机上测试权限功能

### 3. 网络请求失败
**问题**: API 调用失败
**解决**:
- 在微信开发者工具中关闭 "不校验合法域名"
- 或在小程序后台配置合法域名

### 4. 样式显示异常
**问题**: 页面样式错乱
**解决**:
- 检查 CSS 单位是否使用 rpx
- 确认样式兼容性
- 清除缓存重新编译

## 📱 真机测试

### 1. 预览二维码
在微信开发者工具中：
1. 点击 "预览" 按钮
2. 使用微信扫描二维码
3. 在手机上测试真实功能

### 2. 真机调试
1. 点击 "真机调试" 按钮
2. 扫描二维码连接手机
3. 可以在开发者工具中查看手机上的调试信息

### 3. 性能测试
- 测试图片处理速度
- 检查内存使用情况
- 验证在不同机型上的兼容性

## 🔍 调试技巧

### 1. 控制台调试
```javascript
// 在代码中添加调试信息
console.log('微信小程序环境:', uni.getSystemInfoSync())

// 检查平台
if (uni.getSystemInfoSync().platform === 'devtools') {
    console.log('开发者工具环境')
} else {
    console.log('真机环境')
}
```

### 2. 网络调试
在微信开发者工具中：
1. 打开 "调试器" 面板
2. 查看 "Network" 标签
3. 监控网络请求状态

### 3. 存储调试
```javascript
// 查看本地存储
console.log('本地存储:', uni.getStorageInfoSync())

// 清除存储（测试用）
uni.clearStorageSync()
```

## 📊 性能优化

### 1. 包体积优化
- 压缩图片资源
- 移除未使用的代码
- 使用分包加载

### 2. 加载速度优化
- 预加载关键资源
- 使用骨架屏
- 优化首屏渲染

### 3. 内存优化
- 及时释放大图片
- 避免内存泄漏
- 合理使用缓存

## 🚀 发布准备

### 1. 申请正式 AppID
1. 访问 [微信公众平台](https://mp.weixin.qq.com/)
2. 注册小程序账号
3. 获取正式 AppID

### 2. 更新配置
```json
// manifest.json
"mp-weixin": {
    "appid": "你的正式AppID",
    // ... 其他配置
}
```

### 3. 提交审核
1. 在微信开发者工具中点击 "上传"
2. 填写版本号和项目备注
3. 在微信公众平台提交审核

## 📞 技术支持

### 官方文档
- [uni-app 官方文档](https://uniapp.dcloud.io/)
- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)

### 社区支持
- [uni-app 社区](https://ask.dcloud.net.cn/)
- [微信开放社区](https://developers.weixin.qq.com/community/minihome)

---

## 🎉 开始测试

现在您可以开始测试微信小程序版本了！

1. **快速开始**: 使用 HBuilderX 导入项目并运行
2. **命令行**: 运行 `npm run dev:mp-weixin` 然后在微信开发者工具中打开
3. **功能测试**: 按照测试清单逐项验证功能

祝您测试顺利！🚀