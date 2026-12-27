HASSAN RAZA CRICKET — ویب سائٹ پیکج

فائلیں:
- index.html: مکمل Admin Control Panel اور Preview
- overlay.html: الگ شفاف Scoreboard Overlay
- app.js / overlay.js: اسکور کنٹرول اور overlay rendering
- style.css: موبائل/ڈیسک ٹاپ responsive ڈیزائن
- config.js: Cloud backend کی کنفیگریشن
- supabase.sql: Cloud database اور realtime کے لیے SQL
- avatar.svg: کھلاڑی کی تصویر نہ ہونے پر placeholder

اہم:
1) Admin panel میں score، wickets، overs، target، batters، bowler، photos، current/previous over، fours/sixes اور colours کنٹرول ہوتے ہیں۔
2) config.js میں Supabase URL اور anon/public key دینے اور supabase.sql چلانے کے بعد cloud sync فعال ہوگا۔
3) یہ ویب سائٹ خودکار طور پر CREX سے اسکور نہیں کھینچتی۔ اس کے لیے CREX یا کسی مجاز provider کی API/تحریری اجازت اور provider-specific integration درکار ہے۔
4) پبلک anon policy آسان setup کے لیے ہے، محفوظ production setup نہیں۔ اس سے ویب سائٹ تک رسائی رکھنے والا شخص scoreboard record بدل سکتا ہے۔ نجی استعمال کے لیے authentication اور محدود policies لگائیں۔
5) ابھی hosting خودکار طور پر نہیں ہوئی۔ GitHub/Netlify/Cloudflare account میں مالک کی اجازت کے بغیر deploy نہیں کیا جا سکتا۔
6) Prism/OBS میں overlay استعمال کرنے کے لیے hosting کے بعد overlay.html کا public URL Browser Source/Web widget میں دیں۔
