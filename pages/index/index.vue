<template>
  <div class="container">
    <!-- 免责声明弹窗 -->
    <DisclaimerModal 
      :visible="showDisclaimer"
      @close="showDisclaimer = false"
      @agree="handleDisclaimerAgree"
    />
    
    <!-- 顶部标题 -->
    <div class="header">
      <h1 class="title">🎨 智能去水印工具</h1>
      <p class="subtitle">支持多种格式，批量处理，本地安全</p>
    </div>

    <!-- 图片上传区域 -->
    <div class="upload-section">
      <div class="upload-area" @click="triggerFileInput" @dragover.prevent @drop.prevent="handleDrop">
        <input 
          ref="fileInput" 
          type="file" 
          multiple 
          accept="image/*" 
          @change="handleFileSelect" 
          style="display: none"
        />
        <div class="upload-icon">📷</div>
        <div class="upload-text">点击选择图片或拖拽到此处</div>
        <div class="upload-desc">支持 JPG、PNG、WEBP 格式，最多9张图片</div>
      </div>
    </div>

    <!-- 链接输入区域 -->
    <div class="link-section">
      <div class="section-title">或输入图片链接</div>
      <div class="link-input-wrapper">
        <textarea 
          v-model="linkInput" 
          class="link-textarea"
          placeholder="请输入图片链接，支持多个链接（每行一个）"
          rows="3"
        />
        <button 
          class="parse-btn" 
          @click="processLinks" 
          :disabled="!linkInput.trim() || isProcessing"
        >
          解析链接
        </button>
      </div>
    </div>



    <!-- 已选择的图片预览 -->
    <div class="selected-images" v-if="selectedImages.length > 0">
      <div class="section-header">
        <span class="section-title">已选择 {{ selectedImages.length }} 张图片</span>
        <button class="clear-btn" @click="clearImages">清空</button>
      </div>
      
      <div class="images-grid">
        <div 
          class="image-item" 
          v-for="(image, index) in selectedImages" 
          :key="index"
        >
          <img 
            class="image-preview" 
            :src="image.src" 
            :alt="`图片 ${index + 1}`"
          />
          <div class="image-info">
            <span class="image-size">{{ image.sizeText }}</span>
          </div>
          <button class="remove-btn" @click="removeImage(index)">
            <span class="remove-icon">×</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 处理按钮 -->
    <div class="process-section">
      <button 
        class="process-btn" 
        :class="{ 'disabled': selectedImages.length === 0 || isProcessing }"
        @click="startProcessing"
        :disabled="selectedImages.length === 0 || isProcessing"
      >
        <span v-if="!isProcessing">开始去水印处理 ({{ selectedImages.length }})</span>
        <span v-else>{{ processStatus }}</span>
      </button>
      
      <!-- 处理进度 -->
      <div class="progress-section" v-if="isProcessing">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>
        <span class="progress-text">{{ progressPercent }}% {{ processProgress }}</span>
        <div class="service-info">
          <span class="service-label">当前服务:</span>
          <span class="service-name">{{ currentServiceName }}</span>
        </div>
      </div>
    </div>

    <!-- 快速入门提示 -->
    <div v-if="selectedImages.length === 0" class="quick-start">
      <div class="quick-title">
        <h3 class="title-text">🚀 快速开始</h3>
      </div>
      
      <div class="steps-list">
        <div class="step-item">
          <div class="step-number">1</div>
          <span class="step-text">选择或拖拽图片到上传区域</span>
        </div>
        
        <div class="step-item">
          <div class="step-number">2</div>
          <span class="step-text">或者输入包含图片的链接</span>
        </div>
        
        <div class="step-item">
          <div class="step-number">3</div>
          <span class="step-text">点击开始处理，等待去水印完成</span>
        </div>
        
        <div class="step-item">
          <div class="step-number">4</div>
          <span class="step-text">预览效果并保存处理后的图片</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import imageProcessor from '@/utils/imageProcessor.js'
import apiService from '@/utils/apiService.js'
import urlParser from '@/utils/urlParser.js'
import permissionManager from '@/utils/permissionManager.js'

