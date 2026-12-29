(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement, nav = $('#nav'), menu = $('.menu'), toggle = $('.theme');
  const language = $('.lang'), copy = $('.copy'), dialog = $('dialog');
  let en = root.lang === 'en', stopLab, toast;
  const t = (zh,english) => en ? english : zh;
  const save = (key, val) => {try{localStorage.setItem('ncaola-'+key,val)}catch{}};
  const switchMenu = active => {
    menu.setAttribute('aria-expanded',String(active));
    nav.classList.toggle('active',active);
    menu.querySelector('path').setAttribute('d',active?'M5 5l14 14M19 5 5 19':'M3 6h18M3 12h18M3 18h18');
  };
  document.addEventListener('click', e=>{
    switchMenu(menu.contains(e.target) && !nav.classList.contains('active'));
    const item=e.target.closest('[data-lab]');
    if(item) {
      const kind=item.dataset.lab;
      $('#lab-title').textContent = kind==='diffusion'?'Diffusion Lab':'Signal Studio';
      dialog.showModal();
      stopLab=window.startLab(kind,$('#lab'),en);
      dialog.scrollTop=0;
    }
  });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape'&&nav.classList.contains('active')){switchMenu(false);menu.focus()}
  });
  $('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
  dialog.addEventListener('close',()=>{stopLab?.();$('#lab').replaceChildren()});
  function updateTheme(){
    const dark=root.dataset.theme==='dark';
    toggle.setAttribute('aria-label',dark?t('切换到浅色模式','Switch to light mode'):t('切换到深色模式','Switch to dark mode'));
    toggle.querySelector('use').setAttribute('href',dark?'#sun':'#moon');
  }
  toggle.onclick=()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    save('appearance',root.dataset.theme);updateTheme();
  };
  const articleData = [
    {
      tag:['科研写作','Writing'], title:['把中文笔记写成英文摘要，第一步做什么？','How do I turn Chinese notes into an English abstract?'],
      text:[
        ['我会先合上英文词典，用中文回答一个问题。读者看完这份工作，应该记住哪一句话？如果这句话里只有“提出了一种新方法”，就再追问一句。和什么方法比，在什么数据上，改善了什么？',
        'Before translating, I try to write the single sentence a reader should remember. If it only says “we propose a new method,” I ask what changed, compared with which baseline, and on what data.'],
        ['再从笔记里挑出支撑这句话的证据，按问题、方法、结果、限制排成四行。把未知的数字留空，标出要补的实验。等这四行能讲通，再翻译成英文，最后才处理 LaTeX 和引用。','I arrange the evidence in four lines covering the question, method, result and limitation. I leave unknown numbers blank and flag any missing experiments. Once those lines make sense, I translate them and finish the LaTeX and references.']
      ],
      action:['在 GitHub 查看写作工具','View the writing skill on GitHub']
    },
    {
      tag:['生物物理','Biophysics'],title:['粒子走了十秒，为什么还在原点附近？','Why can a particle still be near its starting point after ten seconds?'],
      text:[
        ['沿着一条粒子轨迹量出每一步，再把它们加起来，得到的是路程。把起点和终点用直线连起来，量到的才是位移的大小。一个随机游走的粒子可以绕很多圈，最后又回到原地。','Adding up the length of every step gives the distance traveled. Measuring a straight line from start to finish gives the magnitude of displacement. A particle can take a long, winding path and finish where it began.'],
        ['为了描述一群粒子散开了多远，可以先把每个粒子的位移大小平方，再求平均。在这里的二维自由扩散模型里，均方位移的期望为 4Dt。试着把时间从 1 秒调到 4 秒，黄色圆圈的半径会变成原来的两倍。','To describe the spread of a cloud, take the squared displacement of each walker and average those values. In this two-dimensional free diffusion model, the expected mean squared displacement is 4Dt. Change time from one to four seconds and the gold circle doubles in radius.']
      ], lab:'diffusion', action:['试试粒子扩散','Open Diffusion Lab']
    },
    {
      tag:['信号处理','Signals'],title:['两条波相加，什么时候结果为零？','When do two waves add up to zero?'],
      text:[
        ['在同一时刻，一条波的波峰正好遇上另一条波的波谷，它们可能相互抵消。要让这种抵消持续下去，两条正弦波需要频率相同、振幅相等，且相位相差半个周期。','A crest and a trough can cancel at a single instant. For cancellation to persist, the two sine waves must have equal frequencies and amplitudes and be half a cycle apart.'],
        ['在 Signal Studio 里，把 B 的频率设为 2 Hz，初相位调到 180°。观察黄色曲线和均方根读数。现在只把频率改到 2.25 Hz，两条波会逐渐错开。','Set B to 2 Hz with an initial phase of 180° in Signal Studio. Look at the gold curve and the RMS reading. Then change only the frequency to 2.25 Hz and watch the waves drift out of alignment.']
      ],lab:'signal',action:['试试波形叠加','Open Signal Studio']
    }
  ];
  const localize = () => {
    root.lang=en?'en':'zh-CN';
    document.querySelectorAll('[data-en]').forEach(el=>{
      if(!el.dataset.zh)el.dataset.zh=el.textContent;
      el.textContent=en?el.dataset.en:el.dataset.zh;
    });
    language.querySelector('span').textContent=t('EN','中');
    language.setAttribute('aria-label',t('Switch to English','切换为中文'));
    nav.setAttribute('aria-label',t('主导航','Main navigation'));
    menu.setAttribute('aria-label',t('菜单','Menu'));
    $('.close').setAttribute('aria-label',t('关闭','Close'));
    copy.setAttribute('aria-label',t('复制 GitHub 主页链接','Copy GitHub profile URL'));
    $('.status').textContent='';
    updateTheme();
    const index=Number(en);
    const last = [...document.querySelectorAll('details')].map(d=>d.open);
    $('.notes').innerHTML=articleData.map(({tag,title,text,lab,action},i)=>
      '<details'+(last[i]?' open':'')+'><summary><span>'+tag[index]+'</span>'+title[index]+'</summary><div class="article">'+
      text.map(p=>'<p>'+p[index]+'</p>').join('')+
      (lab?'<button data-lab="'+lab+'" aria-haspopup="dialog">'+action[index]+'</button>':
      '<a href="https://github.com/ncaola/li-group-writing" target="_blank" rel="noopener">'+action[index]+'</a>')+'</div></details>'
    ).join('');
    activeSection();
  };
  language.onclick=()=>{en=!en;save('lang',en?'en':'zh-CN');localize()};
  copy.onclick=async()=>{
    const url=$('.contact a').href;
    try{
      await navigator.clipboard.writeText(url);
      $('.status').textContent=t('已复制 GitHub 链接','GitHub URL copied');
    }catch{$('.status').textContent=url}
    clearTimeout(toast);toast=setTimeout(()=>{$('.status').textContent=''},3500);
  };
  const links = [...nav.querySelectorAll('a')];
  function activeSection(){
    const bottom = window.innerHeight+window.scrollY>=root.scrollHeight-3;
    let choice = links[0];
    for(const a of links.slice(1))if($(a.hash).getBoundingClientRect().top<=window.innerHeight*.27||bottom)choice=a;
    if(bottom && location.hash==='#notes' && $('#notes').getBoundingClientRect().top >= -5) choice=links[2];
    for(const a of links){
      a.classList.toggle('current',a===choice);
      if(a===choice)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange',activeSection);
  window.addEventListener('scroll',activeSection,{passive:true});
  new ResizeObserver(activeSection).observe(document.body);
  $('#year').textContent=new Date().getFullYear();
  localize();
})();
