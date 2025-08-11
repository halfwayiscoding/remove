// URL解析工具模块

class UrlParser {
  constructor() {
    // 支持的平台配置
    this.platforms = {
      // 抖音
      douyin: {
        domains: ['douyin.com', 'iesdouyin.com'],
        patterns: [
          /https?:\/\/(?:www\.)?douyin\.com\/video\/(\d+)/,
          /https?:\/\/(?:www\.)?iesdouyin\.com\/share\/video\/(\d+)/,
          /https?:\/\/v\.douyin\.com\/([A-Za-z0-9]+)/
        ],
        name: '抖音'
      },
      
      // 快手
      kuaishou: {
        domains: ['kuaishou.com', 'gifshow.com'],
        patterns: [
          /https?:\/\/(?:www\.)?kuaishou\.com\/short-video\/(\d+)/,
          /https?:\/\/(?:www\.)?gifshow\.com\/s\/([A-Za-z0-9]+)/
        ],
        name: '快手'
      },
      
      // 小红书
      xiaohongshu: {
        domains: ['xiaohongshu.com', 'xhslink.com'],
        patterns: [
          /https?:\/\/(?:www\.)?xiaohongshu\.com\/discovery\/item\/([A-Za-z0-9]+)/,
          /https?:\/\/(?:www\.)?xiaohongshu\.com\/explore\/([A-Za-z0-9]+)/,
          /https?:\/\/(?:www\.)?xhslink\.com\/([A-Za-z0-9]+)/,
          /http:\/\/xhslink\.com\/([A-Za-z0-9]+)/
        ],
        name: '小红书'
      },
      
      // Instagram
      instagram: {
        domains: ['instagram.com', 'instagr.am'],
        patterns: [
          /https?:\/\/(?:www\.)?instagram\.com\/p\/([A-Za-z0-9_-]+)/,
          /https?:\/\/(?:www\.)?instagram\.com\/reel\/([A-Za-z0-9_-]+)/,
          /https?:\/\/(?:www\.)?instagram\.com\/tv\/([A-Za-z0-9_-]+)/,
          /https?:\/\/(?:www\.)?instagr\.am\/p\/([A-Za-z0-9_-]+)/
        ],
        name: 'Instagram'
      },
      
      // 微信公众号
      wechat: {
        domains: ['mp.weixin.qq.com'],
        patterns: [
          /https?:\/\/mp\.weixin\.qq\.com\/s\/([A-Za-z0-9_-]+)/,
          /https?:\/\/mp\.weixin\.qq\.com\/s\?__biz=([A-Za-z0-9_=-]+)&mid=(\d+)&idx=(\d+)&sn=([A-Za-z0-9_-]+)/
        ],
        name: '微信公众号'
      },
      
      // 微博
      weibo: {
        domains: ['weibo.com', 'weibo.cn'],
        patterns: [
          /https?:\/\/(?:www\.)?weibo\.com\/\d+\/([A-Za-z0-9]+)/,
          /https?:\/\/(?:www\.)?weibo\.cn\/sinaurl\?u=([A-Za-z0-9]+)/
        ],
        name: '微博'
      },
      
      // 哔哩哔哩
      bilibili: {
        domains: ['bilibili.com', 'b23.tv'],
        patterns: [
          /https?:\/\/(?:www\.)?bilibili\.com\/video\/(BV[A-Za-z0-9]+)/,
          /https?:\/\/b23\.tv\/([A-Za-z0-9]+)/
        ],
        name: '哔哩哔哩'
      }
    }
  }
  /**
   * 验证URL格式
   * @param {string} url - 待验证的URL
   * @returns {boolean} 是否为有效URL
   */
  isValidUrl(url) {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  /**
   * 判断是否为图片URL
   * @param {string} url - URL地址
   * @returns {boolean} 是否为图片URL
   */
  isImageUrl(url) {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg']
    const lowerUrl = url.toLowerCase()
    
    // 检查URL是否包含图片扩展名
    const hasImageExtension = imageExtensions.some(ext => lowerUrl.includes(ext))
    
    // 检查URL是否包含常见的图片服务域名
    const imageServiceDomains = [
      'imgur.com',
      'i.imgur.com',
      'cdn.',
      'img.',
      'image.',
      'pic.',
      'photo.',
      'static.',
      'assets.'
    ]
    
    const hasImageDomain = imageServiceDomains.some(domain => lowerUrl.includes(domain))
    
    return hasImageExtension || hasImageDomain
  }

  /**
   * 从文本中提取所有URL
   * @param {string} text - 包含URL的文本
   * @returns {Array<string>} URL数组
   */
  extractUrls(text) {
    const urlRegex = /(https?:\/\/[^\s]+)/g
    const matches = text.match(urlRegex)
    return matches || []
  }

  /**
   * 从文本中提取图片URL
   * @param {string} text - 包含URL的文本
   * @returns {Array<string>} 图片URL数组
   */
  extractImageUrls(text) {
    const urls = this.extractUrls(text)
    return urls.filter(url => this.isImageUrl(url))
  }

  /**
   * 解析网页中的图片（需要后端支持）
   * @param {string} url - 网页URL
   * @returns {Promise<Array<string>>} 图片URL数组
   */
  async parseWebPageImages(url) {
    try {
      // 由于浏览器跨域限制，这里需要后端API支持
      // 或者使用第三方服务来解析网页内容
      
      const response = await uni.request({
        url: '/api/parse-webpage-images',
        method: 'POST',
        data: { url },
        timeout: 10000
      })
      
      if (response.statusCode === 200 && response.data.success) {
        return response.data.images || []
      } else {
        throw new Error('解析网页失败')
      }
    } catch (error) {
      console.error('解析网页图片失败:', error)
      
      // 如果是直接的图片链接，直接返回
      if (this.isImageUrl(url)) {
        return [url]
      }
      
      throw error
    }
  }

  /**
   * 智能解析输入内容
   * @param {string} input - 用户输入的内容
   * @returns {Promise<object>} 解析结果
   */
  async smartParse(input) {
    const trimmedInput = input.trim()
    
    // 检查是否为有效URL
    if (this.isValidUrl(trimmedInput)) {
      if (this.isImageUrl(trimmedInput)) {
        // 直接的图片链接
        return {
          type: 'direct_image',
          urls: [trimmedInput],
          message: '检测到图片链接'
        }
      } else {
        // 网页链接，需要解析其中的图片
        try {
          const images = await this.parseWebPageImages(trimmedInput)
          return {
            type: 'webpage',
            urls: images,
            message: `从网页中找到 ${images.length} 张图片`
          }
        } catch (error) {
          return {
            type: 'error',
            urls: [],
            message: '解析网页失败，请检查链接是否正确'
          }
        }
      }
    } else {
      // 检查是否包含多个URL
      const extractedUrls = this.extractUrls(trimmedInput)
      if (extractedUrls.length > 0) {
        const imageUrls = extractedUrls.filter(url => this.isImageUrl(url))
        
        if (imageUrls.length > 0) {
          return {
            type: 'multiple_images',
            urls: imageUrls,
            message: `检测到 ${imageUrls.length} 个图片链接`
          }
        } else {
          // 包含非图片URL，尝试解析网页
          const allImages = []
          for (const url of extractedUrls) {
            try {
              const images = await this.parseWebPageImages(url)
              allImages.push(...images)
            } catch (error) {
              console.warn(`解析URL失败: ${url}`, error)
            }
          }
          
          return {
            type: 'multiple_webpages',
            urls: allImages,
            message: `从 ${extractedUrls.length} 个网页中找到 ${allImages.length} 张图片`
          }
        }
      } else {
        return {
          type: 'invalid',
          urls: [],
          message: '未检测到有效的URL，请输入图片链接或包含图片的网页链接'
        }
      }
    }
  }

  /**
   * 清理和标准化URL
   * @param {string} url - 原始URL
   * @returns {string} 清理后的URL
   */
  cleanUrl(url) {
    // 移除URL中的多余参数和片段
    try {
      const urlObj = new URL(url)
      
      // 保留基本的URL结构，移除一些跟踪参数
      const paramsToRemove = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
      paramsToRemove.forEach(param => {
        urlObj.searchParams.delete(param)
      })
      
      return urlObj.toString()
    } catch {
      return url
    }
  }

  /**
   * 获取URL的域名
   * @param {string} url - URL地址
   * @returns {string} 域名
   */
  getDomain(url) {
    try {
      const urlObj = new URL(url)
      return urlObj.hostname
    } catch {
      return ''
    }
  }

  /**
   * 检查URL是否可访问
   * @param {string} url - URL地址
   * @returns {Promise<boolean>} 是否可访问
   */
  async isUrlAccessible(url) {
    try {
      const response = await uni.request({
        url: url,
        method: 'HEAD',
        timeout: 5000
      })
      
      return response.statusCode >= 200 && response.statusCode < 400
    } catch {
      return false
    }
  }

  /**
   * 批量检查URL可访问性
   * @param {Array<string>} urls - URL数组
   * @returns {Promise<Array<object>>} 检查结果
   */
  async batchCheckUrls(urls) {
    const results = []
    
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i]
      try {
        const accessible = await this.isUrlAccessible(url)
        results.push({
          url,
          accessible,
          index: i
        })
      } catch (error) {
        results.push({
          url,
          accessible: false,
          error: error.message,
          index: i
        })
      }
    }
    
    return results
  }
}

export default new UrlParser()