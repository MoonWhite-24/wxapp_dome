  const myRequest = require('../../api/index.js');
  const app = getApp();

  Page({

    /**
     * 页面的初始数据
     */
    data: {
      activeIndex: 0,
      VerticalNavTop: 0,
      TabCur: 0,
      ificationTitle: [],     // 分类标题数组
      ificationContent: [],   // 分类内容数组
      phoneHeight: 0,
    },

    onLoad() {
      
      const that = this;
      const res = wx.getWindowInfo();
      const height = (res.windowHeight * 2);
      that.setData({
        phoneHeight: height,
      });
      // 通过 API 获取分类数据后设置到页面
      myRequest.getAllCategories().then(res => {
        const categories = res.data.data;
        const ificationTitle = categories.map(item => ({ title: item.category.displayName }));
        const ificationContent = categories.map(item => {
          return { id: item.category.id, title: item.category.displayName, subCategories: item.category.subCategories };
        });

        this.setData({
          ificationTitle: ificationTitle,
          ificationContent: ificationContent,
        });
      }).catch(err => {
        console.error('Failed to load categories:', err);
      });
    },

    onShow() {
    },

    //随着滚动动态设置左侧边栏的选中态
    showActive(e) {
      const index = parseInt(e.detail.scrollTop / 116);
      this.setData({
        activeIndex: index
      })
    },
    // 侧边栏的点击事件
    change(e) {
      const { index, id } = e.currentTarget.dataset
      this.setData({
        VerticalNavTop: (index - 1) * 50,
        activeIndex: index,
        TabCur: id,
      })
    },

    // 跳转到分类详情列表页
goToCategoryList(e) {
  const { title, id } = e.currentTarget.dataset;
  wx.navigateTo({
    url: `/pages/list/list?title=${title}&categoryId=${id}`
  });
}
    // goToCategoryList(e) {
    //   const { title, id } = e.currentTarget.dataset;
    //   wx.navigateTo({
    //     url: `/pages/list/list?title=${title}&id=${id}`,
    //   });
    // },
  })