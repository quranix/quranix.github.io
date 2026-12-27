// [DATA: Namaz-e-Nabvi chapters] start
// --- Namaz-e-Nabvi (Sheikh Albani): chapter-wise data, 15 chapters + 1 source = 16 chapters ---
// NAMAZ_NABVI_DATA lives in data/prayer-learn-data.js
// [DATA: Namaz-e-Nabvi chapters] end
// [PAGE: Prayer Learn (Namaz Shikkha)] start
function qxNmIcon(kind){
  const p = { left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7', book:'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20', check:'M5 12.5l4.5 4.5L19 7.5' }[kind];
  const s = document.createElement('span'); s.className = 'qx-nm-ic';
  s.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>';
  return s;
}
function qxNmBtn(cls, label, side, onclick){
  const b = mk('button', cls); b.type = 'button';
  if(side === 'left') b.appendChild(qxNmIcon('left'));
  b.appendChild(mk('span', 'qx-nm-lbl', label));
  if(side === 'right') b.appendChild(qxNmIcon('right'));
  b.onclick = onclick; return b;
}
function qxNmSource(ref){
  const GR = ['সহীহ','হাসান','যঈফ','সহিহ'];
  const parts = String(ref||'').trim().split(/\s+/);
  let grade = ''; if(parts.length > 1 && GR.indexOf(parts[parts.length-1]) >= 0) grade = parts.pop();
  let num = ''; if(parts.length > 1 && /^[০-৯0-9]+$/.test(parts[parts.length-1])) num = parts.pop();
  const row = mk('div', 'qx-nm-src');
  const chip = mk('span', 'qx-nm-src-chip');
  chip.appendChild(qxNmIcon('book'));
  chip.appendChild(mk('b', '', parts.join(' ')));
  if(num) chip.appendChild(mk('span', 'qx-nm-src-no', num));
  row.appendChild(chip);
  if(grade){ const g = mk('span', 'qx-nm-grade'); g.appendChild(qxNmIcon('check')); g.appendChild(mk('span', '', grade)); row.appendChild(g); }
  return row;
}
function qxPrayerShowOther(title){
  const keep = app.querySelector(".p3-tabs");
  showOther(title);
  if (keep) app.insertBefore(keep, app.firstChild);
}
function renderPrayerLearnView(){
  const currentChapterId = window.qxNamazChapter || null;

  if(currentChapterId){
    const ch = NAMAZ_NABVI_DATA.find(c=>c.id===currentChapterId);
    if(ch){
      qxPrayerShowOther('{{i_learn}} ' + ch.title);
      const wrap = mk('div','qx-nm qx-sec-page');

      const back = qxNmBtn('qx-nm-back', 'সব অধ্যায়', 'left', ()=>{
        if(typeof window.qxHandleBackAction==="function") window.qxHandleBackAction();
        else {window.qxNamazChapter=null;renderPrayerLearnView();}
      });
      wrap.appendChild(back);

      const card = mk('div','ayah qx-sec-card');
      const titleRow = mk('div','no');
      const numBadge = mk('span','ayah-number', 'অধ্যায় ' + ch.no);
      titleRow.appendChild(numBadge);
      const titleText = mk('span','', ch.title + ' - ' + ch.subtitle);
      if(ch.id === 'source') titleRow.classList.add('qx-nm-source-heading');
      titleText.style.fontWeight='700';
      titleText.style.color='var(--qx-main-color)';
      titleRow.appendChild(titleText);
      card.appendChild(titleRow);

      if(ch.ar){
        const arDiv = mk('div','ar', ch.ar);
        if(ch.id === 'source') arDiv.style.textAlign='left';
        arDiv.dir='rtl';
        arDiv.lang='ar';
        if(ch.bn_ar_meaning){
          const small = mk('div','bn', ch.bn_ar_meaning);
          small.style.fontSize='13px';
          small.style.color='var(--qx-meta-color)';
          card.appendChild(arDiv);
          card.appendChild(small);
        }else{
          card.appendChild(arDiv);
        }
      }

      ch.content.forEach(p=>{
        const bnDiv = mk('div','bn', p);
        bnDiv.style.textAlign='justify';
        card.appendChild(bnDiv);
      });

      if(ch.hadith){
        const hadithBox = mk('div','');
        hadithBox.style.marginTop='14px';
        hadithBox.style.padding='12px';
        hadithBox.style.borderRadius='10px';
        hadithBox.style.background='var(--qx-main-soft)';
        hadithBox.style.borderLeft='4px solid var(--qx-main-color)';
        const arH = ch.hadith.text ? mk('div','ar', ch.hadith.text) : null;
        if(arH){ arH.dir='rtl'; hadithBox.appendChild(arH); }
        hadithBox.appendChild(qxNmSource(ch.hadith.ref));
        card.appendChild(hadithBox);
      }

      const navRow = mk('div','qx-nm-nav');
      const idx = NAMAZ_NABVI_DATA.findIndex(c=>c.id===ch.id);
      if(idx>0){
        navRow.appendChild(qxNmBtn('qx-nm-prev', NAMAZ_NABVI_DATA[idx-1].title, 'left', ()=>{
          window.qxNamazChapter=NAMAZ_NABVI_DATA[idx-1].id;renderPrayerLearnView();if(window.qxNav)qxNav.commitCurrentPageState();window.scrollTo(0,0);
        }));
      }else{ navRow.appendChild(mk('div','')); }
      if(idx < NAMAZ_NABVI_DATA.length-1){
        navRow.appendChild(qxNmBtn('qx-nm-next', NAMAZ_NABVI_DATA[idx+1].title, 'right', ()=>{
          window.qxNamazChapter=NAMAZ_NABVI_DATA[idx+1].id;renderPrayerLearnView();if(window.qxNav)qxNav.commitCurrentPageState();window.scrollTo(0,0);
        }));
      }
      card.appendChild(navRow);

      wrap.appendChild(card);
      app.appendChild(wrap);
      if(window.qxNav) qxNav.commitCurrentPageState();
      return;
    }
  }

  // List view
  qxPrayerShowOther('{{i_learn}} নামাজ শিক্ষা');
  app.appendChild(qxPageHero('learn', 'school', 'নামাজ শিক্ষা', 'ধাপে ধাপে নামাজ শিখুন'));
  const container = mk('div','qx-nm qx-sec-page');

  const introCard = mk('div','ayah qx-sec-card');
  const introNo = mk('div','no');
  introNo.innerHTML = '<span class="ayah-number" style="background:var(--qx-main-soft);color:var(--qx-main-color)">নামাজে নববী ﷺ - শায়খ আলবানী</span>';
  introCard.appendChild(introNo);
  const introBn = mk('div','bn');
  introBn.innerHTML = 'শায়খ মুহাম্মদ নাসিরুদ্দীন আলবানী (রহঃ)-এর <b>সিফাতু সালাতিন নবী ﷺ</b> গ্রন্থ অবলম্বনে নামাজের পদ্ধতি ও সংশ্লিষ্ট মাসনূন আমলগুলো বিষয়ভিত্তিকভাবে সাজানো হয়েছে। প্রতিটি অধ্যায়ে প্রাসঙ্গিক আলোচনা, দোয়া এবং হাদিসের সূত্র সংক্ষেপে উপস্থাপন করা হয়েছে।';
  introCard.appendChild(introBn);
  container.appendChild(introCard);

container.appendChild(qxListHeading(toBn(NAMAZ_NABVI_DATA.length) + "টি অধ্যায়"));
  // Chapter list uses the wide column on desktop
  document.body.classList.add("qx-wide");
  const nmGrid = qxListGrid();
  NAMAZ_NABVI_DATA.forEach(ch=>{
    const card = item(toBn(ch.no), ch.title, ch.subtitle, "", ()=>{
      if(window.qxNav && !window.qxRestoringBack) qxNav.pushSubPage(null,"prayer-learn:"+ch.id);
      window.qxNamazChapter=ch.id;
      renderPrayerLearnView();
      if(window.qxNav) qxNav.commitCurrentPageState();
      window.scrollTo(0,0);
    });
    card.classList.add("surah-item");
    nmGrid.appendChild(card);
  });
  container.appendChild(nmGrid);


  app.appendChild(container);
}
// [PAGE: Prayer Learn (Namaz Shikkha)] end