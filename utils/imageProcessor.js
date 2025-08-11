// 图片处理工具模块

class ImageProcessor {
  /**
   * 将图片文件转换为base64
   * @param {string} filePath - 图片文件路径
   * @returns {Promise<string>} base64编码的图片
   */
  async fileToBase64(filePath) {
    return new Promise((resolve, reject) => {
      uni.getFileSystemManager().readFile({
        filePath: filePath,
        encoding: 'base64',
        success: (res) => {
          // 获取文件扩展名来确定MIME类型
          const ext = filePath.split('.').pop().toLowerCase()
          const mimeType = this.getMimeType(ext)
          resolve(`data:${mimeType};base64,${res.data}`)
        },
        fail: reject
      })
    })
  }

  /**
   * 根据文件扩展名获取MIME类型
   * @param {string} ext - 文件扩展名
   * @returns {string} MIME类型
   */
  getMimeType(ext) {
    const mimeTypes = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'bmp': 'image/bmp',
      'webp': 'image/webp'
    }
    return mimeTypes[ext] || 'image/jpeg'
  }

  /**
   * 压缩图片
   * @param {string} src - 图片路径
   * @param {number} quality - 压缩质量 (0-1)
   * @returns {Promise<string>} 压缩后的图片路径
   */
  async compressImage(src, quality = 0.8) {
    return new Promise((resolve, reject) => {
      uni.compressImage({
        src: src,
        quality: quality,
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: reject
      })
    })
  }

  /**
   * 获取图片信息
   * @param {string} src - 图片路径
   * @returns {Promise<object>} 图片信息
   */
  async getImageInfo(src) {
    return new Promise((resolve, reject) => {
      uni.getImageInfo({
        src: src,
        success: resolve,
        fail: reject
      })
    })
  }

  /**
   * 保存base64图片到本地
   * @param {string} base64Data - base64编码的图片数据
   * @param {string} fileName - 文件名
   * @returns {Promise<string>} 保存后的文件路径
   */
  async saveBase64Image(base64Data, fileName) {
    return new Promise((resolve, reject) => {
      // 移除base64前缀
      const base64 = base64Data.replace(/^data:image\/[a-z]+;base64,/, '')
      
      const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`
      
      uni.getFileSystemManager().writeFile({
        filePath: filePath,
        data: base64,
        encoding: 'base64',
        success: () => {
          resolve(filePath)
        },
        fail: reject
      })
    })
  }

  /**
   * 保存图片到相册
   * @param {string} imagePath - 图片路径
   * @param {string} fileName - 文件名
   * @returns {Promise<boolean>} 是否保存成功
   */
  async saveImageToAlbum(imagePath, fileName = null) {
    try {
      // 动态导入权限管理器
      const { default: permissionManager } = await import('./permissionManager.js')
      
      // 检查存储权限
      const hasStoragePermission = await permissionManager.requestStoragePermission()
      if (!hasStoragePermission) {
        permissionManager.showPermissionDialog('storage', '需要存储权限来保存图片到相册')
        return false
      }
      
      // #ifdef APP-PLUS
       const appResult = await uni.saveImageToPhotosAlbum({
         filePath: imagePath
       })
       
       if (appResult.errMsg === 'saveImageToPhotosAlbum:ok') {
         uni.showToast({
           title: '保存成功',
           icon: 'success'
         })
         return true
       }
       // #endif
       
       // #ifdef H5
       // H5环境下载图片
       const link = document.createElement('a')
       link.href = imagePath
       link.download = fileName || `watermark_removed_${Date.now()}.jpg`
       document.body.appendChild(link)
       link.click()
       document.body.removeChild(link)
       
       uni.showToast({
         title: '开始下载',
         icon: 'success'
       })
       return true
       // #endif
       
       // #ifdef MP
       // 小程序环境
       const mpResult = await uni.saveImageToPhotosAlbum({
         filePath: imagePath
       })
       
       if (mpResult.errMsg === 'saveImageToPhotosAlbum:ok') {
         uni.showToast({
           title: '保存成功',
           icon: 'success'
         })
         return true
       }
       // #endif
      
      return false
    } catch (error) {
      console.error('保存图片失败:', error)
      
      if (error.errMsg && error.errMsg.includes('auth')) {
        const { default: permissionManager } = await import('./permissionManager.js')
        permissionManager.showPermissionDialog('storage', '需要存储权限来保存图片到相册')
      } else {
        uni.showToast({
          title: '保存失败',
          icon: 'error'
        })
      }
      
      return false
    }
  }

  /**
   * 保存图片到相册（兼容旧方法）
   * @param {string} filePath - 图片文件路径
   * @returns {Promise}
   */
  async saveToAlbum(filePath) {
    return this.saveImageToAlbum(filePath)
  }

  /**
   * 批量保存图片到相册
   * @param {Array} filePaths - 图片文件路径数组
   * @returns {Promise}
   */
  async batchSaveToAlbum(filePaths) {
    const results = []
    
    for (let i = 0; i < filePaths.length; i++) {
      try {
        await this.saveToAlbum(filePaths[i])
        results.push({
          index: i,
          success: true,
          filePath: filePaths[i]
        })
      } catch (error) {
        results.push({
          index: i,
          success: false,
          error: error.message,
          filePath: filePaths[i]
        })
      }
    }
    
    return results
  }

  /**
   * 创建canvas并绘制图片
   * @param {string} imageSrc - 图片源
   * @param {number} width - canvas宽度
   * @param {number} height - canvas高度
   * @returns {Promise<object>} canvas上下文
   */
  async createCanvas(imageSrc, width, height) {
    return new Promise((resolve, reject) => {
      const ctx = uni.createCanvasContext('imageCanvas')
      
      ctx.drawImage(imageSrc, 0, 0, width, height)
      ctx.draw(false, () => {
        resolve(ctx)
      })
    })
  }

  /**
   * 从canvas导出图片
   * @param {number} width - 图片宽度
   * @param {number} height - 图片高度
   * @returns {Promise<string>} 图片临时路径
   */
  async canvasToTempFilePath(width, height) {
    return new Promise((resolve, reject) => {
      uni.canvasToTempFilePath({
        canvasId: 'imageCanvas',
        width: width,
        height: height,
        destWidth: width,
        destHeight: height,
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: reject
      })
    })
  }

  /**
   * 验证图片格式
   * @param {string} filePath - 图片文件路径
   * @returns {boolean} 是否为支持的图片格式
   */
  isValidImageFormat(filePath) {
    const supportedFormats = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
    const ext = filePath.toLowerCase().split('.').pop()
    return supportedFormats.includes(`.${ext}`)
  }

  /**
   * 获取图片文件大小
   * @param {string} filePath - 图片文件路径
   * @returns {Promise<number>} 文件大小（字节）
   */
  async getFileSize(filePath) {
    return new Promise((resolve, reject) => {
      uni.getFileInfo({
        filePath: filePath,
        success: (res) => {
          resolve(res.size)
        },
        fail: reject
      })
    })
  }

  /**
   * 格式化文件大小
   * @param {number} bytes - 字节数
   * @returns {string} 格式化后的文件大小
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  /**
   * 下载网络图片并保存到本地
   * @param {string} imageUrl - 图片URL
   * @param {string} fileName - 文件名
   * @returns {Promise<string>} 保存后的文件路径
   */
  async downloadAndSave(imageUrl, fileName) {
    return new Promise((resolve, reject) => {
      // 如果是本地路径，直接返回
      if (!imageUrl.startsWith('http')) {
        resolve(imageUrl)
        return
      }

      // 下载网络图片
      uni.downloadFile({
        url: imageUrl,
        success: (res) => {
          if (res.statusCode === 200) {
            // 创建新的文件路径
            const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`
            
            // 复制文件到指定位置
            uni.getFileSystemManager().copyFile({
              srcPath: res.tempFilePath,
              destPath: filePath,
              success: () => {
                resolve(filePath)
              },
              fail: reject
            })
          } else {
            reject(new Error(`下载失败，状态码: ${res.statusCode}`))
          }
        },
        fail: reject
      })
    })
  }
}

export default new ImageProcessor()