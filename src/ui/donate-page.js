/* [DONATE-PAGE] start */
(function(){
  /* Wallets with the same number are shown in one card; different numbers get separate cards. */
  var WALLETS = [
    { name: 'bKash',  number: '01627168957', color: '#e2136e', pkg: 'com.bKash.customerapp', site: 'https://www.bkash.com/' },
    { name: 'Nagad',  number: '01627168957', color: '#d9531e', pkg: 'com.konasl.nagad', site: 'https://nagad.com.bd/' },
    { name: 'Rocket', number: '01627168957', color: '#8c3494', pkg: 'com.dbbl.mbs.apps.main', site: 'https://www.dutchbanglabank.com/rocket/' },
    { name: 'Upay',   number: '01627168957', color: '#1f6fb5', pkg: 'bd.com.upay.customer', site: 'https://www.ucb.com.bd/' }
  ];

  var ICON_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  var ICON_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
  var ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>';
  var ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/></svg>';

  /* A number containing x is treated as a placeholder that has not been filled in yet. */
  function isReady(number){ return !/x/i.test(number); }

  function groupByNumber(){
    var groups = [];
    for (var i = 0; i < WALLETS.length; i++) {
      var found = null;
      for (var j = 0; j < groups.length; j++) {
        if (groups[j].number === WALLETS[i].number) { found = groups[j]; break; }
      }
      if (!found) { found = { number: WALLETS[i].number, wallets: [] }; groups.push(found); }
      found.wallets.push(WALLETS[i]);
    }
    return groups;
  }

  function closeMenu(){
    var dd = document.getElementById('gridDropdown');
    if (dd) dd.classList.remove('open');
    var gm = document.getElementById('gridMenu');
    if (gm) gm.setAttribute('aria-expanded', 'false');
  }

  function sendCardHtml(group){
    var ready = isReady(group.number);
    var chips = '';
    for (var i = 0; i < group.wallets.length; i++) {
      var w = group.wallets[i];
      chips += '<button type="button" class="qx-send-chip" data-qx-act="wallet" data-qx-number="' + w.number + '" data-qx-name="' + w.name + '" style="--chip-color:' + w.color + '"' + (ready ? '' : ' disabled') + '>' + w.name + '</button>';
    }
    return '<div class="qx-send-card">' +
      '<div class="qx-send-label">Send Money করুন</div>' +
      '<button type="button" class="qx-copy-btn" data-qx-act="copy" data-qx-number="' + group.number + '"' + (ready ? '' : ' disabled') + '>' +
        ICON_COPY + '<span class="qx-copy-label" aria-live="polite">' + (ready ? 'নম্বর কপি করুন' : 'নম্বর সেট হয়নি') + '</span></button>' +
      '<div class="qx-send-chips">' + chips + '</div>' +
      '<div class="qx-send-hint" aria-live="polite">ওয়ালেটের নামে ট্যাপ করলে নম্বর কপি হয়ে অ্যাপ বা সাইট খুলবে</div>' +
      '</div>';
  }

  function donatePageHtml(){
    var cards = '';
    var groups = groupByNumber();
    for (var i = 0; i < groups.length; i++) { cards += sendCardHtml(groups[i]); }
    return '<div class="qx-donate">' +
      '<div class="qx-donate-hero">' +
        '<div class="qx-donate-heart">' + ICON_HEART + '</div>' +
        '<h2>Quranix-কে সহযোগিতা করুন</h2>' +
        '<p>আপনার সহযোগিতা অ্যাপটির উন্নয়ন ও রক্ষণাবেক্ষণে কাজে লাগবে।</p>' +
        '<span class="qx-donate-voluntary">সম্পূর্ণ ঐচ্ছিক — সহযোগিতা ছাড়াও অ্যাপ ব্যবহার করা যাবে</span>' +
      '</div>' +
      cards +
      '<details class="qx-how"><summary>কীভাবে পাঠাবেন?' + ICON_EXPAND + '</summary>' +
        '<ol class="qx-steps">' +
          '<li>উপরের “নম্বর কপি করুন” বাটনে চাপ দিন।</li>' +
          '<li>মোবাইলে bKash, Nagad, Rocket বা Upay অ্যাপ খুলে Send Money বেছে নিন এবং কপি করা নম্বর বসান।</li>' +
          '<li>সামর্থ্য অনুযায়ী পরিমাণ লিখে পিন দিয়ে সম্পন্ন করুন।</li>' +
          '<li>পাঠানোর আগে নম্বরটি আরেকবার যাচাই করে নিন।</li>' +
        '</ol>' +
      '</details>' +
      '<div class="qx-other">' +
        '<p>অ্যাপটি আপনার পরিচিতদের সাথে শেয়ার করুন এবং আমাদের জন্য দুআ করুন।</p>' +
        '<button type="button" class="qx-share-btn" data-qx-act="share">' + ICON_SHARE + '<span class="qx-share-label">অ্যাপটি শেয়ার করুন</span></button>' +
      '</div>' +
      '<p class="qx-thanks">জাযাকাল্লাহু খাইরান। আল্লাহ আপনার সহযোগিতা কবুল করুন।</p>' +
      '</div>';
  }

  function copyText(text){
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function(resolve, reject){
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject();
      } catch (err) { reject(err); }
    });
  }

  /* Temporarily changes the button label, then restores it. */
  function flashLabel(btn, text, icon){
    var label = btn.querySelector('.qx-copy-label') || btn.querySelector('.qx-share-label');
    var svg = btn.querySelector('svg');
    if (!label) return;
    var oldText = label.textContent;
    var oldIcon = svg ? svg.outerHTML : '';
    label.textContent = text;
    if (svg && icon) svg.outerHTML = icon;
    btn.disabled = true;
    setTimeout(function(){
      label.textContent = oldText;
      var cur = btn.querySelector('svg');
      if (cur && oldIcon) cur.outerHTML = oldIcon;
      btn.disabled = false;
    }, 1800);
  }

  function onCopy(btn){
    var number = btn.getAttribute('data-qx-number');
    if (!number || !isReady(number)) return;
    copyText(number).then(function(){
      flashLabel(btn, 'কপি হয়েছে', ICON_CHECK);
    }, function(){
      flashLabel(btn, 'কপি করা যায়নি');
    });
  }

  function onWallet(chip){
    var name = chip.getAttribute('data-qx-name');
    var wallet = WALLETS.find(function(item){ return item.name === name; });
    var hint = chip.closest('.qx-send-card').querySelector('.qx-send-hint');
    if (!wallet || !wallet.pkg || !isReady(wallet.number)) return;

    // Package ID, number and destination are taken only from the fixed wallet allowlist.
    var number = wallet.number;
    var pkg = wallet.pkg;
    var isAndroid = /android/i.test(navigator.userAgent);
    var store = 'https://play.google.com/store/apps/details?id=' + encodeURIComponent(pkg);
    var launch = 'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package='
      + pkg + ';S.browser_fallback_url=' + encodeURIComponent(store) + ';end';
    var site = '';
    try{
      var siteUrl = new URL(wallet.site);
      if (siteUrl.protocol === 'https:') site = siteUrl.href;
    }catch(e){}

    /* Open the new tab during the click itself so the browser's popup blocker allows it. */
    var opened = null;
    var siteNote = '';
    if (!isAndroid) {
      opened = window.open('about:blank', '_blank');
      if (opened) opened.opener = null;
    }

    /* Start the clipboard write inside the click gesture. The Android intent
       navigation runs in the same gesture so the browser does not block the app launch. */
    var copyResult = copyText(number);
    if (isAndroid) {
      /* Open the app through a MAIN/LAUNCHER intent if installed, otherwise the Play Store. */
      location.href = launch;
    } else if (opened && site) {
      opened.location.href = site;
    } else {
      if (opened) opened.close();
      siteNote = site ? ' (নতুন ট্যাব খোলা যায়নি; ব্রাউজারে পপআপের অনুমতি দিন)' : ' (এই ওয়ালেটের সাইট লিংক নেই)';
    }
    copyResult.then(function(){
      if (hint) hint.textContent = name + '-এর জন্য নম্বর কপি হয়েছে' + siteNote;
    }, function(){
      if (hint) hint.textContent = 'কপি করা যায়নি, নম্বরটি হাতে লিখে নিন';
    });
  }


  function onShare(btn){
    var data = { title: 'Quranix | বাংলা কুরআন', text: 'Quranix | বাংলা কুরআন\nঅনুবাদ • তাফসির • হাদিস • নামাজের সময় • দোয়া', url: 'https://quranix.github.io/' };
    if (navigator.share) {
      navigator.share(data).catch(function(){});
      return;
    }
    copyText(data.text + '\n' + data.url).then(function(){
      flashLabel(btn, 'লেখা কপি হয়েছে', ICON_CHECK);
    }, function(){
      flashLabel(btn, 'শেয়ার করা যায়নি');
    });
  }

  function onClick(e){
    var el = e.target && e.target.closest ? e.target.closest('[data-qx-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-qx-act');
    if (act === 'copy') onCopy(el);
    else if (act === 'share') onShare(el);
    else if (act === 'wallet') onWallet(el);
  }

  /* Called by the router for mode "donate". */
  window.qxRenderDonatePage = function(){
    showOther('সহযোগিতা করুন');
    var host = document.createElement('div');
    host.innerHTML = donatePageHtml();
    host.addEventListener('click', onClick);
    app.appendChild(host);
  };

  /* Used by the menu and search results to open the support page. */
  window.qxOpenDonate = function(){
    closeMenu();
    if (window.closeGridPopup) window.closeGridPopup();
    setMode('donate');
  };
})();
