// 积分
Page({
  data: {
    totalPoints: 0,
    pointsHistory: []
  },

  onLoad: function () {
    this.loadPointsData();
  },

  onShow: function () {
    this.loadPointsData(); // Reload data when returning to the page
  },

  loadPointsData: function () {
    const totalPoints = wx.getStorageSync('totalPoints') || 0;
    const pointsHistory = wx.getStorageSync('pointsHistory') || [];

    this.setData({
      totalPoints: totalPoints,
      pointsHistory: pointsHistory.reverse() // Display most recent first
    });
  }
});