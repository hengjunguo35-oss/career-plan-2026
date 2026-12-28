const pad = (n) => String(n).padStart(2, '0');

const foot = (n, extra = '') => `
  <footer class="s-foot">
    <span class="s-foot-left">郭恒君 · 个人职业生涯规划</span>
    ${extra ? `<span class="s-foot-extra">${extra}</span>` : ''}
    <span class="s-foot-page"><b>${pad(n)}</b><i>/ 34</i></span>
  </footer>`;

const head = (kicker, chapter) => `
  <header class="s-head" data-anim="fade" data-delay="50">
    <div class="s-kicker"><span class="k-dot"></span>${kicker}</div>
    <div class="s-chapter">${chapter}</div>
  </header>`;

const vizzHead = (a, b) => `<div class="vizz-head"><span>${a}</span><i>${b}</i></div>`;
const vizzTail = (hint = '拖动旋转 · 悬停 / 点击探索') => `
  <div class="vizz-labels" aria-hidden="true"></div>
  <div class="vizz-hint"><span class="hint-dot"></span>${hint}</div>
  <div class="chart-tip" aria-hidden="true"></div>`;

const sectionSlide = ({ n, num, title, subtitle, items, image, alt, lead, side, chapter }) => `
<section class="slide slide-dark section-slide" data-slide="${n}" data-kind="section" data-transition="section">
  <div class="section-photo" aria-hidden="true"><img src="assets/images/${image}" alt="${alt}"></div>
  <div class="section-shade" aria-hidden="true"></div>
  <div class="section-gridline" aria-hidden="true"></div>
  <div class="section-no" aria-hidden="true">${num}</div>
  <div class="section-top">
    <span class="section-brand"><i></i> CAREER PLANNING · 2026</span>
    <span class="section-part">PART ${num} <i>/</i> 05</span>
  </div>
  <div class="section-copy">
    <div class="eyebrow light" data-anim="fade" data-delay="120"><span class="eyebrow-line"></span>${lead}</div>
    <h2 class="section-title" data-anim="hero" data-delay="160">${title}</h2>
    <p class="section-sub" data-anim="up" data-delay="380">${subtitle}</p>
    <div class="section-rule" data-anim="wipe" data-delay="520"></div>
    <div class="section-items" data-anim="up" data-delay="620">${items.map((it) => `<span>${it}</span>`).join('<i></i>')}</div>
  </div>
  <div class="section-index" aria-hidden="true"><span>${side.split('·')[0]}</span><small>${side.split('·')[1] || ''}</small></div>
  ${foot(n, 'CHAPTER ' + num)}
</section>`;

const chartVizz = ({ chart, title, sub, cls = '', hint, initialAttr = '' }) => `
  <div class="vizz ${cls}" data-vizz="${chart}" ${initialAttr}>
    ${vizzHead(title, sub)}
    <canvas class="vizz-canvas" data-chart="${chart}" aria-label="${title} 3D 交互图表"></canvas>
    ${vizzTail(hint || '拖动旋转 · 悬停 / 点击探索')}
  </div>`;

