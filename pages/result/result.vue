<template>
  <view class="container">
    <!-- 调试信息显示区域 -->
    <view class="debug-info" v-if="debugMode">
      <view class="debug-title">🔍 调试信息</view>
      <view class="debug-item">
        <text class="debug-label">URL参数:</text>
        <text class="debug-value">{{ debugInfo.urlParams }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">原始results参数:</text>
        <text class="debug-value">{{ debugInfo.rawResults }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">解码后数据:</text>
        <text class="debug-value">{{ debugInfo.decodedData }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">解析状态:</text>
        <text class="debug-value">{{ debugInfo.parseStatus }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">results数组:</text>
        <text class="debug-value">{{ debugInfo.resultsArray }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">数组长度:</text>
        <text class="debug-value">{{ debugInfo.arrayLength }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">成功项数量:</text>
        <text class="debug-value">{{ debugInfo.successItems }}</text>
      </view>
      <view class="debug-item">
        <text class="debug-label">失败项数量:</text>
        <text class="debug-value">{{ debugInfo.failItems }}</text>
      </view>
      <view class="debug-item">
      <text class="debug-label">计算属性值:</text>
      <text class="debug-value">总数:{{ totalImages }}, 成功:{{ successCount }}, 失败:{{ failCount }}</text>
    </view>
    <view class="debug-item" v-if="debugInfo.imageDataCheck && debugInfo.imageDataCheck.length > 0">
      <text class="debug-label">图片数据检查:</text>
      <view v-for="(check, index) in debugInfo.imageDataCheck" :key="index" class="debug-image-check">
        <text class="debug-value">
          第{{ check.index + 1 }}张: 
          原图{{ check.originalSrc }}, 
          处理后{{ check.hasProcessedData ? '有数据' : '无数据' }}
          ({{ check.processedDataLength }}字符)
        </text>
      </view>
    </view>
    </view>

    <!-- 结果统计 -->
    <view class="result-header">
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-number">{{ totalImages }}</text>
          <text class="stat-label">总图片</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number success">{{ successCount }}</text>
          <text class="stat-label">成功</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number error">{{ failCount }}</text>
          <text class="stat-label">失败</text>
        </view>
      </view>
    </view>

    <!-- 下载提示 -->
    <view v-if="successCount > 0" class="download-highlight">
      <view class="download-header">
        <text class="download-title">🎉 处理完成！</text>
        <text class="download-subtitle">{{ successCount }} 张图片已成功去除水印</text>
      </view>
      <button class="btn-download-primary" @click="saveAllImages">
        <text class="download-icon">⬇️</text>
        <text class="download-text">立即下载全部图片</text>
      </button>
    </view>
    
    <!-- 操作按钮 -->
    <view class="action-buttons">
      <button class="btn-action btn-new" @click="processNew">
        <text class="btn-icon">➕</text>
        <text class="btn-text">处理新图片</text>
      </button>
      <!-- 调试按钮 -->
      <button class="btn-action btn-debug" @click="debugData" style="background: #ff6b6b; margin-left: 10px;">
        <text class="btn-icon">🔍</text>
        <text class="btn-text">调试数据</text>
      </button>
      <!-- 切换调试模式按钮 -->
      <button class="btn-action btn-toggle-debug" @click="toggleDebugMode" style="background: #52c41a; margin-left: 10px;">
        <text class="btn-icon">{{ debugMode ? '👁️' : '🔧' }}</text>
        <text class="btn-text">{{ debugMode ? '隐藏调试' : '显示调试' }}</text>
      </button>
    </view>

    <!-- 结果列表 -->
    <view class="result-list">
      <view 
        v-for="(result, index) in results" 
        :key="index" 
        class="result-item"
        :class="{ 'success': result.success, 'error': !result.success }"
      >
        <!-- 成功的结果 -->
        <view v-if="result.success" class="result-content">
          <view class="image-comparison">
            <!-- 原图 -->
            <view class="image-container">
              <image 
                :src="getOriginalImageSrc(result)" 
                class="result-image clickable"
                mode="aspectFill"
                @click="downloadImage(getOriginalImageSrc(result), `original_${index + 1}.jpg`)"
              />
              <view class="image-label original">原图</view>
              <button 
                class="download-btn"
                @click="downloadImage(getOriginalImageSrc(result), `original_${index + 1}.jpg`)"
              >
                下载原图
              </button>
            </view>
            
            <!-- 箭头 -->
            <view class="arrow-container">
              <text class="arrow">→</text>
            </view>
            
            <!-- 处理后 -->
            <view class="image-container">
              <image 
                :src="getProcessedImageSrc(result)" 
                class="result-image clickable"
                mode="aspectFill"
                @click="downloadImage(getProcessedImageSrc(result), `processed_${index + 1}.jpg`)"
              />
              <view class="image-label processed">已处理
                <text v-if="result.service" class="service-tag">{{ result.service }}</text>
              </view>
              <button 
                class="download-btn"
                @click="downloadImage(getProcessedImageSrc(result), `processed_${index + 1}.jpg`)"
              >
                下载处理后图片
              </button>
            </view>
          </view>
          
          <!-- 操作按钮 -->
          <view class="item-actions">
            <button class="btn-small btn-preview" @click="previewComparison(result)">
              <text class="btn-small-icon">👁</text>
              <text class="btn-small-text">对比预览</text>
            </button>
            <button class="btn-small btn-save" @click="saveImage(result)">
              <text class="btn-small-icon">💾</text>
              <text class="btn-small-text">保存</text>
            </button>
            <button class="btn-small btn-share-single" @click="shareImage(result)">
              <text class="btn-small-icon">📤</text>
              <text class="btn-small-text">分享</text>
            </button>
          </view>
          
          <!-- 处理信息 -->
          <view class="process-info">
            <text class="info-text">✅ {{ result.message || '处理成功' }}</text>
            <text class="info-detail">
              尺寸: {{ result.original.width }}×{{ result.original.height }}
              <text v-if="result.original.sizeText"> | {{ result.original.sizeText }}</text>
            </text>
          </view>
        </view>

        <!-- 失败的结果 -->
        <view v-else class="result-content error-content">
          <view class="error-image">
            <image 
              :src="getOriginalImageSrc(result)" 
              class="result-image error"
              mode="aspectFill"
            />
            <view class="error-overlay">
              <text class="error-icon">❌</text>
              <text class="error-text">处理失败</text>
            </view>
          </view>
          
          <view class="error-info">
            <text class="error-message">{{ result.message || '未知错误' }}</text>
            <button class="btn-retry" @click="retryProcess(result)">
              <text class="retry-icon">🔄</text>
              <text class="retry-text">重试</text>
            </button>
          </view>
        </view>
      </view>
    </view>

    <!-- 图片预览弹窗 -->
    <view v-if="showPreview" class="preview-modal" @click="hidePreview">
      <view class="preview-content" @click.stop>
        <view class="preview-header">
          <text class="preview-title">{{ previewTitle }}</text>
          <text class="preview-close" @click="hidePreview">×</text>
        </view>
        <view class="preview-body">
          <image 
            :src="previewImage" 
            class="preview-image"
            mode="aspectFit"
          />
        </view>
        <view class="preview-footer">
          <button class="btn-preview-save" @click="savePreviewImage">保存图片</button>
        </view>
      </view>
    </view>

    <!-- 对比预览弹窗 -->
    <view v-if="showComparison" class="comparison-modal" @click="hideComparison">
      <view class="comparison-content" @click.stop>
        <view class="comparison-header">
          <text class="comparison-title">对比预览</text>
          <text class="comparison-close" @click="hideComparison">×</text>
        </view>
        <view class="comparison-body">
          <view class="comparison-images">
            <view class="comparison-item">
              <image 
                :src="comparisonData.original" 
                class="comparison-image"
                mode="aspectFit"
              />
              <text class="comparison-label">原图</text>
            </view>
            <view class="comparison-item">
              <image 
                :src="comparisonData.processed" 
                class="comparison-image"
                mode="aspectFit"
              />
              <text class="comparison-label">处理后</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="results.length === 0" class="empty-state">
      <text class="empty-icon">📷</text>
      <text class="empty-title">暂无处理结果</text>
      <text class="empty-desc">请返回首页选择图片进行处理</text>
      <button class="btn-back-home" @click="goHome">返回首页</button>
    </view>
  </view>
</template>

<script>
import imageProcessor from '@/utils/imageProcessor.js'

export default {
  data() {
    return {
      results: [],
      showPreview: false,
      previewImage: '',
      previewTitle: '',
      showComparison: false,
      comparisonData: {
        original: '',
        processed: ''
      },
      debugMode: true, // 临时启用调试模式，查看数据状态
      debugInfo: {
        urlParams: '',
        rawResults: '',
        decodedData: '',
        parseStatus: '',
        resultsArray: '',
        arrayLength: 0,
        successItems: 0,
        failItems: 0
      }
    }
  },
  
  computed: {
    totalImages() {
      return this.results.length
    },
    
    successCount() {
      return this.results.filter(r => r.success).length
    },
    
    failCount() {
      return this.results.filter(r => !r.success).length
    }
  },
  
  // Vue生命周期方法 - 用于H5环境
  mounted() {
    console.log('=== 结果页面 mounted 开始 ===')
    
    // 延迟执行，确保DOM完全加载
    this.$nextTick(() => {
      // 在H5环境下，手动解析URL参数
      let options = {}
      
      // 尝试从Vue Router获取参数
      if (this.$route && this.$route.query) {
        options = this.$route.query
        console.log('从 $route.query 获取的参数:', options)
      }
      
      // 如果Vue Router没有参数，手动解析URL
      if (!options.results) {
        console.log('Vue Router没有参数，手动解析URL')
        const hash = window.location.hash
        console.log('当前hash:', hash)
        
        // 解析hash中的查询参数
        const queryStart = hash.indexOf('?')
        if (queryStart !== -1) {
          const queryString = hash.substring(queryStart + 1)
          console.log('查询字符串:', queryString)
          
          const urlParams = new URLSearchParams(queryString)
          options = {}
          for (let [key, value] of urlParams) {
            options[key] = value
          }
          console.log('手动解析的参数:', options)
        }
      }
      
      this.processRouteParams(options)
    })
  },

  // uni-app生命周期方法 - 用于App和小程序环境
  onLoad(options) {
    console.log('=== 结果页面 onLoad 开始 ===')
    console.log('接收到的 options:', options)
    
    this.processRouteParams(options)
  },

  methods: {
    // 处理路由参数的通用方法
    processRouteParams(options) {
      console.log('处理路由参数:', options)
      
      // 更新调试信息
      this.debugInfo.urlParams = JSON.stringify(options)
      
      if (options.results) {
        console.log('原始 results 参数长度:', options.results.length)
        this.debugInfo.rawResults = `数据长度: ${options.results.length} 字符`
        
        try {
          console.log('原始数据前100字符:', options.results.substring(0, 100))
          const decodedResults = decodeURIComponent(options.results)
          console.log('解码后的数据长度:', decodedResults.length)
          console.log('解码后数据前200字符:', decodedResults.substring(0, 200))
          this.debugInfo.decodedData = `解码后长度: ${decodedResults.length} 字符`
          
          const parsedResults = JSON.parse(decodedResults)
          console.log('解析后的 JSON:', parsedResults)
          console.log('数据类型:', typeof parsedResults)
          console.log('是否为数组:', Array.isArray(parsedResults))
          console.log('数组长度:', parsedResults.length)
          
          this.debugInfo.parseStatus = '解析成功'
          this.debugInfo.resultsArray = `数组包含 ${parsedResults.length} 个结果项`
          this.debugInfo.arrayLength = parsedResults.length
          
          // 直接赋值并强制更新确保响应式
          this.results = parsedResults
          console.log('设置到 this.results:', this.results)
          // 强制触发响应式更新
          this.$forceUpdate()
          
          // 更新调试信息中的统计数据
          this.updateDebugStats()
          
          // 延迟检查计算属性和强制更新
          this.$nextTick(() => {
            console.log('=== 计算属性检查 ===')
            console.log('totalImages:', this.totalImages)
            console.log('successCount:', this.successCount)
            console.log('failCount:', this.failCount)
            console.log('results 内容:', this.results)
            
            // 手动计算验证
            const manualSuccessCount = this.results.filter(r => r.success).length
            console.log('手动计算的 successCount:', manualSuccessCount)
            
            // 再次更新调试信息
            this.updateDebugStats()
            
            if (this.successCount === 0 && manualSuccessCount > 0) {
              console.error('❌ 计算属性异常！手动计算有成功项但计算属性为0')
              // 强制触发响应式更新
              this.$forceUpdate()
            }
            
            // 验证图片源
            this.results.forEach((result, index) => {
              const originalSrc = this.getOriginalImageSrc(result)
              const processedSrc = this.getProcessedImageSrc(result)
              console.log(`图片 ${index + 1} - 原图源:`, originalSrc ? originalSrc.substring(0, 50) + '...' : '无')
              console.log(`图片 ${index + 1} - 处理后源:`, processedSrc ? processedSrc.substring(0, 50) + '...' : '无')
            })
          })
          
          // 在H5环境下使用不同的提示方式
          if (typeof uni !== 'undefined' && uni.showToast) {
            uni.showToast({
              title: `数据加载成功: ${parsedResults.length}项`,
              icon: 'success'
            })
          } else {
            console.log(`✅ 数据加载成功: ${parsedResults.length}项`)
          }
          
        } catch (error) {
          console.error('❌ 解析结果数据失败:', error)
          console.error('错误详情:', error.message)
          console.error('错误堆栈:', error.stack)
          
          this.debugInfo.parseStatus = `解析失败: ${error.message}`
          
          if (typeof uni !== 'undefined' && uni.showModal) {
            uni.showModal({
              title: '数据解析失败',
              content: `错误信息: ${error.message}`,
              showCancel: false
            })
          } else {
            alert(`数据解析失败: ${error.message}`)
          }
        }
      } else {
        console.error('❌ 没有接收到 results 参数')
        this.debugInfo.parseStatus = '没有接收到results参数'
        
        if (typeof uni !== 'undefined' && uni.showModal) {
          uni.showModal({
            title: '数据缺失',
            content: '没有接收到处理结果数据',
            showCancel: false
          })
        } else {
          alert('数据缺失: 没有接收到处理结果数据')
        }
      }
      
      console.log('=== 路由参数处理结束 ===')
    },
    // 批量保存图片
    async saveAllImages() {
      console.log('saveAllImages 被调用')
      console.log('successCount:', this.successCount)
      
      if (this.successCount === 0) {
        this.showToast('没有成功处理的图片可以保存')
        return
      }
      
      try {
        // 在H5环境下直接执行保存
        if (typeof uni === 'undefined') {
          console.log('H5环境，直接执行保存')
          await this.performSaveAll()
        } else {
          // 在uni-app环境下先检查权限
          uni.showModal({
            title: '保存图片',
            content: '即将保存处理后的图片到您的相册，请允许访问相册权限',
            confirmText: '确定',
            cancelText: '取消',
            success: async (res) => {
              if (res.confirm) {
                await this.performSaveAll()
              }
            }
          })
        }
      } catch (error) {
        console.error('保存准备失败:', error)
        this.showToast('保存失败: ' + error.message)
      }
    },
    
    // 执行批量保存
    async performSaveAll() {
      console.log('performSaveAll 被调用')
      
      try {
        // 显示加载状态
        if (typeof uni !== 'undefined') {
          uni.showLoading({ title: '保存中...' })
        } else {
          console.log('开始保存图片...')
        }
        
        const successResults = this.results.filter(r => r.success)
        console.log('需要保存的图片数量:', successResults.length)
        let savedCount = 0
        
        for (let i = 0; i < successResults.length; i++) {
          const result = successResults[i]
          try {
            console.log(`保存第 ${i + 1} 张图片`)
            
            if (typeof uni === 'undefined') {
              // H5环境下的保存逻辑
              const imageSrc = this.getProcessedImageSrc(result)
              await this.downloadImageInH5(imageSrc, `processed_${Date.now()}_${i}.jpg`)
              savedCount++
            } else {
              // uni-app环境下的保存逻辑
              const fileName = `processed_${Date.now()}_${i}.jpg`
              const filePath = await imageProcessor.saveBase64Image(result.data, fileName)
              await imageProcessor.saveToAlbum(filePath)
              savedCount++
            }
          } catch (error) {
            console.error('保存图片失败:', error)
          }
        }
        
        // 隐藏加载状态
        if (typeof uni !== 'undefined') {
          uni.hideLoading()
        }
        
        if (savedCount === successResults.length) {
          this.showToast(`✅ 成功保存 ${savedCount} 张图片`)
        } else {
          this.showToast(`保存了 ${savedCount}/${successResults.length} 张图片`)
        }
      } catch (error) {
        if (typeof uni !== 'undefined') {
          uni.hideLoading()
        }
        console.error('批量保存失败:', error)
        this.showToast('保存失败，请检查权限')
      }
    },

    // 分享结果
    async shareResults() {
      const successResults = this.results.filter(r => r.success)
      
      if (successResults.length === 0) {
        uni.showToast({
          title: '没有可分享的图片',
          icon: 'none'
        })
        return
      }
      
      try {
        // 这里可以实现分享功能
        // 由于不同平台的分享API不同，这里提供一个通用的实现思路
        
        uni.showActionSheet({
          itemList: ['保存到相册', '复制链接', '分享到微信'],
          success: async (res) => {
            switch (res.tapIndex) {
              case 0:
                await this.saveAllImages()
                break
              case 1:
                // 复制分享链接的逻辑
                uni.setClipboardData({
                  data: '去水印助手 - 智能图片处理工具',
                  success: () => {
                    uni.showToast({
                      title: '已复制到剪贴板',
                      icon: 'success'
                    })
                  }
                })
                break
              case 2:
                // 分享到微信的逻辑
                uni.share({
                  provider: 'weixin',
                  type: 0,
                  title: '去水印助手',
                  summary: `成功处理了 ${successResults.length} 张图片`,
                  success: () => {
                    uni.showToast({
                      title: '分享成功',
                      icon: 'success'
                    })
                  }
                })
                break
            }
          }
        })
      } catch (error) {
        console.error('分享失败:', error)
        uni.showToast({
          title: '分享失败',
          icon: 'none'
        })
      }
    },

    // 处理新图片
    processNew() {
      console.log('processNew 被调用')
      uni.navigateBack()
    },

    // 调试数据
    debugData() {
      console.log('debugData 被调用')
      console.log('=== 调试数据开始 ===')
      console.log('this.results:', this.results)
      console.log('this.results.length:', this.results.length)
      console.log('Array.isArray(this.results):', Array.isArray(this.results))
      
      console.log('=== 计算属性 ===')
      console.log('this.totalImages:', this.totalImages)
      console.log('this.successCount:', this.successCount)
      console.log('this.failCount:', this.failCount)
      
      console.log('=== 手动计算 ===')
      const manualTotal = this.results.length
      const manualSuccess = this.results.filter(r => r.success).length
      const manualFail = this.results.filter(r => !r.success).length
      
      console.log('手动计算 - 总数:', manualTotal)
      console.log('手动计算 - 成功:', manualSuccess)
      console.log('手动计算 - 失败:', manualFail)
      
      console.log('=== 数据详情 ===')
      this.results.forEach((item, index) => {
        console.log(`项目 ${index}:`, {
          success: item.success,
          hasData: !!item.data,
          hasProcessedImage: !!item.processedImage,
          message: item.message
        })
      })
      
      // 显示弹窗
      uni.showModal({
        title: '调试信息',
        content: `
数据状态:
- 数组长度: ${this.results.length}
- 计算属性: ${this.totalImages}总/${this.successCount}成功/${this.failCount}失败
- 手动计算: ${manualTotal}总/${manualSuccess}成功/${manualFail}失败
- 下载按钮显示: ${this.successCount > 0 ? '是' : '否'}

详细信息请查看控制台日志
        `,
        showCancel: false,
        confirmText: '强制更新',
        success: (res) => {
          if (res.confirm) {
            // 强制更新
            this.$forceUpdate()
            console.log('已执行强制更新')
          }
        }
      })
      
      console.log('=== 调试数据结束 ===')
    },

    // 预览单张图片
    previewImage(src, type) {
      this.previewImage = src
      this.previewTitle = type === 'original' ? '原图预览' : '处理后预览'
      this.showPreview = true
    },

    // 隐藏预览
    hidePreview() {
      this.showPreview = false
      this.previewImage = ''
      this.previewTitle = ''
    },

    // 保存预览的图片
    async savePreviewImage() {
      try {
        const fileName = `preview_${Date.now()}.jpg`
        const filePath = await imageProcessor.saveBase64Image(this.previewImage, fileName)
        await imageProcessor.saveToAlbum(filePath)
        
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        })
        
        this.hidePreview()
      } catch (error) {
        console.error('保存预览图片失败:', error)
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    },

    // 对比预览
    previewComparison(result) {
      this.comparisonData = {
        original: result.original.src,
        processed: result.data
      }
      this.showComparison = true
    },

    // 隐藏对比预览
    hideComparison() {
      this.showComparison = false
      this.comparisonData = {
        original: '',
        processed: ''
      }
    },

    // 保存单张图片
    async saveImage(result) {
      try {
        uni.showLoading({ title: '保存中...' })
        
        const fileName = `watermark_removed_${Date.now()}.jpg`
        const filePath = await imageProcessor.saveBase64Image(result.data, fileName)
        await imageProcessor.saveToAlbum(filePath)
        
        uni.hideLoading()
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        })
      } catch (error) {
        uni.hideLoading()
        console.error('保存图片失败:', error)
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    },

    // 分享单张图片
    async shareImage(result) {
      try {
        // 实现单张图片分享
        uni.showActionSheet({
          itemList: ['保存到相册', '分享给朋友'],
          success: async (res) => {
            if (res.tapIndex === 0) {
              await this.saveImage(result)
            } else if (res.tapIndex === 1) {
              // 分享逻辑
              uni.share({
                provider: 'weixin',
                type: 2,
                imageUrl: result.data,
                success: () => {
                  uni.showToast({
                    title: '分享成功',
                    icon: 'success'
                  })
                }
              })
            }
          }
        })
      } catch (error) {
        console.error('分享图片失败:', error)
        uni.showToast({
          title: '分享失败',
          icon: 'none'
        })
      }
    },

    // 重试处理
    async retryProcess(result) {
      uni.showModal({
        title: '重试处理',
        content: '是否重新处理这张图片？',
        success: async (res) => {
          if (res.confirm) {
            // 这里可以实现重试逻辑
            uni.showToast({
              title: '重试功能开发中',
              icon: 'none'
            })
          }
        }
      })
    },

    // 返回首页
    goHome() {
      uni.navigateBack()
    },

    // 更新调试统计信息
    updateDebugStats() {
      if (this.results && Array.isArray(this.results)) {
        this.debugInfo.successItems = this.results.filter(r => r.success).length
        this.debugInfo.failItems = this.results.filter(r => !r.success).length
        this.debugInfo.arrayLength = this.results.length
        
        // 添加图片数据检查
        this.debugInfo.imageDataCheck = this.results.map((result, index) => ({
          index: index,
          hasOriginal: !!result.original,
          originalBase64Length: result.original?.base64?.length || 0,
          originalSrc: result.original?.src ? 'exists' : 'missing',
          hasProcessedData: !!result.data,
          processedDataLength: result.data?.length || 0,
          success: result.success
        }))
      } else {
        this.debugInfo.successItems = 0
        this.debugInfo.failItems = 0
        this.debugInfo.arrayLength = 0
        this.debugInfo.imageDataCheck = []
      }
    },

    // 切换调试模式
    toggleDebugMode() {
      console.log('toggleDebugMode 被调用')
      this.debugMode = !this.debugMode
      console.log('调试模式切换:', this.debugMode)
      uni.showToast({
        title: this.debugMode ? '已显示调试信息' : '已隐藏调试信息',
        icon: 'success',
        duration: 1500
      })
    },

    // 获取原图片源
     getOriginalImageSrc(result) {
       console.log('getOriginalImageSrc 被调用:', result)
       
       // 优先使用 base64 数据，然后是 src，最后是 originalImage
       let src = result.original?.base64 || result.original?.src || result.originalImage || ''
       
       // 如果没有原图数据，使用处理后的图片作为原图显示
       if (!src && result.data) {
         console.log('没有原图数据，使用处理后图片')
         src = result.data
       }
       
       // 如果还是没有，使用默认占位图
       if (!src) {
         src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuaXoOWbvueJhzwvdGV4dD48L3N2Zz4='
       }
       
       console.log('原图片源:', src ? src.substring(0, 50) + '...' : '无数据')
       return src
     },

     // 获取处理后图片源
     getProcessedImageSrc(result) {
       console.log('getProcessedImageSrc 被调用:', result)
       
       let src = result.data || result.processedImage || ''
       
       // 如果没有处理后的图片，使用默认占位图
       if (!src) {
         src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuWkhOeQhuWksei0pTwvdGV4dD48L3N2Zz4='
       }
       
       console.log('处理后图片源:', src ? src.substring(0, 50) + '...' : '无数据')
       return src
     },

    /**
     * 下载图片
     */
    downloadImage(imageSrc, filename) {
      console.log('开始下载图片:', { imageSrc: imageSrc?.substring(0, 50) + '...', filename })
      
      if (!imageSrc) {
        console.error('图片源为空')
        this.showToast('图片数据为空，无法下载')
        return
      }
      
      try {
        if (typeof uni === 'undefined') {
          // H5环境下的下载
          this.downloadImageInH5(imageSrc, filename)
        } else {
          // uni-app环境下的下载
          this.downloadImageInUniApp(imageSrc, filename)
        }
      } catch (error) {
        console.error('下载图片失败:', error)
        this.showToast('下载失败: ' + error.message)
      }
    },

    // H5环境下的图片下载
    downloadImageInH5(imageSrc, filename) {
      console.log('H5环境下载图片:', filename)
      
      if (imageSrc.startsWith('data:')) {
        console.log('检测到Base64图片，使用Base64下载方式')
        // Base64图片下载
        const link = document.createElement('a')
        link.href = imageSrc
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        this.showToast('下载成功')
      } else {
        console.log('检测到URL图片，使用URL下载方式')
        // URL图片下载 - 需要处理跨域问题
        fetch(imageSrc)
          .then(response => response.blob())
          .then(blob => {
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = filename
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            window.URL.revokeObjectURL(url)
            this.showToast('下载成功')
          })
          .catch(error => {
            console.error('下载失败:', error)
            // 回退到直接链接方式
            const link = document.createElement('a')
            link.href = imageSrc
            link.download = filename
            link.target = '_blank'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            this.showToast('下载已开始')
          })
      }
    },
    
    // uni-app环境下的图片下载
    downloadImageInUniApp(imageSrc, filename) {
      console.log('uni-app环境下载图片:', filename)
      
      if (imageSrc.startsWith('data:')) {
        // Base64图片保存到相册
        uni.saveImageToPhotosAlbum({
          filePath: imageSrc,
          success: () => {
            this.showToast('保存成功')
          },
          fail: (error) => {
            console.error('保存失败:', error)
            this.showToast('保存失败，请检查相册权限')
          }
        })
      } else {
        // URL图片先下载再保存
        uni.downloadFile({
          url: imageSrc,
          success: (res) => {
            if (res.statusCode === 200) {
              uni.saveImageToPhotosAlbum({
                filePath: res.tempFilePath,
                success: () => {
                  this.showToast('保存成功')
                },
                fail: (error) => {
                  console.error('保存失败:', error)
                  this.showToast('保存失败，请检查相册权限')
                }
              })
            }
          },
          fail: (error) => {
            console.error('下载失败:', error)
            this.showToast('下载失败')
          }
        })
      }
    },

    // 通用的提示方法
    showToast(message, icon = 'none') {
      if (typeof uni !== 'undefined' && uni.showToast) {
        uni.showToast({
          title: message,
          icon: icon,
          duration: 2000
        })
      } else {
        // H5环境下使用alert或console
        console.log('Toast:', message)
        // 可以考虑使用更好的H5提示组件
      }
    },

    compareImages() {
      console.log('compareImages 被调用')
      console.log('当前结果数量:', this.results.length)
      
      if (this.results.length === 0) {
        this.showToast('没有图片可以对比')
        return
      }
      
      // 对比功能实现
      this.showToast('对比功能开发中')
    },
    
    adjustData() {
      console.log('adjustData 被调用')
      console.log('当前结果数据:', this.results)
      
      // 调试数据功能实现 - 显示当前数据状态
      const dataInfo = `
        总图片数: ${this.results.length}
        成功数: ${this.successCount}
        失败数: ${this.failCount}
      `
      
      if (typeof uni === 'undefined') {
        // H5环境
        alert('数据调试信息:' + dataInfo)
      } else {
        // uni-app环境
        uni.showModal({
          title: '数据调试信息',
          content: dataInfo,
          showCancel: false
        })
      }
    },
    
    showValidation() {
      console.log('showValidation 被调用')
      console.log('验证结果:', this.results)
      
      // 显示验证功能实现 - 验证数据完整性
      let validationResult = '数据验证结果:\n'
      
      this.results.forEach((result, index) => {
        validationResult += `图片${index + 1}: `
        if (result.success) {
          validationResult += `✓ 处理成功\n`
        } else {
          validationResult += `✗ 处理失败 - ${result.message || '未知错误'}\n`
        }
      })
      
      if (typeof uni === 'undefined') {
        // H5环境
        alert(validationResult)
      } else {
        // uni-app环境
        uni.showModal({
          title: '数据验证',
          content: validationResult,
          showCancel: false
        })
      }
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* 结果统计 */
.result-header {
  margin-bottom: 30rpx;
}

.stats-card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.stat-number.success {
  color: #52c41a;
}

.stat-number.error {
  color: #ff4d4f;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: #eee;
}

/* 下载高亮区域 */
.download-highlight {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
  text-align: center;
  box-shadow: 0 8rpx 30rpx rgba(82, 196, 26, 0.3);
}

.download-header {
  margin-bottom: 30rpx;
}

.download-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: white;
  margin-bottom: 10rpx;
}

.download-subtitle {
  display: block;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.9);
}

.btn-download-primary {
  background: white;
  color: #52c41a;
  border: none;
  border-radius: 50rpx;
  padding: 20rpx 40rpx;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.btn-download-primary:active {
  transform: scale(0.98);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.15);
}

.download-icon {
  font-size: 36rpx;
}

.download-text {
  font-size: 32rpx;
  font-weight: bold;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
  justify-content: center;
}

.btn-action {
  flex: 1;
  height: 80rpx;
  border-radius: 15rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  font-size: 26rpx;
}

.btn-save-all {
  background: linear-gradient(135deg, #52c41a, #389e0d);
  color: white;
}

.btn-share {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
}

.btn-new {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
  color: white;
}

.btn-action:disabled {
  background: #ccc !important;
}

.btn-icon {
  font-size: 28rpx;
}

.btn-text {
  font-size: 26rpx;
}

/* 结果列表 */
.result-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.result-item {
  background: white;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}

.result-item.success {
  border-left: 8rpx solid #52c41a;
}

.result-item.error {
  border-left: 8rpx solid #ff4d4f;
}

.result-content {
  padding: 30rpx;
}

/* 图片对比 */
.image-comparison {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.image-container {
  position: relative;
  flex: 1;
}

.result-image {
  width: 100%;
  height: 200rpx;
  border-radius: 15rpx;
}

.result-image.clickable {
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.result-image.clickable:hover {
  transform: scale(1.02);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);
}

.download-btn {
  margin-top: 10rpx;
  padding: 8rpx 16rpx;
  background: #007AFF;
  color: white;
  border: none;
  border-radius: 6rpx;
  font-size: 24rpx;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.download-btn:hover {
  background: #0056CC;
}

.service-tag {
  font-size: 20rpx;
  color: #666;
  background: #f0f0f0;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  margin-left: 16rpx;
}

.image-label {
  position: absolute;
  bottom: 10rpx;
  left: 10rpx;
  padding: 5rpx 15rpx;
  border-radius: 15rpx;
  font-size: 22rpx;
  color: white;
}

.image-label.original {
  background: rgba(0, 0, 0, 0.6);
}

.image-label.processed {
  background: rgba(82, 196, 26, 0.8);
}

.arrow-container {
  width: 60rpx;
  text-align: center;
}

.arrow {
  font-size: 40rpx;
  color: #666;
}

/* 操作按钮 */
.item-actions {
  display: flex;
  gap: 15rpx;
  margin-bottom: 20rpx;
}

.btn-small {
  flex: 1;
  height: 60rpx;
  border-radius: 10rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  font-size: 22rpx;
}

.btn-preview {
  background: #f0f0f0;
  color: #666;
}

.btn-save {
  background: #e6f7ff;
  color: #1890ff;
}

.btn-share-single {
  background: #fff2e8;
  color: #fa8c16;
}

.btn-small-icon {
  font-size: 24rpx;
}

.btn-small-text {
  font-size: 22rpx;
}

/* 处理信息 */
.process-info {
  padding: 20rpx;
  background: #f6ffed;
  border-radius: 10rpx;
  border: 1rpx solid #b7eb8f;
}

.info-text {
  display: block;
  font-size: 26rpx;
  color: #52c41a;
  margin-bottom: 10rpx;
}

.info-detail {
  display: block;
  font-size: 22rpx;
  color: #666;
}

/* 错误状态 */
.error-content {
  display: flex;
  gap: 20rpx;
}

.error-image {
  position: relative;
  width: 150rpx;
  height: 150rpx;
}

.result-image.error {
  width: 100%;
  height: 100%;
  border-radius: 15rpx;
  opacity: 0.5;
}

.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 77, 79, 0.1);
  border-radius: 15rpx;
}

.error-icon {
  font-size: 40rpx;
  margin-bottom: 10rpx;
}

.error-text {
  font-size: 22rpx;
  color: #ff4d4f;
}

.error-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.error-message {
  font-size: 26rpx;
  color: #ff4d4f;
  margin-bottom: 20rpx;
}

.btn-retry {
  height: 60rpx;
  background: #fff1f0;
  color: #ff4d4f;
  border: 1rpx solid #ffccc7;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
}

.retry-icon {
  font-size: 24rpx;
}

.retry-text {
  font-size: 24rpx;
}

/* 预览弹窗 */
.preview-modal, .comparison-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.preview-content, .comparison-content {
  background: white;
  border-radius: 20rpx;
  width: 90%;
  max-width: 600rpx;
  max-height: 80vh;
  overflow: hidden;
}

.preview-header, .comparison-header {
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.preview-title, .comparison-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.preview-close, .comparison-close {
  font-size: 40rpx;
  color: #999;
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-body, .comparison-body {
  padding: 30rpx;
  text-align: center;
}

.preview-image {
  max-width: 100%;
  max-height: 400rpx;
  border-radius: 15rpx;
}

.preview-footer {
  padding: 30rpx;
  border-top: 1rpx solid #eee;
}

.btn-preview-save {
  width: 100%;
  height: 80rpx;
  background: #007AFF;
  color: white;
  border: none;
  border-radius: 10rpx;
  font-size: 28rpx;
}

/* 对比预览 */
.comparison-images {
  display: flex;
  gap: 20rpx;
}

.comparison-item {
  flex: 1;
  text-align: center;
}

.comparison-image {
  width: 100%;
  height: 300rpx;
  border-radius: 15rpx;
  margin-bottom: 15rpx;
}

.comparison-label {
  display: block;
  font-size: 24rpx;
  color: #666;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 100rpx 40rpx;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
  display: block;
}

.empty-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: white;
  margin-bottom: 20rpx;
}

.empty-desc {
  display: block;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 40rpx;
}

.btn-back-home {
  width: 300rpx;
  height: 80rpx;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: bold;
}

/* 调试信息样式 */
.debug-info {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid #ff6b6b;
}

.debug-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #ff6b6b;
  margin-bottom: 15rpx;
  text-align: center;
}

.debug-item {
  margin-bottom: 10rpx;
  display: flex;
  flex-direction: column;
}

.debug-label {
  font-size: 22rpx;
  color: #666;
  font-weight: bold;
  margin-bottom: 5rpx;
}

.debug-value {
   font-size: 20rpx;
   color: #333;
   background: #f5f5f5;
   padding: 8rpx;
   border-radius: 5rpx;
   word-break: break-all;
 }

 .debug-image-check {
   margin-left: 20rpx;
   margin-bottom: 10rpx;
   padding: 10rpx;
   background: rgba(0, 0, 0, 0.05);
   border-radius: 8rpx;
 }
 
 /* 图片对比显示样式 */
 .image-comparison {
   display: flex;
   align-items: center;
   justify-content: space-between;
   margin: 20rpx 0;
   padding: 20rpx;
   background: rgba(255, 255, 255, 0.1);
   border-radius: 15rpx;
 }
 
 .image-container {
   flex: 1;
   text-align: center;
 }
 
 .image-label {
   font-size: 24rpx;
   color: #666;
   margin-bottom: 10rpx;
   font-weight: bold;
 }
 
 .comparison-image {
   width: 100%;
   max-width: 300rpx;
   height: 200rpx;
   border-radius: 10rpx;
   border: 2rpx solid #ddd;
   background: #f5f5f5;
   cursor: pointer;
   transition: all 0.3s ease;
 }
 
 .comparison-image:hover {
   transform: scale(1.05);
   border-color: #1890ff;
   box-shadow: 0 4rpx 15rpx rgba(24, 144, 255, 0.3);
 }
 
 .download-hint {
   font-size: 20rpx;
   color: #1890ff;
   margin-top: 8rpx;
 }
 
 .arrow-container {
   margin: 0 20rpx;
 }
 
 .arrow {
   font-size: 40rpx;
   color: #52c41a;
   font-weight: bold;
 }
 
 /* 单图显示样式 */
 .image-single {
   margin: 20rpx 0;
   padding: 20rpx;
   background: rgba(255, 255, 255, 0.1);
   border-radius: 15rpx;
   text-align: center;
 }
 
 .single-image {
   width: 100%;
   max-width: 400rpx;
   height: 250rpx;
   border-radius: 10rpx;
   border: 2rpx solid #ddd;
   background: #f5f5f5;
   cursor: pointer;
   transition: all 0.3s ease;
 }
 
 .single-image:hover {
   transform: scale(1.02);
   border-color: #ff4d4f;
   box-shadow: 0 4rpx 15rpx rgba(255, 77, 79, 0.3);
 }
 
 /* 响应式设计 */
 @media (max-width: 750rpx) {
   .image-comparison {
     flex-direction: column;
   }
   
   .arrow-container {
     margin: 15rpx 0;
   }
   
   .arrow {
     transform: rotate(90deg);
   }
   
   .comparison-image {
     max-width: 250rpx;
     height: 180rpx;
   }
   
   .single-image {
     max-width: 300rpx;
     height: 200rpx;
   }
 }
 </style>