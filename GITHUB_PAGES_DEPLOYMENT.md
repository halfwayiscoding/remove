# GitHub Pages 部署指南

## 📋 部署前准备

### 1. 创建 GitHub 仓库
```bash
# 如果还没有 Git 仓库，初始化一个
git init
git add .
git commit -m "Initial commit"

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/remove-watermark-app.git
git branch -M main
git push -u origin main
```

### 2. 配置仓库名称
⚠️ **重要**: 如果你的仓库名不是 `remove-watermark-app`，需要修改 `vite.config.js` 中的 base 路径：

```javascript
// 将 '/remove-watermark-app/' 替换为你的仓库名
base: process.env.NODE_ENV === 'production' ? '/YOUR_REPO_NAME/' : '/',
```

## 🚀 自动部署（推荐）

### 1. 启用 GitHub Actions
1. 进入你的 GitHub 仓库
2. 点击 **Settings** 标签
3. 在左侧菜单中找到 **Pages**
4. 在 **Source** 下拉菜单中选择 **GitHub Actions**

### 2. 配置 GitHub Pages
1. 在 **Pages** 设置页面
2. **Source**: 选择 **GitHub Actions**
3. **Custom domain** (可选): 如果有自定义域名可以填写

### 3. 触发部署
```bash
# 推送代码到 main 分支即可触发自动部署
git add .
git commit -m "Deploy to GitHub Pages"
git push origin main
```

### 4. 查看部署状态
1. 在仓库页面点击 **Actions** 标签
2. 查看 "Deploy to GitHub Pages" 工作流状态
3. 部署成功后，访问: `https://YOUR_USERNAME.github.io/remove-watermark-app/`

## 🔧 手动部署

如果不想使用 GitHub Actions，可以手动部署：

### 1. 安装 gh-pages 工具
```bash
npm install --save-dev gh-pages
```

### 2. 构建并部署
```bash
# 构建生产版本
npm run deploy:github

# 手动部署到 gh-pages 分支
npm run deploy
```

## 📁 部署文件结构

部署后的文件结构：
```
dist/
├── .nojekyll          # 防止 Jekyll 处理
├── index.html         # 主页面
└── assets/           # 静态资源
    ├── *.css         # 样式文件
    └── *.js          # JavaScript 文件
```

## 🔍 部署验证

### 1. 检查部署状态
- 访问: `https://YOUR_USERNAME.github.io/remove-watermark-app/`
- 确认页面正常加载
- 测试所有功能是否正常工作

### 2. 功能测试清单
- [ ] 页面正常加载
- [ ] 图片上传功能
- [ ] 链接解析功能
- [ ] 权限请求正常
- [ ] 图片保存功能
- [ ] 响应式设计

## ⚙️ 环境配置

### 开发环境 vs 生产环境
```javascript
// vite.config.js 中的配置
base: process.env.NODE_ENV === 'production' 
  ? '/remove-watermark-app/'  // 生产环境（GitHub Pages）
  : '/',                      // 开发环境
```

### 环境变量
在 GitHub Actions 中设置的环境变量：
- `NODE_ENV=production`: 生产环境标识
- `GITHUB_TOKEN`: 自动提供的部署令牌

## 🛠️ 故障排除

### 常见问题

#### 1. 页面显示 404
**原因**: base 路径配置错误
**解决**: 检查 `vite.config.js` 中的 base 路径是否与仓库名一致

#### 2. 静态资源加载失败
**原因**: 资源路径不正确
**解决**: 确保使用相对路径，检查 base 配置

#### 3. GitHub Actions 部署失败
**原因**: 权限或配置问题
**解决**: 
- 检查 GitHub Pages 设置
- 确认 Actions 有写入权限
- 查看 Actions 日志

#### 4. 功能在生产环境不工作
**原因**: 环境差异或权限问题
**解决**:
- 检查浏览器控制台错误
- 确认 HTTPS 环境下的权限处理
- 测试跨域问题

### 调试步骤

1. **本地测试生产构建**:
   ```bash
   npm run deploy:github
   npm run preview
   ```

2. **检查构建输出**:
   ```bash
   ls -la dist/
   ```

3. **查看 GitHub Actions 日志**:
   - 进入仓库 Actions 页面
   - 点击失败的工作流
   - 查看详细日志

## 🔄 更新部署

### 自动更新
每次推送到 main 分支都会自动触发部署：
```bash
git add .
git commit -m "Update features"
git push origin main
```

### 手动更新
```bash
npm run deploy:github
npm run deploy
```

## 📊 性能优化

### 构建优化
- 启用代码分割
- 压缩静态资源
- 移除 source maps

### CDN 加速
可以配置 CDN 来加速静态资源加载：
```javascript
// vite.config.js
build: {
  rollupOptions: {
    external: ['vue'],
    output: {
      globals: {
        vue: 'Vue'
      }
    }
  }
}
```

## 🔒 安全考虑

### HTTPS 强制
GitHub Pages 自动启用 HTTPS，确保：
- 所有 API 调用使用 HTTPS
- 权限请求在安全环境下进行
- 避免混合内容警告

### 权限处理
在生产环境中：
- 剪贴板 API 需要 HTTPS
- 文件下载需要用户交互
- 相机/相册权限需要明确授权

## 📞 技术支持

如果遇到部署问题：

1. **查看文档**: 
   - [GitHub Pages 官方文档](https://docs.github.com/en/pages)
   - [Vite 部署指南](https://vitejs.dev/guide/static-deploy.html)

2. **检查日志**:
   - GitHub Actions 工作流日志
   - 浏览器开发者工具控制台

3. **社区支持**:
   - GitHub Issues
   - Stack Overflow

---

## 🎉 部署成功！

部署成功后，你的去水印应用将在以下地址可用：
**https://YOUR_USERNAME.github.io/remove-watermark-app/**

享受你的在线去水印应用吧！ 🚀