export const SLIDES = [
  /* ------------------------------------------------------------------ 01 */
  {
    id: 1,
    chapter: 0,
    chapterName: '序章 · 职业生涯规划',
    nav: '职业生涯规划 · 2026',
    kind: 'cover',
    transition: 'zoom',
    chart: 'energyField',
    html: () => `
      <section class="slide slide-dark cover" data-slide="1" data-kind="cover" data-transition="zoom">
        <div class="cover-field" aria-hidden="true"><canvas data-chart="energyField"></canvas></div>
        <div class="cover-vignette" aria-hidden="true"></div>
        <header class="cover-top">
          <div class="cover-logo">
            <span class="cover-bolt"><svg viewBox="0 0 28 28"><path d="M15.5 2.8 6.1 15h7.1l-1.1 10.2L22 12.3h-7.2l.7-9.5Z"/></svg></span>
            <span>ZHENGZHOU <i>·</i> 2026</span>
          </div>
          <div class="cover-index">CAREER PLANNING <i>/</i> 34 SLIDES</div>
        </header>

        <div class="cover-copy">
          <div class="eyebrow light" data-anim="fade" data-delay="180"><span class="eyebrow-line"></span>CAREER PLANNING · 2026</div>
          <h1 class="cover-title" data-anim="hero" data-delay="230">职业生涯<span class="title-accent">规划</span></h1>
          <p class="cover-subtitle" data-anim="up" data-delay="490">从电力客户服务到数智服务运营</p>
          <div class="cover-rule" data-anim="wipe" data-delay="650"></div>
          <p class="cover-tagline" data-anim="up" data-delay="730">专升本冲刺 <span>×</span> 电力服务成长</p>
        </div>

        <div class="cover-card tilt" data-tilt data-anim="zoom" data-delay="420">
          <div class="cover-photo">
            <img src="assets/images/cover.webp" alt="青绿色暮光里的输电铁塔与山林">
            <span class="cover-photo-tint"></span>
          </div>
          <div class="cover-card-badge"><b>19</b><span>岁</span><i>2026</i></div>
          <div class="cover-card-caption">
            <span>河南 · 郑州</span>
            <strong>郑州电力高等专科学校</strong>
            <small>电力客户服务与管理 · 2026 级</small>
          </div>
          <div class="cover-card-orbit" aria-hidden="true"></div>
        </div>

        <div class="cover-person" data-anim="up" data-delay="860">
          <span class="cover-person-name">郭恒君</span>
          <span class="cover-person-meta">电力客户服务与管理 2026 级　|　2026 年 12 月</span>
        </div>
        <button class="cover-start" type="button" data-go="2" data-anim="up" data-delay="960">
          <span>开始浏览</span>
          <svg viewBox="0 0 32 16" aria-hidden="true"><path d="M0 8h28M21 2l7 6-7 6"/></svg>
        </button>
        <div class="cover-side" aria-hidden="true"><span>ZHENGZHOU · HENAN</span><i></i><span>FROM SERVICE TO DIGITAL OPERATIONS</span></div>
        <div class="cover-foot"><span>01</span><i>/ 34</i></div>
        <div class="cover-scroll" aria-hidden="true"><span>SCROLL</span><i></i></div>
      </section>`,
  },

  /* ------------------------------------------------------------------ 02 */
  {
    id: 2,
    chapter: 0,
    chapterName: '序章 · 职业生涯规划',
    nav: '目录 / CONTENTS',
    kind: 'toc',
    transition: 'rise',
    html: () => `
      <section class="slide slide-light toc-slide" data-slide="2" data-kind="toc" data-transition="rise">
        <div class="toc-ghost" aria-hidden="true">CONTENTS</div>
        <header class="toc-top" data-anim="fade" data-delay="40">
          <div class="eyebrow dark"><span class="eyebrow-line"></span>CONTENTS · 目录</div>
          <span class="toc-date">DECEMBER <i>·</i> 2026</span>
        </header>
        <div class="toc-left">
          <div class="toc-huge" data-anim="hero" data-delay="110">目录</div>
          <div class="toc-en" data-anim="fade" data-delay="250">CONTENTS</div>
          <p class="toc-note" data-anim="up" data-delay="300">一份把 2026 到 2031 写清楚的行动书。<br>五个章节，一条主线：专升本冲刺 × 电力服务成长。</p>
          <div class="toc-person" data-anim="up" data-delay="400"><span>郭恒君</span><i>2026 年 12 月</i></div>
        </div>
        <nav class="toc-list" aria-label="章节目录">
          ${[
            ['01', '一', '自我分析', 'SELF ANALYSIS', 'P03–P11', '3'],
            ['02', '二', '职业环境分析', 'CAREER ENVIRONMENT', 'P12–P17', '12'],
            ['03', '三', '职业目标', 'CAREER GOALS', 'P18–P22', '18'],
            ['04', '四', '计划实施', 'ACTION PLAN', 'P23–P28', '23'],
            ['05', '五', '调整评估与备选方案', 'REVIEW & PLAN B', 'P29–P33', '29'],
          ].map(([no, cn, name, en, pages, go], i) => `
            <button class="toc-row" type="button" data-go="${go}" data-anim="right" data-delay="${160 + i * 80}">
              <span class="toc-no">${no}</span>
              <span class="toc-cn">${cn}</span>
              <span class="toc-name"><strong>${name}</strong><small>${en}</small></span>
              <span class="toc-pages">${pages}</span>
              <svg viewBox="0 0 32 16" aria-hidden="true"><path d="M0 8h28M21 2l7 6-7 6"/></svg>
            </button>`).join('')}
        </nav>
        <footer class="toc-foot" data-anim="fade" data-delay="700">
          <span>郭恒君 · 职业生涯规划 2026</span><i></i><span>01 / 34</span>
        </footer>
      </section>`,
  },

  /* ------------------------------------------------------------------ 03 */
  {
    id: 3,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '01 自我分析',
    kind: 'section',
    transition: 'section',
    html: () => sectionSlide({
      n: 3,
      num: '01',
      title: '自我分析',
      subtitle: '从多个角度，以及运用工具，对自己进行全面分析',
      lead: 'PART ONE · 认识自己',
      items: ['自我盘点', '360° 评估', '知识结构', '社会实践', '生命线', '生涯彩虹图', 'MBTI', '霍兰德', '职业价值观', '自我小结'],
      image: 'study.webp',
      alt: '在桌前认真学习的人',
      side: '认识自己·SELF',
      chapter: 1,
    }),
  },

  /* ------------------------------------------------------------------ 04 */
  {
    id: 4,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '我今年 19 岁，在郑电专读电力客户服务与管理',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-about" data-slide="4" data-kind="light" data-transition="depth">
        <div class="ghost-no" aria-hidden="true">19</div>
        ${head('一 · 先认清自己', 'CH.01 / 自我盘点')}
        <div class="s-headline">
          <h2 class="s-title s-title--lg" data-anim="up">我今年 <span class="title-underline">19 岁</span>，在郑电专读<br><span class="hl">电力客户服务与管理</span></h2>
          <p class="s-lede" data-anim="up" data-delay="90">郭恒君，2007 年生，2026 年入学。选这个专业，是想以后能进国家电网。</p>
        </div>
        <div class="s-body about-body">
          <div class="about-left">
            <div class="about-kicker" data-anim="fade" data-delay="120"><span></span>如果只用一句话介绍我</div>
            <div class="about-hero" data-anim="hero" data-delay="170">话不多，<br><span>手上有活</span></div>
            <p class="about-desc" data-anim="up" data-delay="300">性格 ISFP，爱动手，不爱出头。<br>目标是 <strong>河南专升本 · 电气类</strong>。</p>
            <div class="about-chips" data-anim="up" data-delay="380">
              <span>2007 生</span><span>河南人</span><span>2026 级</span><span>ISFP</span>
            </div>
          </div>
          <aside class="profile-card tilt" data-tilt data-anim="right" data-delay="180">
            <div class="profile-top"><span>我的基本信息 / PROFILE</span><i>NO. 2026–001</i></div>
            <div class="profile-name">郭恒君<small>GUO HENGJUN</small></div>
            <p class="profile-bio">我叫郭恒君，河南人，2007 年生，2026 级新生。2023 年中考，2026 年考进郑电专，中间没断过。</p>
            <div class="profile-rows">
              <div class="profile-row"><span>性格</span><p>ISFP 型。安静、抠细节，<b>动手比动嘴强</b></p></div>
              <div class="profile-row"><span>长处</span><p>交给我的事，我一定做完，<br>做不完心里不舒服</p></div>
              <div class="profile-row"><span>时间</span><p>每天能挤出<br><b>2–3 小时</b>看书</p></div>
              <div class="profile-row"><span>短板</span><p>证书一张没有，实习还没做过；<br>当众讲话容易紧张</p></div>
              <div class="profile-row profile-row--wide"><span>打算</span><p>先拼专升本。考不上就先工作，从供电所基层干起。</p></div>
            </div>
            <div class="profile-stamp" aria-hidden="true">郑州<br>2026</div>
          </aside>
        </div>
        ${foot(4)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 05 */
  {
    id: 5,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '我眼中的自己，和别人眼中的我',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-mirror" data-slide="5" data-kind="light" data-transition="depth">
        <div class="mirror-360" aria-hidden="true"><span>360°</span></div>
        ${head('一 · 问问别人眼里的我', 'CH.01 / 360° 评估')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">我眼中的自己，和别人眼中的我</h2>
          <p class="s-lede" data-anim="up" data-delay="80">问了家里人和同学，说法差得还挺多。</p>
        </div>
        <div class="s-body mirror-body">
          <div class="mirror-header" aria-hidden="true"><span>谁说的</span><span>三个视角 · 两种声音</span><span>3 SOURCES / 360°</span></div>
          <div class="mirror-grid">
            ${[
              ['我自己', 'SELF', '交办的活儿一定干完', '一上台就紧张，话就少', '01'],
              ['家里人', 'FAMILY', '懂事，不用人催', '不太会替自己打算', '02'],
              ['同学', 'PEERS', '这人靠谱，叫他准到', '不爱争，也不怯场', '03'],
            ].map(([name, en, good, bad, no], i) => `
              <article class="mirror-card tilt" data-tilt data-anim="up" data-delay="${120 + i * 110}">
                <div class="mirror-card-top"><span class="mirror-no">${no}</span><span class="mirror-en">${en}</span></div>
                <h3>${name}</h3>
                <div class="mirror-line"></div>
                <div class="mirror-quote mirror-quote--good"><span>夸我的</span><p>“${good}”</p></div>
                <div class="mirror-quote mirror-quote--bad"><span>数落我的</span><p>“${bad}”</p></div>
                <div class="mirror-card-mark" aria-hidden="true">“</div>
              </article>`).join('')}
          </div>
          <div class="mirror-note" data-anim="fade" data-delay="500">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-3 6.2M20 4v7h-7"/></svg>
            我自己想了想，又找家里、同学各问了一遍。
          </div>
        </div>
        ${foot(5)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 06 */
  {
    id: 6,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '我的底子偏软，手上还没真东西',
    kind: 'light',
    transition: 'depth',
    chart: 'foundation',
    html: () => `
      <section class="slide slide-light s-foundation" data-slide="6" data-kind="light" data-transition="depth">
        ${head('一 · 我学过什么、做过什么', 'CH.01 / 知识结构 · 社会实践')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">我的底子偏软，<span class="hl">手上还没真东西</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">这个专业要会沟通、懂电力、会用电脑，我现在三块都欠。</p>
        </div>
        <div class="s-body foundation-body">
          ${chartVizz({ chart: 'foundation', title: 'FOUNDATION / 我的能力底盘', sub: '5 个维度 · 自评示意', hint: '拖动旋转 · 点击柱子或右侧列表' })}
          <div class="skill-panel">
            <div class="panel-head"><span>现在的位置</span><span>自评指数 · 仅作成长画像</span></div>
            <div class="skill-list" role="listbox" aria-label="能力自评维度">
              ${[
                ['英语、高数', '在补，底子薄', '专升本就考这两门，最要紧'],
                ['电工基础', '还没学扎实', '以后靠这个吃饭'],
                ['说话办事', '算我的长处', '还得接着练'],
                ['办公软件', '几乎不会', '线上渠道要用'],
                ['实习和志愿活动', '0', '到现在一次都没有。寒假先去营业厅看看，或者做一次志愿服务。'],
              ].map(([name, status, desc], i) => `
                <button class="skill-row ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}">
                  <span class="skill-idx">0${i + 1}</span>
                  <span class="skill-content">
                    <span class="skill-title">${name}<em>${status}</em></span>
                    <span class="skill-desc">${desc}</span>
                  </span>
                  <span class="skill-arrow" aria-hidden="true">↗</span>
                </button>`).join('')}
            </div>
            <p class="panel-note">自评指数仅作成长画像，不是正式测评分数。</p>
          </div>
        </div>
        ${foot(6)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const rows = [...root.querySelectorAll('.skill-row')];
      const setActive = (i) => {
        rows.forEach((row, n) => {
          row.classList.toggle('is-active', n === i);
          row.setAttribute('aria-selected', String(n === i));
        });
      };
      const setHover = (i) => rows.forEach((row, n) => row.classList.toggle('is-hover', n === i));
      rows.forEach((row, i) => {
        row.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        row.addEventListener('mouseenter', () => chart.setHover(i));
        row.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 07 */
  {
    id: 7,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '当初选这个专业，就是奔着国家电网来的',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-timeline" data-slide="7" data-kind="light" data-transition="depth">
        ${head('一 · 走到今天的几个节点', 'CH.01 / 生命线')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">当初选这个专业，就是奔着国家电网来的</h2>
          <p class="s-lede" data-anim="up" data-delay="80">从 2007 到 2031，每一段都是我自己走的。</p>
        </div>
        <div class="s-body timeline-body">
          <div class="timeline-meta"><span>2007 <i>·</i> 河南</span><span>一条走了 24 年的线 <i>/</i> 面向 2031</span></div>
          <div class="timeline-line" aria-hidden="true"><i></i></div>
          <div class="milestone-list" role="tablist" aria-label="生命线节点">
            ${[
              ['2007', '出生', '河南，普通家庭', '起点', '01'],
              ['2023', '中考', '初中毕业，接着念书', '接着走', '02'],
              ['2026', '进郑电专', '选电力客户服务与管理，看中的是国网的就业路', '现在', '03'],
              ['2029', '专升本', '3 月考试，考上就 9 月进本科，读两年', '下一站', '04'],
              ['2031', '本科毕业', '进郑州的供电服务公司或能源企业，从基层干起', '目标', '05'],
            ].map(([year, title, desc, tag, no], i) => `
              <button class="milestone ${i === 2 ? 'is-active' : ''}" type="button" role="tab" aria-selected="${i === 2}" data-i="${i}" data-anim="up" data-delay="${120 + i * 70}">
                <span class="ms-top"><span class="ms-no">${no}</span><span class="ms-tag">${tag}</span></span>
                <span class="ms-year">${year}</span>
                <span class="ms-pin" aria-hidden="true"><i></i></span>
                <span class="ms-card"><strong>${title}</strong><p>${desc}</p></span>
              </button>`).join('')}
          </div>
          <p class="timeline-note" data-anim="fade" data-delay="500">注：2007 年生、2023 年中考、2026 年入学</p>
        </div>
        ${foot(7)}
      </section>`,
    init(root) {
      const list = root.querySelectorAll('.milestone');
      list.forEach((el) => {
        el.addEventListener('click', () => {
          list.forEach((x) => {
            x.classList.toggle('is-active', x === el);
            x.setAttribute('aria-selected', String(x === el));
          });
        });
      });
    },
  },

  /* ------------------------------------------------------------------ 08 */
  {
    id: 8,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '一张图看懂我的身份 · 舒伯生涯彩虹图',
    kind: 'light',
    transition: 'depth',
    chart: 'rainbow',
    html: () => `
      <section class="slide slide-light s-rainbow" data-slide="8" data-kind="light" data-transition="depth">
        ${head('一 · 一张图看懂我的身份', 'CH.01 / 生涯彩虹图')}
        <div class="s-headline rainbow-headline">
          <h2 class="s-title s-title--sm" data-anim="up">现在 19 岁，身份是学生；<br><span class="hl">学生这一段从 6 岁拉到 22 岁，</span>后面接着工作者。</h2>
        </div>
        <div class="s-body rainbow-body">
          <div class="vizz vizz--rainbow" data-vizz="rainbow" data-anim="zoom" data-delay="150">
            ${vizzHead('SUPER’S LIFE-CAREER RAINBOW', '舒伯生涯彩虹图 · 0–80 岁')}
            <canvas class="vizz-canvas" data-chart="rainbow" aria-label="舒伯生涯彩虹图 3D 交互图表"></canvas>
            ${vizzTail('拖动旋转 · 点击圆环或右侧图例')}
            <div class="vizz-caption">四重身份叠在同一条时间线上</div>
          </div>
          <aside class="rainbow-panel" data-anim="right" data-delay="260">
            <div class="panel-kicker">NOW · 现在</div>
            <div class="rainbow-now">
              <span class="rainbow-now-number">19<small>岁</small></span>
              <span class="rainbow-now-text"><b>学生阶段</b><small>正在这条弧线上</small></span>
            </div>
            <p class="rainbow-desc">同一个时间，不止一种身份。现在的主线，是学生。</p>
            <div class="rainbow-legend" role="tablist" aria-label="生涯角色图例">
              ${[
                ['学生', '6–22 岁', 'student', '#37cfb0', '现在'],
                ['工作者', '22–60 岁', 'worker', '#7dd9be', '下一站'],
                ['子女', '0–65 岁', 'child', '#e8ae4b', '一直'],
                ['休闲者', '全龄', 'leisure', '#7eb7c6', '全程'],
              ].map(([name, range, key, color, tag], i) => `
                <button class="rainbow-key ${i === 0 ? 'is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-role="${i}" data-key="${key}" style="--c:${color}">
                  <span class="rk-dot"></span><span class="rk-name">${name}<small>${range}</small></span><span class="rk-tag">${tag}</span>
                </button>`).join('')}
            </div>
            <p class="rainbow-hint">点击图例，切换高亮的角色；拖动图，换个角度看看这 80 年。</p>
          </aside>
        </div>
        ${foot(8)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const keys = [...root.querySelectorAll('.rainbow-key')];
      const setActive = (i) => keys.forEach((k, n) => {
        k.classList.toggle('is-active', n === i);
        k.setAttribute('aria-selected', String(n === i));
      });
      const setHover = (i) => keys.forEach((k, n) => k.classList.toggle('is-hover', n === i));
      keys.forEach((key, i) => {
        key.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        key.addEventListener('mouseenter', () => chart.setHover(i));
        key.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 09 */
  {
    id: 9,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '测出来是 ISFP：我这个人不大爱出头',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-mbti" data-slide="9" data-kind="light" data-transition="depth">
        ${head('一 · 我的性格测试', 'CH.01 / MBTI')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">测出来是 ISFP：<span class="hl">我这个人不大爱出头</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">内向 · 实感 · 情感 · 感知。说话之前先想，做事之前先看。</p>
        </div>
        <div class="s-body mbti-body">
          <div class="mbti-emblem" data-anim="left" data-delay="150">
            <div class="mbti-orbit mbti-orbit--1" aria-hidden="true"></div>
            <div class="mbti-orbit mbti-orbit--2" aria-hidden="true"></div>
            <div class="mbti-orbit mbti-orbit--3" aria-hidden="true"></div>
            <div class="mbti-type" aria-label="ISFP">
              <span class="mt mt-0">I</span><span class="mt mt-1">S</span><span class="mt mt-2">F</span><span class="mt mt-3">P</span>
            </div>
            <div class="mbti-words"><span>内向</span><i>·</i><span>实感</span><i>·</i><span>情感</span><i>·</i><span>感知</span></div>
            <p class="mbti-summary">做事实在、不爱张扬，<br>看重自己的感受，也照顾别人的感受。</p>
            <div class="mbti-stamp">TYPE / 04</div>
          </div>
          <div class="mbti-right">
            <div class="mbti-keyline"><span>四个字母，四个我</span><span>点击卡片 · 看见这一面</span></div>
            <div class="mbti-cards">
              ${[
                ['I', '内向', '独处或一对一聊天才放松', 'INTROVERT'],
                ['S', '实感', '说具体的，不绕弯子', 'SENSING'],
                ['F', '情感', '做决定会先想别人感受', 'FEELING'],
                ['P', '感知', '喜欢弹性，不喜欢太死板', 'PERCEIVING'],
              ].map(([letter, axis, desc, en], i) => `
                <button class="mbti-card ${i === 0 ? 'is-active' : ''}" type="button" data-i="${i}" data-anim="up" data-delay="${170 + i * 80}" aria-pressed="${i === 0}">
                  <span class="mbti-card-letter">${letter}</span>
                  <span class="mbti-card-body"><span class="mbti-axis">${axis}<small>${en}</small></span><span class="mbti-card-desc">${desc}</span></span>
                  <span class="mbti-card-arrow" aria-hidden="true">↗</span>
                </button>`).join('')}
            </div>
          </div>
          <div class="mbti-bottom" data-anim="up" data-delay="520">
            <span>适合动手又服务人的工作</span>
            <p>现场服务 · 装表接电 · 客户服务 · 技术操作</p>
            <em>要多练当众讲话 →</em>
          </div>
        </div>
        ${foot(9)}
      </section>`,
    init(root) {
      const cards = [...root.querySelectorAll('.mbti-card')];
      const letters = [...root.querySelectorAll('.mt')];
      const set = (i) => {
        cards.forEach((c, n) => {
          c.classList.toggle('is-active', n === i);
          c.setAttribute('aria-pressed', String(n === i));
        });
        letters.forEach((l, n) => l.classList.toggle('is-active', n === i));
      };
      cards.forEach((c, i) => {
        c.addEventListener('click', () => set(i));
        c.addEventListener('mouseenter', () => set(i));
      });
      letters.forEach((l, i) => {
        l.addEventListener('click', () => set(i));
        l.addEventListener('mouseenter', () => set(i));
      });
      set(0);
    },
  },

  /* ------------------------------------------------------------------ 10 */
  {
    id: 10,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '现实 R 最高（30），社会 S 次之（26）',
    kind: 'light',
    transition: 'depth',
    chart: 'holland',
    html: () => `
      <section class="slide slide-light s-holland" data-slide="10" data-kind="light" data-transition="depth">
        ${head('一 · 我的兴趣类型', 'CH.01 / 霍兰德')}
        <div class="s-headline">
          <h2 class="s-title s-title--sm" data-anim="up">现实 R 最高（30），社会 S 次之（26）——<br><span class="hl">动手加帮人，正好对上现场服务岗。</span></h2>
        </div>
        <div class="s-body holland-body">
          <div class="vizz vizz--holland" data-vizz="holland" data-anim="zoom" data-delay="120">
            ${vizzHead('HOLLAND HEXAGON / 职业兴趣', '六型 · 六项得分')}
            <canvas class="vizz-canvas" data-chart="holland" aria-label="霍兰德职业兴趣 3D 六轴雷达图"></canvas>
            ${vizzTail('拖动旋转 · 点击柱子或右侧得分')}
            <div class="vizz-caption">六边形雷达 · 空间高度 = 得分</div>
          </div>
          <aside class="holland-panel" data-anim="right" data-delay="220">
            <div class="panel-kicker">霍兰德职业兴趣 · HOLLAND HEXAGON</div>
            <div class="holland-rse">RSE<i>·</i></div>
            <div class="holland-underline"></div>
            <p class="holland-desc">现实 R 最高——我喜欢动手、摆弄具体的东西；其次是社会 S，愿意帮人；艺术 A 说明我有自己的感受和审美。</p>
            <div class="holland-keys" role="tablist" aria-label="霍兰德六项得分">
              ${[['R', '现实', 30], ['S', '社会', 26], ['A', '艺术', 20], ['E', '企业', 12], ['C', '常规', 10], ['I', '研究', 5]].map(([letter, name, value], i) => `
                <button class="holland-key ${i === 0 ? 'is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-axis="${i}"><b>${letter}</b><span>${name}</span><em>${value}</em></button>`).join('')}
            </div>
            <div class="holland-match">
              <span>对得上的岗位</span>
              <p>现场服务 · 装表接电 · 新能源运维 · 客户服务 · 手工艺与设计</p>
            </div>
            <div class="research-tags"><span>未正式测评</span><span>按 ISFP 性格推测</span></div>
          </aside>
        </div>
        ${foot(10)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const keys = [...root.querySelectorAll('.holland-key')];
      const setActive = (i) => keys.forEach((k, n) => {
        k.classList.toggle('is-active', n === i);
        k.setAttribute('aria-selected', String(n === i));
      });
      const setHover = (i) => keys.forEach((k, n) => k.classList.toggle('is-hover', n === i));
      keys.forEach((k, i) => {
        k.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        k.addEventListener('mouseenter', () => chart.setHover(i));
        k.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 11 */
  {
    id: 11,
    chapter: 1,
    chapterName: '01 自我分析',
    nav: '我最在意的，是稳、是成长、是把事做好',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-values" data-slide="11" data-kind="light" data-transition="depth">
        ${head('一 · 我最看重什么', 'CH.01 / 职业价值观')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">我最在意的，是<span class="hl">稳、是成长、是把事做好</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">这决定了我在电力服务岗能不能待得住。</p>
        </div>
        <div class="s-body values-body">
          <div class="values-topline"><span>MY VALUES / 05</span><span>按重要程度排序 · 点击任意一张收起其他</span></div>
          <div class="values-board" role="listbox" aria-label="职业价值观排序">
            ${[
              ['稳定与保障', '国企最安心'],
              ['成长与晋升', '看得到下一步'],
              ['薪酬与回报', '够家用就行'],
              ['人际与助人', '能帮上别人'],
              ['生活平衡', '不把身体熬坏'],
            ].map(([title, sub], i) => `
              <button class="value-card ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}" data-anim="up" data-delay="${110 + i * 70}" style="--i:${i}">
                <span class="value-rank">0${i + 1}</span>
                <span class="value-title">${title}</span>
                <span class="value-sub">${sub}</span>
                <span class="value-bar" aria-hidden="true"></span>
              </button>`).join('')}
          </div>
          <div class="values-quote" data-anim="up" data-delay="480">
            <span class="quote-mark">“</span>
            <p>我这样的 ISFP 做事型，动手行、肯吃苦，但不愿在大场合抢话。排在前面的<b>“稳定”</b>和<b>“成长”</b>，正好对得上专升本、再进电力客户服务这条路。</p>
          </div>
        </div>
        ${foot(11)}
      </section>`,
    init(root) {
      const cards = [...root.querySelectorAll('.value-card')];
      cards.forEach((c, i) => c.addEventListener('click', () => {
        cards.forEach((x, n) => {
          x.classList.toggle('is-active', n === i);
          x.setAttribute('aria-selected', String(n === i));
        });
      }));
      cards.forEach((c, i) => c.addEventListener('mouseenter', () => {
        cards.forEach((x, n) => x.classList.toggle('is-hover', n === i));
      }));
      cards.forEach((c) => c.addEventListener('mouseleave', () => cards.forEach((x) => x.classList.remove('is-hover'))));
    },
  },

  /* ------------------------------------------------------------------ 12 */
  {
    id: 12,
    chapter: 2,
    chapterName: '02 职业环境分析',
    nav: '02 职业环境分析',
    kind: 'section',
    transition: 'section',
    html: () => sectionSlide({
      n: 12,
      num: '02',
      title: '职业环境分析',
      subtitle: '看学校、看家庭、看行业，再看岗位要干什么',
      lead: 'PART TWO · 看清环境',
      items: ['学校', '家庭', '行业', '家庭职业树', '岗位', '小结'],
      image: 'campus.webp',
      alt: '秋日校园里并肩走向教学楼的同学们',
      side: '看清环境·CONTEXT',
      chapter: 2,
    }),
  },

  /* ------------------------------------------------------------------ 13 */
  {
    id: 13,
    chapter: 2,
    chapterName: '02 职业环境分析',
    nav: '在郑电专，我比很多专科生多三张牌',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-school" data-slide="13" data-kind="light" data-transition="depth">
        ${head('二 · 学校', 'CH.02 / 职业环境分析')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">在郑电专，我比很多专科生<span class="hl">多三张牌</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">一样的努力，在电力院校里会多出资源。</p>
        </div>
        <div class="s-body school-body">
          <div class="school-points">
            <article class="school-point" data-anim="left" data-delay="100">
              <span class="sp-no">01</span>
              <div class="sp-main"><span class="sp-label">行业背景牌</span><h3>学校本身，就是电力系统办的</h3><p>国网河南和供电服务公司会来校招，<b>宣讲就在校内</b>。</p></div>
              <span class="sp-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 3 4 9v14l12 6 12-6V9L16 3Z"/><path d="M9 22V12l7 4 7-4v10M9 12l7-4 7 4"/></svg></span>
            </article>
            <article class="school-point" data-anim="left" data-delay="180">
              <span class="sp-no">02</span>
              <div class="sp-main"><span class="sp-label">专业排名牌</span><h3>金平果 2026：这个专业<span class="text-gold">全国第 1</span></h3><p>分专业竞争力排行榜，评级 <span class="stars" aria-label="5 星"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></span> 5 星。</p></div>
              <span class="sp-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="m16 3 3.8 7.8 8.6 1.2-6.2 6 1.5 8.5L16 22.5 8.3 26.5l1.5-8.5-6.2-6 8.6-1.2L16 3Z"/></svg></span>
            </article>
            <article class="school-point" data-anim="left" data-delay="260">
              <span class="sp-no">03</span>
              <div class="sp-main"><span class="sp-label">升学通道牌</span><h3>河南专升本 2026：<span class="text-teal">26 所</span>院校可报</h3><p>计划 <b>6,434 人</b>，其中 <b>公办 2,117 人</b>。</p></div>
              <span class="sp-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="m3 11 13-6 13 6-13 6L3 11Z"/><path d="M7 14v8c4 4 14 4 18 0v-8M29 11v10"/></svg></span>
            </article>
          </div>
          <aside class="school-side" data-anim="right" data-delay="220">
            <div class="school-photo tilt" data-tilt>
              <img src="assets/images/campus.webp" alt="郑州电力高等专科学校秋日校园">
              <span class="photo-chip">郑州电力高等专科学校 · 校园</span>
            </div>
            <div class="school-stats">
              <div class="school-stat school-stat--hero"><span>金平果 2026</span><strong>NO.1</strong><small>全国专业竞争力 · 5★</small></div>
              <div class="school-stat"><span>可报本科院校</span><strong>26<small>所</small></strong></div>
              <div class="school-stat"><span>招生计划</span><strong>6,434<small>人</small></strong></div>
            </div>
          </aside>
          <div class="s-source school-source">数据来源：金平果中评榜（2026）｜ 河南省专升本招生计划</div>
        </div>
        ${foot(13)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 14 */
  {
    id: 14,
    chapter: 2,
    chapterName: '02 职业环境分析',
    nav: '爸妈做个体经营，供我读书',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-family" data-slide="14" data-kind="light" data-transition="depth">
        <div class="family-warm" aria-hidden="true"></div>
        ${head('二 · 家', 'CH.02 / 家庭')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">爸妈做个体经营，<span class="hl">供我读书</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">家里支持，但也有担子。</p>
        </div>
        <div class="s-body family-body">
          <div class="family-left">
            <div class="family-kicker" data-anim="fade">我家的情况</div>
            <div class="family-big" data-anim="hero" data-delay="100">个体<br>工商户</div>
            <p class="family-intro" data-anim="up" data-delay="240">父母支持我读书，也支持我升本，只是学费得提前合计。</p>
            <div class="family-quote tilt" data-tilt data-anim="up" data-delay="320">
              <span class="quote-mark">“</span>
              <p>说白了，家里能给的是一句<b>“你读”</b>。钱的事，我自己也要早做打算，比如公办、比如奖学金。</p>
            </div>
            <div class="family-stamp" aria-hidden="true">支持<br><small>也有担子</small></div>
          </div>
          <div class="family-grid">
            ${[
              ['钱', '小本买卖，收入一般，但愿意供。专升本学费要早和家里说清。', '01', '¥'],
              ['态度', '爸妈一个意思，读书是好事。', '02', '＋'],
              ['期望', '以后工作稳当、离家近点。', '03', '⌂'],
              ['顾虑', '收入有限，升本最好读公办，少花钱。', '04', '!'],
            ].map(([title, text, no, icon], i) => `
              <article class="family-card tilt" data-tilt data-anim="up" data-delay="${140 + i * 90}">
                <div class="family-card-top"><span class="family-card-no">${no}</span><span class="family-card-icon" aria-hidden="true">${icon}</span></div>
                <h3>${title}</h3>
                <p>${text}</p>
              </article>`).join('')}
          </div>
        </div>
        ${foot(14)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 15 */
  {
    id: 15,
    chapter: 2,
    chapterName: '02 职业环境分析',
    nav: '全国一年用掉 10.37 万亿度电',
    kind: 'light',
    transition: 'depth',
    chart: 'industryOrbit',
    html: () => `
      <section class="slide slide-light s-industry" data-slide="15" data-kind="light" data-transition="depth">
        ${head('二 · 行业', 'CH.02 / 看行业')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">全国一年用掉 <span class="hl">10.37 万亿度电</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">行业还在扩，不是夕阳产业。</p>
        </div>
        <div class="s-body industry-body">
          <div class="industry-main">
            <div class="industry-hero" data-anim="up" data-delay="120">
              <div class="industry-kicker"><span>2025 · 全社会用电量</span><i>NATIONAL POWER CONSUMPTION</i></div>
              <div class="industry-number" aria-label="10.37 万亿度"><span data-count="10.37" data-decimals="2">10.37</span><small>万亿度</small></div>
              <p class="industry-desc">同比涨 <b>5.0%</b>。放到全球看，咱们是<b>第一个破 10 万亿度</b>的国家。</p>
              <div class="industry-micro"><span><i></i>行业在扩</span><span><i></i>绿电越来越多</span><span><i></i>岗位一直要人</span></div>
            </div>
            <div class="vizz vizz--industry" data-vizz="industryOrbit" data-anim="zoom" data-delay="180">
              ${vizzHead('POWER FLOW / 2025', '拖动，换个角度看这张电力网')}
              <canvas class="vizz-canvas" data-chart="industryOrbit" aria-label="全国电力流 3D 粒子地球"></canvas>
              ${vizzTail('拖动旋转 · 视角自转')}
              <div class="vizz-caption">10.37 万亿度 · 流动的电力网</div>
            </div>
          </div>
          <div class="industry-stats">
            <article class="industry-stat" data-anim="up" data-delay="320">
              <span class="stat-kicker">电力行业年均工资</span>
              <div class="stat-big"><span data-count="16">16</span><small>万元</small></div>
              <p>全国行业门类第三</p>
            </article>
            <article class="industry-stat" data-anim="up" data-delay="390">
              <span class="stat-kicker">国网 2026 年专科岗位</span>
              <div class="stat-big"><small>约</small><span data-count="707">707</span><small>人</small></div>
              <p>占招聘总量 11.2%</p>
            </article>
            <article class="industry-stat" data-anim="up" data-delay="460">
              <span class="stat-kicker">终端能源里电的占比</span>
              <div class="stat-big"><span data-count="30">30</span><small>%</small></div>
              <p>绿电越来越多</p>
            </article>
            <article class="industry-stat industry-stat--wide" data-anim="up" data-delay="530">
              <span class="stat-kicker">河南专升本 · 该专业可报院校与计划</span>
              <div class="stat-big"><span>26</span><small>所</small><i>/</i><span>6,434</span><small>人</small></div>
              <p>公办计划 2,117 人</p>
            </article>
          </div>
          <div class="s-source industry-source">数据来源：国家能源局｜中国电力企业联合会｜国网河南 2026 年招聘公告｜河南省专升本招生计划</div>
        </div>
        ${foot(15)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 16 */
  {
    id: 16,
    chapter: 2,
    chapterName: '02 职业环境分析',
    nav: '爷爷奶奶、姥姥姥爷都是农民；到爸妈这一代做买卖，到我换成“电力服务”',
    kind: 'light',
    transition: 'depth',
    chart: 'familyTree',
    html: () => `
      <section class="slide slide-light s-tree" data-slide="16" data-kind="light" data-transition="depth">
        ${head('二 · 家里几代人的职业', 'CH.02 / 家庭职业树')}
        <div class="s-headline">
          <h2 class="s-title s-title--sm" data-anim="up">爷爷奶奶、姥姥姥爷都是农民；<br><span class="hl">到爸妈这一代做买卖，再到我，换成“电力服务”。</span></h2>
        </div>
        <div class="s-body tree-body">
          <div class="vizz vizz--tree" data-vizz="familyTree" data-anim="zoom" data-delay="120">
            ${vizzHead('FAMILY CAREER TREE', '两家人 · 三代人的职业线索')}
            <canvas class="vizz-canvas" data-chart="familyTree" aria-label="家庭职业树 3D 交互图"></canvas>
            ${vizzTail('拖动旋转 · 点击节点或右侧列表')}
            <div class="vizz-caption">两家人，两条根，一个向前的我</div>
          </div>
          <aside class="tree-panel" data-anim="right" data-delay="200">
            <div class="tree-list" role="listbox" aria-label="家庭职业树人物">
              ${[
                ['爷爷奶奶', '老一辈 · 农民', '靠种地生活，是爸爸的父母'],
                ['姥姥姥爷', '老一辈 · 农民', '靠种地生活，是妈妈这一支的长辈'],
                ['爸爸', '个体工商户', '自己开个小店，起早贪黑、亲力亲为'],
                ['妈妈', '个体工商户', '在镇上摆个小摊，做点小买卖'],
                ['我 · 郭恒君', '电力客户服务与管理', '郑电专 · 电力客户服务与管理 2026 级；目标：专升本 → 供电服务公司'],
              ].map(([name, sub, desc], i) => `
                <button class="tree-row ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}">
                  <span class="tree-row-no">0${i + 1}</span>
                  <span class="tree-row-main"><strong>${name}<small>${sub}</small></strong><span>${desc}</span></span>
                </button>`).join('')}
            </div>
            <div class="tree-clue" data-anim="up" data-delay="420">
              <span class="tree-clue-kicker">树上的线索</span>
              <p><b>爷爷奶奶</b>、<b>姥姥姥爷</b>都是农民；爸爸、妈妈这一代做起了个体买卖。两家人、两条根，到我这一代，想把它换成 <b>“技术 + 文凭”</b>——</p>
              <strong>先专升本，再进供电服务公司。</strong>
            </div>
          </aside>
        </div>
        ${foot(16)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const rows = [...root.querySelectorAll('.tree-row')];
      const setActive = (i) => rows.forEach((r, n) => {
        r.classList.toggle('is-active', n === i);
        r.setAttribute('aria-selected', String(n === i));
      });
      const setHover = (i) => rows.forEach((r, n) => r.classList.toggle('is-hover', n === i));
      rows.forEach((row, i) => {
        row.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        row.addEventListener('mouseenter', () => chart.setHover(i));
        row.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 17 */
  {
    id: 17,
    chapter: 2,
    chapterName: '02 职业环境分析',
    nav: '四条路摆在这儿，最合适的是专升本',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-routes" data-slide="17" data-kind="light" data-transition="depth">
        ${head('二 · 这几条路怎么选', 'CH.02 / 方向选择')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">四条路摆在这儿，<span class="hl">最合适的是专升本</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">学校、家里、行业、岗位四边一看，方向其实很清楚。</p>
        </div>
        <div class="s-body routes-body">
          <div class="routes-topline"><span>FOUR PATHS / 四条路径</span><span>按推荐优先级 · 从上到下</span></div>
          <div class="route-list" role="listbox" aria-label="四条职业路径">
            ${[
              ['专升本', '河南电气类对口，2029 年 3 月考试，公办计划 2,117 人', '首选', '01', 'primary'],
              ['国网统招', '专科岗位约 707 人，占 11.2%。难，但可以冲', '冲刺', '02', 'sprint'],
              ['供电服务公司', '最对口。专科能报，乡镇配网、业扩报装、客户服务', '备选', '03', 'backup'],
              ['市场化客服', '垫底。95598 坐席、营业厅窗口，综合月薪 4,000 到 8,000', '保底', '04', 'floor'],
            ].map(([title, desc, tag, no, cls], i) => `
              <button class="route-row route-row--${cls} ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}" data-anim="up" data-delay="${120 + i * 80}">
                <span class="route-no">${no}</span>
                <span class="route-rail" aria-hidden="true"><i></i></span>
                <span class="route-main"><span class="route-title">${title}</span><span class="route-desc">${desc}</span></span>
                <span class="route-tag">${tag}</span>
                <span class="route-go" aria-hidden="true">↗</span>
              </button>`).join('')}
          </div>
          <div class="routes-foot" data-anim="fade" data-delay="480">
            <span class="routes-key"><i></i>当前方向：专升本</span>
            <span>学校 × 家庭 × 行业 × 岗位，四边一起看</span>
          </div>
        </div>
        ${foot(17)}
      </section>`,
    init(root) {
      const rows = [...root.querySelectorAll('.route-row')];
      rows.forEach((row, i) => row.addEventListener('click', () => {
        rows.forEach((r, n) => {
          r.classList.toggle('is-active', n === i);
          r.setAttribute('aria-selected', String(n === i));
        });
        root.querySelector('.routes-key').innerHTML = `<i></i>当前方向：${row.querySelector('.route-title').textContent}`;
      }));
    },
  },

  /* ------------------------------------------------------------------ 18 */
  {
    id: 18,
    chapter: 3,
    chapterName: '03 职业目标',
    nav: '03 职业目标',
    kind: 'section',
    transition: 'section',
    html: () => sectionSlide({
      n: 18,
      num: '03',
      title: '职业目标',
      subtitle: '确定目标职业、目标城市，并通过工具或系统进行全面分析',
      lead: 'PART THREE · 定下方向',
      items: ['首选职业目标', '备选目标', 'SWOT 分析', '决策平衡单', '选择理由', '小结'],
      image: 'portrait.webp',
      alt: '身穿西装、站在城市建筑前的青年',
      side: '定下方向·GOAL',
      chapter: 3,
    }),
  },

  /* ------------------------------------------------------------------ 19 */
  {
    id: 19,
    chapter: 3,
    chapterName: '03 职业目标',
    nav: '我想干的事：在郑州，做电力客户服务',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-target" data-slide="19" data-kind="light" data-transition="depth">
        ${head('三 · 我想干什么', 'CH.03 / 首选职业目标')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">我想干的事：<span class="hl">在郑州，做电力客户服务</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">先把专升本拿下，2031 年本科毕业后进郑州的供电服务公司，从客户服务岗干起。</p>
        </div>
        <div class="s-body target-body">
          <div class="target-hero" data-anim="left" data-delay="140">
            <div class="target-rings" aria-hidden="true"><i></i><i></i><i></i><span></span></div>
            <div class="target-overline">目标岗位 / TARGET ROLE</div>
            <h3 class="target-job">电力客户 <i>|</i> 服务专员</h3>
            <p class="target-org"><b>河南郑州</b> · 国网河南供电服务公司</p>
            <div class="target-route">
              <div class="tr-node"><span>2029.03</span><i></i><small>专升本考试</small></div>
              <div class="tr-node"><span>2029.09</span><i></i><small>本科入学</small></div>
              <div class="tr-node"><span>2031</span><i></i><small>本科毕业</small></div>
              <div class="tr-node"><span>入职</span><i></i><small>郑州 · 供电服务</small></div>
            </div>
            <div class="salary-panel">
              <div class="salary-head"><span>月薪区间</span><div class="salary-scale"><i>0</i><i>4,000</i><i>8,000</i></div><em></em></div>
              <div class="salary-row"><span>刚入行</span><div class="salary-track"><b style="left:50%;width:25%"></b></div><strong>4,000–6,000</strong></div>
              <div class="salary-row"><span>稳下来</span><div class="salary-track"><b style="left:62.5%;width:37.5%"></b></div><strong>5,000–8,000</strong></div>
            </div>
          </div>
          <div class="target-grid">
            ${[
              ['干什么', '乡镇配网运维、业扩报装、客户服务', 'WHAT'],
              ['怎么走', '专升本读电气工程及其自动化，本科再求职', 'HOW'],
              ['什么时候', '2029 年 3 月考试，9 月入学，2031 年毕业', 'WHEN'],
              ['挣多少', '刚入行 4,000 到 6,000，稳下来 5,000 到 8,000', 'PAY'],
              ['要什么本事', '动手、懂电、会和客户说话、会用表格', 'SKILLS'],
              ['以后呢', '服务岗 → 班组骨干 → 班组长或客户经理', 'NEXT'],
            ].map(([title, text, en], i) => `
              <article class="target-card tilt" data-tilt data-anim="up" data-delay="${160 + i * 70}">
                <span class="target-card-en">${en}</span>
                <h3>${title}</h3>
                <p>${text}</p>
              </article>`).join('')}
          </div>
        </div>
        ${foot(19)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 20 */
  {
    id: 20,
    chapter: 3,
    chapterName: '03 职业目标',
    nav: '首选走不通，我还能去哪？',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-fallback" data-slide="20" data-kind="light" data-transition="depth">
        ${head('三 · 万一没考上', 'CH.03 / 备选目标')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">首选走不通，<span class="hl">我还能去哪？</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">不是放弃首选，是怕万一摔下来还有垫子。</p>
        </div>
        <div class="s-body fallback-body">
          <div class="fallback-photo tilt" data-tilt data-anim="left" data-delay="120">
            <img src="assets/images/energy.webp" alt="夕阳下的风力发电场与光伏板">
            <div class="fallback-photo-shade"></div>
            <div class="fallback-photo-label"><span>PLAN B</span><strong>脚下有垫子<br>手里有下一步</strong></div>
            <div class="fallback-photo-foot"><span>备选方向 · 新能源现场运维</span><span>ENERGY / 2026</span></div>
          </div>
          <div class="fallback-list">
            ${[
              ['备选一', '95598 客服中心坐席', '河南本地就有，专科能报，月薪综合 4,000 到 8,000。回本最快。', '01', 'LOCAL'],
              ['备选二', '新能源企业 · 现场运维', '光伏、储能、充电桩都在招人，专科也可以。', '02', 'ENERGY'],
              ['备选三', '市场化外包', '供电服务外包、物业工程，先干着，以后考国网内招。', '03', 'STEP'],
            ].map(([tag, title, desc, no, en], i) => `
              <article class="fallback-card tilt" data-tilt data-anim="right" data-delay="${150 + i * 90}">
                <div class="fallback-card-top"><span>${tag}</span><i>${en}</i><b>${no}</b></div>
                <h3>${title}</h3>
                <p>${desc}</p>
              </article>`).join('')}
          </div>
          <div class="s-source fallback-source">来源：招聘平台公开职位信息｜ 具体以当年招聘公告为准</div>
        </div>
        ${foot(20)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 21 */
  {
    id: 21,
    chapter: 3,
    chapterName: '03 职业目标',
    nav: '我的底子：机会大，短板也实',
    kind: 'light',
    transition: 'depth',
    chart: 'swot',
    html: () => `
      <section class="slide slide-light s-swot" data-slide="21" data-kind="light" data-transition="depth">
        ${head('三 · 我的长短处', 'CH.03 / SWOT 分析')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">我的底子：<span class="hl">机会大，短板也实</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">把四个字母摆一起看，其实就是：蹭学校的机会，补自己的短板。</p>
        </div>
        <div class="s-body swot-body">
          <div class="vizz vizz--swot" data-vizz="swot" data-anim="zoom" data-delay="120">
            ${vizzHead('SWOT / 四象限', '点击象限或右侧卡片')}
            <canvas class="vizz-canvas" data-chart="swot" aria-label="SWOT 四象限 3D 交互分析图"></canvas>
            ${vizzTail('拖动旋转 · 点击象限')}
            <div class="vizz-caption">四个字母，一起看才完整</div>
          </div>
          <aside class="swot-panel" data-anim="right" data-delay="200">
            <div class="swot-grid">
              ${[
                ['S', '优势', '动手能力强，做事踏实；学校这个专业全国第一，行业背景深；每天能坐得住 2–3 小时。', '#35cbb0'],
                ['O', '机会', '“十五五”电网投资超 5 万亿，配网占一半；河南专升本计划充足，供电服务岗一直要人。', '#e2a340'],
                ['W', '劣势', '证书一张没有；实习没做过；高数是弱项；专科学历在国网统招里不占优。', '#89aaa3'],
                ['T', '威胁', 'AI 已经能接掉不少常规应答；本科生一起抢岗；专升本每年分数也会浮动。', '#cf8264'],
              ].map(([letter, name, text, color], i) => `
                <button class="swot-card ${i === 0 ? 'is-active' : ''}" type="button" data-i="${i}" style="--c:${color}" aria-pressed="${i === 0}">
                  <span class="swot-card-head"><b>${letter}</b><span>${name}</span><i>0${i + 1}</i></span>
                  <p>${text}</p>
                </button>`).join('')}
            </div>
            <div class="swot-conclusion" data-anim="up" data-delay="440"><span>结论</span><p>能攻的是<b>专升本和供电服务</b>，要防的是<b>证书和学历门槛</b>。</p></div>
          </aside>
        </div>
        ${foot(21)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const cards = [...root.querySelectorAll('.swot-card')];
      const setActive = (i) => cards.forEach((c, n) => {
        c.classList.toggle('is-active', n === i);
        c.setAttribute('aria-pressed', String(n === i));
      });
      const setHover = (i) => cards.forEach((c, n) => c.classList.toggle('is-hover', n === i));
      cards.forEach((c, i) => {
        c.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        c.addEventListener('mouseenter', () => chart.setHover(i));
        c.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 22 */
  {
    id: 22,
    chapter: 3,
    chapterName: '03 职业目标',
    nav: '给自己打了分：专升本这条最高',
    kind: 'light',
    transition: 'depth',
    chart: 'decision',
    html: () => `
      <section class="slide slide-light s-decision" data-slide="22" data-kind="light" data-transition="depth">
        ${head('三 · 打个分', 'CH.03 / 决策平衡单')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">给自己打了分：<span class="hl">专升本这条最高</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">四条路都按在意程度打了分，心里就有数了。</p>
        </div>
        <div class="s-body decision-body">
          <div class="vizz vizz--decision" data-vizz="decision" data-anim="zoom" data-delay="120">
            ${vizzHead('DECISION BALANCE / 决策平衡单', '四条路 · 总分 100')}
            <canvas class="vizz-canvas" data-chart="decision" aria-label="四条职业路径得分 3D 柱状图"></canvas>
            ${vizzTail('拖动旋转 · 点击柱子或右侧路径')}
            <div class="vizz-caption">分数为示意 · 按在意程度加权</div>
          </div>
          <aside class="decision-panel" data-anim="right" data-delay="200">
            <div class="decision-list" role="listbox" aria-label="四条路径得分">
              ${[
                ['专升本（电气类）→ 供电服务公司', '87', '首选'],
                ['专升本（电气类）→ 国网统招', '74', '冲刺'],
                ['专科毕业直接进供电服务公司', '63', '备选'],
                ['专科毕业去 95598 坐席', '48', '保底'],
              ].map(([name, score, tag], i) => `
                <button class="rank-row ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}">
                  <span class="rank-no">0${i + 1}</span>
                  <span class="rank-main"><strong>${name}</strong><small>${tag}</small></span>
                  <span class="rank-score">${score}<em>分</em></span>
                </button>`).join('')}
            </div>
            <div class="decision-why">
              <span class="decision-why-label">为什么选它</span>
              <p>一是我看重稳定和成长，家里也盼我稳；二是郑电专这背景在电力服务这行算主场；三是本科出来，能投的岗和起薪都会好一点。</p>
            </div>
            <p class="decision-note">按稳定、匹配、可行、发展、家里支持五项加权，分数为示意。</p>
          </aside>
        </div>
        ${foot(22)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const rows = [...root.querySelectorAll('.rank-row')];
      const setActive = (i) => rows.forEach((r, n) => {
        r.classList.toggle('is-active', n === i);
        r.setAttribute('aria-selected', String(n === i));
      });
      const setHover = (i) => rows.forEach((r, n) => r.classList.toggle('is-hover', n === i));
      rows.forEach((row, i) => {
        row.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        row.addEventListener('mouseenter', () => chart.setHover(i));
        row.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 23 */
  {
    id: 23,
    chapter: 4,
    chapterName: '04 计划实施',
    nav: '04 计划实施',
    kind: 'section',
    transition: 'section',
    html: () => sectionSlide({
      n: 23,
      num: '04',
      title: '计划实施',
      subtitle: '实现目标要做的事，以及把事细化成具体行动',
      lead: 'PART FOUR · 落到行动',
      items: ['职业生涯路径', '短期', '中期', '长期', '小结'],
      image: 'study.webp',
      alt: '在台灯下认真书写的学生',
      side: '落到行动·ACTION',
      chapter: 4,
    }),
  },

  /* ------------------------------------------------------------------ 24 */
  {
    id: 24,
    chapter: 4,
    chapterName: '04 计划实施',
    nav: '从专科生到电力服务骨干，我一步步来',
    kind: 'light',
    transition: 'depth',
    chart: 'roadmap',
    html: () => `
      <section class="slide slide-light s-roadmap" data-slide="24" data-kind="light" data-transition="depth">
        ${head('四 · 路线图', 'CH.04 / 职业生涯路径')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">从专科生到电力服务骨干，<span class="hl">我一步步来</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">一条路，四级台阶。每一级都有能拿出来看的东西。</p>
        </div>
        <div class="s-body roadmap-body">
          <div class="vizz vizz--roadmap" data-vizz="roadmap" data-anim="zoom" data-delay="120">
            ${vizzHead('ROADMAP / 四级台阶', '2026 → 2033+')}
            <canvas class="vizz-canvas" data-chart="roadmap" aria-label="职业生涯四级路线 3D 台阶图"></canvas>
            ${vizzTail('拖动旋转 · 点击台阶或右侧列表')}
            <div class="vizz-caption">每一级台阶，都有一件拿得出手的事</div>
          </div>
          <aside class="roadmap-panel" data-anim="right" data-delay="200">
            <div class="roadmap-panel-head"><span>四级台阶 / FOUR STEPS</span><span>点击查看</span></div>
            <div class="stage-list" role="listbox" aria-label="四级职业路径">
              ${[
                ['2026–2029', '专科', '专业基础打牢，拿下证书，做第一次实习；2029 年 3 月去考试。'],
                ['2029–2031', '本科', '读电气工程及其自动化，补电路和电机，进实验室，投国网河南校招。'],
                ['2031–2033', '入职', '供电服务公司客户服务岗，熟悉业扩报装、工单流转、怎么跟客户说话。'],
                ['2033 以后', '骨干', '当班组骨干或客户经理，带新人，参与数字化的服务项目。'],
              ].map(([years, stage, desc], i) => `
                <button class="stage-row ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}">
                  <span class="stage-row-no">0${i + 1}</span>
                  <span class="stage-row-main"><small>${years}</small><strong>${stage}</strong><span>${desc}</span></span>
                  <span class="stage-row-arrow" aria-hidden="true">↗</span>
                </button>`).join('')}
            </div>
          </aside>
        </div>
        ${foot(24)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const rows = [...root.querySelectorAll('.stage-row')];
      const setActive = (i) => rows.forEach((r, n) => {
        r.classList.toggle('is-active', n === i);
        r.setAttribute('aria-selected', String(n === i));
      });
      const setHover = (i) => rows.forEach((r, n) => r.classList.toggle('is-hover', n === i));
      rows.forEach((row, i) => {
        row.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        row.addEventListener('mouseenter', () => chart.setHover(i));
        row.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 25 */
  {
    id: 25,
    chapter: 4,
    chapterName: '04 计划实施',
    nav: '这三年，先把底子打牢，盯住 2029 年 3 月那场考试',
    kind: 'light',
    transition: 'depth',
    chart: 'study',
    html: () => `
      <section class="slide slide-light s-study" data-slide="25" data-kind="light" data-transition="depth">
        ${head('四 · 这三年', 'CH.04 / 短期计划')}
        <div class="s-headline">
          <h2 class="s-title s-title--sm" data-anim="up">这三年，我先把底子打牢，<br><span class="hl">盯住 2029 年 3 月那场考试</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">别的都往后放，先把该做的做扎实。</p>
        </div>
        <div class="s-body study-body">
          <div class="vizz vizz--study" data-vizz="study" data-anim="zoom" data-delay="120">
            ${vizzHead('DAILY FOCUS / 每日投入', '时间分配 3D 环形图')}
            <div class="study-switch" role="tablist" aria-label="每日学习时长范围">
              <button class="is-active" type="button" data-mode="min" role="tab" aria-selected="true">下限 <i>2.5h</i></button>
              <button type="button" data-mode="max" role="tab" aria-selected="false">上限 <i>3.5h</i></button>
            </div>
            <canvas class="vizz-canvas" data-chart="study" aria-label="每日英语和高数学习时间 3D 环形图"></canvas>
            ${vizzTail('拖动旋转 · 切换下限 / 上限')}
            <div class="vizz-caption">按原文时间区间示意 · 英语 + 高数</div>
          </div>
          <div class="study-grid">
            ${[
              ['英语', '每天 1.5 到 2 小时', '单词 60 个，阅读 1 篇，每周背 1 篇作文。目标考到 90 分以上。', 'ENGLISH', '01'],
              ['高数', '每天 1 到 1.5 小时', '函数、极限、导数、积分，就这四块。基本题别丢分。', 'MATH', '02'],
              ['证书', '大二上考', '英语 A 级或四级，计算机等级证，各拿一张。', 'CERT', '03'],
              ['实习', '寒假、暑假', '去营业厅见一次，或者做一次志愿服务，把第一段经历写进简历。', 'PRACTICE', '04'],
            ].map(([title, time, desc, en, no], i) => `
              <article class="study-card tilt" data-tilt data-anim="up" data-delay="${150 + i * 80}">
                <div class="study-card-top"><span>${no} / ${en}</span><span class="study-time">${time}</span></div>
                <h3>${title}</h3>
                <p>${desc}</p>
              </article>`).join('')}
          </div>
        </div>
        ${foot(25)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const btns = [...root.querySelectorAll('.study-switch button')];
      btns.forEach((b) => b.addEventListener('click', () => {
        btns.forEach((x) => {
          x.classList.toggle('is-active', x === b);
          x.setAttribute('aria-selected', String(x === b));
        });
        chart.setMode(b.dataset.mode);
      }));
    },
  },

  /* ------------------------------------------------------------------ 26 */
  {
    id: 26,
    chapter: 4,
    chapterName: '04 计划实施',
    nav: '本科两年，我要把简历从“专科”写到“能上手”',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-bachelor" data-slide="26" data-kind="light" data-transition="depth">
        ${head('四 · 本科两年', 'CH.04 / 中期计划')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">本科两年，我要把简历从“专科”<span class="hl">写到“能上手”</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">升本不是终点，是换个赛道再跑一次。</p>
        </div>
        <div class="s-body bachelor-body">
          <div class="bachelor-topline"><span>2029 — 2031 / 本科两年</span><span>学业 → 证书 → 实习 → 求职</span></div>
          <div class="bachelor-rail" aria-hidden="true"><i></i></div>
          <div class="bachelor-grid">
            ${[
              ['第 1 年', '学业', '电气工程及其自动化的核心课，高数、电路、电机学别挂科，尽量拿个三等奖学金。', '01', 'STUDY'],
              ['第 1–2 年', '证书', '再补一两张：电工证，或者电力营销方向的职业技能等级证。', '02', 'CERTIFY'],
              ['第 2 年', '实习', '暑假去供电服务公司或新能源企业，跟一次完整的现场；有条件参加一次竞赛。', '03', 'INTERN'],
              ['毕业季', '求职', '秋招投国网河南和供电服务公司，把简历、笔试、面试三样都备齐。', '04', 'OFFER'],
            ].map(([when, title, desc, no, en], i) => `
              <article class="bachelor-card tilt" data-tilt data-anim="up" data-delay="${130 + i * 90}">
                <span class="bachelor-step">${no}</span>
                <span class="bachelor-en">${en}</span>
                <span class="bachelor-when">${when}</span>
                <h3>${title}</h3>
                <p>${desc}</p>
                <span class="bachelor-dot" aria-hidden="true"><i></i></span>
              </article>`).join('')}
          </div>
        </div>
        ${foot(26)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 27 */
  {
    id: 27,
    chapter: 4,
    chapterName: '04 计划实施',
    nav: '干到 30 岁，我想带一个班组',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-future" data-slide="27" data-kind="light" data-transition="depth">
        ${head('四 · 五年后', 'CH.04 / 长期计划')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">干到 <span class="hl">30 岁</span>，我想带一个班组</h2>
          <p class="s-lede" data-anim="up" data-delay="80">入职五年后，从“自己会干”变成“能让一帮人一起干”。</p>
        </div>
        <div class="s-body future-body">
          <div class="future-left" data-anim="left" data-delay="130">
            <div class="future-age"><span>30</span><small>岁</small><i>THIRTY</i></div>
            <h3 class="future-role">电力客户服务业务骨干</h3>
            <p class="future-place"><span></span>在郑州，安顿下来</p>
            <div class="future-track">
              <div class="future-step">
                <span class="future-step-when">3–5 年</span>
                <div><strong>做到班组骨干或客户经理</strong><small>FIRST ROLE</small></div>
              </div>
              <div class="future-step">
                <span class="future-step-when">5–8 年</span>
                <div><strong>争取班组长，或者专业主管</strong><small>NEXT STEP</small></div>
              </div>
            </div>
          </div>
          <div class="future-right">
            <div class="future-orbit" aria-hidden="true"><i></i><i></i><i></i><span></span></div>
            <article class="future-card tilt" data-tilt data-anim="right" data-delay="200">
              <span class="future-card-en">KEEP LEARNING</span>
              <h3>边走边学</h3>
              <p>补点数据分析，<br>跟上线上渠道。</p>
              <span class="future-card-icon" aria-hidden="true">↗</span>
            </article>
            <article class="future-card future-card--warm tilt" data-tilt data-anim="right" data-delay="280">
              <span class="future-card-en">LIFE</span>
              <h3>生活</h3>
              <p>在河南安家，<br>工作照顾家两不误。</p>
              <span class="future-card-icon" aria-hidden="true">⌂</span>
            </article>
          </div>
        </div>
        ${foot(27)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 28 */
  {
    id: 28,
    chapter: 4,
    chapterName: '04 计划实施',
    nav: '把三年的事，列成一张能勾的表',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-checklist" data-slide="28" data-kind="light" data-transition="depth">
        ${head('四 · 一张能打勾的表', 'CH.04 / 小结 · 行动清单')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">把三年的事，列成一张<span class="hl">能勾的表</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">每月、每周就照这张表看自己做到没有。</p>
        </div>
        <div class="s-body checklist-body">
          <div class="check-list">
            ${[
              ['大一：练表达', '进个社团或学生会，逼自己上台。寒假去营业厅看三天。'],
              ['大二：拿证书', '英语 A 级或四级，计算机等级证，再加一个 1+X 实训。'],
              ['大二下：做简历', '成绩单、证书、实习，三样凑齐一份能投的简历。'],
              ['大三上：盯公告', '看国网河南供电服务公司的招聘公告，同时英语高数第一轮过一遍。'],
              ['本科：投简历', '暑期实习，秋招投郑州或河南地市的供电服务岗。'],
            ].map(([title, desc], i) => `
              <label class="check-row" data-i="${i}" data-anim="up" data-delay="${120 + i * 70}">
                <input class="check-input" type="checkbox" aria-label="${title}">
                <span class="check-no">0${i + 1}</span>
                <span class="check-text"><strong>${title}</strong><span>${desc}</span></span>
                <span class="check-arrow" aria-hidden="true">↗</span>
              </label>`).join('')}
          </div>
          <aside class="check-panel" data-anim="right" data-delay="200">
            <div class="check-panel-kicker">ACTION LIST / 2026 — 2031</div>
            <div class="check-ring-wrap">
              <svg class="check-ring" viewBox="0 0 180 180" aria-hidden="true">
                <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35ccb0"/><stop offset="1" stop-color="#e4aa45"/></linearGradient></defs>
                <circle cx="90" cy="90" r="72" class="ring-bg"/>
                <circle cx="90" cy="90" r="72" class="ring-progress" id="checkRing"/>
              </svg>
              <div class="check-ring-num"><b id="checkDone">0</b><span>/ 5</span><small>已勾选</small></div>
            </div>
            <h3>把能做到的，先勾下来。</h3>
            <p class="check-msg" id="checkMsg">不用一次全做到。每月、每周看一眼，就已经在往前走。</p>
            <button class="check-reset" id="checkReset" type="button">↺ 重置进度</button>
            <p class="check-save">进度会保存在本机浏览器，下次回来接着勾。</p>
          </aside>
        </div>
        ${foot(28)}
      </section>`,
    init(root) {
      const KEY = 'guohengjun-career-checklist-v1';
      const inputs = [...root.querySelectorAll('.check-input')];
      const rows = [...root.querySelectorAll('.check-row')];
      const ring = root.querySelector('#checkRing');
      const doneEl = root.querySelector('#checkDone');
      const msgEl = root.querySelector('#checkMsg');
      const reset = root.querySelector('#checkReset');
      const C = 2 * Math.PI * 72;
      ring.style.strokeDasharray = String(C);
      ring.style.strokeDashoffset = String(C);
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { /* file-protocol storage may be unavailable */ }
      if (Array.isArray(saved)) saved.forEach((v) => { if (inputs[v]) inputs[v].checked = true; });
      const update = (store = true) => {
        const done = inputs.map((i) => i.checked);
        const n = done.filter(Boolean).length;
        rows.forEach((r, i) => r.classList.toggle('is-done', done[i]));
        ring.style.strokeDashoffset = String(C * (1 - n / inputs.length));
        ring.style.opacity = '1';
        doneEl.textContent = String(n);
        msgEl.textContent = n === 0
          ? '不用一次全做到。每月、每周看一眼，就已经在往前走。'
          : n === inputs.length
            ? '五项都勾上了。下一步，2029 年 3 月见。'
            : `已经勾下 ${n} 项。剩下的，按自己的节奏来。`;
        if (store) { try { localStorage.setItem(KEY, JSON.stringify(done.map((v, i) => v ? i : -1).filter((v) => v >= 0))); } catch { /* noop */ } }
      };
      inputs.forEach((i) => i.addEventListener('change', () => update(true)));
      reset.addEventListener('click', () => { inputs.forEach((i) => { i.checked = false; }); update(true); });
      update(false);
    },
  },

  /* ------------------------------------------------------------------ 29 */
  {
    id: 29,
    chapter: 5,
    chapterName: '05 调整评估与备选方案',
    nav: '05 调整评估与备选方案',
    kind: 'section',
    transition: 'section',
    html: () => sectionSlide({
      n: 29,
      num: '05',
      title: '调整评估与备选方案',
      subtitle: '定期评估、及时修正，首选受阻时启动备选方案',
      lead: 'PART FIVE · 动态校正',
      items: ['评估内容', '职业路径评估', '实施策略评估', '其他因素评估', '备选方案'],
      image: 'pylon.webp',
      alt: '金色夕阳下的输电铁塔与麦田',
      side: '动态校正·REVIEW',
      chapter: 5,
    }),
  },

  /* ------------------------------------------------------------------ 30 */
  {
    id: 30,
    chapter: 5,
    chapterName: '05 调整评估与备选方案',
    nav: '多久评一次？看什么？',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-review" data-slide="30" data-kind="light" data-transition="depth">
        ${head('五 · 评什么', 'CH.05 / 评估内容')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">多久评一次？<span class="hl">看什么？</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">先定好标准，再谈调整。</p>
        </div>
        <div class="s-body review-body">
          <div class="review-left">
            <div class="review-col-head"><span>我评这四个</span><small>FOUR CHECKPOINTS</small></div>
            <div class="review-grid">
              ${[
                ['学业', '英语和高数的模考正确率够不够', '01'],
                ['证书', '按计划拿了几张，还差哪张', '02'],
                ['实践', '实习和志愿活动有没有攒出东西', '03'],
                ['目标', '分数线和招聘门槛变了没，要不要改方向', '04'],
              ].map(([title, desc, no], i) => `
                <article class="review-card ${i === 0 ? 'is-active' : ''}" data-i="${i}" data-anim="up" data-delay="${110 + i * 70}">
                  <span class="review-card-no">${no}</span>
                  <h3>${title}</h3>
                  <p>${desc}</p>
                  <span class="review-card-mark" aria-hidden="true">✓</span>
                </article>`).join('')}
            </div>
          </div>
          <div class="review-right">
            <div class="review-col-head"><span>出现这三个信号，就该动方向</span><small>SIGNALS</small></div>
            <div class="signals">
              ${[
                ['01', '英语连续两次模考掉到 70 分以下，就换复习方法，别硬撑。'],
                ['02', '国网河南和供电服务公司的招聘公告要是一年比一年卡学历，投递节奏就得提前。'],
                ['03', '真接触到服务岗发现不喜欢，就走备选。'],
              ].map(([no, text], i) => `
                <article class="signal-row" data-anim="right" data-delay="${150 + i * 90}">
                  <span class="signal-no">${no}</span>
                  <span class="signal-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3 2.8 20h18.4L12 3Z"/><path d="M12 9v5M12 16.8v.4"/></svg></span>
                  <p>${text}</p>
                </article>`).join('')}
            </div>
          </div>
        </div>
        ${foot(30)}
      </section>`,
    init(root) {
      const cards = [...root.querySelectorAll('.review-card')];
      cards.forEach((c, i) => c.addEventListener('mouseenter', () => cards.forEach((x, n) => x.classList.toggle('is-active', n === i))));
      cards.forEach((c) => c.addEventListener('mouseleave', () => cards.forEach((x, n) => x.classList.toggle('is-active', n === 0))));
    },
  },

  /* ------------------------------------------------------------------ 31 */
  {
    id: 31,
    chapter: 5,
    chapterName: '05 调整评估与备选方案',
    nav: '做了不一定有用，得看结果',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-evaluate" data-slide="31" data-kind="light" data-transition="depth">
        ${head('五 · 怎么评', 'CH.05 / 实施策略评估')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">做了不一定有用，<span class="hl">得看结果</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">不能光看“我做了”，得看“做出来什么”。</p>
        </div>
        <div class="s-body evaluate-body">
          <section class="eval-panel eval-panel--light" data-anim="left" data-delay="120">
            <div class="eval-head"><span class="eval-kicker">CHECK YOURSELF</span><h3>问自己四个问题</h3><i>04</i></div>
            <div class="eval-list">
              ${[
                '每天那两三个小时，真用上了吗？',
                '英语、高数的模考在稳步涨吗？',
                '错题本翻透了没？',
                '证书的进度踩在点上吗？',
              ].map((q, i) => `
                <div class="eval-row"><span>0${i + 1}</span><p>${q}</p><i aria-hidden="true">→</i></div>`).join('')}
            </div>
          </section>
          <section class="eval-panel eval-panel--dark" data-anim="right" data-delay="220">
            <div class="eval-head"><span class="eval-kicker">KEEP AN EYE ON</span><h3>还得盯这几样</h3><i>04</i></div>
            <div class="eval-list">
              ${[
                '身体和情绪稳不稳',
                '学费生活费在不在预算里',
                '爸妈态度有没有变',
                '校招政策有没有调整',
              ].map((q, i) => `
                <div class="eval-row"><span>0${i + 1}</span><p>${q}</p><i aria-hidden="true">→</i></div>`).join('')}
            </div>
            <div class="eval-foot">不是多做一点，而是看有没有做对。</div>
          </section>
        </div>
        ${foot(31)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 32 */
  {
    id: 32,
    chapter: 5,
    chapterName: '05 调整评估与备选方案',
    nav: '考不上怎么办？我先想好三条退路',
    kind: 'light',
    transition: 'depth',
    html: () => `
      <section class="slide slide-light s-if" data-slide="32" data-kind="light" data-transition="depth">
        <div class="if-ghost" aria-hidden="true">IF</div>
        ${head('五 · 万一不行怎么办', 'CH.05 / 备选方案')}
        <div class="s-headline">
          <h2 class="s-title" data-anim="up">考不上怎么办？<span class="hl">我先想好三条退路</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">提前把“如果”写下来，到时候不至于手忙脚乱。</p>
        </div>
        <div class="s-body if-body">
          ${[
            ['如果专升本没考上', '当年 3、4 月就去投供电服务公司的校招，9 月先上班。本科以后还能走成人本科或自考。', '01', 'PATHS CHANGE', 'NO.1'],
            ['如果国网面试没过', '先去 95598 坐席、营业厅窗口，或者新能源运维企业。干着再考国网的内招。', '02', 'KEEP GOING', 'NO.2'],
            ['如果证书没按时考出来', '分两次考。大二上先把英语过掉，大三上再补专业证，不追求一次全过。', '03', 'TRY AGAIN', 'NO.3'],
          ].map(([title, text, no, en, stamp], i) => `
            <article class="if-card if-card--${i + 1} tilt" data-tilt data-anim="up" data-delay="${130 + i * 100}">
              <div class="if-card-top"><span>IF ${no}</span><i>${en}</i><b>${stamp}</b></div>
              <h3>${title}</h3>
              <div class="if-arrow" aria-hidden="true"><span></span><i>→</i><span>那就</span></div>
              <p>${text}</p>
              <div class="if-card-foot"><span></span>PLAN B · 立即启动</div>
            </article>`).join('')}
        </div>
        ${foot(32)}
      </section>`,
  },

  /* ------------------------------------------------------------------ 33 */
  {
    id: 33,
    chapter: 5,
    chapterName: '05 调整评估与备选方案',
    nav: '一个月一小看，一学期一中对，一学年一大看',
    kind: 'light',
    transition: 'depth',
    chart: 'cadence',
    html: () => `
      <section class="slide slide-light s-cadence" data-slide="33" data-kind="light" data-transition="depth">
        ${head('五 · 多久看一次', 'CH.05 / 评估节奏')}
        <div class="s-headline">
          <h2 class="s-title s-title--sm" data-anim="up">一个月一小看，<span class="hl">一学期一中对，一学年一大看</span></h2>
          <p class="s-lede" data-anim="up" data-delay="80">复盘不是一次性的，是习惯。</p>
        </div>
        <div class="s-body cadence-body">
          <div class="vizz vizz--cadence" data-vizz="cadence" data-anim="zoom" data-delay="120">
            ${vizzHead('REVIEW RHYTHM / 复盘节律', '四个轨道 · 持续转动')}
            <canvas class="vizz-canvas" data-chart="cadence" aria-label="复盘节奏 3D 同心轨道图"></canvas>
            ${vizzTail('拖动旋转 · 点击轨道或右侧卡片')}
            <div class="vizz-caption">复盘，是一件一直做的事</div>
          </div>
          <aside class="cadence-panel" data-anim="right" data-delay="200">
            <div class="cadence-head"><span>节奏 / RHYTHM</span><span>点击查看</span></div>
            <div class="cadence-list" role="listbox" aria-label="复盘节奏">
              ${[
                ['每月', '小复盘', '翻翻模考分、错题本、时间账，想下个月哪科要加、哪科要减。', 'MINI REVIEW'],
                ['每学期', '中检查', '对一遍证书和实习进度，更新简历，看看节奏要不要调。', 'MID CHECK'],
                ['每学年', '大调整', '重新想目标城市和岗位，确认首选还站不站得住。', 'BIG RESET'],
                ['有变化', '随时调', '政策变了、身体出状况、家里有事，立刻用备选。', 'ANYTIME'],
              ].map(([when, title, desc, en], i) => `
                <button class="cadence-row ${i === 0 ? 'is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-i="${i}">
                  <span class="cadence-row-when"><b>${when}</b><small>${en}</small></span>
                  <span class="cadence-row-main"><strong>${title}</strong><span>${desc}</span></span>
                  <span class="cadence-row-arrow" aria-hidden="true">↗</span>
                </button>`).join('')}
            </div>
          </aside>
        </div>
        ${foot(33)}
      </section>`,
    init(root, { chart }) {
      if (!chart) return;
      const rows = [...root.querySelectorAll('.cadence-row')];
      const setActive = (i) => rows.forEach((r, n) => {
        r.classList.toggle('is-active', n === i);
        r.setAttribute('aria-selected', String(n === i));
      });
      const setHover = (i) => rows.forEach((r, n) => r.classList.toggle('is-hover', n === i));
      rows.forEach((row, i) => {
        row.addEventListener('click', () => {
          chart.select(i, false);
          setActive(i);
        });
        row.addEventListener('mouseenter', () => chart.setHover(i));
        row.addEventListener('mouseleave', () => chart.setHover(-1));
      });
      chart.onSelect = setActive;
      chart.onHoverCallback = setHover;
      setActive(0);
    },
  },

  /* ------------------------------------------------------------------ 34 */
  {
    id: 34,
    chapter: 6,
    chapterName: '尾声 · 把规划变成答卷',
    nav: '把这张规划，变成 2029 年 3 月的答卷',
    kind: 'ending',
    transition: 'iris',
    html: () => `
      <section class="slide slide-dark ending" data-slide="34" data-kind="ending" data-transition="iris">
        <div class="ending-bg" aria-hidden="true"><img src="assets/images/energy.webp" alt="夕阳下的风力发电场与光伏板"></div>
        <div class="ending-shade" aria-hidden="true"></div>
        <div class="ending-glow" aria-hidden="true"></div>
        <div class="ending-lines" aria-hidden="true"><i></i><i></i><i></i></div>
        <header class="ending-top">
          <div class="cover-logo"><span class="cover-bolt"><svg viewBox="0 0 28 28"><path d="M15.5 2.8 6.1 15h7.1l-1.1 10.2L22 12.3h-7.2l.7-9.5Z"/></svg></span><span>ZHENGZHOU <i>·</i> 2026</span></div>
          <span>SUMMARY &amp; OUTLOOK <i>/</i> 34</span>
        </header>
        <div class="ending-copy">
          <div class="eyebrow light" data-anim="fade" data-delay="130"><span class="eyebrow-line"></span>结束语 · SUMMARY &amp; OUTLOOK</div>
          <h2 class="ending-title" data-anim="hero" data-delay="180">把这张规划，<br>变成 <span class="title-accent">2029 年 3 月</span> 的答卷。</h2>
          <p class="ending-p" data-anim="up" data-delay="500">我是做事型的 ISFP：动手能力强、能沉下心，但公开表达和内卷式竞争不是我的强项。我的选择是专升本电气类，用动手能力打底，用服务岗兑现。</p>
          <p class="ending-p ending-p--small" data-anim="up" data-delay="590">我的路写得很清楚：2026–2029 在郑电专打好底子，2029 年 3 月专升本上岸，2031 年本科毕业后走进郑州的供电服务公司。</p>
        </div>
        <div class="ending-phases" data-anim="up" data-delay="680">
          <div class="ending-phase"><span>短期</span><strong>专升本上岸</strong><i>SHORT TERM</i></div>
          <div class="ending-phase"><span>中期</span><strong>本科毕业入职</strong><i>MID TERM</i></div>
          <div class="ending-phase"><span>长期</span><strong>服务骨干</strong><i>LONG TERM</i></div>
        </div>
        <div class="ending-actions" data-anim="up" data-delay="780">
          <button type="button" class="ending-btn ending-btn--solid" data-go="2">回到目录 <span>↗</span></button>
          <button type="button" class="ending-btn ending-btn--ghost" data-go="1"><span>↺</span> 重新开始</button>
        </div>
        <footer class="ending-foot" data-anim="fade" data-delay="850">
          <span>郭恒君 · 郑州电力高等专科学校 · 电力客户服务与管理 2026 级</span>
          <span>2026 年 12 月</span>
        </footer>
        <div class="ending-side" aria-hidden="true"><span>KEEP THE LIGHT ON</span><i></i><span>34 / 34</span></div>
      </section>`,
  },
];