import DisclaimerModal from '@/components/DisclaimerModal.vue'

export default {
  components: {
    DisclaimerModal
  },
  
  data() {
    return {
      selectedImages: [],
      linkInput: '',
      isProcessing: false,
      processProgress: '',
      progressPercent: 0,
      processStatus: '',
      showDisclaimer: false,
      currentServiceName: '本地算法'
    }
  },
  
  async mounted() {
    // 检查是否已同意免责声明
    const hasAgreed = localStorage.getItem('disclaimer_agreed')
    if (!hasAgreed) {
      this.showDisclaimer = true
    }
    
    // 初始化权限
    try {
      await permissionManager.initPermissions()
      console.log('权限初始化完成')
    } catch (error) {
      console.warn('权限初始化失败:', error)
    }
  },
  
  methods: {
    // 触发文件选择
    triggerFileInput() {
      this.$refs.fileInput.click()
    },

    // 处理文件选择
    async handleFileSelect(event) {
      const files = Array.from(event.target.files)
      await this.processFiles(files)
      // 清空input值，允许重复选择同一文件
      event.target.value = ''
    },

    // 处理拖拽上传
    async handleDrop(event) {
      const files = Array.from(event.dataTransfer.files).filter(file => 
        file.type.startsWith('image/')
      )
      if (files.length > 0) {
        await this.processFiles(files)
      }
    },

    // 处理文件列表
    async processFiles(files) {
      if (files.length === 0) return
      
      // 检查文件数量限制
      const remainingSlots = 9 - this.selectedImages.length
      if (files.length > remainingSlots) {
        alert(`最多只能选择9张图片，当前还可以选择${remainingSlots}张`)
        files = files.slice(0, remainingSlots)
      }

      // 显示加载状态
      this.isProcessing = true
      this.processStatus = '正在处理图片...'

      try {
        for (let i = 0; i < files.length; i++) {
          const file = files[i]
          
          // 检查文件类型
          if (!file.type.startsWith('image/')) {
            console.warn('跳过非图片文件:', file.name)
            continue
          }

          // 检查文件大小 (10MB限制)
          if (file.size > 10 * 1024 * 1024) {
            alert(`图片 ${file.name} 超过10MB，已跳过`)
            continue
          }

          // 创建预览URL
          const src = URL.createObjectURL(file)
          
          // 转换为base64
          const base64 = await this.fileToBase64(file)
          
          // 获取图片尺寸
          const dimensions = await this.getImageDimensions(src)
          
          this.selectedImages.push({
            src: src,
            base64: base64,
            originalFile: file,
            width: dimensions.width,
            height: dimensions.height,
            size: file.size,
            sizeText: this.formatFileSize(file.size),
            name: file.name
          })
        }
        
        if (files.length > 0) {
          alert(`已添加 ${files.length} 张图片`)
        }
      } catch (error) {
        console.error('处理图片失败:', error)
        alert('处理图片失败，请重试')
      } finally {
        this.isProcessing = false
        this.processStatus = ''
      }
    },

    // 文件转base64
    fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
    },

    // 获取图片尺寸
    getImageDimensions(src) {
      return new Promise((resolve) => {
        const img = new Image()
        img.onload = () => {
          resolve({ width: img.naturalWidth, height: img.naturalHeight })
        }
        img.onerror = () => {
          resolve({ width: 0, height: 0 })
        }
        img.src = src
      })
    },

    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },



    // 处理链接
    async processLinks() {
      if (!this.linkInput.trim()) {
        alert('请输入链接')
        return
      }

      this.isProcessing = true
      this.processStatus = '解析链接中...'
      
      try {
        const links = this.linkInput.trim().split('\n').filter(link => link.trim())
        let addedCount = 0
        
        for (const link of links) {
          const trimmedLink = link.trim()
          if (!trimmedLink) continue
          
          // 简单的URL验证
          if (!this.isValidImageUrl(trimmedLink)) {
            console.warn('跳过无效链接:', trimmedLink)
            continue
          }
          
          try {
            // 检查剩余槽位
            if (this.selectedImages.length >= 9) {
              alert('最多只能选择9张图片')
              break
            }
            
            // 获取图片尺寸
            const dimensions = await this.getImageDimensions(trimmedLink)
            
            this.selectedImages.push({
              src: trimmedLink,
              base64: trimmedLink, // 网络图片直接使用URL
              originalPath: trimmedLink,
              width: dimensions.width,
              height: dimensions.height,
              size: 0,
              sizeText: '网络图片',
              isFromUrl: true
            })
            
            addedCount++
          } catch (error) {
            console.warn(`处理图片链接失败: ${trimmedLink}`, error)
          }
        }
        
        if (addedCount > 0) {
          alert(`已添加 ${addedCount} 张图片`)
          this.linkInput = ''
        } else {
          alert('没有找到有效的图片链接')
        }
      } catch (error) {
        console.error('处理链接失败:', error)
        alert('解析链接失败，请检查链接格式')
      } finally {
        this.isProcessing = false
        this.processStatus = ''
      }
    },

    // 验证图片URL
    isValidImageUrl(url) {
      try {
        const urlObj = new URL(url)
        const pathname = urlObj.pathname.toLowerCase()
        return pathname.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i) || 
               url.includes('image') || 
               url.includes('img')
      } catch {
        return false
      }
    },

    // 移除图片
    removeImage(index) {
      // 释放对象URL内存
      const image = this.selectedImages[index]
      if (image.src && image.src.startsWith('blob:')) {
        URL.revokeObjectURL(image.src)
      }
      
      this.selectedImages.splice(index, 1)
      alert('已移除')
    },

    // 清空所有图片
    clearImages() {
      if (confirm('确定要清空所有已选择的图片吗？')) {
        // 释放所有对象URL内存
        this.selectedImages.forEach(image => {
          if (image.src && image.src.startsWith('blob:')) {
            URL.revokeObjectURL(image.src)
          }
        })
        
        this.selectedImages = []
        alert('已清空')
      }
    },

    // 处理免责声明同意
    handleDisclaimerAgree() {
      localStorage.setItem('disclaimer_agreed', 'true')
      this.showDisclaimer = false
    },

    // 开始处理
    async startProcessing() {
      if (this.selectedImages.length === 0) {
        alert('请先选择图片')
        return
      }

      this.isProcessing = true
      this.progressPercent = 0
      this.processStatus = '准备处理...'

      try {
        // 动态导入去水印工具
        const { default: watermarkRemover } = await import('../../utils/watermarkRemover.js')
        
        // 获取当前服务名称
        if (watermarkRemover && watermarkRemover.getAvailableServices) {
          const availableServices = watermarkRemover.getAvailableServices()
          const currentService = availableServices.find(s => s.key === watermarkRemover.currentService)
          this.currentServiceName = currentService ? currentService.name : '本地算法'
        }
        
        // 批量处理图片
        const results = await this.batchProcessWithProgress(watermarkRemover)
        
        // 跳转到结果页面
        const resultsParam = encodeURIComponent(JSON.stringify(results))
        
        // 使用Vue Router进行路由跳转
        this.$router.push({
          path: '/result',
          query: {
            results: resultsParam
          }
        })
        
      } catch (error) {
        console.error('处理失败:', error)
        alert('处理失败，请重试: ' + error.message)
      } finally {
        this.isProcessing = false
        this.progressPercent = 0
        this.processStatus = ''
      }
    },

    // 带进度的批量处理
    async batchProcessWithProgress(watermarkRemover) {
      const results = []
      const total = this.selectedImages.length
      
      for (let i = 0; i < total; i++) {
        this.progressPercent = Math.round((i / total) * 100)
        this.processStatus = `正在处理第 ${i + 1} 张图片...`
        this.processProgress = `${i + 1}/${total}`
        
        try {
          const image = this.selectedImages[i]
          const imageData = image.base64 || image.src
          
          // 使用去水印工具处理图片
          const result = await watermarkRemover.removeWatermark(imageData, {
            algorithm: 'smart', // 使用智能算法
            quality: 0.9
          })
          
          results.push({
            index: i,
            original: image,
            success: result.success,
            data: result.processedImage, // 结果页面期望的字段名
            processedImage: result.processedImage, // 保留原字段以兼容
            originalImage: result.originalImage,
            width: result.width,
            height: result.height,
            algorithm: result.algorithm,
            processingTime: result.processingTime,
            message: result.success ? '处理成功' : result.error
          })
        } catch (error) {
          results.push({
            index: i,
            original: this.selectedImages[i],
            success: false,
            message: error.message || '处理失败',
            error: error
          })
        }
        
        // 添加小延迟，让用户看到进度变化
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      
      this.progressPercent = 100
      this.processStatus = '处理完成！'
      
      // 等待一下让用户看到完成状态
      await new Promise(resolve => setTimeout(resolve, 500))
      
      return results
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.header {
  text-align: center;
  padding: 40px 0 30px;
}

.title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #ffffff;
  margin: 0 0 10px 0;
}

.subtitle {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

/* 上传区域样式 */
.upload-section {
  margin-bottom: 30px;
}

.upload-area {
  background: rgba(255, 255, 255, 0.95);
  border: 2px dashed #ddd;
  border-radius: 15px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-area:hover {
  border-color: #667eea;
  background: rgba(255, 255, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.upload-icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

.upload-text {
  font-size: 1.2rem;
  color: #333;
  margin-bottom: 8px;
  font-weight: 500;
}

.upload-desc {
  font-size: 0.9rem;
  color: #666;
}

/* 链接输入区域 */
.link-section {
  margin-bottom: 30px;
}

.section-title {
  color: white;
  font-size: 1.1rem;
  margin-bottom: 15px;
  font-weight: 500;
}

.link-input-wrapper {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
}

.link-textarea {
  width: 100%;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 12px;
  font-size: 1rem;
  resize: vertical;
  margin-bottom: 15px;
  box-sizing: border-box;
}

.link-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.parse-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.parse-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.parse-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 已选择图片区域 */
.selected-images {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.clear-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.clear-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
}

.image-item {
  position: relative;
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.image-item:hover {
  transform: translateY(-2px);
}

.image-preview {
  width: 100%;
  height: 120px;
  object-fit: cover;
  display: block;
}

.image-info {
  padding: 8px;
  text-align: center;
}

.image-size {
  font-size: 0.8rem;
  color: #666;
}

.remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  background: rgba(255, 0, 0, 0.8);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
}

.remove-btn:hover {
  background: rgba(255, 0, 0, 1);
}

.remove-icon {
  color: white;
  font-size: 16px;
}

/* 处理按钮区域 */
.process-section {
  text-align: center;
}

.process-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 16px 32px;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 200px;
}

.process-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.process-btn.disabled,
.process-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.progress-section {
  margin-top: 20px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  color: white;
  font-size: 0.9rem;
}

.service-info {
  margin-top: 10px;
  font-size: 12px;
  color: #888;
}

.service-label {
  color: #666;
}

.service-name {
  color: #007AFF;
  font-weight: 500;
  margin-left: 4px;
}



/* 图片预览样式 - 已移动到主样式区域 */

/* 操作按钮样式 - 已移动到主样式区域 */

/* 进度条样式 - 已移动到主样式区域 */

/* 快速入门样式 */
.quick-start {
  margin-top: 40px;
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  color: white;
  text-align: center;
}

.quick-title {
  margin-bottom: 25px;
}

.title-text {
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-width: 400px;
  margin: 0 auto;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

.step-number {
  width: 30px;
  height: 30px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1rem;
  flex-shrink: 0;
}

.step-text {
  font-size: 0.95rem;
  line-height: 1.4;
  text-align: left;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    padding: 15px;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .images-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 10px;
  }
  
  .image-preview {
    height: 100px;
  }
  
  .upload-area {
    padding: 30px 15px;
  }
  
  .modal-content {
    width: 95%;
    margin: 10px;
  }
}
</style>