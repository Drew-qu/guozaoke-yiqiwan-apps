const categories = {
  all: '全部',
  action: '动作',
  puzzle: '益智',
  sim: '经营',
  casual: '休闲',
  tools: '工具',
};

const apps = [
  ['seaside-shop', '江城小卖部', 'sim', '在江滩卖过早和夜宵'],
  ['luobo', '萝卜守卫战', 'action', '排兵布阵，守住菜园', 'jpeg', 'icon'],
  ['firework-art', '花火绘', 'casual', '画一场自己的烟花秀'],
  ['mossmere-town', '后山镇物语', 'sim', '当十年镇长，建个小镇'],
  ['tank', '抛物线乐园', 'action', '瞄准金环，一炮穿过', 'jpg', 'icon'],
  ['set-cards', '找规律卡牌', 'puzzle', '找出暗藏规律的三张牌'],
  ['stillwater-tank', '静水微缸', 'casual', '造一片水景，养一缸鱼'],
  ['zhexian', '折线', 'puzzle', '一笔连星，点亮夜空', 'jpeg', 'icon'],
  ['gzk-farm', '一亩三分地', 'sim', '轮种四季，赶集交单'],
  ['luosi', '疯狂打螺丝', 'puzzle', '拆下螺丝，凑齐三颗', 'jpeg', 'icon'],
  ['wuhan-rich', '江城大富翁', 'sim', '掷骰逛三镇，买地收租'],
  ['moyu-office', '摸鱼办公室', 'casual', '趁老板没来，刷会儿帖'],
  ['tanqiu', '弹珠破阵', 'action', '找准角度，弹射清屏', 'jpeg', 'icon'],
  ['canglan', '沧澜突围', 'action', '驾驶战机，突围海空', 'jpeg'],
  ['fangdai', '房贷精算师', 'tools', '算月供，对比提前还贷', 'jpeg'],
  ['youche', '买车养车账本', 'tools', '比较不同车型的开支'],
].map(([slug, name, category, description, type = 'jpg', crop = 'artwork']) => ({
  url: '/' + slug + '/', name, category, description, type, crop,
}));

const shelf = document.getElementById('shelf');
const filters = document.getElementById('filters');
const games = apps.filter(app => app.category !== 'tools');
document.getElementById('total').textContent = games.length + ' 款小游戏 · ' + (apps.length - games.length) + ' 款工具';

for (const [key, label] of Object.entries(categories)) {
  const link = document.createElement('a');
  link.href = '#' + key;
  link.textContent = label;
  filters.append(link);
}

function card(app, index) {
  const link = document.createElement('a');
  link.className = 'card';
  link.href = app.url;
  const cover = document.createElement('div');
  cover.className = 'art ' + app.crop;
  const image = document.createElement('img');
  image.alt = '';
  image.loading = index < 4 ? 'eager' : 'lazy';
  image.src = app.url + 'image.' + app.type;
  cover.append(image);

  const caption = document.createElement('div');
  caption.className = 'caption';
  const title = document.createElement('h2');
  title.textContent = app.name;
  const description = document.createElement('p');
  description.textContent = app.description;
  caption.append(title, description);
  link.append(cover, caption);
  return link;
}

function render() {
  const key = location.hash.slice(1);
  const current = Object.hasOwn(categories, key) ? key : 'all';
  for (const link of filters.children) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  const visible = current === 'all' ? apps : apps.filter(app => app.category === current);
  shelf.setAttribute('aria-label', categories[current] + '，共 ' + visible.length + ' 款');
  shelf.replaceChildren(...visible.map(card));

  const pool = current === 'all' || current === 'tools' ? games : visible;
  document.getElementById('shuffle').onclick = () => {
    location.href = pool[Math.floor(Math.random() * pool.length)].url;
  };
}

window.addEventListener('hashchange', render);
render();
