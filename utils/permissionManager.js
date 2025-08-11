// 权限管理模块

class PermissionManager {
  constructor() {
    this.permissions = {
      clipboard: false,
      camera: false,
      album: false,
      storage: false,
      notification: false
    }
    
    this.permissionStatus = {
      clipboard: 'unknown',
      camera: 'unknown', 
      album: 'unknown',
      storage: 'unknown',
      notification: 'unknown'
    }
  }

  /**
   * 请求剪贴板权限
   * @returns {Promise<boolean>} 是否获得权限
   */
  async requestClipboardPermission() {
    try {
      // H5环境
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        // 现代浏览器需要用户交互才能访问剪贴板
        if (navigator.permissions) {
          const permission = await navigator.permissions.query({ name: 'clipboard-read' })
          this.permissionStatus.clipboard = permission.state
          this.permissions.clipboard = permission.state === 'granted'
          
          if (permission.state === 'prompt') {
            // 尝试读取剪贴板来触发权限请求
            try {
              await navigator.clipboard.readText()
              this.permissions.clipboard = true
              this.permissionStatus.clipboard = 'granted'
            } catch (error) {
              this.permissions.clipboard = false
              this.permissionStatus.clipboard = 'denied'
            }
          }
        } else {
          // 旧版浏览器，假设有权限
          this.permissions.clipboard = true
          this.permissionStatus.clipboard = 'granted'
        }
      } else {
        // uni-app环境，通常有权限
        this.permissions.clipboard = true
        this.permissionStatus.clipboard = 'granted'
      }
      
      return this.permissions.clipboard
    } catch (error) {
      console.error('请求剪贴板权限失败:', error)
      this.permissions.clipboard = false
      this.permissionStatus.clipboard = 'denied'
      return false
    }
  }

  /**
   * 请求相机权限
   * @returns {Promise<boolean>} 是否获得权限
   */
  async requestCameraPermission() {
    try {
      // #ifdef APP-PLUS
      const result = await uni.requestPermissions(['camera'])
      this.permissions.camera = result.camera === 'granted'
      this.permissionStatus.camera = result.camera
      // #endif
      
      // #ifdef H5
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true })
          stream.getTracks().forEach(track => track.stop()) // 立即停止
          this.permissions.camera = true
          this.permissionStatus.camera = 'granted'
        } catch (error) {
          this.permissions.camera = false
          this.permissionStatus.camera = 'denied'
        }
      }
      // #endif
      
      // #ifndef APP-PLUS || H5
      // 小程序环境，通常在使用时请求权限
      this.permissions.camera = true
      this.permissionStatus.camera = 'granted'
      // #endif
      
      return this.permissions.camera
    } catch (error) {
      console.error('请求相机权限失败:', error)
      this.permissions.camera = false
      this.permissionStatus.camera = 'denied'
      return false
    }
  }

  /**
   * 请求相册权限
   * @returns {Promise<boolean>} 是否获得权限
   */
  async requestAlbumPermission() {
    try {
      // 检测平台
      // #ifdef APP-PLUS
      const result = await uni.requestPermissions(['photos'])
      this.permissions.album = result.photos === 'granted'
      this.permissionStatus.album = result.photos
      return this.permissions.album
      // #endif
      
      // #ifdef H5
      // H5环境下显示权限提示
      this.showPermissionDialog('album', '应用需要访问您的相册权限来保存处理后的图片')
      this.permissions.album = true
      this.permissionStatus.album = 'granted'
      return this.permissions.album
      // #endif
      
      // #ifdef MP
      // 小程序端默认允许
      this.permissions.album = true
      this.permissionStatus.album = 'granted'
      return this.permissions.album
      // #endif
      
      // 默认情况
      this.permissions.album = true
      this.permissionStatus.album = 'granted'
      return this.permissions.album
    } catch (error) {
      console.error('请求相册权限失败:', error)
      this.permissions.album = false
      this.permissionStatus.album = 'denied'
      return false
    }
  }

  /**
   * 请求存储权限
   * @returns {Promise<boolean>} 是否获得权限
   */
  async requestStoragePermission() {
    try {
      // #ifdef APP-PLUS
      const result = await uni.requestPermissions(['storage'])
      this.permissions.storage = result.storage === 'granted'
      this.permissionStatus.storage = result.storage
      // #endif
      
      // #ifdef H5
      // H5环境通过下载API，通常有权限
      this.permissions.storage = true
      this.permissionStatus.storage = 'granted'
      // #endif
      
      // #ifndef APP-PLUS || H5
      // 小程序环境，通常有权限
      this.permissions.storage = true
      this.permissionStatus.storage = 'granted'
      // #endif
      
      return this.permissions.storage
    } catch (error) {
      console.error('请求存储权限失败:', error)
      this.permissions.storage = false
      this.permissionStatus.storage = 'denied'
      return false
    }
  }

  /**
   * 请求通知权限
   * @returns {Promise<boolean>} 是否获得权限
   */
  async requestNotificationPermission() {
    try {
      // #ifdef H5
      if ('Notification' in window) {
        const permission = await Notification.requestPermission()
        this.permissions.notification = permission === 'granted'
        this.permissionStatus.notification = permission
      }
      // #endif
      
      // #ifdef APP-PLUS
      const result = await uni.requestPermissions(['notification'])
      this.permissions.notification = result.notification === 'granted'
      this.permissionStatus.notification = result.notification
      // #endif
      
      // #ifndef APP-PLUS || H5
      // 小程序环境，通常有权限
      this.permissions.notification = true
      this.permissionStatus.notification = 'granted'
      // #endif
      
      return this.permissions.notification
    } catch (error) {
      console.error('请求通知权限失败:', error)
      this.permissions.notification = false
      this.permissionStatus.notification = 'denied'
      return false
    }
  }

  /**
   * 批量请求权限
   * @param {Array<string>} permissionList - 权限列表
   * @returns {Promise<object>} 权限结果
   */
  async requestPermissions(permissionList) {
    const results = {}
    
    for (const permission of permissionList) {
      switch (permission) {
        case 'clipboard':
          results.clipboard = await this.requestClipboardPermission()
          break
        case 'camera':
          results.camera = await this.requestCameraPermission()
          break
        case 'album':
          results.album = await this.requestAlbumPermission()
          break
        case 'storage':
          results.storage = await this.requestStoragePermission()
          break
        case 'notification':
          results.notification = await this.requestNotificationPermission()
          break
        default:
          console.warn(`未知权限类型: ${permission}`)
      }
    }
    
    return results
  }

  /**
   * 检查权限状态
   * @param {string} permission - 权限类型
   * @returns {string} 权限状态
   */
  getPermissionStatus(permission) {
    return this.permissionStatus[permission] || 'unknown'
  }

  /**
   * 检查是否有权限
   * @param {string} permission - 权限类型
   * @returns {boolean} 是否有权限
   */
  hasPermission(permission) {
    return this.permissions[permission] || false
  }

  /**
   * 获取所有权限状态
   * @returns {object} 权限状态对象
   */
  getAllPermissions() {
    return { ...this.permissions }
  }

  // 显示权限设置引导
  showPermissionGuide(type) {
    const messages = {
      camera: '请在设置中开启相机权限',
      album: '请在设置中开启相册权限',
      storage: '请在设置中开启存储权限',
      notification: '请在设置中开启通知权限'
    }
    
    uni.showModal({
      title: '权限提示',
      content: messages[type] || '请开启相关权限',
      confirmText: '去设置',
      success: (res) => {
        if (res.confirm) {
          // 跳转到设置页面
          uni.openSetting()
        }
      }
    })
  }

  // 显示权限提示对话框
  showPermissionDialog(type, message) {
    uni.showToast({
      title: message,
      icon: 'none',
      duration: 3000
    })
  }

  /**
   * 初始化权限检查
   * @returns {Promise<boolean>} 初始化是否成功
   */
  async initPermissions() {
    try {
      // 检查基础权限
      const results = await this.requestPermissions(['clipboard', 'album', 'storage'])
      
      console.log('权限初始化完成:', this.getAllPermissions())
      
      // 如果至少有一个权限成功，则认为初始化成功
      return Object.values(results).some(result => result === true)
    } catch (error) {
      console.error('权限初始化失败:', error)
      return false
    }
  }
}

export default new PermissionManager()