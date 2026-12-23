# 磁带手记

我把喜欢的专辑做成了一盒盒磁带，记下第一次听见它们的地方，还有后来去看的演出。

**[选一盒磁带听听 ↗](https://miantiaomian.github.io/tape-diary/)**　·　[读《当代电影大师》这篇手记](https://miantiaomian.github.io/tape-diary/#album-14)

<p align="center">
  <a href="https://miantiaomian.github.io/tape-diary/"><img src="preview/shelf.png" width="40%" alt="磁带架，点击挑一张专辑"></a>
  <a href="https://miantiaomian.github.io/tape-diary/#album-14"><img src="preview/story.png" width="40%" alt="当代电影大师的磁带、纸条和现场照片"></a>
</p>

点击磁带开始播放，手记会从底下慢慢滑出来。磁带上的按键可以选曲、切歌和暂停，纸条里的照片可以左右滑动。部分歌曲只提供试听，也可以从下方的链接前往音乐平台。

点「编辑手记」可以写下自己的故事、添加照片。访客草稿只保存在当前浏览器，清除网站数据会丢失，请保留照片原件。作者发布后，所有人都可以读到新手记和照片。

## 在本地打开

下载并解压仓库后，打开 `index.html` 即可。在线试听需要联网。

- `albums.js` 存放专辑、曲目和初始手记。最新公开内容见 [entries.json](entries.json)。
- `covers/` 存放封面和公开照片。
- `cases.js` 绘制磁带侧面的标签，`app.js` 负责磁带正面、播放和交互。
- `photos.js` 处理本地照片的预览与保存。
