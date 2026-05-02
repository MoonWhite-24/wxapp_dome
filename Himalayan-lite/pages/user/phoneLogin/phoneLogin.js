const app = getApp();
Page({
  data: {
    height: 400,
    phone: '',
    code: '',
  },

  onLoad(options) {
    //获取设备信息
    const that = this;
    wx.getSystemInfo({
      success(res) {
        that.setData({
          height: res.screenHeight
        })
      }
    })
  },

  inputPhone(e) {
    this.setData({
      phone: e.detail.value
    });
  },

  inputCode(e) {
    this.setData({
      code: e.detail.value
    });
  },

  login() {
    const { phone, code } = this.data;

    if (!phone || phone.length !== 11) {
      wx.showToast({
        title: '请输入11位手机号',
        icon: 'none'
      });
      return;
    }

    if (!code || code.length !== 4) {
      wx.showToast({
        title: '请输入4位验证码',
        icon: 'none'
      });
      return;
    }

    // 模拟登录成功
    console.log(`手机号: ${phone}, 验证码: ${code}`);

    // 模拟存储用户信息
    wx.setStorage({
      key: "userinfo",
      data: JSON.stringify({
        nickName: `用户${phone.substring(7)}`,
        avatarUrl: '../../image/tabbar/user-selectIcon.png' // 模拟一个头像
      })
    });

    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500,
      success: () => {
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          });
        }, 1500);
      }
    });
  },
})