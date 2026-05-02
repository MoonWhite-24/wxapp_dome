const { request } = require('../utils/request');

function getData() {
  return request({
    method: 'GET',
    url: 'index/queryIndexTabContent'
  })
}

function getAlbumDetails(id) {
  return request({
    method: 'GET',
    url: `album/queryAlbumPage/${id}`
  })
}

function getCategoryFeed(moduleKey) {
  return request({
    method: 'GET',
    url: `index/queryCategoryFeed?moduleKey=${moduleKey}`
  })
}

function getAlbumTracks(albumId, page = 1, pageSize = 10, asc = false, countKeys = 'play,comment') {
  // 暂时使用模拟数据，因为真实 API 返回 500 错误
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        data: {
          tracks: [
            {
              trackId: 1,
              title: '第一集',
              playUrl: '/audio/第一集.m4a', // 替换为有效的音频URL
              duration: 180000, // 3 minutes in milliseconds
              likes: 100,
              comments: 50
            },
            {
              trackId: 2,
              title: '第二集',
              playUrl: '/audio/第二集.m4a', // 替换为有效的音频URL
              duration: 240000, // 4 minutes in milliseconds
              likes: 80,
              comments: 30
            },
            {
              trackId: 3,
              title: '第三集',
              playUrl: '/audio/第三集.m4a', // 替换为有效的音频URL
              duration: 200000, // 3 minutes 20 seconds in milliseconds
              likes: 120,
              comments: 60
            }
          ]
        }
      });
    }, 500);
  });
  // return request({
  //   method: 'GET',
  //   url: 'album/queryAlbumTrackRecordsByPage',
  //   data: {
  //     albumId: albumId,
  //     page: page,
  //     pageSize: pageSize,
  //     asc: asc,
  //     countKeys: countKeys
  //   }
  // })
}

function getAllCategories() {
  return request({
    method: 'GET',
    url: 'category/queryCategories'
  })
}

function getIndexTabModule() {
  return request({
    method: 'GET',
    url: 'index/queryIndexTabModule'
  })
}

function searchAlbums(keyword) {
  return request({
    method: 'GET',
    url: 'search/queryAlbums',
    data: {
      keyword: keyword
    }
  })
}

module.exports = {
  getData,
  getAlbumDetails,
  getCategoryFeed,
  getAlbumTracks,
  getAllCategories,
  getIndexTabModule,
  searchAlbums
}