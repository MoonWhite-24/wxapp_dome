const myRequest = require('../../api/index.js');
const { formatNumber } = require('../../utils/util.js');
const { getAlbumTracks } = require('../../api/index.js');

const app = getApp();

  Page({
    data: {
      album: null,               // 专辑信息
      tracks: [],                // 音轨列表
      isLoading: true,           // 加载中状态
      isFavorited: false,        // 当前专辑是否被收藏
      currentPlayingTrack: null, // 当前播放的音轨（用于 UI 高亮等）
      isPlaying: false,          // 当前是否正在播放（用于 UI 图标）
    },

  onLoad(options) {
    const id = options.id;
    if (!id) {
      console.error('Album ID is missing');
      this.setData({ isLoading: false });
      return;
    }

    // 获取或创建全局音频实例
    this.initAudioContext();

    // 加载专辑数据
    this.loadAlbumData(id);
  },

  onShow() {
    // 页面显示时，同步全局播放状态到页面
    this.syncPlayStateFromGlobal();
  },

  onUnload() {
    // 页面卸载时，不做任何销毁，让全局音频继续播放
    // 可选：清理页面特有的定时器等，但音频上下文保留
  },

  // 初始化全局音频上下文（如果还未创建）
  initAudioContext() {
    const globalAudio = app.globalData.audioContext;
    if (globalAudio) {
      this.audioContext = globalAudio;
      // 确保事件监听已绑定（只绑定一次，但这里无法判断是否已绑定，建议在 app 中统一绑定）
      // 为了安全，我们在 app 中绑定事件，但这里也可以再次绑定，但可能导致重复。更稳妥：在 app 中一次性绑定。
      // 我们改为在 app.js 中创建时绑定事件，此处只需引用。
      return;
    }

    // 创建全局音频实例
    const audioCtx = wx.createInnerAudioContext();
    audioCtx.onPlay(() => {
      app.globalData.isPlaying = true;
      // 更新当前页面的播放状态（如果页面还在）
      if (this && this.setData) {
        this.setData({ isPlaying: true });
      }
    });
    audioCtx.onPause(() => {
      app.globalData.isPlaying = false;
      if (this && this.setData) {
        this.setData({ isPlaying: false });
      }
    });
    audioCtx.onStop(() => {
      app.globalData.isPlaying = false;
      app.globalData.currentPlayingTrack = null;
      if (this && this.setData) {
        this.setData({ isPlaying: false, currentPlayingTrack: null });
      }
    });
    audioCtx.onEnded(() => {
      app.globalData.isPlaying = false;
      app.globalData.currentPlayingTrack = null;
      if (this && this.setData) {
        this.setData({ isPlaying: false, currentPlayingTrack: null });
      }
    });
    audioCtx.onError((res) => {
      console.error('播放错误:', res.errMsg);
      app.globalData.isPlaying = false;
      if (this && this.setData) {
        this.setData({ isPlaying: false });
      }
      wx.showToast({ title: '播放失败', icon: 'none' });
    });

    app.globalData.audioContext = audioCtx;
    this.audioContext = audioCtx;
  },

  // 从全局同步播放状态到页面
  syncPlayStateFromGlobal() {
    const { currentPlayingTrack, isPlaying, currentAlbumId } = app.globalData;
    // 如果全局正在播放的专辑不是当前专辑，则重置页面播放状态
    if (currentAlbumId !== this.data.album?.id) {
      this.setData({ currentPlayingTrack: null, isPlaying: false });
      return;
    }
    // 否则同步
    this.setData({
      currentPlayingTrack: currentPlayingTrack,
      isPlaying: isPlaying,
    });
  },

  // 加载专辑数据（原有逻辑，稍作调整）
  loadAlbumData(id) {
    // 调用 myRequest.getAlbumDetails(id) 获取专辑详情
    myRequest.getAlbumDetails(id).then(res => {
      const albumDetailInfo = res.data.data.albumDetailInfo;
      if (!albumDetailInfo) {
        console.error('Album detail info is missing from API response.');
        this.setData({ isLoading: false });
        return;
      }

      const album = { ...albumDetailInfo.albumInfo, ...albumDetailInfo.statCountInfo };
      album.cover = 'https://imagev2.xmcdn.com/' + album.cover;

      getAlbumTracks(id).then(trackRes => {
        let tracks = trackRes.data.tracks;
        // 处理音频地址（可选）
        tracks = tracks.map(track => {
          if (track.playUrl && track.playUrl.startsWith('/audio/')) {
            const localServerUrl = 'http://localhost:5000/audio/';
            const newPlayUrl = track.playUrl.replace('/audio/', '');
            return { ...track, playUrl: `${localServerUrl}/${newPlayUrl}` };
          }
          return track;
        });

        const favorites = wx.getStorageSync('album_favorites') || [];
        const isFavorited = favorites.some(fav => fav.id === album.id);

        this.setData({
          album: { ...album, playCount: formatNumber(album.playCount) },
          tracks,
          isLoading: false,
          isFavorited,
        });
        wx.setNavigationBarTitle({ title: album.title || '详情' });

        // 加载完成后，再次同步播放状态（因为 album 数据已就绪）
        this.syncPlayStateFromGlobal();
      }).catch(trackErr => {
        console.error('Failed to get album tracks:', trackErr);
        this.setData({ isLoading: false });
      });
    }).catch(err => {
      console.error('Failed to get album details:', err);
      this.setData({ isLoading: false });
    });
  },
  // 收藏功能
  toggleFavorite() {
    const { album, isFavorited } = this.data;
    if (!album) return;
    // 读取本地存储的 album_favorites（数组，存储专辑对象)
    // 根据 isFavorited 决定是添加还是移除。
    let favorites = wx.getStorageSync('album_favorites') || [];
    if (isFavorited) {
      favorites = favorites.filter(fav => fav.id !== album.id);
      wx.showToast({ title: '取消收藏', icon: 'none' });
    } else {
      favorites.push(album);
      wx.showToast({ title: '收藏成功', icon: 'success' });
    }
    wx.setStorageSync('album_favorites', favorites);
    this.setData({ isFavorited: !isFavorited });
  },

  // 播放或暂停音轨
  playTrack(e) {
    const { track } = e.currentTarget.dataset;
    const { currentPlayingTrack, isPlaying } = this.data;

    const trackId = track.trackId || track.id;
    if (!trackId) {
      console.warn('音轨缺少唯一标识', track);
      wx.showToast({ title: '音轨信息错误', icon: 'none' });
      return;
    }

    if (!track.playUrl) {
      wx.showToast({ title: '音频地址无效', icon: 'none' });
      return;
    }

    const currentTrackId = currentPlayingTrack ? (currentPlayingTrack.trackId || currentPlayingTrack.id) : null;

    if (currentTrackId === trackId) {
      // 同一音轨，切换播放/暂停
      if (isPlaying) {
        this.audioContext.pause();
      } else {
        this.audioContext.play();
      }
    } else {
      // 不同音轨，停止当前播放，加载新音轨
      if (currentPlayingTrack) {
        this.audioContext.stop(); // 停止旧播放
      }
      this.audioContext.src = track.playUrl;
      this.audioContext.title = track.title;
      this.audioContext.play();

      // 更新全局状态
      app.globalData.currentPlayingTrack = track;
      app.globalData.currentAlbumId = this.data.album.id;

      this.setData({ currentPlayingTrack: track, isPlaying: true });
    }
  },

  onUnload() {
    // 不销毁音频上下文，保持播放
    // 但可清理页面特有的定时器等
  }
});