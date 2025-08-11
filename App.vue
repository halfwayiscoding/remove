<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
	/*每个页面公共css */
	page {
		background-color: #f8f8f8;
	}
	
	.container {
		padding: 20rpx;
	}
	
	.btn-primary {
		background-color: #007AFF;
		color: white;
		border-radius: 10rpx;
		padding: 20rpx 40rpx;
		border: none;
		font-size: 32rpx;
	}
	
	.btn-primary:active {
		background-color: #0056CC;
	}
	
	.card {
		background-color: white;
		border-radius: 20rpx;
		padding: 30rpx;
		margin: 20rpx 0;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	}
	
	.text-center {
		text-align: center;
	}
	
	.text-gray {
		color: #666;
	}
	
	.mb-20 {
		margin-bottom: 20rpx;
	}
	
	.mt-20 {
		margin-top: 20rpx;
	}
</style>