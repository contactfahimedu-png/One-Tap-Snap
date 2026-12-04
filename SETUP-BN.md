# গুগল লগইন + Gemini AI সেটআপ (বাংলা)

## ১. গুগল লগইন চালু করা (ফ্রি)
1. https://console.firebase.google.com → **Add project** (বিলিং লাগবে না)।
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**।
3. **Authentication → Settings → Authorized domains → Add domain** → `তোমারইউজারনেম.github.io`।
4. **Build → Firestore Database → Create database**, তারপর README-র Rules পেস্ট করে Publish।
5. **Project settings → Your apps → Web app** থেকে `apiKey`, `authDomain`, `projectId`, `appId` কপি করো।
6. GitHub repo → **Settings → Secrets and variables → Actions → Variables** → এই নামে ৪টা যোগ করো:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`
7. **Actions → Deploy to GitHub Pages → Run workflow** (মান বদলালে অবশ্যই আবার রান করতে হবে)।
8. অ্যাপে **More → Google account** খুলে দেখো। কিছু বাকি থাকলে ওখানেই নাম আর ঠিক কী করতে হবে লেখা থাকবে।

## ২. Gemini দিয়ে ছবি এডিট
**সবচেয়ে সহজ (নিজের key):** https://aistudio.google.com থেকে API key নাও → অ্যাপে যেকোনো ডিজাইন খুলে **🤖 AI → Use my own Gemini key** এ পেস্ট করো। ইমেজ মডেল ফ্রি টিয়ারে নেই, তাই ওই key-র প্রজেক্টে বিলিং চালু থাকতে হবে।

**গুগল অ্যাকাউন্ট দিয়ে (key ছাড়া):** README-র "Extra steps for Gemini through the Google account" ধাপগুলো করো (Blaze প্ল্যান + AI Logic + App Check)। খরচ তোমার Firebase প্রজেক্ট থেকে যাবে, ইউজারের নিজের Gemini সাবস্ক্রিপশন থেকে নয়। বাজেট অ্যালার্ট আর স্পেন্ড ক্যাপ অবশ্যই দিও।
