# গাংচিল (Gangchil) — আসল Android APK তৈরি করার সহজ নিয়ম

এই প্রজেক্টে **Capacitor Android** কনফিগারেশন (`capacitor.config.json`) ও **GitHub Actions অটো-বিল্ড ফাইল** (`.github/workflows/build-android-apk.yml`) যুক্ত করা হয়েছে। কোনো Android Studio বা ভারী সফটওয়্যার ছাড়াই ক্লাউড থেকে সরাসরি আসল **`gangchil-app.apk`** ফাইল ডাউনলোড করতে পারবেন।

## ধাপসমূহ

1. **প্রজেক্টটি GitHub-এ পাঠান**
   - AI Studio থেকে **GitHub** বাটনে ক্লিক করে আপনার একটি GitHub রিপোজিটরিতে কোডটি Push করুন।

2. **(ঐচ্ছিক কিন্তু প্রস্তাবিত) YouTube অটো-সিঙ্কের জন্য লাইভ URL যোগ করুন**
   - আপনার GitHub রিপোজিটরিতে যান → **Settings → Secrets and variables → Actions → Variables → New repository variable**
   - **Name:** `API_BASE_URL`
   - **Value:** আপনার AI Studio **Publish** করা লাইভ লিংক (যেমন `https://your-app.run.app`, শেষে `/` ছাড়া)।
   - এটি না দিলেও **Firestore-এর সব ভিডিও, ৭১৫টি লাইভ টিভি চ্যানেল, গ্যালাক্সি থিম, পাখির অ্যানিমেশন, HD প্লেয়ার ও অটো সাজেশন** সরাসরি APK-এর ভেতরেই চলবে।

3. **APK বিল্ড চালু করুন**
   - GitHub রিপোজিটরির **Actions** ট্যাবে যান।
   - বাম পাশ থেকে **Build Android APK (Gangchil)** সিলেক্ট করুন।
   - কোড Push হলে বিল্ড অটোমেটিক শুরু হবে—অথবা **Run workflow** বাটনে ক্লিক করে ম্যানুয়ালি চালু করুন (প্রায় ৩–৫ মিনিট সময় নেবে)।

4. **`.apk` ফাইল ডাউনলোড ও ইনস্টল করুন**
   - বিল্ড সবুজ টিক (`✓`) হলে সেটির ভেতরে ঢুকুন।
   - নিচে **Artifacts** অংশে **`gangchil-app-apk`** ক্লিক করলেই **`gangchil-app.apk`** ডাউনলোড হয়ে যাবে।
   - আনজিপ করে ফোনে ইনস্টল করুন (Android-এ প্রথমবার *Install unknown apps* অনুমতি চাইতে পারে)।
