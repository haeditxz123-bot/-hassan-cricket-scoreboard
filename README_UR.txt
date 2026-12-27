HASSAN RAZA CRICKET — مکمل مربوط ویب سائٹ پیکج

فائلیں:
- index.html / app.js: موجودہ Admin Scoreboard، manual score control اور preview
- match-centre.html / match-centre.js / match-centre.css: Live، Upcoming، Completed اور تاریخ کے مطابق Match Centre
- overlay.html / overlay.js: Prism Live Studio اور OBS کے لیے شفاف overlay
- config.js: Supabase cloud sync کی ترتیبات
- supabase.sql: Supabase table اور realtime setup
- style.css: responsive موبائل/ڈیسک ٹاپ ڈیزائن
- avatar.svg: player photo fallback

اپ لوڈ:
1) ZIP extract کریں۔
2) GitHub repository کھولیں: haeditxz123-bot/-hassan-cricket-scoreboard
3) Add file > Upload files منتخب کریں۔
4) تمام extracted فائلیں ایک ساتھ منتخب کرکے اپ لوڈ/Commit کریں۔ پرانی فائلیں overwrite ہونے دیں۔
5) GitHub Pages پہلے سے فعال ہے؛ دوبارہ Pages Settings بدلنے کی ضرورت نہیں۔

ویب سائٹ:
https://haeditxz123-bot.github.io/-hassan-cricket-scoreboard/
Match Centre:
https://haeditxz123-bot.github.io/-hassan-cricket-scoreboard/match-centre.html

استعمال:
- Match Centre میں تاریخ، format/competition اور status منتخب کریں۔
- میچ پر tap کریں؛ دستیاب تفصیلات کھلیں گی۔
- Send to scoreboard دبانے سے Admin panel میں دستیاب score data لوڈ ہوگا۔
- Prism/OBS کے لیے Copy match overlay URL دبائیں۔ اس مخصوص URL میں match ID شامل ہے اور overlay اسی میچ کا score خود 30 سیکنڈ بعد refresh کرتا ہے۔
- Manual score editing بھی برقرار ہے۔

اہم حدود اور لازمی حقیقت:
- SportScore مفت Cricket API استعمال ہوتی ہے؛ visible “Powered by SportScore” attribution لنک برقرار رکھیں۔
- API کی live list تقریباً 60 سیکنڈ، individual match detail تقریباً 30 سیکنڈ پر تازہ ہوتی ہے۔
- PSL اور IPL شامل ہیں۔ API T20، ODI اور domestic cricket کی کوریج بتاتی ہے، لیکن ہر Test، ہر قومی T20 یا ہر tournament کی دستیابی کی ضمانت نہیں دیتی۔ جو میچ API واپس نہیں کرتی وہ فہرست میں نہیں آئے گا۔
- Ball-by-ball اور player scorecard صرف ان میچز میں دکھیں گے جہاں provider یہ fields بھیجتا ہے؛ خالی player fields فرضی اعداد سے نہیں بھری جاتیں۔
- Supabase config.js میں خالی ہے۔ اسی لیے cross-device shared admin state کے لیے اپنا Supabase URL اور anon/public key درج کرنا ہوگا، اور SQL ایک بار چلانا ہوگا۔ Service-role key کبھی نہ ڈالیں۔
- Match-specific overlay URL Supabase کے بغیر بھی دوسرے ڈیوائس پر selected match کا score براہ راست fetch کرتا ہے۔
- یہ third-party score feed ہے، CREX feed نہیں۔ API uptime یا ہر میچ کی completeness کی ضمانت نہیں۔

نیا CREX URL فیچر:
- Match Centre میں CREX Match URL کے خانے میں crex.com کا HTTPS میچ لنک پیسٹ کریں۔
- Save CREX link دبانے سے لنک اسی ڈیوائس کے براؤزر میں محفوظ ہوگا۔ Open CREX سے اصل میچ کھلے گا، Clear سے لنک ہٹ جائے گا۔
- اہم: یہ فیچر CREX لنک محفوظ/کھولتا ہے؛ CREX کے اسکور کو scrape یا خودکار طور پر نقل نہیں کرتا۔ CREX کی live data کو Admin/Overlay میں لانے کے لیے CREX کی اجازت یا آفیشل API/مجاز feed درکار ہے۔ اس وقت خودکار اسکور SportScore سے اور ضرورت پر Manual Control سے آئے گا۔
- یہ لنک فی الحال دوسرے ڈیوائس کے ساتھ sync نہیں ہوتا؛ local browser storage میں محفوظ ہوتا ہے۔
