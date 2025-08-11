/**
 * 去水印处理工具
 * 集成多个专业的去水印API服务
 */

class WatermarkRemover {
  constructor() {
    // 配置多个去水印服务
    this.services = {
      // OpenCV.js 高级算法
      opencv: {
        name: 'OpenCV.js 高级算法',
        description: '基于OpenCV.js的专业图像修复算法'
      },
      
      // PixelBin (WatermarkRemover.io) - 免费额度 + 付费
      pixelbin: {
        name: 'PixelBin',
        baseUrl: 'https://cdn.pixelbin.io',
        cloudName: '', // 需要注册获取
        zone: '', // 需要注册获取
        apiKey: '', // 需要注册获取
        free: true,
        description: '基于AI的专业去水印服务'
      },
      
      // Remove.bg (也支持水印去除)
      removebg: {
        name: 'Remove.bg',
        baseUrl: 'https://api.remove.bg/v1.0',
        apiKey: '', // 需要注册获取
        free: false, // 有免费额度
        description: '知名的背景去除服务，也支持水印去除'
      },
      
      // PicWish API
      picwish: {
        name: 'PicWish',
        baseUrl: 'https://api.picwish.com',
        apiKey: '', // 需要注册获取
        free: true, // 有免费额度
        description: '专业的图片编辑API服务'
      },
      
      // 本地算法作为备选
      local: {
        name: 'Local Algorithm',
        description: '本地图像处理算法（效果有限）'
      }
    }
    
    // 当前使用的服务
    this.currentService = 'local' // 默认使用本地算法，稳定可靠
    this.isOpenCVReady = false
    
    // 本地处理用的canvas
    this.canvas = null
    this.ctx = null
    
    // 初始化OpenCV.js
    this.initOpenCV()
  }

