const myRequest = require('../../api/index.js');

Page({
	data: {
		searchHistory: [],
		searchResults: [], // 新增：搜索结果
		hotData: [
			{ title: "宝宝巴士", icon: "icon-jiantouUp", color: "text-orange" },
			{ title: "孟鹤堂", icon: "icon-jiantouUp", color: "text-red" },
			{ title: "三体", icon: "icon-jiantouDown", color: "text-green" },
			{ title: "龙王殿", icon: "icon-jiantouUp", color: "text-red" },
			{ title: "儿童恐龙故事", icon: "icon-jiantouDown", color: "text-red" },
			{ title: "儿童版三国演义", icon: "icon-jiantouUp", color: "text-red" },
		]
	},
	onShow() {
		this.loadSearchHistory();
	},
	// 加载搜索历史
	loadSearchHistory() {
		const searchHistory = wx.getStorageSync('search_history') || [];
		this.setData({
			searchHistory: searchHistory
		});
	},
	// 保存搜索历史
	saveSearchHistory(keyword) {
		let searchHistory = wx.getStorageSync('search_history') || [];
		// 避免重复添加
		searchHistory = searchHistory.filter(item => item !== keyword);
		searchHistory.unshift(keyword);
		// 最多保存10条历史记录
		if (searchHistory.length > 10) {
			searchHistory = searchHistory.slice(0, 10);
		}
		wx.setStorageSync('search_history', searchHistory);
		this.setData({
			searchHistory: searchHistory
		});
	},
	/**
	 * 搜索事件
	 * @param {Object} e 
	 */
	search(e){
		const keyword = e.detail.value;
		if (keyword) {
			this.saveSearchHistory(keyword);
			myRequest.searchAlbums(keyword).then(res => {
				const albums = res.data.albums.map(album => {
					return {
						...album,
						cover: album.cover,
						playCount: album.playCount >= 10000 ? (album.playCount / 10000).toFixed(1) + '万' : album.playCount
					};
				});
				this.setData({
					searchResults: albums
				});
			}).catch(err => {
				console.error('搜索失败:', err);
				this.setData({
					searchResults: []
				});
			});
		}
	},
	/**
	 * 取消搜索事件
	 */
	cancelSearch(){
		wx.navigateBack({
			delta: 1,
		})
	},
	/**
	 * 清空历史记录
	 */
	clearHistory(){
		wx.removeStorageSync('search_history');
		this.setData({
			searchHistory: []
		});
	},
	// 跳转到详情页
	gotoDetails(e) {
		const id = e.currentTarget.dataset.id;
		wx.navigateTo({
			url: `/pages/details/details?id=${id}`,
		})
	}
})