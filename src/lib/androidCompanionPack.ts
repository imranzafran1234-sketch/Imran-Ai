import JSZip from 'jszip';

export function buildAndroidCompanionFiles(serverUrl: string) {
  const cleanUrl = serverUrl.replace(/\/+$/, '') || 'https://contoh-server-anda.com';

  const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.imranai.assistant">

    <!-- Android 9+ (API 28+) & Android TV support -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <!-- Optional device data permissions (requested explicitly in-app only when user grants) -->
    <!-- <uses-permission android:name="android.permission.READ_CALENDAR" /> -->
    <!-- <uses-permission android:name="android.permission.READ_CONTACTS" /> -->

    <uses-feature android:name="android.software.leanback" android:required="false" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />

    <application
        android:label="IMRAN AI"
        android:allowBackup="true"
        android:resizeableActivity="true"
        android:supportsRtl="true"
        android:usesCleartextTraffic="true"
        android:theme="@style/Theme.AppCompat.DayNight.NoActionBar">

        <!-- Main resizable activity supporting split-screen, foldables, tall/wide phones & Android TV -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:resizeableActivity="true"
            android:launchMode="singleTask"
            android:configChanges="orientation|screenSize|smallestScreenSize|screenLayout|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
            </intent-filter>
            <!-- Digital Assistant invocation intent -->
            <intent-filter>
                <action android:name="android.intent.action.ASSIST" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <!-- Android Quick Settings Panel Tile (Android 9+ / API 28+) -->
        <service
            android:name=".ImranQuickSettingsTile"
            android:label="IMRAN AI"
            android:icon="@drawable/ic_imran_tile"
            android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE" />
            </intent-filter>
        </service>

        <!-- Floating Assistant Window + Colorful Edge Glow Overlay Service -->
        <service
            android:name=".ImranAssistantOverlayService"
            android:enabled="true"
            android:exported="false" />

        <!-- Default Digital Assistant VoiceInteractionService registration -->
        <service
            android:name=".ImranVoiceInteractionService"
            android:permission="android.permission.BIND_VOICE_INTERACTION"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.voice.VoiceInteractionService" />
            </intent-filter>
        </service>
    </application>
</manifest>
`;

  const gradle = `android {
    compileSdk 35
    defaultConfig {
        applicationId "com.imranai.assistant"
        minSdk 28 // Android 9.0 (Pie) and above
        targetSdk 35
        versionCode 1
        versionName "1.0.0"
        buildConfigField "String", "IMRAN_SERVER_URL", "\\"${cleanUrl}\\""
    }
    buildFeatures {
        buildConfig true
    }
}
`;

  const qsTile = `package com.imranai.assistant

import android.content.Intent
import android.os.Build
import android.provider.Settings
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

class ImranQuickSettingsTile : TileService() {
    override fun onClick() {
        super.onClick()
        val isActive = qsTile.state == Tile.STATE_ACTIVE
        if (isActive) {
            stopService(Intent(this, ImranAssistantOverlayService::class.java))
            qsTile.state = Tile.STATE_INACTIVE
        } else {
            if (!Settings.canDrawOverlays(this)) {
                val permIntent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivityAndCollapse(permIntent)
                return
            }
            val serviceIntent = Intent(this, ImranAssistantOverlayService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(serviceIntent)
            } else {
                startService(serviceIntent)
            }
            qsTile.state = Tile.STATE_ACTIVE
        }
        qsTile.updateTile()
    }
}
`;

  const overlayService = `package com.imranai.assistant

import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.IBinder
import android.view.Gravity
import android.view.WindowManager
import android.webkit.WebSettings
import android.webkit.WebView

class ImranAssistantOverlayService : Service() {
    private var windowManager: WindowManager? = null
    private var overlayView: WebView? = null

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
        }

        val webView = WebView(this).apply {
            setBackgroundColor(0x00000000)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            loadUrl("\${BuildConfig.IMRAN_SERVER_URL}/?assistant=1")
        }
        overlayView = webView
        windowManager?.addView(webView, params)
    }

    override fun onDestroy() {
        overlayView?.let { windowManager?.removeView(it) }
        overlayView = null
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`;

  const bridge = `package com.imranai.assistant

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.webkit.JavascriptInterface
import org.json.JSONObject

class ImranDeviceDataBridge(private val context: Context) {
    // Only invoked when user explicitly grants consent inside IMRAN AI UI
    @JavascriptInterface
    fun getBatteryInfo(consentGranted: Boolean): String {
        if (!consentGranted) return JSONObject().put("error", "PERMISSION_REQUIRED").toString()
        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
        val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
        val charging = status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL
        val pct = if (level >= 0 && scale > 0) (level * 100) / scale else -1
        return JSONObject()
            .put("levelPct", pct)
            .put("charging", charging)
            .toString()
    }
}
`;

  const readme = `# IMRAN AI — Pek Aplikasi Android 9+ & Android TV

Pelayan lalai dikonfigurasi: **${cleanUrl}**

## Apa yang disokong
1. **Android 9.0 (API 28) ke atas** — Telefon, tablet, skrin lipat, mod *split-screen / resizable* (\`resizeableActivity="true"\`).
2. **Android TV & Remote D-Pad** — Kategori \`LEANBACK_LAUNCHER\` + navigasi fokus kekunci anak panah.
3. **Pembantu Digital Sistem** — Intent \`android.intent.action.ASSIST\` & \`VoiceInteractionService\`.
4. **Tetingkap Terapung & Cahaya Hujung Warna-warni** — \`ImranAssistantOverlayService\` memuatkan \`/?assistant=1\`.
5. **Tile Quick Settings Panel Android** — \`ImranQuickSettingsTile\` membolehkan toggle pantas terus dari bar notifikasi telefon/TV.
6. **Izin Data Peranti Eksplisit** — \`ImranDeviceDataBridge\` hanya membaca data apabila pengguna memberi izin dalam aplikasi.

## Nota Jujur
Pelayar web/PWA sahaja tidak dibenarkan oleh Android OS untuk:
- Menindih tetingkap terapung ke atas aplikasi lain (\`SYSTEM_ALERT_WINDOW\`).
- Menambah Tile ke *Quick Settings Panel* sistem Android.
- Menggantikan pembantu digital lalai (\`ASSIST\`) atau membaca SMS/Kenalan peribadi.

Untuk fungsi peringkat OS tersebut, bina fail Kotlin/XML ini menggunakan **Android Studio** (percuma) sebagai aplikasi APK rasmi IMRAN AI dan sambungkan ke URL pelayan anda.
`;

  return {
    'AndroidManifest.xml': manifest,
    'app/build.gradle.snippet': gradle,
    'app/src/main/java/com/imranai/assistant/ImranQuickSettingsTile.kt': qsTile,
    'app/src/main/java/com/imranai/assistant/ImranAssistantOverlayService.kt': overlayService,
    'app/src/main/java/com/imranai/assistant/ImranDeviceDataBridge.kt': bridge,
    'README_ANDROID.md': readme,
  };
}

export async function downloadAndroidCompanionZip(serverUrl: string) {
  const zip = new JSZip();
  const files = buildAndroidCompanionFiles(serverUrl);
  for (const [name, content] of Object.entries(files)) {
    zip.file(name, content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'imran-ai-android9-tv-companion.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
