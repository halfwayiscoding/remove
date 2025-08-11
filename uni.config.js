// uni-app 配置文件
module.exports = {
  // 编译器版本
  compilerVersion: 3,
  
  // 平台配置
  platforms: {
    // 微信小程序配置
    'mp-weixin': {
      // 小程序特定配置
      setting: {
        urlCheck: false,
        es6: true,
        enhance: true,
        postcss: true,
        minified: true,
        newFeature: false,
        coverView: true,
        nodeModules: false,
        autoAudits: false,
        showShadowRootLog: false,
        scopeDataCheck: false,
        uglifyFileName: false,
        checkInvalidKey: true,
        checkSiteMap: true,
        uploadWithSourceMap: true,
        compileHotReLoad: false,
        lazyloadPlaceholderEnable: false,
        useMultiFrameRuntime: true,
        useApiHook: true,
        useApiHostProcess: true,
        enableEngineNative: false,
        useIsolateContext: true,
        userConfirmedBundleSwitch: false,
        packNpmManually: false,
        packNpmRelationList: [],
        minifyWXSS: true,
        disableUseStrict: false,
        minifyWXML: true,
        showES6CompileOption: false,
        useCompilerPlugins: false
      }
    },
    
    // H5 配置
    'h5': {
      router: {
        mode: 'hash'
      },
      devServer: {
        port: 8080,
        host: '0.0.0.0'
      }
    },
    
    // APP 配置
    'app': {
      modules: {},
      distribute: {
        android: {
          permissions: [
            '<uses-permission android:name="android.permission.CAMERA" />',
            '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />',
            '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />'
          ]
        },
        ios: {}
      }
    }
  },
  
  // 全局样式
  globalStyle: {
    navigationBarTextStyle: 'white',
    navigationBarTitleText: '去水印助手',
    navigationBarBackgroundColor: '#007AFF',
    backgroundColor: '#f8f8f8'
  },
  
  // 条件编译
  define: {
    'process.env.NODE_ENV': process.env.NODE_ENV || 'development'
  }
}