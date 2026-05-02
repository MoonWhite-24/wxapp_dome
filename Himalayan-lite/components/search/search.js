const app = getApp();

Component({
	properties: {
		disabled: {
			type: Boolean,
			value: true
		},
		isShow: {
			type: Boolean,
			value: false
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
		goToSearch() {
			wx.navigateTo({
				url: '/pages/search/search',
			})
		}
	}
});