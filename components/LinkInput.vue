<template>
  <view class="link-input">
    <!-- 输入区域 -->
    <view class="input-section">
      <view class="input-label">
        <text class="label-text">图片链接</text>
        <text class="label-desc">支持单个图片链接或包含图片的网页链接</text>
      </view>
      
      <view class="input-wrapper">
        <textarea
          v-model="inputText"
          class="link-textarea"
          placeholder="请输入图片链接或网页链接，支持多行输入"
          :maxlength="2000"
          auto-height
          @input="onInput"
          @blur="onBlur"
        />
        <view class="input-actions">
          <text class="char-count">{{ inputText.length }}/2000</text>
          <view class="action-buttons">
            <text class="paste-btn" @click="pasteFromClipboard">粘贴</text>
            <text class="clear-btn" @click="clearInput">清空</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 解析结果 -->
    <view v-if="parsedUrls.length > 0" class="parsed-results">
      <view class="result-header">
        <text class="result-title">发现 {{ parsedUrls.length }} 个图片链接</text>
        <text class="select-all-btn" @click="toggleSelectAll">
          {{ allSelected ? '取消全选' : '全选' }}
        </text>
      </view>
      
      <view class="url-list">
        <view 
          v-for="(item, index) in parsedUrls" 
          :key="index"
          class="url-item"
          :class="{ 'selected': item.selected }"
          @click="toggleUrlSelect(index)"
        >
          <view class="url-checkbox">
            <text class="checkbox-icon">{{ item.selected ? '✓' : '' }}</text>
          </view>
          <view class="url-content">
            <text class="url-text">{{ item.url }}</text>
            <text class="url-type">{{ getUrlTypeText(item.type) }}</text>
          </view>
          <view class="url-status">
            <text 
              class="status-text"
              :class="getStatusClass(item.status)"
            >
              {{ getStatusText(item.status) }}
            </text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 示例链接 -->
    <view v-if="showExamples" class="examples-section">
      <view class="examples-header">
        <text class="examples-title">示例链接</text>
        <text class="hide-examples" @click="hideExamples">收起</text>
      </view>
      
      <view class="examples-list">
        <view 
          v-for="(example, index) in exampleUrls" 
          :key="index"
          class="example-item"
          @click="useExample(example.url)"
        >
          <text class="example-text">{{ example.title }}</text>
          <text class="example-url">{{ example.url }}</text>
        </view>
      </view>
    </view>
    
    <view v-else class="show-examples">
      <text class="show-examples-btn" @click="showExamples = true">查看示例链接</text>
    </view>
  </view>
</template>

<script>
import { parseUserInput, validateUrl, isImageUrl } from '@/utils/urlParser.js'
import permissionManager from '@/utils/permissionManager'

