const myRequest = require('../../api/index.js');
const { formatNumber } = require('../../utils/util.js');

Page({
  data: {
    list: [],
    title: ''
  },

  onLoad(options) {
    const { moduleKey, title, categoryId } = options;
    wx.setNavigationBarTitle({ title: title || '列表' });
    this.setData({ title });

    if (moduleKey) {
      this.loadByModuleKey(moduleKey);
    } else if (categoryId) {
      this.loadByCategoryId(title, categoryId);
    } else {
      console.error('Missing required parameter: moduleKey or categoryId');
    }
  },

  // 根据模块 key 获取内容（如“有声小说”频道）
  loadByModuleKey(moduleKey) {
    myRequest.getCategoryFeed(moduleKey).then(res => {
      let list = res.data.data.materials?.map(item => item.data).map(item => {
        return {
          ...item,
          albumInfo: {
            ...item.albumInfo,
            playCount: formatNumber(item.statCountInfo.playCount)
          }
        };
      }) || [];
      this.setData({ list });
    }).catch(err => {
      console.error('Failed to get category feed:', err);
      this.setData({ list: [] });
    });
  },

  // 根据分类名称搜索专辑（模拟分类列表）
  loadByCategoryId(title, categoryId) {
    console.log('调用搜索接口，关键词：', title);
    myRequest.searchAlbums(title).then(res => {
      console.log('搜索接口返回完整数据：', res.data);
      const albums = res.data.albums || [];
      const list = albums.map(album => ({
        albumId: album.id,
        albumInfo: {
          title: album.title,
          shortIntro: album.intro || '',
          cover: album.cover || 'http://localhost:5000/image/logo.png',
          playCount: formatNumber(album.playCount || 0)
        },
        statCountInfo: { trackCount: album.trackCount || 0 }
      }));
      this.setData({ list });
    }).catch(err => {
      console.error('搜索接口请求失败：', err);
      this.setData({ list: [] });
    });
  },

  gotoDetails(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({
      url: `/pages/details/details?id=${id}`,
    });
  }
});