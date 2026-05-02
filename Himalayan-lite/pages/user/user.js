const app = getApp()
let userInfo = app.globalData.userInfo;
Page({
	data: {
		timeout: [
			{ text: "不开启" },
			{ text: "播放当前声音关闭" },
			{ text: "播放2首声音关闭" },
			{ text: "播放3首声音关闭" },
			{ text: "播放4首声音关闭" },
			{ text: "10分钟后" },
			{ text: "20分钟后" },
			{ text: "30分钟后" },
				],
				hasSigned: false, // 是否已签到
				signText: '签到', // 签到按钮文本
		activeIndex: 0,
		login: false,
		avatarUrl: "",
		nickName: "",
	},

	onLoad() {
		const that = this;
		//获得设备信息
		const res = wx.getWindowInfo();
			that.setData({
				phoneHeight: res.windowHeight,
			});
	},
  // 检查 login 状态。若未登录，尝试从 wx.getStorage 读取 userinfo  
	onShow() {
    const that = this
    if (!that.login) {
      wx.getStorage({
				key: 'userinfo',
				success(res) {
					if (res.data) {
						const userinfo = JSON.parse(res.data)
						that.setData({
							login: true,
							avatarUrl: userinfo.avatarUrl,
							nickName: userinfo.nickName
						})
					}
				}
			})
    }
    that.checkSignStatus(); // 检查签到状态
  },
  // 处理微信登录，获取用户的头像和昵称信息
  bindGetUserInfo() {
    const that = this;
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (profileRes) => {
        console.log('wx.getUserProfile success:', profileRes);

        // 获取登录凭证 code
        wx.login({
          success: (loginRes) => {
            console.log('wx.login success:', loginRes);
            // 获取临时凭证
            const code = loginRes.code;
            const userInfo = profileRes.userInfo;

            // 在这里可以将 code 和 userInfo 发送给后端服务器进行登录/注册
            console.log('发送给后端的数据：', { code, userInfo });

            // 存储用户信息到本地缓存
            wx.setStorage({
              key: "userinfo",
              data: JSON.stringify(userInfo)
            });

            // 更新页面数据，显示用户头像和昵称
            that.setData({
              login: true,
              avatarUrl: userInfo.avatarUrl,
              nickName: userInfo.nickName
            });

            wx.showToast({
              title: '登录成功',
              icon: 'success'
            });
          },
          fail: (loginErr) => {
            console.error('wx.login failed:', loginErr);
            wx.showToast({
              title: '登录失败，请重试',
              icon: 'none'
            });
          }
        });
      },
      fail: (profileErr) => {
        console.error('wx.getUserProfile failed:', profileErr);
        wx.showToast({
          title: '您拒绝了授权，无法登录',
          icon: 'none'
        });
      }
    });
  },
	phoneLogin() {
		wx.navigateTo({
			url: './phoneLogin/phoneLogin',
		});
	},
	gotoLogin() {
		wx.navigateTo({
			url: './phoneLogin/phoneLogin',
		});
	},
	openSwitch() {
		const that = this;
		that.setData({
			show: true
		})
	},
	close() {
		const that = this;
		that.setData({
			show: false
		})
	},
	chooseTimeOut(e) {
		const that = this;
		that.setData({
			activeIndex: e.currentTarget.dataset.activeindex
		})
	},

	// 检查签到状态
	checkSignStatus() {
		const today = new Date().toDateString(); // 获取今日日期字符串
		const lastSignDate = wx.getStorageSync('lastSignDate'); // 获取上次签到日期
		const hasSigned = (today === lastSignDate); // 判断今天是否已签到
		this.setData({
			hasSigned: hasSigned,
			signText: hasSigned ? '已签到' : '签到'
		});
	},

	// 处理签到
	handleSign() {
		if (this.data.hasSigned) {
			wx.showToast({
				title: '今日已签到',
				icon: 'none'
			});
			return;
		}

		// 执行签到操作
		const today = new Date().toDateString();
		wx.setStorageSync('lastSignDate', today); // 存储本次签到日期

		// 更新积分
		let totalPoints = wx.getStorageSync('totalPoints') || 0;
		totalPoints += 10; // 每次签到增加10积分
		wx.setStorageSync('totalPoints', totalPoints);

    // 记录积分明细
    let pointsHistory = wx.getStorageSync('pointsHistory') || [];
    pointsHistory.push({
      description: '每日签到',
      amount: 10,
      type: 'add',
      date: new Date().toLocaleString()
    });
    wx.setStorageSync('pointsHistory', pointsHistory);

		this.setData({
			hasSigned: true,
			signText: '已签到'
		});

		wx.showToast({
			title: '签到成功! 获得10积分',
			icon: 'success'
		});
	},

	// 跳转到积分页面
	goToPointsPage() {
		wx.navigateTo({
			url: '/pages/points/points'
		});
	},
})