import { describe, it, expect } from 'vitest'
import watermarkRemover from '@/utils/watermarkRemover.js'
import imageProcessor from '@/utils/imageProcessor.js'
import urlParser from '@/utils/urlParser.js'

describe('核心功能测试', () => {
  describe('WatermarkRemover', () => {
    it('应该正确初始化', () => {
      expect(watermarkRemover).toBeDefined()
      expect(typeof watermarkRemover.removeWatermark).toBe('function')
      expect(typeof watermarkRemover.batchRemoveWatermark).toBe('function')
    })

    it('应该有正确的方法', () => {
      expect(typeof watermarkRemover.initCanvas).toBe('function')
      expect(typeof watermarkRemover.loadImage).toBe('function')
      expect(typeof watermarkRemover.smartRemoval).toBe('function')
      expect(typeof watermarkRemover.detectWatermarkRegions).toBe('function')
    })
  })

  describe('ImageProcessor', () => {
    it('应该正确初始化', () => {
      expect(imageProcessor).toBeDefined()
      expect(typeof imageProcessor.getMimeType).toBe('function')
      expect(typeof imageProcessor.formatFileSize).toBe('function')
      expect(typeof imageProcessor.isValidImageFormat).toBe('function')
    })

    it('应该正确识别MIME类型', () => {
      expect(imageProcessor.getMimeType('jpg')).toBe('image/jpeg')
      expect(imageProcessor.getMimeType('png')).toBe('image/png')
      expect(imageProcessor.getMimeType('gif')).toBe('image/gif')
      expect(imageProcessor.getMimeType('webp')).toBe('image/webp')
      expect(imageProcessor.getMimeType('unknown')).toBe('image/jpeg')
    })

    it('应该正确格式化文件大小', () => {
      expect(imageProcessor.formatFileSize(0)).toBe('0 B')
      expect(imageProcessor.formatFileSize(1024)).toBe('1 KB')
      expect(imageProcessor.formatFileSize(1048576)).toBe('1 MB')
      expect(imageProcessor.formatFileSize(1073741824)).toBe('1 GB')
      expect(imageProcessor.formatFileSize(1536)).toBe('1.5 KB')
    })

    it('应该验证图片格式', () => {
      expect(imageProcessor.isValidImageFormat('test.jpg')).toBe(true)
      expect(imageProcessor.isValidImageFormat('test.png')).toBe(true)
      expect(imageProcessor.isValidImageFormat('test.gif')).toBe(true)
      expect(imageProcessor.isValidImageFormat('test.webp')).toBe(true)
      expect(imageProcessor.isValidImageFormat('test.txt')).toBe(false)
      expect(imageProcessor.isValidImageFormat('test.doc')).toBe(false)
    })
  })

  describe('UrlParser', () => {
    it('应该正确初始化', () => {
      expect(urlParser).toBeDefined()
      expect(typeof urlParser.isValidUrl).toBe('function')
      expect(typeof urlParser.isImageUrl).toBe('function')
      expect(typeof urlParser.extractUrls).toBe('function')
      expect(typeof urlParser.cleanUrl).toBe('function')
    })

    it('应该验证URL格式', () => {
      expect(urlParser.isValidUrl('https://example.com')).toBe(true)
      expect(urlParser.isValidUrl('http://example.com')).toBe(true)
      expect(urlParser.isValidUrl('ftp://example.com')).toBe(true)
      expect(urlParser.isValidUrl('invalid-url')).toBe(false)
      expect(urlParser.isValidUrl('')).toBe(false)
    })

    it('应该识别图片URL', () => {
      expect(urlParser.isImageUrl('https://example.com/image.jpg')).toBe(true)
      expect(urlParser.isImageUrl('https://example.com/photo.png')).toBe(true)
      expect(urlParser.isImageUrl('https://cdn.example.com/pic.gif')).toBe(true)
      expect(urlParser.isImageUrl('https://img.example.com/test.webp')).toBe(true)
      expect(urlParser.isImageUrl('https://example.com/document.pdf')).toBe(false)
      expect(urlParser.isImageUrl('https://example.com/page.html')).toBe(false)
    })

    it('应该提取URL', () => {
      const text = '这里有一些链接 https://example.com/image.jpg 和 http://test.com/photo.png'
      const urls = urlParser.extractUrls(text)
      expect(urls).toHaveLength(2)
      expect(urls[0]).toBe('https://example.com/image.jpg')
      expect(urls[1]).toBe('http://test.com/photo.png')
    })

    it('应该提取图片URL', () => {
      const text = '链接: https://example.com/image.jpg https://example.com/page.html http://test.com/photo.png'
      const imageUrls = urlParser.extractImageUrls(text)
      expect(imageUrls).toHaveLength(2)
      expect(imageUrls).toContain('https://example.com/image.jpg')
      expect(imageUrls).toContain('http://test.com/photo.png')
    })

    it('应该清理URL', () => {
      const dirtyUrl = 'https://example.com/image.jpg?utm_source=test&utm_medium=email&other=keep'
      const cleanUrl = urlParser.cleanUrl(dirtyUrl)
      expect(cleanUrl).not.toContain('utm_source')
      expect(cleanUrl).not.toContain('utm_medium')
      expect(cleanUrl).toContain('other=keep')
    })

    it('应该获取域名', () => {
      expect(urlParser.getDomain('https://example.com/path')).toBe('example.com')
      expect(urlParser.getDomain('http://subdomain.example.com')).toBe('subdomain.example.com')
      expect(urlParser.getDomain('invalid-url')).toBe('')
    })
  })

  describe('集成测试', () => {
    it('所有模块应该正确导出', () => {
      expect(watermarkRemover).toBeDefined()
      expect(imageProcessor).toBeDefined()
      expect(urlParser).toBeDefined()
    })

    it('模块之间应该能够协同工作', () => {
      // 测试URL解析 -> 图片处理 -> 去水印的流程
      const testUrl = 'https://example.com/image.jpg'
      
      // 1. URL验证
      expect(urlParser.isValidUrl(testUrl)).toBe(true)
      expect(urlParser.isImageUrl(testUrl)).toBe(true)
      
      // 2. 文件格式验证
      expect(imageProcessor.isValidImageFormat('image.jpg')).toBe(true)
      
      // 3. 去水印功能存在
      expect(typeof watermarkRemover.removeWatermark).toBe('function')
    })
  })
})