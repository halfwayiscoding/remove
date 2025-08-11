<template>
  <div v-if="visible" class="disclaimer-overlay">
    <div class="disclaimer-modal" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">⚖️ 使用须知</h3>
      </div>
      
      <div class="modal-content">
        <div class="disclaimer-section">
          <h4>📋 免责声明</h4>
          <ul class="disclaimer-list">
            <li>本工具仅供<strong>学习和研究</strong>使用</li>
            <li>用户需确保拥有图片的<strong>合法使用权</strong></li>
            <li>禁止用于<strong>侵犯他人版权</strong>的行为</li>
            <li>使用本工具产生的<strong>法律后果由用户自行承担</strong></li>
          </ul>
        </div>
        
        <div class="disclaimer-section">
          <h4>🔒 隐私保护</h4>
          <ul class="disclaimer-list">
            <li>所有图片处理均在<strong>本地完成</strong></li>
            <li>不会上传或存储您的图片</li>
            <li>不会收集任何个人信息</li>
          </ul>
        </div>
        
        <div class="disclaimer-section">
          <h4>⚡ 技术说明</h4>
          <ul class="disclaimer-list">
            <li>使用开源图像处理算法</li>
            <li>处理效果因图片而异</li>
            <li>建议在处理前备份原图</li>
          </ul>
        </div>
      </div>
      
      <div class="modal-footer">
        <label class="checkbox-container">
          <input 
            type="checkbox" 
            v-model="dontShowAgain"
            class="checkbox"
          >
          <span class="checkmark"></span>
          不再显示此提示
        </label>
        
        <div class="button-group">
          <button 
            class="btn-agree" 
            @click="agreeAndContinue"
            :disabled="!agreed"
          >
            同意并继续使用
          </button>
        </div>
      </div>
      
      <div class="agreement-section">
        <label class="agreement-container">
          <input 
            type="checkbox" 
            v-model="agreed"
            class="checkbox"
          >
          <span class="checkmark"></span>
          我已阅读并同意上述条款
        </label>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DisclaimerModal',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      agreed: false,
      dontShowAgain: false
    }
  },
  methods: {
    closeModal() {
      this.$emit('close')
    },
    
    agreeAndContinue() {
      if (!this.agreed) return
      
      if (this.dontShowAgain) {
        localStorage.setItem('watermark_disclaimer_agreed', 'true')
      }
      
      this.$emit('agree')
      this.closeModal()
    }
  },
  
  mounted() {
    // 检查是否已经同意过
    const hasAgreed = localStorage.getItem('watermark_disclaimer_agreed')
    if (hasAgreed === 'true') {
      this.$emit('agree')
    }
  }
}
</script>

<style scoped>
.disclaimer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
}

.disclaimer-modal {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.modal-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: white;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-content {
  padding: 24px;
  max-height: 400px;
  overflow-y: auto;
}

.disclaimer-section {
  margin-bottom: 24px;
}

.disclaimer-section h4 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.disclaimer-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.disclaimer-list li {
  padding: 8px 0;
  color: #555;
  line-height: 1.5;
  position: relative;
  padding-left: 20px;
}

.disclaimer-list li::before {
  content: "•";
  color: #667eea;
  font-weight: bold;
  position: absolute;
  left: 0;
}

.disclaimer-list li strong {
  color: #333;
  font-weight: 600;
}

.agreement-section {
  padding: 16px 24px;
  border-top: 1px solid #eee;
  background: #f8f9fa;
}

.modal-footer {
  padding: 20px 24px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.checkbox-container,
.agreement-container {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.checkbox {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  border: 2px solid #ddd;
  border-radius: 4px;
  position: relative;
  transition: all 0.2s;
}

.checkbox:checked + .checkmark {
  background: #667eea;
  border-color: #667eea;
}

.checkbox:checked + .checkmark::after {
  content: "✓";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.button-group {
  display: flex;
  gap: 12px;
}

.btn-cancel,
.btn-agree {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-agree {
  background: #667eea;
  color: white;
  min-width: 120px;
}

.btn-agree:hover:not(:disabled) {
  background: #5a6fd8;
}

.btn-agree:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .disclaimer-modal {
    width: 95%;
    margin: 10px;
    max-height: 95vh;
  }
  
  .modal-header {
    padding: 16px 20px;
  }
  
  .modal-title {
    font-size: 1.2rem;
  }
  
  .modal-content {
    padding: 20px;
    max-height: 50vh;
  }
  
  .disclaimer-section h4 {
    font-size: 1rem;
  }
  
  .disclaimer-list li {
    font-size: 14px;
    padding: 6px 0;
  }
  
  .modal-footer {
    flex-direction: column;
    gap: 12px;
    padding: 16px 20px;
  }
  
  .agreement-section {
    padding: 12px 20px;
  }
  
  .button-group {
    width: 100%;
  }
  
  .btn-agree {
    width: 100%;
    padding: 12px 20px;
    font-size: 16px;
  }
  
  .checkbox-container,
  .agreement-container {
    font-size: 14px;
  }
}
</style>