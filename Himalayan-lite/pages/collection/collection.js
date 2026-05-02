
Page({
  data: {
    currentIndex:0,
    height:0,
    login: false,
    favoritesList: [], // 新增收藏列表数据
    content: [
      {text: "我的收藏"},
      {text: "我的已购"},
      {text: "收听历史"},
      {text: "我的礼包"}
    ]
  },
  onLoad() {
    const that = this;

    const res = wx.getWindowInfo();
    that.setData({
      height :res.windowHeight
    });
  },
  onShow() {
    const that = this

    // 检查登录状态
    wx.getStorage({
      key: 'userinfo',
      success(res){
        that.setData({
          login: res.data ? true : false,
        })
        if (res.data) {
          that.getFavoritesList(); // 登录后获取收藏列表
        }
      },
      fail() {
        that.setData({
          login: false
        })
      }
    })
  },
  // 获取收藏列表
  getFavoritesList() {
    const favorites = wx.getStorageSync('album_favorites') || [];
    this.setData({
      favoritesList: favorites
    });
  },
  // 移除收藏
  removeFavorite(e) {
    const albumId = e.currentTarget.dataset.id;
    let favorites = wx.getStorageSync('album_favorites') || [];
    favorites = favorites.filter(item => item.id !== albumId);
    wx.setStorageSync('album_favorites', favorites);
    this.getFavoritesList(); // 更新显示
    wx.showToast({
      title: '取消收藏',
      icon: 'none'
    });
  },
  // 点击获取头像和昵称
  bindGetUserInfo(e) {
    const that = this;
		wx.getUserInfo({
			success: function (res) {
				wx.setStorage({
					key: "userinfo",
					data: JSON.stringify(res.userInfo)
				})
				that.setData({
					login: true
				})
			}
		})
  },
  checkItem(e) {
    const that = this;
    if (this.data.currentIndex === e.target.dataset.current) {
      return false;
    } else {
      that.setData({
        currentIndex: e.target.dataset.index
      })
    }
  },
  // 滑动切换tab
  changeTab(e) {
    const that = this;
    that.setData({
      currentIndex:e.detail.current
    })
  },
  // 跳转到详情页
  gotoDetails(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/details/details?id=${id}`,
    })
  }
})