export default {
  name: 'LinkInput',
  data() {
    return {
      inputText: '',
      parsedUrls: [],
      showExamples: false,
      permissionStatus: {
        clipboard: 'unknown',
        hasClipboardAccess: false
      },
      exampleUrls: [
        {
          title: '单张图片链接',
          url: 'https://example.com/image.jpg'
        },
        {
          title: '网页链接（包含多张图片）',
          url: 'https://example.com/gallery'
        },
        {
          title: '社交媒体图片',
          url: 'https://example.com/post/123'
        }
      ]
    }
  },
  computed: {
    allSelected() {
      return this.parsedUrls.length > 0 && this.parsedUrls.every(item => item.selected);
    },
    
    selectedUrls() {
      return this.parsedUrls.filter(item => item.selected).map(item => item.url);
    }
  },
  async mounted() {
    await this.checkPermissions();
  },
  
  methods: {
    // 检查权限状态
    async checkPermissions() {
      try {
        const hasClipboard = await permissionManager.requestClipboardPermission();
        this.permissionStatus.hasClipboardAccess = hasClipboard;
        this.permissionStatus.clipboard = permissionManager.getPermissionStatus('clipboard');
      } catch (error) {
        console.error('权限检查失败:', error);
      }
    },
    
    // 输入事件
    onInput() {
      this.debounceParseUrls();
    },
    
    // 失焦事件
    onBlur() {
      this.parseUrls();
    },
    
    // 防抖解析URL
    debounceParseUrls() {
      clearTimeout(this.parseTimer);
      this.parseTimer = setTimeout(() => {
        this.parseUrls();
      }, 500);
    },
    
    // 解析URL
    async parseUrls() {
      if (!this.inputText.trim()) {
        this.parsedUrls = [];
        this.$emit('change', []);
        return;
      }
      
      try {
        const result = await parseUserInput(this.inputText);
        
        this.parsedUrls = result.urls.map(url => ({
          url,
          type: isImageUrl(url) ? 'image' : 'webpage',
          status: 'pending',
          selected: true
        }));
        
        // 验证URL可访问性
        this.validateUrls();
        
        this.$emit('change', this.selectedUrls);
      } catch (error) {
        console.error('解析URL失败:', error);
        uni.showToast({
          title: '解析链接失败',
          icon: 'none'
        });
      }
    },
    
    // 验证URL可访问性
    async validateUrls() {
      for (let i = 0; i < this.parsedUrls.length; i++) {
        try {
          const isValid = await validateUrl(this.parsedUrls[i].url);
          this.parsedUrls[i].status = isValid ? 'valid' : 'invalid';
        } catch (error) {
          this.parsedUrls[i].status = 'invalid';
        }
      }
      
      // 触发响应式更新
      this.parsedUrls = [...this.parsedUrls];
    },
    
    // 切换URL选择状态
    toggleUrlSelect(index) {
      this.parsedUrls[index].selected = !this.parsedUrls[index].selected;
      this.$emit('change', this.selectedUrls);
    },
    
    // 切换全选状态
    toggleSelectAll() {
      const newSelected = !this.allSelected;
      this.parsedUrls.forEach(item => {
        item.selected = newSelected;
      });
      this.$emit('change', this.selectedUrls);
    },
    
    // 从剪贴板粘贴
    async pasteFromClipboard() {
      try {
        // 检查剪贴板权限
        if (!this.permissionStatus.hasClipboardAccess) {
          const hasPermission = await permissionManager.requestClipboardPermission();
          if (!hasPermission) {
            permissionManager.showPermissionDialog('clipboard', '需要剪贴板权限来粘贴链接');
            return;
          }
          this.permissionStatus.hasClipboardAccess = true;
        }
        
        // #ifdef H5
        if (navigator.clipboard && navigator.clipboard.readText) {
          const text = await navigator.clipboard.readText();
          this.inputText = text;
          this.parseUrls();
        } else {
          uni.showToast({
            title: '请手动粘贴内容',
            icon: 'none'
          });
        }
        // #endif
        
        // #ifndef H5
        uni.getClipboardData({
          success: (res) => {
            this.inputText = res.data;
            this.parseUrls();
          },
          fail: () => {
            uni.showToast({
              title: '获取剪贴板内容失败，请检查剪贴板权限',
              icon: 'none'
            });
          }
        });
        // #endif
      } catch (error) {
        console.error('粘贴失败:', error);
        uni.showToast({
          title: '粘贴失败，请检查剪贴板权限',
          icon: 'none'
        });
      }
    },
    
    // 清空输入
    clearInput() {
      this.inputText = '';
      this.parsedUrls = [];
      this.$emit('change', []);
    },
    
    // 使用示例
    useExample(url) {
      this.inputText = url;
      this.parseUrls();
      this.showExamples = false;
    },
    
    // 隐藏示例
    hideExamples() {
      this.showExamples = false;
    },
    
    // 获取URL类型文本
    getUrlTypeText(type) {
      const typeMap = {
        'image': '图片链接',
        'webpage': '网页链接'
      };
      return typeMap[type] || '未知类型';
    },
    
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        'pending': '检测中...',
        'valid': '可访问',
        'invalid': '无法访问'
      };
      return statusMap[status] || '';
    },
    
    // 获取状态样式类
    getStatusClass(status) {
      return `status-${status}`;
    },
    
    // 获取选中的URL列表
    getSelectedUrls() {
      return this.selectedUrls;
    },
    
    // 设置输入文本
    setInputText(text) {
      this.inputText = text;
      this.parseUrls();
    }
  },
  
  beforeDestroy() {
    if (this.parseTimer) {
      clearTimeout(this.parseTimer);
    }
  }
}
</script>