  /**
   * 初始化画布
   */
  initCanvas() {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas')
      this.ctx = this.canvas.getContext('2d')
    }
  }

  /**
   * 设置API密钥
   * @param {string} service - 服务名称
   * @param {Object} config - 配置信息
   */
  setApiConfig(service, config) {
    if (this.services[service]) {
      Object.assign(this.services[service], config)
    }
  }

  /**
   * 设置当前使用的服务
   * @param {string} service - 服务名称
   */
  setCurrentService(service) {
    if (this.services[service]) {
      this.currentService = service
    }
  }

  /**
   * 初始化OpenCV.js
   */
  async initOpenCV() {
    try {
      // 检查是否已经加载
      if (typeof cv !== 'undefined') {
        this.isOpenCVReady = true
        return
      }
      
      // 动态加载本地OpenCV.js
      const script = document.createElement('script')
      script.src = '/static/opencv.js'
      
      return new Promise((resolve, reject) => {
        script.onload = () => {
          // 等待OpenCV初始化完成
          const checkOpenCV = () => {
            if (typeof cv !== 'undefined' && cv.Mat) {
              this.isOpenCVReady = true
              console.log('OpenCV.js 加载成功')
              resolve()
            } else {
              setTimeout(checkOpenCV, 100)
            }
          }
          checkOpenCV()
        }
        
        script.onerror = () => {
          console.warn('OpenCV.js 加载失败，将使用基础算法')
          this.currentService = 'local'
          reject(new Error('OpenCV.js 加载失败'))
        }
        
        document.head.appendChild(script)
      })
    } catch (error) {
      console.warn('OpenCV.js 初始化失败:', error)
      this.currentService = 'local'
    }
  }

  /**
   * 获取可用的服务列表
   * @returns {Array} 服务列表
   */
  getAvailableServices() {
    return Object.keys(this.services).map(key => ({
      key,
      ...this.services[key]
    }))
  }

  /**
   * 主要的去水印处理方法
   * @param {string} imageData - base64图片数据或图片URL
   * @param {Object} options - 处理选项
   * @returns {Promise<Object>} 处理结果
   */
  async removeWatermark(imageData, options = {}) {
    const startTime = Date.now()
    
    try {
      let result
      
      // 根据当前服务选择处理方法
      switch (this.currentService) {
        case 'opencv':
          result = await this.removeWatermarkWithOpenCV(imageData, options)
          break
        case 'pixelbin':
          result = await this.removeWatermarkWithPixelBin(imageData, options)
          break
        case 'removebg':
          result = await this.removeWatermarkWithRemoveBg(imageData, options)
          break
        case 'picwish':
          result = await this.removeWatermarkWithPicWish(imageData, options)
          break
        case 'local':
        default:
          result = await this.removeWatermarkLocal(imageData, options)
          break
      }
      
      result.processingTime = Date.now() - startTime
      result.service = this.services[this.currentService].name
      
      return result
    } catch (error) {
      console.error('去水印处理失败:', error)
      return {
        success: false,
        error: error.message,
        originalImage: imageData,
        processingTime: Date.now() - startTime,
        service: this.services[this.currentService].name
      }
    }
  }

  /**
   * 使用OpenCV去水印
   */
  async removeWatermarkWithOpenCV(imageData, options) {
    try {
      const result = await this.applyOpenCVWatermarkRemoval(imageData)
      return {
        success: true,
        originalImage: imageData,
        processedImage: result.processedImage,
        width: result.width,
        height: result.height,
        algorithm: result.algorithm,
        service: 'OpenCV.js'
      }
    } catch (error) {
      console.warn('OpenCV处理失败，降级到本地算法:', error)
      return await this.removeWatermarkLocal(imageData, options)
    }
  }

  /**
   * 使用OpenCV.js高级去水印算法
   */
  async applyOpenCVWatermarkRemoval(imageData) {
    if (!this.isOpenCVReady) {
      console.warn('OpenCV.js 未准备就绪，使用基础算法')
      return await this.applyLocalWatermarkRemoval(imageData)
    }

    try {
      // 加载图片
      const img = await this.loadImage(imageData)
      
      // 创建OpenCV Mat对象
      const src = cv.imread(img)
      const dst = new cv.Mat()
      const mask = new cv.Mat()
      
      // 方法1: 自动检测水印区域并修复
      await this.detectAndInpaintWatermark(src, dst, mask)
      
      // 将结果转换回canvas
      this.initCanvas()
      this.canvas.width = img.width
      this.canvas.height = img.height
      cv.imshow(this.canvas, dst)
      
      // 清理内存
      src.delete()
      dst.delete()
      mask.delete()
      
      const resultBase64 = this.canvas.toDataURL('image/jpeg', 0.9)
      
      return {
        success: true,
        originalImage: imageData,
        processedImage: resultBase64,
        width: img.width,
        height: img.height,
        algorithm: 'opencv-inpainting'
      }
    } catch (error) {
      console.warn('OpenCV处理失败，使用基础算法:', error)
      return await this.applyLocalWatermarkRemoval(imageData)
    }
  }

  /**
   * 检测并修复水印区域
   */
  async detectAndInpaintWatermark(src, dst, mask) {
    try {
      // 转换为灰度图
      const gray = new cv.Mat()
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)
      
      // 使用阈值化检测可能的水印区域
      const thresh = new cv.Mat()
      cv.threshold(gray, thresh, 200, 255, cv.THRESH_BINARY)
      
      // 形态学操作，连接相近的区域
      const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(3, 3))
      cv.morphologyEx(thresh, mask, cv.MORPH_CLOSE, kernel)
      
      // 使用图像修复算法
      cv.inpaint(src, mask, dst, 3, cv.INPAINT_TELEA)
      
      // 如果修复效果不好，尝试其他方法
      if (this.isInpaintResultPoor(src, dst)) {
        // 使用快速非局部均值去噪
        cv.fastNlMeansDenoisingColored(src, dst, 3, 3, 7, 21)
        
        // 应用双边滤波平滑
        const bilateral = new cv.Mat()
        cv.bilateralFilter(dst, bilateral, 9, 75, 75)
        bilateral.copyTo(dst)
        bilateral.delete()
      }
      
      // 清理临时变量
      gray.delete()
      thresh.delete()
      kernel.delete()
      
    } catch (error) {
      console.warn('OpenCV检测修复失败:', error)
      // 降级到简单的去噪处理
      cv.fastNlMeansDenoisingColored(src, dst, 3, 3, 7, 21)
    }
  }

  /**
   * 检查修复结果质量
   */
  isInpaintResultPoor(original, result) {
    try {
      // 简单的质量检查：计算差异
      const diff = new cv.Mat()
      cv.absdiff(original, result, diff)
      
      const mean = cv.mean(diff)
      diff.delete()
      
      // 如果差异太小，说明修复效果不明显
      return mean[0] < 5
    } catch (error) {
      return false
    }
  }

  /**
   * 加载图片用于OpenCV处理
   */
  async loadImage(imageData) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      img.onload = () => {
        resolve(img)
      }
      
      img.onerror = () => {
        reject(new Error('图片加载失败'))
      }
      
      // 处理不同格式的图片数据
      if (typeof imageData === 'string') {
        if (imageData.startsWith('data:')) {
          img.src = imageData
        } else {
          img.src = `data:image/jpeg;base64,${imageData}`
        }
      } else if (imageData instanceof File || imageData instanceof Blob) {
        const reader = new FileReader()
        reader.onload = (e) => {
          img.src = e.target.result
        }
        reader.readAsDataURL(imageData)
      } else {
        reject(new Error('不支持的图片数据格式'))
      }
    })
  }

  /**
   * 使用PixelBin API去水印
   */
  async removeWatermarkWithPixelBin(imageData, options) {
    const config = this.services.pixelbin
    
    if (!config.cloudName || !config.zone) {
      throw new Error('PixelBin配置不完整，请设置cloudName和zone')
    }

    try {
      // 上传图片到PixelBin
      const uploadResult = await this.uploadToPixelBin(imageData)
      
      // 构建去水印URL
      const transformUrl = `${config.baseUrl}/v2/${config.cloudName}/${config.zone}/wm.remove()/${uploadResult.filePath}`
      
      // 获取处理后的图片
      const processedImage = await this.downloadProcessedImage(transformUrl)
      
      return {
        success: true,
        originalImage: imageData,
        processedImage: processedImage,
        algorithm: 'pixelbin-ai',
        width: uploadResult.width,
        height: uploadResult.height
      }
    } catch (error) {
      throw new Error(`PixelBin处理失败: ${error.message}`)
    }
  }

  /**
   * 使用Remove.bg API去水印
   */
  async removeWatermarkWithRemoveBg(imageData, options) {
    const config = this.services.removebg
    
    if (!config.apiKey) {
      throw new Error('Remove.bg API密钥未配置')
    }

    try {
      const formData = new FormData()
      
      // 将base64转换为blob
      const blob = this.base64ToBlob(imageData)
      formData.append('image_file', blob)
      formData.append('size', 'auto')
      
      const response = await fetch(`${config.baseUrl}/removebg`, {
        method: 'POST',
        headers: {
          'X-Api-Key': config.apiKey
        },
        body: formData
      })
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`)
      }
      
      const resultBlob = await response.blob()
      const processedImage = await this.blobToBase64(resultBlob)
      
      return {
        success: true,
        originalImage: imageData,
        processedImage: processedImage,
        algorithm: 'removebg-ai'
      }
    } catch (error) {
      throw new Error(`Remove.bg处理失败: ${error.message}`)
    }
  }

  /**
   * 使用PicWish API去水印
   */
  async removeWatermarkWithPicWish(imageData, options) {
    const config = this.services.picwish
    
    if (!config.apiKey) {
      throw new Error('PicWish API密钥未配置')
    }

    try {
      const formData = new FormData()
      const blob = this.base64ToBlob(imageData)
      formData.append('image', blob)
      
      const response = await fetch(`${config.baseUrl}/remove-objects`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: formData
      })
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`)
      }
      
      const result = await response.json()
      
      return {
        success: true,
        originalImage: imageData,
        processedImage: result.output_image,
        algorithm: 'picwish-ai'
      }
    } catch (error) {
      throw new Error(`PicWish处理失败: ${error.message}`)
    }
  }

  /**
   * 本地去水印算法（备选方案）
   */
  async removeWatermarkLocal(imageData, options) {
    try {
      this.initCanvas()
      
      // 加载图片
      const img = await this.loadImage(imageData)
      
      // 设置画布尺寸
      this.canvas.width = img.width
      this.canvas.height = img.height
      
      // 绘制原图
      this.ctx.drawImage(img, 0, 0)
      
      // 获取图像数据
      const imageDataObj = this.ctx.getImageData(0, 0, img.width, img.height)
      const data = imageDataObj.data
      
      // 应用本地去水印算法
      const processedData = await this.applyLocalWatermarkRemoval(data, img.width, img.height, options)
      
      // 将处理后的数据放回画布
      const newImageData = new ImageData(processedData, img.width, img.height)
      this.ctx.putImageData(newImageData, 0, 0)
      
      // 转换为base64
      const resultBase64 = this.canvas.toDataURL('image/jpeg', 0.9)
      
      return {
        success: true,
        originalImage: imageData,
        processedImage: resultBase64,
        width: img.width,
        height: img.height,
        algorithm: 'local-basic'
      }
    } catch (error) {
      throw new Error(`本地处理失败: ${error.message}`)
    }
  }

  /**
   * 加载图片
   * @param {string} src - 图片源
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })
  }

  /**
   * 上传图片到PixelBin
   */
  async uploadToPixelBin(imageData) {
    // 这里需要实现具体的上传逻辑
    // 返回上传结果包含filePath等信息
    throw new Error('PixelBin上传功能需要具体实现')
  }

  /**
   * 下载处理后的图片
   */
  async downloadProcessedImage(url) {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`下载失败: ${response.status}`)
    }
    const blob = await response.blob()
    return await this.blobToBase64(blob)
  }

  /**
   * Base64转Blob
   */
  base64ToBlob(base64Data) {
    const base64 = base64Data.replace(/^data:image\/[a-z]+;base64,/, '')
    const byteCharacters = atob(base64)
    const byteNumbers = new Array(byteCharacters.length)
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    
    const byteArray = new Uint8Array(byteNumbers)
    return new Blob([byteArray], { type: 'image/jpeg' })
  }

  /**
   * Blob转Base64
   */
  async blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }

  /**
   * 应用本地去水印算法
   * @param {Uint8ClampedArray} data - 图像数据
   * @param {number} width - 图像宽度
   * @param {number} height - 图像高度
   * @param {Object} options - 算法选项
   * @returns {Uint8ClampedArray} 处理后的图像数据
   */
  async applyLocalWatermarkRemoval(data, width, height, options) {
    const algorithm = options.algorithm || 'smart'
    
    switch (algorithm) {
      case 'inpaint':
        return this.inpaintingAlgorithm(data, width, height, options)
      case 'blur':
        return this.blurBasedRemoval(data, width, height, options)
      case 'edge':
        return this.edgeBasedRemoval(data, width, height, options)
      case 'smart':
      default:
        return this.smartRemoval(data, width, height, options)
    }
  }

  /**
   * 智能去水印算法（综合多种方法）
   */
  smartRemoval(data, width, height, options) {
    const newData = new Uint8ClampedArray(data)
    
    // 1. 检测可能的水印区域
    const watermarkRegions = this.detectWatermarkRegions(data, width, height)
    
    // 2. 对检测到的区域应用修复算法
    for (const region of watermarkRegions) {
      this.repairRegion(newData, width, height, region)
    }
    
    // 3. 应用全局优化
    this.globalOptimization(newData, width, height)
    
    return newData
  }

  /**
   * 检测水印区域
   */
  detectWatermarkRegions(data, width, height) {
    const regions = []
    const threshold = 30 // 颜色差异阈值
    
    // 简化的水印检测：寻找异常的颜色区域
    for (let y = 0; y < height - 10; y += 5) {
      for (let x = 0; x < width - 10; x += 5) {
        const region = this.analyzeRegion(data, width, height, x, y, 10, 10)
        
        if (region.isWatermark) {
          regions.push({
            x: x,
            y: y,
            width: 10,
            height: 10,
            confidence: region.confidence
          })
        }
      }
    }
    
    return this.mergeOverlappingRegions(regions)
  }

  /**
   * 分析区域是否为水印
   */
  analyzeRegion(data, imgWidth, imgHeight, x, y, w, h) {
    let totalVariance = 0
    let pixelCount = 0
    let avgR = 0, avgG = 0, avgB = 0
    
    // 计算区域内像素的平均值和方差
    for (let dy = 0; dy < h && y + dy < imgHeight; dy++) {
      for (let dx = 0; dx < w && x + dx < imgWidth; dx++) {
        const idx = ((y + dy) * imgWidth + (x + dx)) * 4
        avgR += data[idx]
        avgG += data[idx + 1]
        avgB += data[idx + 2]
        pixelCount++
      }
    }
    
    if (pixelCount === 0) return { isWatermark: false, confidence: 0 }
    
    avgR /= pixelCount
    avgG /= pixelCount
    avgB /= pixelCount
    
    // 计算方差
    for (let dy = 0; dy < h && y + dy < imgHeight; dy++) {
      for (let dx = 0; dx < w && x + dx < imgWidth; dx++) {
        const idx = ((y + dy) * imgWidth + (x + dx)) * 4
        const rDiff = data[idx] - avgR
        const gDiff = data[idx + 1] - avgG
        const bDiff = data[idx + 2] - avgB
        totalVariance += rDiff * rDiff + gDiff * gDiff + bDiff * bDiff
      }
    }
    
    const variance = totalVariance / pixelCount
    
    // 水印通常具有低方差（颜色相对均匀）和特定的颜色特征
    const isWatermark = variance < 500 && (
      (avgR > 200 && avgG > 200 && avgB > 200) || // 白色水印
      (avgR < 100 && avgG < 100 && avgB < 100) || // 黑色水印
      Math.abs(avgR - avgG) < 20 && Math.abs(avgG - avgB) < 20 // 灰色水印
    )
    
    return {
      isWatermark: isWatermark,
      confidence: isWatermark ? Math.min(1, 1000 / (variance + 1)) : 0
    }
  }

  /**
   * 修复区域
   */
  repairRegion(data, width, height, region) {
    const { x, y, width: w, height: h } = region
    
    // 使用周围像素的平均值来修复水印区域
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const currentX = x + dx
        const currentY = y + dy
        
        if (currentX >= width || currentY >= height) continue
        
        const idx = (currentY * width + currentX) * 4
        
        // 获取周围像素的平均值
        const surroundingColor = this.getSurroundingAverageColor(
          data, width, height, currentX, currentY, 3
        )
        
        // 应用修复
        data[idx] = surroundingColor.r
        data[idx + 1] = surroundingColor.g
        data[idx + 2] = surroundingColor.b
        // Alpha通道保持不变
      }
    }
  }

  /**
   * 获取周围像素的平均颜色
   */
  getSurroundingAverageColor(data, width, height, x, y, radius) {
    let r = 0, g = 0, b = 0, count = 0
    
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = x + dx
        const ny = y + dy
        
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const idx = (ny * width + nx) * 4
          r += data[idx]
          g += data[idx + 1]
          b += data[idx + 2]
          count++
        }
      }
    }
    
    return {
      r: Math.round(r / count),
      g: Math.round(g / count),
      b: Math.round(b / count)
    }
  }

  /**
   * 合并重叠区域
   */
  mergeOverlappingRegions(regions) {
    // 简化实现：返回置信度最高的区域
    return regions
      .filter(region => region.confidence > 0.3)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 10) // 最多处理10个区域
  }

  /**
   * 全局优化
   */
  globalOptimization(data, width, height) {
    // 应用轻微的平滑滤波来减少处理痕迹
    this.applyGaussianBlur(data, width, height, 0.5)
  }

  /**
   * 应用高斯模糊
   */
  applyGaussianBlur(data, width, height, sigma) {
    // 简化的高斯模糊实现
    const kernel = this.generateGaussianKernel(sigma)
    const newData = new Uint8ClampedArray(data)
    
    const kernelSize = kernel.length
    const half = Math.floor(kernelSize / 2)
    
    for (let y = half; y < height - half; y++) {
      for (let x = half; x < width - half; x++) {
        let r = 0, g = 0, b = 0
        
        for (let ky = 0; ky < kernelSize; ky++) {
          for (let kx = 0; kx < kernelSize; kx++) {
            const px = x + kx - half
            const py = y + ky - half
            const idx = (py * width + px) * 4
            const weight = kernel[ky][kx]
            
            r += data[idx] * weight
            g += data[idx + 1] * weight
            b += data[idx + 2] * weight
          }
        }
        
        const idx = (y * width + x) * 4
        newData[idx] = Math.round(r)
        newData[idx + 1] = Math.round(g)
        newData[idx + 2] = Math.round(b)
      }
    }
    
    // 复制处理后的数据
    for (let i = 0; i < data.length; i++) {
      data[i] = newData[i]
    }
  }

  /**
   * 生成高斯核
   */
  generateGaussianKernel(sigma) {
    const size = Math.ceil(sigma * 3) * 2 + 1
    const kernel = []
    const center = Math.floor(size / 2)
    let sum = 0
    
    for (let y = 0; y < size; y++) {
      kernel[y] = []
      for (let x = 0; x < size; x++) {
        const distance = Math.sqrt((x - center) ** 2 + (y - center) ** 2)
        const value = Math.exp(-(distance ** 2) / (2 * sigma ** 2))
        kernel[y][x] = value
        sum += value
      }
    }
    
    // 归一化
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        kernel[y][x] /= sum
      }
    }
    
    return kernel
  }

  /**
   * 基于模糊的去水印
   */
  blurBasedRemoval(data, width, height, options) {
    const newData = new Uint8ClampedArray(data)
    this.applyGaussianBlur(newData, width, height, options.blurRadius || 1.0)
    return newData
  }

  /**
   * 基于边缘检测的去水印
   */
  edgeBasedRemoval(data, width, height, options) {
    // 简化实现：保护边缘，模糊其他区域
    const newData = new Uint8ClampedArray(data)
    const edges = this.detectEdges(data, width, height)
    
    for (let i = 0; i < data.length; i += 4) {
      const pixelIndex = i / 4
      if (!edges[pixelIndex]) {
        // 非边缘区域应用轻微模糊
        const x = pixelIndex % width
        const y = Math.floor(pixelIndex / width)
        const blurredColor = this.getSurroundingAverageColor(data, width, height, x, y, 1)
        
        newData[i] = blurredColor.r
        newData[i + 1] = blurredColor.g
        newData[i + 2] = blurredColor.b
      }
    }
    
    return newData
  }

  /**
   * 简单的边缘检测
   */
  detectEdges(data, width, height) {
    const edges = new Array(width * height).fill(false)
    const threshold = 30
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4
        const current = data[idx] + data[idx + 1] + data[idx + 2]
        
        // 检查周围像素
        const neighbors = [
          data[((y-1) * width + x) * 4] + data[((y-1) * width + x) * 4 + 1] + data[((y-1) * width + x) * 4 + 2],
          data[(y * width + (x+1)) * 4] + data[(y * width + (x+1)) * 4 + 1] + data[(y * width + (x+1)) * 4 + 2],
          data[((y+1) * width + x) * 4] + data[((y+1) * width + x) * 4 + 1] + data[((y+1) * width + x) * 4 + 2],
          data[(y * width + (x-1)) * 4] + data[(y * width + (x-1)) * 4 + 1] + data[(y * width + (x-1)) * 4 + 2]
        ]
        
        const maxDiff = Math.max(...neighbors.map(n => Math.abs(current - n)))
        edges[y * width + x] = maxDiff > threshold
      }
    }
    
    return edges
  }

  /**
   * 修复算法（简化的图像修复）
   */
  inpaintingAlgorithm(data, width, height, options) {
    const newData = new Uint8ClampedArray(data)
    
    // 多次迭代修复
    for (let iteration = 0; iteration < 3; iteration++) {
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = (y * width + x) * 4
          
          // 使用周围8个像素的加权平均
          const weights = [1, 1, 1, 1, 2, 1, 1, 1, 1] // 中心权重更高
          let r = 0, g = 0, b = 0, totalWeight = 0
          
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx
              const ny = y + dy
              const nIdx = (ny * width + nx) * 4
              const weight = weights[(dy + 1) * 3 + (dx + 1)]
              
              r += newData[nIdx] * weight
              g += newData[nIdx + 1] * weight
              b += newData[nIdx + 2] * weight
              totalWeight += weight
            }
          }
          
          newData[idx] = Math.round(r / totalWeight)
          newData[idx + 1] = Math.round(g / totalWeight)
          newData[idx + 2] = Math.round(b / totalWeight)
        }
      }
    }
    
    return newData
  }

  /**
   * 批量处理图片
   * @param {Array} imageList - 图片列表
   * @param {Object} options - 处理选项
   * @param {Function} progressCallback - 进度回调
   * @returns {Promise<Array>} 处理结果列表
   */
  async batchRemoveWatermark(imageList, options = {}, progressCallback = null) {
    const results = []
    
    for (let i = 0; i < imageList.length; i++) {
      if (progressCallback) {
        progressCallback({
          current: i + 1,
          total: imageList.length,
          percentage: Math.round(((i + 1) / imageList.length) * 100)
        })
      }
      
      const result = await this.removeWatermark(imageList[i], options)
      results.push(result)
      
      // 添加小延迟避免阻塞UI
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    return results
  }
}

// 创建单例实例
const watermarkRemover = new WatermarkRemover()

export default watermarkRemover