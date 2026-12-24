# 磁带手记

我把喜欢的专辑做成了一盒盒磁带，记下第一次听见它们的地方，还有后来去看的演出。

**[打开地图，选一盒磁带 ↗](https://miantiaomian.github.io/tape-diary/)**　·　[读《当代电影大师》这篇手记](https://miantiaomian.github.io/tape-diary/#album-14)

<p align="center">
  <a href="https://miantiaomian.github.io/tape-diary/"><img src="preview/shelf.png" width="76%" alt="纸质旅行地图和叠放的十四盒磁带"></a>
  <a href="https://miantiaomian.github.io/tape-diary/#city-guiyang"><img src="preview/story.png" width="20%" alt="贵阳的磁带、纸条和现场照片"></a>
</p>

摊开一张手绘纸地图，旁边叠着十四盒磁带。点击小图钉就能打开对应的手记。按住两颗图钉之间的红线，拉动再松手。地图放大后可拖动，点复位键回到全图。红线按地理位置连接，不代表出行顺序。

贵阳和重庆一起收藏了当代电影大师的故事。其他五座城市各自有一张纸条，在「编辑手记」中可以给它选一盒磁带，写下当时听歌的记忆。

点击磁带开始播放，手记会从底下慢慢滑出来。点击城市，如果手记已关联专辑，会从旁边的磁带堆抽出相应的磁带。地图和选中的磁带会一起放大。播放区与磁带分开，纸条里的照片可以左右滑动。

部分歌曲只提供试听。想听完整版本，可以点击「导入完整歌曲」选择自己拥有的本机音频。多选文件时按文件名排序连续播放，可用 01、02 等曲名前缀指定顺序。音频只保存在当前浏览器中，发布手记时不会上传，清除站点数据会丢失本地副本。

点「编辑手记」可以写下自己的故事、添加照片。访客草稿只保存在当前浏览器，清除网站数据会丢失，请保留照片原件。作者发布后，所有人都可以读到新手记和照片。

## 在本地打开

下载并解压仓库后，打开 `index.html` 即可。在线试听需要联网。

- `albums.js` 存放专辑、曲目和初始手记。最新公开内容见 [entries.json](entries.json)。前 14 个编号留给专辑，15 至 19 对应五篇独立的城市手记。
- `covers/` 存放封面和公开照片。
- `cases.js` 记录城市坐标、磁带位置和红线交互，`app.js` 负责阅读、播放和编辑。
- `mixtape.png` 是桌面的手绘磁带原图，`library.js` 负责本地音频。`atlas.svg` 的海岸线、河流和湖泊取自 [Natural Earth](https://www.naturalearthdata.com/downloads/50m-physical-vectors/)，不标示国界。
- `photos.js` 处理本地照片的预览与保存。
