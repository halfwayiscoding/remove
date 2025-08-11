<template>
  <view class="container">
    <!-- 顶部统计 -->
    <view class="stats-section">
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-number">{{ totalProcessed }}</text>
          <text class="stat-label">总处理数</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ todayProcessed }}</text>
          <text class="stat-label">今日处理</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ savedImages }}</text>
          <text class="stat-label">已保存</text>
        </view>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="action-section">
      <button class="btn-action btn-clear" @tap="clearHistory">
        <text class="btn-icon">🗑️</text>
        <text class="btn-text">清空历史</text>
      </button>
      <button class="btn-action btn-export" @tap="exportHistory">
        <text class="btn-icon">📤</text>
        <text class="btn-text">导出记录</text>
      </button>
    </view>

    <!-- 历史记录列表 -->
    <view class="history-list">
      <!-- 日期分组 -->
      <view 
        v-for="(group, date) in groupedHistory" 
        :key="date" 
        class="date-group"
      >
        <view class="date-header">
          <text class="date-text">{{ formatDate(date) }}</text>
          <text class="count-text">{{ group.length }} 条记录</text>
        </view>
        
        <!-- 记录项 -->
        <view 
          v-for="(record, index) in group" 
          :key="index" 
          class="history-item"
          @tap="viewRecord(record)"
        >
          <view class="record-preview">
            <image 
              :src="record.thumbnail" 
              class="thumbnail"
              mode="aspectFill"
            />
            <view class="record-info">
              <text class="record-title">
                {{ record.type === 'batch' ? '批量处理' : '单张处理' }}
              </text>
              <text class="record-desc">
                {{ record.imageCount }} 张图片 | {{ record.successCount }} 成功
              </text>
              <text class="record-time">{{ formatTime(record.timestamp) }}</text>
            </view>
          </view>
          
          <view class="record-actions">
            <view class="action-btn" @tap.stop="reprocess(record)">
              <text class="action-icon">🔄</text>
            </view>
            <view class="action-btn" @tap.stop="shareRecord(record)">
              <text class="action-icon">📤</text>
            </view>
            <view class="action-btn delete" @tap.stop="deleteRecord(record)">
              <text class="action-icon">🗑️</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="historyList.length === 0" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-title">暂无历史记录</text>
      <text class="empty-desc">开始处理图片后，记录会显示在这里</text>
      <button class="btn-start" @tap="goToHome">开始处理</button>
    </view>

    <!-- 记录详情弹窗 -->
    <view v-if="showDetail" class="detail-modal" @tap="hideDetail">
      <view class="detail-content" @tap.stop>
        <view class="detail-header">
          <text class="detail-title">处理详情</text>
          <text class="detail-close" @tap="hideDetail">×</text>
        </view>
        
        <view class="detail-body">
          <view class="detail-info">
            <view class="info-row">
              <text class="info-label">处理时间：</text>
              <text class="info-value">{{ formatFullTime(selectedRecord.timestamp) }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">图片数量：</text>
              <text class="info-value">{{ selectedRecord.imageCount }} 张</text>
            </view>
            <view class="info-row">
              <text class="info-label">成功数量：</text>
              <text class="info-value">{{ selectedRecord.successCount }} 张</text>
            </view>
            <view class="info-row">
              <text class="info-label">处理时长：</text>
              <text class="info-value">{{ selectedRecord.duration || '未知' }}</text>
            </view>
          </view>
          
          <view class="detail-images">
            <text class="section-title">处理结果</text>
            <scroll-view class="image-scroll" scroll-x="true">
              <view class="image-list">
                <view 
                  v-for="(result, index) in selectedRecord.results" 
                  :key="index"
                  class="result-item"
                  :class="{ 'success': result.success, 'error': !result.success }"
                >
                  <image 
                    :src="result.success ? result.processed : result.original" 
                    class="result-image"
                    mode="aspectFill"
                  />
                  <view class="result-status">
                    <text class="status-icon">{{ result.success ? '✅' : '❌' }}</text>
                  </view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
        
        <view class="detail-footer">
          <button class="btn-detail-action" @tap="reprocessDetail">重新处理</button>
          <button class="btn-detail-action primary" @tap="saveDetailResults">保存结果</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      historyList: [],
      showDetail: false,
      selectedRecord: null
    }
  },
  
  computed: {
    // 按日期分组的历史记录
    groupedHistory() {
      const groups = {}
      
      this.historyList.forEach(record => {
        const date = this.getDateString(record.timestamp)
        if (!groups[date]) {
          groups[date] = []
        }
        groups[date].push(record)
      })
      
      // 按日期倒序排列
      const sortedGroups = {}
      Object.keys(groups)
        .sort((a, b) => new Date(b) - new Date(a))
        .forEach(key => {
          sortedGroups[key] = groups[key].sort((a, b) => b.timestamp - a.timestamp)
        })
      
      return sortedGroups
    },
    
    // 总处理数
    totalProcessed() {
      return this.historyList.reduce((sum, record) => sum + record.imageCount, 0)
    },
    
    // 今日处理数
    todayProcessed() {
      const today = this.getDateString(Date.now())
      return this.historyList
        .filter(record => this.getDateString(record.timestamp) === today)
        .reduce((sum, record) => sum + record.imageCount, 0)
    },
    
    // 已保存图片数
    savedImages() {
      return this.historyList.reduce((sum, record) => sum + record.successCount, 0)
    }
  },
  
  onShow() {
    this.loadHistory()
  },
  
  methods: {
    // 加载历史记录
    loadHistory() {
      try {
        const history = uni.getStorageSync('watermark_history') || []
        this.historyList = history
      } catch (error) {
        console.error('加载历史记录失败:', error)
        this.historyList = []
      }
    },
    
    // 保存历史记录
    saveHistory() {
      try {
        uni.setStorageSync('watermark_history', this.historyList)
      } catch (error) {
        console.error('保存历史记录失败:', error)
      }
    },
    
    // 添加新记录
    addRecord(record) {
      const newRecord = {
        id: Date.now(),
        timestamp: Date.now(),
        type: record.imageCount > 1 ? 'batch' : 'single',
        imageCount: record.imageCount,
        successCount: record.successCount,
        duration: record.duration,
        thumbnail: record.thumbnail,
        results: record.results
      }
      
      this.historyList.unshift(newRecord)
      
      // 限制历史记录数量（最多保存100条）
      if (this.historyList.length > 100) {
        this.historyList = this.historyList.slice(0, 100)
      }
      
      this.saveHistory()
    },
    
    // 清空历史记录
    clearHistory() {
      uni.showModal({
        title: '确认清空',
        content: '确定要清空所有历史记录吗？此操作不可恢复。',
        success: (res) => {
          if (res.confirm) {
            this.historyList = []
            this.saveHistory()
            uni.showToast({
              title: '已清空历史记录',
              icon: 'success'
            })
          }
        }
      })
    },
    
    // 导出历史记录
    exportHistory() {
      if (this.historyList.length === 0) {
        uni.showToast({
          title: '暂无记录可导出',
          icon: 'none'
        })
        return
      }
      
      try {
        const exportData = {
          exportTime: new Date().toISOString(),
          totalRecords: this.historyList.length,
          records: this.historyList.map(record => ({
            timestamp: record.timestamp,
            type: record.type,
            imageCount: record.imageCount,
            successCount: record.successCount,
            duration: record.duration
          }))
        }
        
        // 这里可以实现导出功能，比如生成JSON文件或CSV文件
        uni.setClipboardData({
          data: JSON.stringify(exportData, null, 2),
          success: () => {
            uni.showToast({
              title: '记录已复制到剪贴板',
              icon: 'success'
            })
          }
        })
      } catch (error) {
        console.error('导出失败:', error)
        uni.showToast({
          title: '导出失败',
          icon: 'none'
        })
      }
    },
    
    // 查看记录详情
    viewRecord(record) {
      this.selectedRecord = record
      this.showDetail = true
    },
    
    // 隐藏详情
    hideDetail() {
      this.showDetail = false
      this.selectedRecord = null
    },
    
    // 重新处理
    reprocess(record) {
      uni.showModal({
        title: '重新处理',
        content: '是否要重新处理这批图片？',
        success: (res) => {
          if (res.confirm) {
            // 这里可以实现重新处理的逻辑
            uni.showToast({
              title: '重新处理功能开发中',
              icon: 'none'
            })
          }
        }
      })
    },
    
    // 分享记录
    shareRecord(record) {
      const shareText = `我使用去水印助手处理了${record.imageCount}张图片，成功${record.successCount}张！`
      
      uni.share({
        provider: 'weixin',
        type: 0,
        title: '去水印助手',
        summary: shareText,
        success: () => {
          uni.showToast({
            title: '分享成功',
            icon: 'success'
          })
        },
        fail: () => {
          // 如果分享失败，复制到剪贴板
          uni.setClipboardData({
            data: shareText,
            success: () => {
              uni.showToast({
                title: '已复制到剪贴板',
                icon: 'success'
              })
            }
          })
        }
      })
    },
    
    // 删除记录
    deleteRecord(record) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这条记录吗？',
        success: (res) => {
          if (res.confirm) {
            const index = this.historyList.findIndex(item => item.id === record.id)
            if (index > -1) {
              this.historyList.splice(index, 1)
              this.saveHistory()
              uni.showToast({
                title: '已删除',
                icon: 'success'
              })
            }
          }
        }
      })
    },
    
    // 重新处理详情中的图片
    reprocessDetail() {
      this.hideDetail()
      this.reprocess(this.selectedRecord)
    },
    
    // 保存详情中的结果
    saveDetailResults() {
      const successResults = this.selectedRecord.results.filter(r => r.success)
      
      if (successResults.length === 0) {
        uni.showToast({
          title: '没有可保存的图片',
          icon: 'none'
        })
        return
      }
      
      uni.showToast({
        title: '保存功能开发中',
        icon: 'none'
      })
    },
    
    // 跳转到首页
    goToHome() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    },
    
    // 格式化日期
    formatDate(dateString) {
      const date = new Date(dateString)
      const today = new Date()
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      
      if (this.isSameDay(date, today)) {
        return '今天'
      } else if (this.isSameDay(date, yesterday)) {
        return '昨天'
      } else {
        return `${date.getMonth() + 1}月${date.getDate()}日`
      }
    },
    
    // 格式化时间
    formatTime(timestamp) {
      const date = new Date(timestamp)
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    },
    
    // 格式化完整时间
    formatFullTime(timestamp) {
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    },
    
    // 获取日期字符串
    getDateString(timestamp) {
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
    },
    
    // 判断是否为同一天
    isSameDay(date1, date2) {
      return date1.getFullYear() === date2.getFullYear() &&
             date1.getMonth() === date2.getMonth() &&
             date1.getDate() === date2.getDate()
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

/* 统计卡片 */
.stats-section {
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

/* 操作按钮 */
.action-section {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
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

.btn-clear {
  background: linear-gradient(135deg, #ff4d4f, #cf1322);
  color: white;
}

.btn-export {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
}

.btn-icon {
  font-size: 28rpx;
}

.btn-text {
  font-size: 26rpx;
}

/* 历史记录列表 */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.date-group {
  background: white;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}

.date-header {
  padding: 30rpx;
  background: #f8f9fa;
  border-bottom: 1rpx solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.date-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.count-text {
  font-size: 24rpx;
  color: #666;
}

.history-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-item:last-child {
  border-bottom: none;
}

.record-preview {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex: 1;
}

.thumbnail {
  width: 100rpx;
  height: 100rpx;
  border-radius: 15rpx;
}

.record-info {
  flex: 1;
}

.record-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.record-desc {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 5rpx;
}

.record-time {
  display: block;
  font-size: 22rpx;
  color: #999;
}

.record-actions {
  display: flex;
  gap: 15rpx;
}

.action-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 30rpx;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn.delete {
  background: #fff1f0;
}

.action-icon {
  font-size: 24rpx;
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

.btn-start {
  width: 300rpx;
  height: 80rpx;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: bold;
}

/* 详情弹窗 */
.detail-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.detail-content {
  background: white;
  border-radius: 20rpx;
  width: 90%;
  max-width: 600rpx;
  max-height: 80vh;
  overflow: hidden;
}

.detail-header {
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.detail-close {
  font-size: 40rpx;
  color: #999;
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.detail-body {
  padding: 30rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.detail-info {
  margin-bottom: 30rpx;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
}

.info-label {
  font-size: 26rpx;
  color: #666;
  width: 150rpx;
}

.info-value {
  font-size: 26rpx;
  color: #333;
  flex: 1;
}

.detail-images {
  margin-top: 30rpx;
}

.section-title {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.image-scroll {
  white-space: nowrap;
}

.image-list {
  display: flex;
  gap: 15rpx;
}

.result-item {
  position: relative;
  width: 120rpx;
  height: 120rpx;
  border-radius: 15rpx;
  overflow: hidden;
}

.result-item.success {
  border: 3rpx solid #52c41a;
}

.result-item.error {
  border: 3rpx solid #ff4d4f;
}

.result-image {
  width: 100%;
  height: 100%;
}

.result-status {
  position: absolute;
  top: 5rpx;
  right: 5rpx;
  width: 30rpx;
  height: 30rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 15rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-icon {
  font-size: 20rpx;
}

.detail-footer {
  padding: 30rpx;
  border-top: 1rpx solid #eee;
  display: flex;
  gap: 20rpx;
}

.btn-detail-action {
  flex: 1;
  height: 80rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
  border: none;
  background: #f5f5f5;
  color: #666;
}

.btn-detail-action.primary {
  background: #007AFF;
  color: white;
}
</style>