const app = getApp();

Component({
	properties: {
		title: {
			type: String,
			value: ''
		},
		showList: {
			type: Array,
			value: () => []
		},
		moduleKey: {
			type: String,
			value: ''
		}
	},
	data: {
	},
	lifetimes: {
		attached() {
		}
	},
	observers: {
	},
	methods: {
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
	},
});