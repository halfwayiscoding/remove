<template>
  <view v-if="visible" class="processing-modal">
    <view class="modal-mask" @click="onMaskClick"></view>
    <view class="modal-content">
      <!-- 处理状态 -->
      <view class="processing-status">
        <view class="status-icon">
          <view v-if="status === 'processing'" class="loading-spinner">
            <view class="spinner"></view>
          </view>
          <text v-else-if="status === 'success'" class="success-icon">✓</text>
          <text v-else-if="status === 'error'" class="error-icon">✗</text>
          <text v-else class="waiting-icon">⏳</text>
        </view>
        
        <view class="status-text">
          <text class="status-title">{{ statusTitle }}</text>
          <text class="status-desc">{{ statusDesc }}</text>
        </view>
      </view>
      
      <!-- 进度信息 -->
      <view v-if="showProgress" class="progress-info">
        <view class="progress-bar">
          <view 
            class="progress-fill" 
            :style="{ width: progressPercent + '%' }"
          ></view>
        </view>
        <view class="progress-text">
          <text class="progress-current">{{ currentStep }}/{{ totalSteps }}</text>
          <text class="progress-percent">{{ progressPercent }}%</text>
        </view>
      </view>
      
      <!-- 处理详情 */
      <view v-if="processingDetails.length > 0" class="processing-details">
        <view class="details-header">
          <text class="details-title">处理详情</text>
          <text class="toggle-details" @click="toggleDetails">
            {{ showDetails ? '收起' : '展开' }}
          </text>
        </view>
        
        <view v-if="showDetails" class="details-list">
          <view 
            v-for="(item, index) in processingDetails" 
            :key="index"
            class="detail-item"
            :class="getDetailItemClass(item.status)"
          >
            <view class="detail-icon">
              <text v-if="item.status === 'processing'" class="processing-dot">●</text>
              <text v-else-if="item.status === 'success'" class="success-dot">✓</text>
              <text v-else-if="item.status === 'error'" class="error-dot">✗</text>
              <text v-else class="waiting-dot">○</text>
            </view>
            <view class="detail-content">
              <text class="detail-name">{{ item.name }}</text>
              <text class="detail-desc">{{ item.desc }}</text>
            </view>
            <view class="detail-time">
              <text v-if="item.time">{{ formatTime(item.time) }}</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 操作按钮 -->
      <view class="modal-actions">
        <button 
          v-if="status === 'processing'"
          class="cancel-btn"
          @click="onCancel"
        >
          取消处理
        </button>
        
        <button 
          v-if="status === 'success'"
          class="confirm-btn"
          @click="onConfirm"
        >
          查看结果
        </button>
        
        <button 
          v-if="status === 'error'"
          class="retry-btn"
          @click="onRetry"
        >
          重试
        </button>
        
        <button 
          v-if="status === 'error'"
          class="close-btn"
          @click="onClose"
        >
          关闭
        </button>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ProcessingModal',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      default: 'waiting', // waiting, processing, success, error
      validator: value => ['waiting', 'processing', 'success', 'error'].includes(value)
    },
    currentStep: {
      type: Number,
      default: 0
    },
    totalSteps: {
      type: Number,
      default: 1
    },
    processingDetails: {
      type: Array,
      default: () => []
    },
    allowCancel: {
      type: Boolean,
      default: true
    },
    allowMaskClose: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showDetails: false
    }
  },
  computed: {
    statusTitle() {
      const titleMap = {
        'waiting': '准备处理',
        'processing': '正在处理',
        'success': '处理完成',
        'error': '处理失败'
      };
      return titleMap[this.status] || '';
    },
    
    statusDesc() {
      const descMap = {
        'waiting': '正在准备处理您的图片...',
        'processing': '请稍候，正在为您去除水印...',
        'success': '所有图片已成功处理完成！',
        'error': '处理过程中遇到了问题'
      };
      return descMap[this.status] || '';
    },
    
    showProgress() {
      return this.status === 'processing' && this.totalSteps > 1;
    },
    
    progressPercent() {
      if (this.totalSteps === 0) return 0;
      return Math.round((this.currentStep / this.totalSteps) * 100);
    }
  },
  methods: {
    // 遮罩点击
    onMaskClick() {
      if (this.allowMaskClose) {
        this.onClose();
      }
    },
    
    // 取消处理
    onCancel() {
      if (this.allowCancel) {
        this.$emit('cancel');
      }
    },
    
    // 确认查看结果
    onConfirm() {
      this.$emit('confirm');
    },
    
    // 重试
    onRetry() {
      this.$emit('retry');
    },
    
    // 关闭
    onClose() {
      this.$emit('close');
    },
    
    // 切换详情显示
    toggleDetails() {
      this.showDetails = !this.showDetails;
    },
    
    // 获取详情项样式类
    getDetailItemClass(status) {
      return `detail-${status}`;
    },
    
    // 格式化时间
    formatTime(time) {
      if (typeof time === 'number') {
        return `${time}ms`;
      }
      return time;
    }
  },
  
  watch: {
    visible(newVal) {
      if (newVal) {
        // 显示时重置详情展开状态
        this.showDetails = false;
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.processing-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .modal-mask {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
  }
  
  .modal-content {
    position: relative;
    width: 90%;
    max-width: 400px;
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    
    .processing-status {
      text-align: center;
      margin-bottom: 20px;
      
      .status-icon {
        margin-bottom: 16px;
        
        .loading-spinner {
          display: inline-block;
          
          .spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #F0F0F0;
            border-top: 3px solid #007AFF;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
        }
        
        .success-icon {
          font-size: 40px;
          color: #4CD964;
        }
        
        .error-icon {
          font-size: 40px;
          color: #FF3B30;
        }
        
        .waiting-icon {
          font-size: 40px;
          color: #FF9500;
        }
      }
      
      .status-text {
        .status-title {
          display: block;
          font-size: 18px;
          font-weight: bold;
          color: #333;
          margin-bottom: 8px;
        }
        
        .status-desc {
          font-size: 14px;
          color: #666;
          line-height: 1.5;
        }
      }
    }
    
    .progress-info {
      margin-bottom: 20px;
      
      .progress-bar {
        height: 6px;
        background: #F0F0F0;
        border-radius: 3px;
        overflow: hidden;
        margin-bottom: 8px;
        
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #007AFF, #5AC8FA);
          border-radius: 3px;
          transition: width 0.3s ease;
        }
      }
      
      .progress-text {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .progress-current, .progress-percent {
          font-size: 12px;
          color: #666;
        }
      }
    }
    
    .processing-details {
      margin-bottom: 20px;
      
      .details-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .details-title {
          font-size: 14px;
          font-weight: bold;
          color: #333;
        }
        
        .toggle-details {
          font-size: 12px;
          color: #007AFF;
          padding: 4px 8px;
        }
      }
      
      .details-list {
        max-height: 200px;
        overflow-y: auto;
        
        .detail-item {
          display: flex;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #F5F5F5;
          
          &:last-child {
            border-bottom: none;
          }
          
          .detail-icon {
            width: 20px;
            text-align: center;
            margin-right: 12px;
            
            .processing-dot {
              color: #007AFF;
              animation: pulse 1.5s infinite;
            }
            
            .success-dot {
              color: #4CD964;
            }
            
            .error-dot {
              color: #FF3B30;
            }
            
            .waiting-dot {
              color: #C0C0C0;
            }
          }
          
          .detail-content {
            flex: 1;
            min-width: 0;
            
            .detail-name {
              display: block;
              font-size: 13px;
              color: #333;
              margin-bottom: 2px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
            
            .detail-desc {
              font-size: 11px;
              color: #999;
            }
          }
          
          .detail-time {
            margin-left: 8px;
            
            text {
              font-size: 11px;
              color: #999;
            }
          }
        }
      }
    }
    
    .modal-actions {
      display: flex;
      gap: 12px;
      
      button {
        flex: 1;
        height: 44px;
        border-radius: 8px;
        font-size: 16px;
        border: none;
        
        &.cancel-btn {
          background: #F0F0F0;
          color: #666;
        }
        
        &.confirm-btn {
          background: #007AFF;
          color: white;
        }
        
        &.retry-btn {
          background: #FF9500;
          color: white;
        }
        
        &.close-btn {
          background: #F0F0F0;
          color: #666;
        }
      }
    }
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>