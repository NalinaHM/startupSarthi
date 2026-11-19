# InsightIQ Mobile — React Native / Android App

The official mobile client for **InsightIQ — Financial Intelligence for SaaS Founders**.

Built with React Native and Expo, connecting directly to the shared Python FastAPI backend.

---

## 📱 Features

1. **Founder Cockpit (Dashboard):**
   * Real-time Available Cash Balance, Trailing Net Monthly Burn, and Cash Runway.
   * Color-coded Runway Risk Badges (`Healthy`, `Caution`, `Critical < 3 mo`).
   * Proactive Early Warning alerts feed (expense spikes, uncollected invoices).
   * Plain-English founder monthly briefing narrative.

2. **Mobile Ledger:**
   * Filter transactions by Revenue, Expense, or Search query.
   * Visual Cleared vs. Pending cash timing tags.
   * Long-press / button transaction deletion.

3. **Fast 3-Tap Transaction Logger (+ Log):**
   * Floating quick logger for founders on the move.
   * Preset SaaS categories (Payroll, Cloud, Marketing, Subscriptions).

4. **"Ask InsightIQ" Pocket AI Assistant:**
   * Natural-language Q&A regarding cash burn, runway, and affordability.
   * Displays verified cited metrics alongside every answer (zero AI arithmetic hallucinations).

5. **Multi-Startup Switcher & Settings:**
   * Switch between multiple startup workspaces seamlessly.
   * Create new startup workspaces with custom currency (`USD`, `INR`, `EUR`, `GBP`).
   * Configurable backend server URL.

---

## 🚀 Running Locally

### 1. Start the Shared FastAPI Backend
Ensure the InsightIQ backend is running on your machine:
```powershell
cd C:\InsightIQ-startup\backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 2. Start the Mobile App
```powershell
cd C:\InsightIQ-startup\mobile
npm install
npx expo start
```

### 3. Testing on Android
* **On Android Emulator:** Press `a` in the terminal to open in your Android Studio emulator. The default host `http://10.0.2.2:8000/api` will automatically route to your local backend.
* **On a Physical Android Device:**
  1. Install **Expo Go** from Google Play Store on your phone.
  2. Scan the QR code printed in the terminal.
  3. In the app's **Settings** tab, update the Server URL to your PC's Wi-Fi IP (e.g. `http://192.168.1.x:8000/api`).

---

## 📦 Building for Google Play Store (.aab)

When you're ready for Step 4 (Publishing to Play Store):
```powershell
npm install -g eas-cli
eas login
eas build --platform android --profile production
```
This produces the signed `insightiq.aab` bundle ready for upload to the Google Play Console.
