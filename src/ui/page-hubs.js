/* [TOP-LEVEL-PAGES] start
 * Five primary destinations. Existing feature modes remain intact as child pages.
 */
(function(){
  function page(title, groups){
    showOther(title);
    var root=mk("div","qx-nm qx-top-page");
    groups.forEach(function(group){
      var section=mk("section","qx-home-group");
      section.appendChild(mk("h2","qx-more-tools-divider",group.title));
      var list=mk("div","qx-list qx-list-spaced qx-home-dashboard-grid");
      group.items.forEach(function(item){
        list.appendChild(qxRow(item.icon,item.title,item.sub,item.action));
      });
      section.appendChild(list); root.appendChild(section);
    });
    app.innerHTML=""; app.appendChild(root);
  }
  function go(mode){ setMode(mode); }
  window.renderStudyHub=function(){
    page("স্টাডি",[
      {title:"অধ্যয়ন",items:[
        {icon:"library_books",title:"হাদিস",sub:"হাদিসগ্রন্থ ও বিষয়ভিত্তিক পাঠ",action:function(){go("hadith");}},
        {icon:"menu_book",title:"বই ও আর্টিকেল",sub:"PDF, EPUB ও নিজের সংরক্ষিত পাঠযোগ্য ফাইল",action:function(){go("library");}}
      ]}
    ]);
  };
  window.renderPrayerHub=function(){
    page("নামাজ ও ক্যালেন্ডার",[
      {title:"ইবাদত ও সময়",items:[
        {icon:"mosque",title:"নামাজের সময়",sub:"সময়সূচি, কিবলা ও নামাজ শিক্ষা",action:function(){go("prayer");}},
        {icon:"calendar_month",title:"হিজরি ক্যালেন্ডার",sub:"হিজরি তারিখ ও মাস",action:function(){go("hijri");}},
        {icon:"i_dua",title:"দোয়া ও তাসবিহ",sub:"দোয়া পড়ুন ও তাসবিহ গণনা করুন",action:function(){go("dua");}},
        {icon:"i_asma",title:"আসমাউল হুসনা",sub:"আল্লাহর সুন্দর নামসমূহ",action:function(){go("asma");}},
        {icon:"nightlight",title:"রমজান",sub:"রোজা ও রমজানের আমল",action:function(){go("ramadan");}}
      ]}
    ]);
  };
  window.renderLibraryHub=function(){
    page("লাইব্রেরি",[
      {title:"আমার সংরক্ষণ",items:[
        {icon:"bookmark",title:"বুকমার্ক ও সংরক্ষিত",sub:"সংরক্ষিত আয়াত, হাদিস ও ফোল্ডার",action:function(){go("saved");}},
        {icon:"palette",title:"হাইলাইট",sub:"রঙিন মার্ক করা আয়াত",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("highlights");}},
        {icon:"edit_note",title:"ব্যক্তিগত নোট",sub:"আয়াতে যোগ করা নোট",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("notes");}},
        {icon:"collections_bookmark",title:"স্টাডি কালেকশন",sub:"বিষয়ভিত্তিক সংগ্রহ",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("collections");}}
      ]},
      {title:"পাঠ ও অগ্রগতি",items:[
        {icon:"history",title:"পাঠের ইতিহাস",sub:"সাম্প্রতিক পাঠের তালিকা",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("history");}},
        {icon:"query_stats",title:"পাঠের অগ্রগতি",sub:"পড়ার অগ্রগতি ও পরিসংখ্যান",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("progress");}},
        {icon:"style",title:"ফ্ল্যাশকার্ড ও রিভিশন",sub:"শব্দার্থ ও হিফজ পুনরালোচনা",action:function(){if(window.qxMySpaceOpen)window.qxMySpaceOpen("flashcards");}},
        {icon:"bar_chart",title:"আমল ট্র্যাকার",sub:"দৈনন্দিন আমলের অগ্রগতি",action:function(){go("tracker");}}
      ]},
      {title:"বই ও পরিকল্পনা",items:[
        {icon:"library_books",title:"আমার বই ও ফাইল",sub:"PDF, EPUB, TXT, Markdown ও অডিও",action:function(){go("library");}},
        {icon:"calendar_month",title:"খতম প্ল্যান",sub:"কুরআন পড়ার পরিকল্পনা",action:function(){if(typeof window.renderKhatamPopup==="function")window.renderKhatamPopup();}}
      ]}
    ]);
  };
  window.renderSettingsHub=function(){
    page("সেটিংস",[
      {title:"অ্যাপ কাস্টমাইজ",items:[
        {icon:"settings",title:"সকল সেটিংস",sub:"থিম, পাঠ, ফন্ট, অডিও ও নোটিফিকেশন",action:function(){
          if(typeof window.openGridPopup==="function") window.openGridPopup("settings");
          else { var button=document.querySelector('.g-menu-item[data-popup="settings"]'); if(button) button.click(); }
        }},
        {icon:"backup",title:"ব্যাকআপ ও রিস্টোর",sub:"নিজের ডেটা সংরক্ষণ ও পুনরুদ্ধার",action:function(){
          if(typeof window.openGridPopup==="function") window.openGridPopup("backup");
          else if(typeof window.qxOpenBackupRestore==="function") window.qxOpenBackupRestore();
        }},
        {icon:"help",title:"ব্যবহার নির্দেশিকা",sub:"Quranix ব্যবহারের সহায়তা",action:function(){
          if(typeof window.openGridPopup==="function") window.openGridPopup("help");
          else { var button=document.querySelector('.g-menu-item[data-popup="help"]'); if(button)button.click(); }
        }},
        {icon:"system_update",title:"অ্যাপ আপডেট",sub:"সর্বশেষ সংস্করণ পরীক্ষা",action:function(){
          var button=document.getElementById("navUpdate"); if(button)button.click();
        }}
      ]}
    ]);
  };
})();
/* [TOP-LEVEL-PAGES] end */
