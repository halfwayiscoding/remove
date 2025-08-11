// 测试环境设置文件
import { vi } from 'vitest'

// 模拟 Canvas API
global.HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  drawImage: vi.fn(),
  getImageData: vi.fn(() => ({
    data: new Uint8ClampedArray(4),
    width: 1,
    height: 1
  })),
  putImageData: vi.fn(),
  createImageData: vi.fn(() => ({
    data: new Uint8ClampedArray(4),
    width: 1,
    height: 1
  })),
  canvas: {
    width: 100,
    height: 100,
    toDataURL: vi.fn(() => 'data:image/png;base64,test')
  }
}))

// 模拟 Image 对象
global.Image = class {
  constructor() {
    this.onload = null
    this.onerror = null
    this.width = 100
    this.height = 100
  }
  
  set src(value) {
    this._src = value
    setTimeout(() => {
      if (this.onload) this.onload()
    }, 0)
  }
  
  get src() {
    return this._src
  }
}

// 模拟 FileReader
global.FileReader = class {
  constructor() {
    this.onload = null
    this.onerror = null
    this.result = null
  }
  
  readAsDataURL(file) {
    setTimeout(() => {
      this.result = 'data:image/png;base64,test'
      if (this.onload) this.onload({ target: this })
    }, 0)
  }
}

// 模拟 fetch
global.fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    blob: () => Promise.resolve(new Blob(['test'], { type: 'image/png' })),
    headers: {
      get: (name) => name === 'content-type' ? 'image/png' : null
    }
  })
)

// 模拟 URL.createObjectURL
global.URL.createObjectURL = vi.fn(() => 'blob:test-url')
global.URL.revokeObjectURL = vi.fn()

// 模拟 localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}
global.localStorage = localStorageMock

// 模拟 console 方法以避免测试输出污染
global.console = {
  ...console,
  log: vi.fn(),
  warn: vi.fn(),
  error: vi.fn()
}