<style lang="scss" scoped>
.link-input {
  .input-section {
    .input-label {
      margin-bottom: 10px;
      
      .label-text {
        font-size: 16px;
        font-weight: bold;
        color: #333;
        display: block;
        margin-bottom: 5px;
      }
      
      .label-desc {
        font-size: 12px;
        color: #999;
      }
    }
    
    .input-wrapper {
      border: 1px solid #E5E5E5;
      border-radius: 8px;
      background: white;
      
      .link-textarea {
        width: 100%;
        min-height: 80px;
        padding: 12px;
        font-size: 14px;
        line-height: 1.5;
        border: none;
        background: transparent;
        resize: none;
      }
      
      .input-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 12px;
        border-top: 1px solid #F0F0F0;
        background: #FAFAFA;
        
        .char-count {
          font-size: 12px;
          color: #999;
        }
        
        .action-buttons {
          display: flex;
          gap: 15px;
          
          .paste-btn, .clear-btn {
            font-size: 12px;
            color: #007AFF;
            padding: 2px 5px;
          }
        }
      }
    }
  }
  
  .parsed-results {
    margin-top: 20px;
    
    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      
      .result-title {
        font-size: 16px;
        font-weight: bold;
        color: #333;
      }
      
      .select-all-btn {
        font-size: 14px;
        color: #007AFF;
        padding: 5px 10px;
      }
    }
    
    .url-list {
      .url-item {
        display: flex;
        align-items: center;
        padding: 12px;
        background: white;
        border-radius: 8px;
        margin-bottom: 8px;
        border: 1px solid #F0F0F0;
        transition: all 0.3s;
        
        &.selected {
          border-color: #007AFF;
          background: #F7F9FF;
        }
        
        .url-checkbox {
          width: 20px;
          height: 20px;
          border: 1px solid #E5E5E5;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
          background: white;
          
          .checkbox-icon {
            font-size: 12px;
            color: #007AFF;
            font-weight: bold;
          }
        }
        
        .url-content {
          flex: 1;
          min-width: 0;
          
          .url-text {
            display: block;
            font-size: 14px;
            color: #333;
            margin-bottom: 4px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          
          .url-type {
            font-size: 12px;
            color: #999;
          }
        }
        
        .url-status {
          margin-left: 12px;
          
          .status-text {
            font-size: 12px;
            padding: 2px 6px;
            border-radius: 4px;
            
            &.status-pending {
              color: #FF9500;
              background: #FFF7E6;
            }
            
            &.status-valid {
              color: #4CD964;
              background: #F0F9F0;
            }
            
            &.status-invalid {
              color: #FF3B30;
              background: #FFF0F0;
            }
          }
        }
      }
    }
  }
  
  .examples-section {
    margin-top: 20px;
    
    .examples-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      
      .examples-title {
        font-size: 16px;
        font-weight: bold;
        color: #333;
      }
      
      .hide-examples {
        font-size: 14px;
        color: #007AFF;
        padding: 5px 10px;
      }
    }
    
    .examples-list {
      .example-item {
        padding: 12px;
        background: #F8F8F8;
        border-radius: 8px;
        margin-bottom: 8px;
        
        .example-text {
          display: block;
          font-size: 14px;
          color: #333;
          margin-bottom: 4px;
        }
        
        .example-url {
          font-size: 12px;
          color: #007AFF;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
  
  .show-examples {
    margin-top: 20px;
    text-align: center;
    
    .show-examples-btn {
      font-size: 14px;
      color: #007AFF;
      padding: 10px 20px;
      border: 1px solid #007AFF;
      border-radius: 20px;
      background: white;
    }
  }
}
</style>