let myRequest = require('../../../api/index.js');
let { formatNumber } = require('../../../utils/util.js');
// 定义一个全局变量保存从接口获取到的数据，以免重复请求接口
let resut;
Page({

	/**
	 * 页面的初始数据
	 */
	data: {
		showCover: false,
		currentTab: 0,
		navTitle: [
					{ title: '经典必听' },
					{ title: '优质专辑' },
					{ title: '有声小说' },
					{ title: '儿童教育' },
					{ title: '人文历史' },
					{ title: '最潮外语' },
					{ title: '商业财经' },
					{ title: '热门新闻' }
				],
				scrollHeight: 0 // 新增滚动区域高度
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
  onLoad: function (options) {
                let that = this;

                // 获取窗口信息
                const res = wx.getWindowInfo();
                let windowHeight = res.windowHeight;
                let rpxRatio = 750 / res.windowWidth;
                let scrollHeight = windowHeight * rpxRatio - 80; // 减去顶部导航栏高度 80rpx
                that.setData({
                  scrollHeight: scrollHeight
                });

                myRequest.getData().then(res => {
      resut = res;
      console.log('Bangdan API Response resut:', resut); // 添加调试日志
      if (res.data && res.data.data && res.data.data.moduleContent && res.data.data.moduleContent.moduleRankDatas && res.data.data.moduleContent.moduleRankDatas.length > 0) {
        const rawList = res.data.data.moduleContent.moduleRankDatas[0].rankingContentInfoList.rankModuleInfoList;
                    const formattedList = rawList.map(item => {

                      return {
                        ...item,
                        albumInfo: {
                          ...item.albumInfo,
                          cover: item.albumInfo.cover ? 'https://imagev2.xmcdn.com/' + item.albumInfo.cover : ''
                        },
                        statCountInfo: {
                          ...item.statCountInfo,
                          playCount: formatNumber(item.statCountInfo.playCount)
                        }
                      };
   });

                    that.setData({
                      list: formattedList
        });
      } else {
        console.error('API response structure for bangdan page is unexpected or empty.');
        that.setData({ list: [] }); // Fallback to empty array
      }
    }).catch(err => {
      console.error('Failed to get bangdan data:', err);
      that.setData({ list: [] }); // Fallback to empty array on error
    });
  },
	handleClick(e) {
    let currentTab = e.currentTarget.dataset.index;
    // 实现每一个tabbar切换对应内容的原理，根据每一个tabbar的index对应数组中的数据
    if (resut && resut.data && resut.data.data && resut.data.data.moduleContent && resut.data.data.moduleContent.moduleRankDatas && resut.data.data.moduleContent.moduleRankDatas.length > currentTab) {
      const rawList = resut.data.data.moduleContent.moduleRankDatas[currentTab].rankingContentInfoList.rankModuleInfoList;
        const formattedList = rawList.map(item => {

          return {
            ...item,
            albumInfo: {
              ...item.albumInfo,
              cover: item.albumInfo.cover ? 'https://imagev2.xmcdn.com/' + item.albumInfo.cover : ''
            },
            statCountInfo: {
              ...item.statCountInfo,
              playCount: formatNumber(item.statCountInfo.playCount)
            }
          };
          });

          this.setData({
            currentTab,
            list: formattedList
      });
    } else {
      console.error('API response structure for bangdan page is unexpected or currentTab out of bounds.');
      this.setData({ currentTab, list: [] }); // Fallback to empty array
    }
  },

  preventTouchMove: function () {},

  pullDown: function () {
		let that = this;
		that.setData({
			showCover: true
		})
	},
	closeCover: function () {
		let that = this;
		that.setData({
			showCover: false
		})
	},
	coverCheck: function (e) {
    let currentTab = e.currentTarget.dataset.index;
    // 实现每一个tabbar切换对应内容的原理，根据每一个tabbar的index对应数组中的数据
    if (resut && resut.data && resut.data.data && resut.data.data.moduleContent && resut.data.data.moduleContent.moduleRankDatas && resut.data.data.moduleContent.moduleRankDatas.length > currentTab) {
      const rawList = resut.data.data.moduleContent.moduleRankDatas[currentTab].rankingContentInfoList.rankModuleInfoList;
        const formattedList = rawList.map(item => {

          return {
            ...item,
            albumInfo: {
              ...item.albumInfo,
              cover: item.albumInfo.cover ? 'https://imagev2.xmcdn.com/' + item.albumInfo.cover : ''
            },
            statCountInfo: {
              ...item.statCountInfo,
              playCount: formatNumber(item.statCountInfo.playCount)
            }
          };
          });

          this.setData({
            currentTab,
            list: formattedList
      });
    } else {
      console.error('API response structure for bangdan page is unexpected or currentTab out of bounds in coverCheck.');
      this.setData({ currentTab, list: [] }); // Fallback to empty array
    }
    this.closeCover()
  }
})