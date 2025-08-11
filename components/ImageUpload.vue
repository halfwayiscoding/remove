<template>
  <view class="image-upload">
    <!-- 上传区域 -->
    <view class="upload-area" @click="chooseImage">
      <view class="upload-icon">📷</view>
      <view class="upload-text">点击选择图片</view>
      <view class="upload-desc">支持JPG、PNG、WEBP格式</view>
    </view>
    
    <!-- 已选图片列表 -->
    <view v-if="imageList.length > 0" class="image-list">
      <view class="list-header">
        <text class="list-title">已选择 {{ imageList.length }} 张图片</text>
        <text class="clear-btn" @click="clearImages">清空</text>
      </view>
      
      <view class="image-grid">
        <view 
          v-for="(item, index) in imageList" 
          :key="index"
          class="image-item"
        >
          <image 
            :src="item.path" 
            class="image-preview"
            mode="aspectFill"
            @click="previewImage(index)"
          />
          <view class="image-info">
            <text class="image-name">{{ item.name }}</text>
            <text class="image-size">{{ formatFileSize(item.size) }}</text>
          </view>
          <view class="remove-btn" @click="removeImage(index)">×</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { ref, onMounted } from 'vue'
import imageProcessor from '@/utils/imageProcessor'
import permissionManager from '@/utils/permissionManager'

export default {
  name: 'ImageUpload',
  emits: ['upload-success', 'upload-error', 'change'],
  props: {
    maxCount: {
      type: Number,
      default: 9
    },
    maxSize: {
      type: Number,
      default: 10 * 1024 * 1024 // 10MB
    }
  },
  data() {
    return {
      imageList: [],
      isUploading: false,
      uploadProgress: 0,
      permissionStatus: {
        camera: 'unknown',
        album: 'unknown',
        storage: 'unknown',
        hasCameraAccess: false,
        hasAlbumAccess: false,
        hasStorageAccess: false
      }
    }
  },
  mounted() {
    this.checkPermissions()
  },
  methods: {
    // 检查权限状态
    async checkPermissions() {
      try {
        const permissions = await permissionManager.requestPermissions(['camera', 'album', 'storage'])
        
        this.permissionStatus.hasCameraAccess = permissions.camera
        this.permissionStatus.hasAlbumAccess = permissions.album
        this.permissionStatus.hasStorageAccess = permissions.storage
        
        this.permissionStatus.camera = permissionManager.getPermissionStatus('camera')
        this.permissionStatus.album = permissionManager.getPermissionStatus('album')
        this.permissionStatus.storage = permissionManager.getPermissionStatus('storage')
      } catch (error) {
        console.error('权限检查失败:', error)
      }
    },
    
    // 选择图片
    async chooseImage() {
      const remainCount = this.maxCount - this.imageList.length;
      if (remainCount <= 0) {
        uni.showToast({
          title: `最多只能选择${this.maxCount}张图片`,
          icon: 'none'
        });
        return;
      }
      
      try {
        // 检查相册权限
        if (!this.permissionStatus.hasAlbumAccess) {
          const hasPermission = await permissionManager.requestAlbumPermission()
          if (!hasPermission) {
            permissionManager.showPermissionDialog('album', '需要相册权限来选择图片')
            return
          }
          this.permissionStatus.hasAlbumAccess = true
        }
        
        uni.chooseImage({
          count: remainCount,
          sizeType: ['original', 'compressed'],
          sourceType: ['album', 'camera'],
          success: (res) => {
            this.handleImageSelect(res.tempFiles);
          },
          fail: (err) => {
            console.error('选择图片失败:', err);
            if (err.errMsg && err.errMsg.includes('permission')) {
              this.$emit('upload-error', '选择图片失败：权限不足')
              permissionManager.showPermissionDialog('album', '需要相册权限来选择图片')
            } else {
              uni.showToast({
                title: '选择图片失败',
                icon: 'none'
              });
            }
          }
        });
      } catch (error) {
        console.error('选择图片失败:', error)
        this.$emit('upload-error', '选择图片失败')
      }
    },
    
    // 处理图片选择
    handleImageSelect(files) {
      const validFiles = [];
      
      files.forEach(file => {
        // 检查文件大小
        if (file.size > this.maxSize) {
          uni.showToast({
            title: `图片大小不能超过${this.formatFileSize(this.maxSize)}`,
            icon: 'none'
          });
          return;
        }
        
        // 检查文件格式
        const fileName = file.name || file.path.split('/').pop();
        const fileExt = fileName.split('.').pop().toLowerCase();
        if (!['jpg', 'jpeg', 'png', 'webp'].includes(fileExt)) {
          uni.showToast({
            title: '不支持的图片格式',
            icon: 'none'
          });
          return;
        }
        
        validFiles.push({
          path: file.path,
          name: fileName,
          size: file.size,
          type: file.type || `image/${fileExt}`
        });
      });
      
      if (validFiles.length > 0) {
        this.imageList.push(...validFiles);
        this.$emit('change', this.imageList);
      }
    },
    
    // 预览图片
    previewImage(index) {
      const urls = this.imageList.map(item => item.path);
      uni.previewImage({
        current: index,
        urls: urls
      });
    },
    
    // 移除图片
    removeImage(index) {
      this.imageList.splice(index, 1);
      this.$emit('change', this.imageList);
    },
    
    // 清空图片
    clearImages() {
      uni.showModal({
        title: '确认清空',
        content: '确定要清空所有已选择的图片吗？',
        success: (res) => {
          if (res.confirm) {
            this.imageList = [];
            this.$emit('change', this.imageList);
          }
        }
      });
    },
    
    // 格式化文件大小
    formatFileSize(size) {
      if (size < 1024) {
        return size + 'B';
      } else if (size < 1024 * 1024) {
        return (size / 1024).toFixed(1) + 'KB';
      } else {
        return (size / (1024 * 1024)).toFixed(1) + 'MB';
      }
    },
    
    // 获取图片列表
    getImageList() {
      return this.imageList;
    },
    
    // 设置图片列表
    setImageList(list) {
      this.imageList = list || [];
      this.$emit('change', this.imageList);
    }
  }
}
</script>

<style lang="scss" scoped>
.image-upload {
  .upload-area {
    border: 2px dashed #E5E5E5;
    border-radius: 8px;
    padding: 40px 20px;
    text-align: center;
    background: #FAFAFA;
    transition: all 0.3s;
    
    &:active {
      background: #F0F0F0;
      border-color: #007AFF;
    }
    
    .upload-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }
    
    .upload-text {
      font-size: 16px;
      color: #333;
      margin-bottom: 5px;
    }
    
    .upload-desc {
      font-size: 12px;
      color: #999;
    }
  }
  
  .image-list {
    margin-top: 20px;
    
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      
      .list-title {
        font-size: 16px;
        font-weight: bold;
        color: #333;
      }
      
      .clear-btn {
        font-size: 14px;
        color: #FF3B30;
        padding: 5px 10px;
      }
    }
    
    .image-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      
      .image-item {
        position: relative;
        background: white;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        
        .image-preview {
          width: 100%;
          height: 100px;
          background: #F5F5F5;
        }
        
        .image-info {
          padding: 8px;
          
          .image-name {
            display: block;
            font-size: 12px;
            color: #333;
            margin-bottom: 2px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          
          .image-size {
            font-size: 10px;
            color: #999;
          }
        }
        
        .remove-btn {
          position: absolute;
          top: 5px;
          right: 5px;
          width: 20px;
          height: 20px;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          line-height: 1;
        }
      }
    }
  }
}
</style>