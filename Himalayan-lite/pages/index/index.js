//index.js
//获取应用实例
const app = getApp()
const myRequest = require('../../api/index.js');
const { formatNumber } = require('../../utils/util.js');
Page({
	/**
	 * 页面的初始数据
	 */
	data: {
		imgList: [
			'http://localhost:5000/image/swiper/ad1.jpg',
			'http://localhost:5000/image/swiper/ad2.jpg',
			'http://localhost:5000/image/swiper/ad3.jpg',
			'http://localhost:5000/image/swiper/ad4.jpg',
			'http://localhost:5000/image/swiper/ad5.jpg',
			'http://localhost:5000/image/swiper/ad6.jpg',
			'http://localhost:5000/image/swiper/ad7.jpg'
		],
		navList: [{
			icon: 'http://localhost:5000/image/nav-icon/diantai.png',
			events: 'goToBangDan',
			text: '榜单'
		},
		{
			icon: 'http://localhost:5000/image/nav-icon/diantai.png',
			events: 'goToBangDan',
			text: '听小说'
		},
		{
			icon: 'http://localhost:5000/image/nav-icon/diantai.png',
			events: 'goToBangDan',
			text: '情感电台'
		},
		{
			icon: 'http://localhost:5000/image/nav-icon/diantai.png',
			events: 'goToBangDan',
			text: '听知识'
		},

		],
		swiperCurrent: 0,
	},

	onLoad: function (options) {
        const that = this;

        // 并行请求两个API
        Promise.all([
            myRequest.getData(),
            myRequest.getIndexTabModule()
        ]).then(results => {
            const dataRes = results[0];
            const navRes = results[1];

            // 处理 getData 的结果
            const apiOuterData = dataRes.data;
            const apiContent = apiOuterData ? apiOuterData.data : null;
            let moduleRankDatas = [];
            if (apiContent && apiContent.moduleContent && Array.isArray(apiContent.moduleContent.moduleRankDatas)) {
                moduleRankDatas = apiContent.moduleContent.moduleRankDatas;
            } else if (apiContent && Array.isArray(apiContent)) {
                moduleRankDatas = apiContent;
            } else {
                console.error("API response for index/queryIndexTabContent is not in expected format:", apiOuterData);
            }
            const formattedModuleRankDatas = moduleRankDatas.map(module => {
                const formattedRankModuleInfoList = module.rankingContentInfoList.rankModuleInfoList.map(item => ({
                    ...item,
                    statCountInfo: {
                        ...item.statCountInfo,
                        playCount: formatNumber(item.statCountInfo.playCount)
                    }
                }));
                return {
                    ...module,
                    rankingContentInfoList: {
                        ...module.rankingContentInfoList,
                        rankModuleInfoList: formattedRankModuleInfoList
                    }
                };
            });

            // 处理 getIndexTabModule 的结果
            const navListData = navRes.data?.data; // Corrected: Direct access to navRes.data.data
            let newNavList = [];
            if (Array.isArray(navListData)) {
                newNavList = navListData.slice(0, 4).map(item => ({
                    icon: 'http://localhost:5000/image/nav-icon/diantai.png',
                    events: 'goToCategoryList',
                    text: item.moduleName,
                    moduleKey: item.moduleKey
                }));
            }

            that.setData({
                showitem: true,
                guess: formattedModuleRankDatas[0]?.rankingContentInfoList.rankModuleInfoList.slice(0, 3),
                // 听小说频道数据
                xiaoshuocontent: formattedModuleRankDatas[0].rankingContentInfoList.rankModuleInfoList,
                // 相声频道数据
                xiangshengcontent: formattedModuleRankDatas[1].rankingContentInfoList.rankModuleInfoList,
                // 脱口秀频道数据
                tuokocontent: formattedModuleRankDatas[4].rankingContentInfoList.rankModuleInfoList,
                navList: newNavList // Update navList with API data
            });
        }).catch(err => {
            console.error('Error fetching initial data:', err);
            that.setData({
                showitem: false
            });
        });
    },

    goToCategoryList: function (e) {
        const { moduleKey, text } = e.currentTarget.dataset;
        wx.navigateTo({
            url: `/pages/list/list?moduleKey=${moduleKey}&title=${text}`,
        });
    },

    onShow: function () {
    },
	swiperChange: function (e) {
		this.setData({
			swiperCurrent: e.detail.current
		})
	},
  // 普通跳转到榜单页
	goToBangDan: function () {
		wx.navigateTo({
			url: '/pages/index/bangdan/bangdan',
		})
	},
  // 携带 ID 跳转,通过 dataset 获取点击的音频 ID，传递给详情页
	gotoDetails(e) {
		const id = e.currentTarget.dataset.id;
		wx.navigateTo({
			// 页面传参
			url: `/pages/details/details?id=${id}`,
		})
	},
	goToList(e) {
		const { moduleKey, title } = e.currentTarget.dataset;
		wx.navigateTo({
			url: `/pages/list/list?moduleKey=${moduleKey}&title=${title}`
		})
	}
})