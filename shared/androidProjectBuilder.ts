import { buildImranLocalAiKt } from './androidImranLocalAi';
import { buildImranLocalServerKt } from './androidImranLocalServer';

export const DEFAULT_SERVER_PLACEHOLDER = 'https://ais-pre-jdepryrdgxrrwmbuvyzk7h-452421907463.asia-northeast1.run.app';

export function sanitizeServerUrl(input?: string): string {
  const raw = (input || '').trim();
  if (!raw) return DEFAULT_SERVER_PLACEHOLDER;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return DEFAULT_SERVER_PLACEHOLDER;
    }
    return parsed.origin.replace(/["'\\`\r\n]/g, '');
  } catch {
    return DEFAULT_SERVER_PLACEHOLDER;
  }
}

export function buildAndroidProjectFiles(rawServerUrl?: string): Record<string, string> {
  const cleanUrl = sanitizeServerUrl(rawServerUrl);

  const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "IMRAN-AI-Android"
include(":app")
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`;

  const gradleProps = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val imranServerUrl: String = (project.findProperty("IMRAN_SERVER_URL") as String?)
    ?.trim()
    ?.takeIf { it.startsWith("http://") || it.startsWith("https://") }
    ?: "${cleanUrl}"

android {
    namespace = "com.imranai.assistant"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.imranai.assistant"
        minSdk = 28 // Android 9.0 (Pie) and above + Android TV
        targetSdk = 35
        versionCode = 3
        versionName = "2.0.0"

        buildConfigField("String", "IMRAN_SERVER_URL", "\\"\${imranServerUrl}\\"")
    }

    buildTypes {
        debug {
            applicationIdSuffix = ""
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
`;

  const proguard = `# Keep JavaScript bridge methods exposed to IMRAN AI WebView
-keepclassmembers class com.imranai.assistant.ImranDeviceDataBridge {
    @android.webkit.JavascriptInterface <methods>;
}
`;

  const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Android 9+ (API 28+) & Android TV support -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

    <uses-feature android:name="android.software.leanback" android:required="false" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />

    <application
        android:label="@string/app_name"
        android:icon="@drawable/ic_imran_launcher"
        android:banner="@drawable/tv_banner"
        android:allowBackup="true"
        android:resizeableActivity="true"
        android:supportsRtl="true"
        android:usesCleartextTraffic="true"
        android:theme="@style/Theme.ImranAi">

        <!-- Main resizable activity supporting split-screen, foldables, tall/wide phones & Android TV -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:resizeableActivity="true"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize"
            android:configChanges="orientation|screenSize|smallestScreenSize|screenLayout|keyboardHidden|uiMode">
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
            android:label="@string/tile_label"
            android:icon="@drawable/ic_imran_tile"
            android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE" />
            </intent-filter>
        </service>

        <!-- Floating Assistant Window + Colorful RGB Edge Glow Overlay Service -->
        <service
            android:name=".ImranAssistantOverlayService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Floating digital assistant window with colorful edge glow" />
        </service>

        <!-- Default Digital Assistant VoiceInteractionService registration -->
        <service
            android:name=".ImranVoiceInteractionService"
            android:permission="android.permission.BIND_VOICE_INTERACTION"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.voice.VoiceInteractionService" />
            </intent-filter>
            <meta-data
                android:name="android.voice_interaction"
                android:resource="@xml/voice_interaction_service" />
        </service>
    </application>
</manifest>
`;

  const offlineHtml = `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>IMRAN AI</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #05050a;
      --surface: #0f0d1b;
      --elev: #18142b;
      --border: rgba(168, 85, 247, 0.28);
      --text: #f5f3ff;
      --muted: #b3accf;
      --accent: #7c3aed;
      --accent2: #06b6d4;
      --danger: #f43f5e;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(circle at top right, rgba(124, 58, 237, 0.24), transparent 46%),
        radial-gradient(circle at bottom left, rgba(6, 182, 212, 0.14), transparent 42%),
        var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      padding: 18px 16px 28px;
    }
    .wrap {
      max-width: 560px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 0;
    }
    .logo {
      width: 42px;
      height: 42px;
      border-radius: 14px;
      background: linear-gradient(135deg, #7c3aed, #ec4899, #06b6d4);
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 18px;
      color: #fff;
      flex-shrink: 0;
    }
    h1 { margin: 0; font-size: 19px; letter-spacing: 0.02em; }
    .sub { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .err-title {
      font-size: 14px;
      font-weight: 700;
      color: #fda4af;
      margin: 0;
    }
    .err-desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
      color: var(--muted);
      word-break: break-word;
    }
    label {
      font-size: 12px;
      font-weight: 600;
      color: #ddd6fe;
    }
    input[type="url"], input[type="text"] {
      width: 100%;
      min-height: 44px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.16);
      background: var(--elev);
      color: var(--text);
      padding: 0 12px;
      font-size: 13px;
      outline: none;
    }
    input:focus {
      border-color: #a855f7;
      box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.25);
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    button {
      flex: 1 1 140px;
      min-height: 44px;
      border-radius: 12px;
      border: 1px solid transparent;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      color: #fff;
      padding: 0 14px;
    }
    button:focus-visible {
      outline: 3px solid #22d3ee;
      outline-offset: 2px;
    }
    .primary {
      background: linear-gradient(135deg, #7c3aed, #9333ea);
    }
    .secondary {
      background: var(--elev);
      border-color: rgba(255,255,255,0.18);
      color: var(--text);
    }
    .ghost {
      background: rgba(6, 182, 212, 0.14);
      border-color: rgba(6, 182, 212, 0.45);
      color: #cffafe;
    }
    .chat-log {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 220px;
      overflow-y: auto;
      padding: 2px 0;
    }
    .msg {
      padding: 10px 12px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.45;
      white-space: pre-wrap;
    }
    .msg.ai {
      background: rgba(124, 58, 237, 0.16);
      border: 1px solid rgba(168, 85, 247, 0.28);
    }
    .msg.user {
      background: rgba(255, 255, 255, 0.08);
      align-self: flex-end;
    }
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
      color: var(--muted);
    }
    .status {
      font-size: 12px;
      color: #a5f3fc;
      min-height: 16px;
    }
    code {
      background: rgba(255,255,255,0.08);
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="brand">
      <div class="logo">I</div>
      <div>
        <h1>IMRAN AI</h1>
        <p class="sub">Pembantu Android 9+ &amp; Android TV · Mod Sambungan &amp; Luar Talian</p>
      </div>
    </div>

    <div class="card" id="errorCard">
      <p class="err-title" id="errTitle">Sambungan Pelayan Diperlukan</p>
      <p class="err-desc" id="errDesc">Masukkan URL pelayan IMRAN AI yang aktif dan boleh dicapai (contoh: URL yang telah diterbitkan atau pelayan LAN anda).</p>
      <label for="serverUrl">URL Server App IMRAN AI</label>
      <input id="serverUrl" type="url" placeholder="https://server-anda.com atau http://192.168.1.10:3000" />
      <div class="row">
        <button class="primary" id="saveBtn" type="button">Simpan &amp; Sambung</button>
        <button class="secondary" id="retryBtn" type="button">Cuba Semula</button>
      </div>
      <div class="row">
        <button class="secondary" id="browserBtn" type="button">Buka di Pelayar</button>
        <button class="ghost" id="overlayBtn" type="button">Pembantu Terapung RGB</button>
      </div>
      <div class="status" id="statusText"></div>
    </div>

    <div class="card">
      <div class="toggle-row">
        <strong>Pembantu Asas Luar Talian</strong>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:500;">
          <input type="checkbox" id="consentToggle" />
          Izinkan data peranti
        </label>
      </div>
      <div class="chat-log" id="chatLog">
        <div class="msg ai">Hai! Sementara sambungan pelayan sedang disediakan, saya masih boleh membantu pengiraan asas, tarikh/masa, atau menyemak status telefon (jika anda beri izin di atas).</div>
      </div>
      <div class="row">
        <input id="chatInput" type="text" placeholder="Contoh: kira 125 * 8 atau status bateri" style="flex:1 1 200px;" />
        <button class="primary" id="sendBtn" type="button" style="flex:0 0 92px;">Hantar</button>
      </div>
    </div>
  </div>

  <script>
    (function () {
      var bridge = window.ImranAndroid || null;
      var params = new URLSearchParams(window.location.search);
      var errCode = params.get('code') || '';
      var failedUrl = params.get('url') || '';
      var errMsg = params.get('msg') || '';

      var errTitle = document.getElementById('errTitle');
      var errDesc = document.getElementById('errDesc');
      var serverInput = document.getElementById('serverUrl');
      var statusText = document.getElementById('statusText');
      var consentToggle = document.getElementById('consentToggle');
      var chatLog = document.getElementById('chatLog');
      var chatInput = document.getElementById('chatInput');

      var currentUrl = failedUrl || (bridge && bridge.getServerUrl ? bridge.getServerUrl() : '');
      serverInput.value = currentUrl;

      if (errCode) {
        if (errCode === '404') {
          errTitle.textContent = 'Pelayan tidak ditemui (HTTP 404)';
          errDesc.textContent = 'Pautan "' + (currentUrl || '-') + '" memulangkan ralat 404. Jika ini pautan pratonton (ais-pre), terbitkan aplikasi terlebih dahulu atau masukkan URL pelayan IMRAN AI anda yang aktif di bawah.';
        } else if (errCode === '401' || errCode === '403') {
          errTitle.textContent = 'Akses pelayan memerlukan log masuk (HTTP ' + errCode + ')';
          errDesc.textContent = 'Pelayan "' + (currentUrl || '-') + '" meminta pengesahan. Tekan "Buka di Pelayar" untuk log masuk, atau masukkan URL pelayan awam anda sendiri.';
        } else {
          errTitle.textContent = 'Gagal menyambung ke pelayan (' + errCode + ')';
          errDesc.textContent = (errMsg ? errMsg + ' · ' : '') + 'URL: ' + (currentUrl || '-') + '. Semak internet atau tukar URL Server App di bawah.';
        }
      }

      function setStatus(txt) {
        statusText.textContent = txt;
      }

      function addMsg(role, text) {
        var div = document.createElement('div');
        div.className = 'msg ' + role;
        div.textContent = text;
        chatLog.appendChild(div);
        chatLog.scrollTop = chatLog.scrollHeight;
      }

      document.getElementById('saveBtn').addEventListener('click', function () {
        var url = serverInput.value.trim();
        if (!/^https?:\\/\\//i.test(url)) {
          setStatus('Sila masukkan URL sah bermula dengan https:// atau http://');
          return;
        }
        if (bridge && bridge.saveServerUrl) {
          var ok = bridge.saveServerUrl(url);
          if (ok) {
            setStatus('Menyambung ke ' + url + '...');
          } else {
            setStatus('URL tidak sah.');
          }
        } else {
          window.location.href = url;
        }
      });

      document.getElementById('retryBtn').addEventListener('click', function () {
        setStatus('Mencuba sambungan semula...');
        if (bridge && bridge.retryServer) {
          bridge.retryServer();
        } else if (serverInput.value.trim()) {
          window.location.href = serverInput.value.trim();
        }
      });

      document.getElementById('browserBtn').addEventListener('click', function () {
        var url = serverInput.value.trim() || currentUrl;
        if (!/^https?:\\/\\//i.test(url)) {
          setStatus('Tiada URL sah untuk dibuka.');
          return;
        }
        if (bridge && bridge.openExternalUrl) {
          bridge.openExternalUrl(url);
        } else {
          window.location.href = url;
        }
      });

      document.getElementById('overlayBtn').addEventListener('click', function () {
        if (bridge && bridge.launchFloatingOverlay) {
          var started = bridge.launchFloatingOverlay();
          setStatus(started ? 'Tetingkap terapung RGB diaktifkan.' : 'Sila benarkan izin "Display over other apps" dahulu.');
        } else {
          setStatus('Fungsi overlay tersedia dalam APK Android 9+.');
        }
      });

      function safeCalc(expr) {
        var clean = expr.replace(/[^0-9+\\-*/().\\s]/g, '').trim();
        if (!clean || clean.length > 60) return null;
        if (!/[0-9]/.test(clean) || !/[+\\-*/]/.test(clean)) return null;
        try {
          var fn = Function('"use strict"; return (' + clean + ');');
          var val = fn();
          return (typeof val === 'number' && isFinite(val)) ? val : null;
        } catch (e) {
          return null;
        }
      }

      function handleChat() {
        var q = chatInput.value.trim();
        if (!q) return;
        chatInput.value = '';
        addMsg('user', q);
        var low = q.toLowerCase();

        var mathVal = safeCalc(low.replace(/^(kira|calculate|hitung)\\s*/i, ''));
        if (mathVal !== null) {
          addMsg('ai', 'Jawapan pengiraan: ' + mathVal);
          return;
        }

        if (/bateri|battery|telefon|peranti|rangkaian|wifi|skrin|device/.test(low)) {
          if (!consentToggle.checked) {
            addMsg('ai', 'Saya perlukan izin anda sebelum membaca data peranti. Tandakan kotak "Izinkan data peranti" di atas dahulu.');
            return;
          }
          if (bridge && bridge.getDeviceSnapshot) {
            try {
              var snap = JSON.parse(bridge.getDeviceSnapshot(true));
              if (snap.error) {
                addMsg('ai', 'Izin data peranti belum diberikan.');
              } else {
                addMsg('ai',
                  'Status peranti:\\n' +
                  '• Model: ' + snap.model + '\\n' +
                  '• Android: ' + snap.androidVersion + ' (SDK ' + snap.sdkInt + ')\\n' +
                  '• Bateri: ' + snap.batteryPct + '% (' + (snap.charging ? 'mengecas' : 'tidak mengecas') + ')\\n' +
                  '• Rangkaian: ' + snap.networkType + '\\n' +
                  '• Skrin: ' + snap.widthPx + 'x' + snap.heightPx + ' px'
                );
              }
            } catch (e) {
              addMsg('ai', 'Gagal membaca data peranti.');
            }
          } else {
            addMsg('ai', 'Skrin pelayar: ' + window.innerWidth + 'x' + window.innerHeight + ' px · Status: ' + (navigator.onLine ? 'Dalam talian' : 'Luar talian'));
          }
          return;
        }

        if (/masa|jam|tarikh|hari|time|date/.test(low)) {
          addMsg('ai', 'Masa sekarang: ' + new Date().toLocaleString('ms-MY'));
          return;
        }

        addMsg('ai', 'Dalam mod luar talian asas ini saya boleh buat pengiraan matematik, semak masa/tarikh, dan baca status peranti (dengan izin). Untuk perbualan penuh, jana gambar, carian berita, dan Live Voice, sambungkan URL Server App IMRAN AI di atas.');
      }

      document.getElementById('sendBtn').addEventListener('click', handleChat);
      chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') handleChat();
      });
    })();
  </script>
</body>
</html>
`;

  const mainActivity = `package com.imranai.assistant

import android.Manifest
import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.Settings
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.DownloadListener
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {
    private lateinit var rootLayout: FrameLayout
    private lateinit var webView: WebView
    private var showingFallback = false

    fun getSavedServerUrl(): String {
        val prefs = getSharedPreferences("imran_prefs", MODE_PRIVATE)
        val raw = prefs.getString("server_url", null)?.trim()?.trimEnd('/')
        // Auto-migrate away from broken/private preview URLs (ais-pre / ais-dev) to embedded server
        if (raw.isNullOrEmpty() || raw.contains("ais-pre-") || raw.contains("ais-dev-")) {
            return ImranLocalServer.getBaseUrl()
        }
        return if (raw.startsWith("http://") || raw.startsWith("https://")) {
            raw
        } else {
            ImranLocalServer.getBaseUrl()
        }
    }

    private fun resolveTargetUrl(intent: Intent?): String {
        val base = getSavedServerUrl()
        return if (intent?.action == Intent.ACTION_ASSIST) {
            "$base/?assistant=1"
        } else {
            base
        }
    }

    fun loadEmbeddedServer(intent: Intent? = null) {
        showingFallback = false
        val localBase = ImranLocalServer.ensureStarted(applicationContext)
        val target = if (intent?.action == Intent.ACTION_ASSIST) "$localBase/?assistant=1" else localBase
        webView.loadUrl(target)
    }

    fun loadConfiguredServer(intent: Intent? = null) {
        showingFallback = false
        ImranLocalServer.ensureStarted(applicationContext)
        webView.loadUrl(resolveTargetUrl(intent))
    }

    private fun showFallbackPage(code: String, url: String, message: String) {
        // If a custom external server URL fails (e.g., 404 or offline), seamlessly fall back into our embedded live app!
        if (!url.startsWith("http://127.0.0.1")) {
            runOnUiThread {
                Toast.makeText(
                    this,
                    "Pelayan luar tidak dapat dicapai ($code) — beralih ke server terbina dalam IMRAN AI.",
                    Toast.LENGTH_SHORT
                ).show()
                loadEmbeddedServer()
            }
            return
        }
        if (showingFallback) return
        showingFallback = true
        val fallbackUri = Uri.parse("file:///android_asset/imran_offline.html")
            .buildUpon()
            .appendQueryParameter("code", code)
            .appendQueryParameter("url", url)
            .appendQueryParameter("msg", message)
            .build()
            .toString()
        runOnUiThread {
            webView.loadUrl(fallbackUri)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Ensure dark system bars with crisp white icons on Android 9+ through Android 15
        window.statusBarColor = Color.parseColor("#05050A")
        window.navigationBarColor = Color.parseColor("#05050A")
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        rootLayout = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#05050A"))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#05050A"))
            isFocusable = true
            isFocusableInTouchMode = true

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = true
                allowContentAccess = true
                mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                setGeolocationEnabled(true)
                useWideViewPort = true
                loadWithOverviewMode = true
                cacheMode = WebSettings.LOAD_DEFAULT
                // Remove "; wv" marker so strict proxies/servers serve cleanly
                userAgentString = userAgentString.replace("; wv", "") + " ImranAI-Android/1.1"
            }

            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            addJavascriptInterface(ImranDeviceDataBridge(this@MainActivity), "ImranAndroid")

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val url = request.url.toString()
                    return if (
                        url.startsWith("http://") ||
                        url.startsWith("https://") ||
                        url.startsWith("file:///android_asset/")
                    ) {
                        false
                    } else {
                        try {
                            startActivity(Intent(Intent.ACTION_VIEW, request.url))
                        } catch (_: Exception) {}
                        true
                    }
                }

                override fun onReceivedHttpError(
                    view: WebView,
                    request: WebResourceRequest,
                    errorResponse: WebResourceResponse
                ) {
                    super.onReceivedHttpError(view, request, errorResponse)
                    if (request.isForMainFrame && errorResponse.statusCode >= 400) {
                        val code = errorResponse.statusCode.toString()
                        val msg = errorResponse.reasonPhrase.orEmpty()
                        showFallbackPage(code, request.url.toString(), msg)
                    }
                }

                override fun onReceivedError(
                    view: WebView,
                    request: WebResourceRequest,
                    error: WebResourceError
                ) {
                    super.onReceivedError(view, request, error)
                    if (request.isForMainFrame) {
                        val code = error.errorCode.toString()
                        val msg = error.description?.toString().orEmpty()
                        showFallbackPage(code, request.url.toString(), msg)
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onPermissionRequest(request: PermissionRequest) {
                    runOnUiThread {
                        if (ContextCompat.checkSelfPermission(
                                this@MainActivity,
                                Manifest.permission.RECORD_AUDIO
                            ) != PackageManager.PERMISSION_GRANTED
                        ) {
                            ActivityCompat.requestPermissions(
                                this@MainActivity,
                                arrayOf(Manifest.permission.RECORD_AUDIO),
                                101
                            )
                        }
                        request.grant(request.resources)
                    }
                }

                override fun onGeolocationPermissionsShowPrompt(
                    origin: String,
                    callback: GeolocationPermissions.Callback
                ) {
                    val granted = ContextCompat.checkSelfPermission(
                        this@MainActivity,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                    ) == PackageManager.PERMISSION_GRANTED
                    callback.invoke(origin, granted, false)
                }
            }

            setDownloadListener(DownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
                if (url.startsWith("blob:")) {
                    Toast.makeText(
                        this@MainActivity,
                        "Sila gunakan butang Pautan Terus ZIP untuk muat turun di Android.",
                        Toast.LENGTH_SHORT
                    ).show()
                    return@DownloadListener
                }
                try {
                    val fileName = URLUtil.guessFileName(url, contentDisposition, mimeType)
                    val request = DownloadManager.Request(Uri.parse(url)).apply {
                        setMimeType(mimeType)
                        addRequestHeader("User-Agent", userAgent)
                        setTitle(fileName)
                        setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                        setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                    }
                    val dm = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
                    dm.enqueue(request)
                    Toast.makeText(this@MainActivity, "Muat turun bermula...", Toast.LENGTH_SHORT).show()
                } catch (_: Exception) {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    } catch (_: Exception) {}
                }
            })
        }

        rootLayout.addView(webView)
        setContentView(rootLayout)

        // Apply safe-area insets so WebView never overlaps status bar, notch, or gesture bar
        ViewCompat.setOnApplyWindowInsetsListener(rootLayout) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom)
            windowInsets
        }

        requestInitialNotificationPermission()
        loadConfiguredServer(intent)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack() && !showingFallback) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (intent.action == Intent.ACTION_ASSIST) {
            loadConfiguredServer(intent)
        }
    }

    fun requestOverlayIfNeeded(): Boolean {
        return if (!Settings.canDrawOverlays(this)) {
            startActivity(
                Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
            )
            false
        } else {
            true
        }
    }

    private fun requestInitialNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(
                    this,
                    Manifest.permission.POST_NOTIFICATIONS
                ) != PackageManager.PERMISSION_GRANTED
            ) {
                ActivityCompat.requestPermissions(
                    this,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    102
                )
            }
        }
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}
`;

  const qsTile = `package com.imranai.assistant

import android.app.PendingIntent
import android.content.Intent
import android.net.Uri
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
                val permIntent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    val pi = PendingIntent.getActivity(
                        this,
                        201,
                        permIntent,
                        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
                    )
                    startActivityAndCollapse(pi)
                } else {
                    @Suppress("DEPRECATION")
                    startActivityAndCollapse(permIntent)
                }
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

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.SweepGradient
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.LinearInterpolator
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat

class ImranAssistantOverlayService : Service() {
    private var windowManager: WindowManager? = null
    private var container: FrameLayout? = null
    private var overlayWebView: WebView? = null
    private var glowAnimator: ValueAnimator? = null
    private var showingFallback = false

    private inner class EdgeGlowView(context: Context) : View(context) {
        private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 18f
        }
        private val matrix = Matrix()
        private var angle = 0f
        private val colors = intArrayOf(
            Color.parseColor("#8B5CF6"),
            Color.parseColor("#EC4899"),
            Color.parseColor("#06B6D4"),
            Color.parseColor("#10B981"),
            Color.parseColor("#F59E0B"),
            Color.parseColor("#8B5CF6")
        )

        fun setRotationAngle(deg: Float) {
            angle = deg
            invalidate()
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val cx = width / 2f
            val cy = height / 2f
            val shader = SweepGradient(cx, cy, colors, null)
            matrix.setRotate(angle, cx, cy)
            shader.setLocalMatrix(matrix)
            paint.shader = shader
            canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), paint)
        }
    }

    private fun showOverlayFallback(code: String, url: String, msg: String) {
        if (showingFallback) return
        showingFallback = true
        val fallbackUri = Uri.parse("file:///android_asset/imran_offline.html")
            .buildUpon()
            .appendQueryParameter("code", code)
            .appendQueryParameter("url", url)
            .appendQueryParameter("msg", msg)
            .build()
            .toString()
        overlayWebView?.post { overlayWebView?.loadUrl(fallbackUri) }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate() {
        super.onCreate()
        startOverlayForeground()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        val root = FrameLayout(this)
        val glowView = EdgeGlowView(this)
        root.addView(
            glowView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        val localBase = ImranLocalServer.ensureStarted(applicationContext)
        val prefs = getSharedPreferences("imran_prefs", MODE_PRIVATE)
        val rawSaved = prefs.getString("server_url", null)?.trim()?.trimEnd('/')
        val baseUrl = if (
            rawSaved.isNullOrEmpty() ||
            rawSaved.contains("ais-pre-") ||
            rawSaved.contains("ais-dev-") ||
            (!rawSaved.startsWith("http://") && !rawSaved.startsWith("https://"))
        ) {
            localBase
        } else {
            rawSaved
        }

        val webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#EE090714"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            settings.userAgentString = settings.userAgentString.replace("; wv", "") + " ImranAI-Android/1.1"
            addJavascriptInterface(ImranDeviceDataBridge(this@ImranAssistantOverlayService), "ImranAndroid")
            webViewClient = object : WebViewClient() {
                override fun onReceivedHttpError(
                    view: WebView,
                    request: WebResourceRequest,
                    errorResponse: WebResourceResponse
                ) {
                    if (request.isForMainFrame && errorResponse.statusCode >= 400) {
                        val failed = request.url.toString()
                        if (!failed.startsWith("http://127.0.0.1")) {
                            view.post { view.loadUrl("$localBase/?assistant=1") }
                        } else {
                            showOverlayFallback(
                                errorResponse.statusCode.toString(),
                                failed,
                                errorResponse.reasonPhrase.orEmpty()
                            )
                        }
                    }
                }

                override fun onReceivedError(
                    view: WebView,
                    request: WebResourceRequest,
                    error: WebResourceError
                ) {
                    if (request.isForMainFrame) {
                        val failed = request.url.toString()
                        if (!failed.startsWith("http://127.0.0.1")) {
                            view.post { view.loadUrl("$localBase/?assistant=1") }
                        } else {
                            showOverlayFallback(
                                error.errorCode.toString(),
                                failed,
                                error.description?.toString().orEmpty()
                            )
                        }
                    }
                }
            }
            loadUrl("$baseUrl/?assistant=1")
        }

        val webParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ).apply {
            setMargins(18, 92, 18, 18)
        }
        root.addView(webView, webParams)

        // Close button pill so user can always dismiss the floating overlay cleanly
        val closeBtn = TextView(this).apply {
            text = "✕ Tutup"
            setTextColor(Color.WHITE)
            textSize = 13f
            setPadding(32, 16, 32, 16)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#CC1F1638"))
                cornerRadius = 999f
                setStroke(2, Color.parseColor("#88A855F7"))
            }
            setOnClickListener { stopSelf() }
        }
        val closeParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            setMargins(0, 28, 28, 0)
        }
        root.addView(closeBtn, closeParams)

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
        }

        glowAnimator = ValueAnimator.ofFloat(0f, 360f).apply {
            duration = 4200L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            addUpdateListener { glowView.setRotationAngle(it.animatedValue as Float) }
            start()
        }

        container = root
        overlayWebView = webView
        windowManager?.addView(root, params)
    }

    private fun startOverlayForeground() {
        val channelId = "imran_assistant_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Pembantu Terapung IMRAN AI",
                NotificationManager.IMPORTANCE_LOW
            )
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(channel)
        }
        val notification: Notification = NotificationCompat.Builder(this, channelId)
            .setContentTitle("IMRAN AI aktif")
            .setContentText("Tetingkap pembantu terapung sedang berjalan.")
            .setSmallIcon(R.drawable.ic_imran_tile)
            .setOngoing(true)
            .build()
        startForeground(1001, notification)
    }

    override fun onDestroy() {
        glowAnimator?.cancel()
        glowAnimator = null
        overlayWebView?.destroy()
        overlayWebView = null
        container?.let { windowManager?.removeView(it) }
        container = null
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`;

  const voiceService = `package com.imranai.assistant

import android.content.Intent
import android.service.voice.VoiceInteractionService

class ImranVoiceInteractionService : VoiceInteractionService() {
    override fun onReady() {
        super.onReady()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val launch = Intent(this, MainActivity::class.java).apply {
            action = Intent.ACTION_ASSIST
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(launch)
        return START_NOT_STICKY
    }
}
`;

  const bridge = `package com.imranai.assistant

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.provider.Settings
import android.webkit.JavascriptInterface
import org.json.JSONObject

class ImranDeviceDataBridge(private val context: Context) {
    private fun isSafeHttpUrl(url: String?): Boolean {
        val clean = url?.trim().orEmpty()
        return clean.startsWith("http://") || clean.startsWith("https://")
    }

    @JavascriptInterface
    fun getServerUrl(): String {
        val prefs = context.getSharedPreferences("imran_prefs", Context.MODE_PRIVATE)
        val raw = prefs.getString("server_url", null)?.trim()?.trimEnd('/')
        if (raw.isNullOrEmpty() || raw.contains("ais-pre-") || raw.contains("ais-dev-")) {
            return ImranLocalServer.getBaseUrl()
        }
        return if (raw.startsWith("http://") || raw.startsWith("https://")) {
            raw
        } else {
            ImranLocalServer.getBaseUrl()
        }
    }

    @JavascriptInterface
    fun useEmbeddedServer(): Boolean {
        context.getSharedPreferences("imran_prefs", Context.MODE_PRIVATE)
            .edit()
            .remove("server_url")
            .apply()
        val act = context as? MainActivity
        if (act != null) {
            act.runOnUiThread { act.loadEmbeddedServer() }
        }
        return true
    }

    @JavascriptInterface
    fun saveServerUrl(url: String): Boolean {
        val clean = url.trim().trimEnd('/')
        if (!isSafeHttpUrl(clean)) return false
        context.getSharedPreferences("imran_prefs", Context.MODE_PRIVATE)
            .edit()
            .putString("server_url", clean)
            .apply()
        val act = context as? MainActivity
        if (act != null) {
            act.runOnUiThread { act.loadConfiguredServer() }
        }
        return true
    }

    @JavascriptInterface
    fun retryServer() {
        val act = context as? MainActivity
        if (act != null) {
            act.runOnUiThread { act.loadConfiguredServer() }
        }
    }

    @JavascriptInterface
    fun openExternalUrl(url: String): Boolean {
        val clean = url.trim()
        if (!isSafeHttpUrl(clean)) return false
        return try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(clean))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun launchFloatingOverlay(): Boolean {
        if (!Settings.canDrawOverlays(context)) {
            val permIntent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:\${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(permIntent)
            return false
        }
        val serviceIntent = Intent(context, ImranAssistantOverlayService::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(serviceIntent)
        } else {
            context.startService(serviceIntent)
        }
        return true
    }

    // Only invoked when user explicitly grants consent inside IMRAN AI UI
    @JavascriptInterface
    fun getDeviceSnapshot(consentGranted: Boolean): String {
        if (!consentGranted) {
            return JSONObject().put("error", "PERMISSION_REQUIRED").toString()
        }
        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
        val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
        val charging = status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL
        val pct = if (level >= 0 && scale > 0) (level * 100) / scale else -1

        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val net = cm.activeNetwork
        val caps = cm.getNetworkCapabilities(net)
        val networkType = when {
            caps == null -> "offline"
            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "wifi"
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "cellular"
            caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> "ethernet"
            else -> "other"
        }

        val dm = context.resources.displayMetrics
        return JSONObject()
            .put("androidVersion", Build.VERSION.RELEASE)
            .put("sdkInt", Build.VERSION.SDK_INT)
            .put("model", Build.MODEL)
            .put("batteryPct", pct)
            .put("charging", charging)
            .put("networkType", networkType)
            .put("widthPx", dm.widthPixels)
            .put("heightPx", dm.heightPixels)
            .toString()
    }
}
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">IMRAN AI</string>
    <string name="tile_label">IMRAN AI</string>
</resources>
`;

  const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.ImranAi" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="android:windowBackground">#05050A</item>
        <item name="android:statusBarColor">#05050A</item>
        <item name="android:navigationBarColor">#05050A</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:colorPrimary">#7C3AED</item>
        <item name="android:colorPrimaryDark">#05050A</item>
        <item name="android:colorAccent">#A855F7</item>
    </style>
</resources>
`;

  const tileDrawable = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M12,2L14.5,9.5L22,12L14.5,14.5L12,22L9.5,14.5L2,12L9.5,9.5Z" />
</vector>
`;

  const launcherDrawable = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <solid android:color="#0E0B1A" />
            <corners android:radius="20dp" />
        </shape>
    </item>
    <item android:drawable="@drawable/ic_imran_tile" android:gravity="center" android:width="56dp" android:height="56dp" />
</layer-list>
`;

  const tvBanner = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <gradient
                android:angle="135"
                android:startColor="#0B0718"
                android:centerColor="#4C1D95"
                android:endColor="#0891B2" />
        </shape>
    </item>
    <item android:drawable="@drawable/ic_imran_tile" android:gravity="center" android:width="64dp" android:height="64dp" />
</layer-list>
`;

  const voiceXml = `<?xml version="1.0" encoding="utf-8"?>
<voice-interaction-service
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.imranai.assistant.MainActivity"
    android:supportsAssist="true" />
`;

  const ghWorkflow = `name: Build IMRAN AI Android 9+ & TV APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:
    inputs:
      server_url:
        description: "URL pelayan IMRAN AI (pilihan)"
        required: false
        default: "${cleanUrl}"

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Setup Gradle 8.9
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.9"

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Build Debug APK
        env:
          SERVER_URL: \${{ github.event.inputs.server_url || '${cleanUrl}' }}
        run: |
          gradle assembleDebug -PIMRAN_SERVER_URL="$SERVER_URL"
          cp app/build/outputs/apk/debug/app-debug.apk IMRAN-AI-Android9-TV.apk

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: IMRAN-AI-Android9-TV-APK
          path: IMRAN-AI-Android9-TV.apk

      - name: Publish APK to GitHub Release
        if: startsWith(github.ref, 'refs/heads/')
        uses: softprops/action-gh-release@v2
        with:
          tag_name: android-apk-latest
          name: "IMRAN AI Android 9+ & TV APK"
          body: "APK rasmi dibina secara automatik dari kod sumber IMRAN AI."
          files: IMRAN-AI-Android9-TV.apk
          overwrite_files: true
`;

  const readme = `# IMRAN AI — Projek APK Android 9+ & Android TV (v1.1)

Pelayan lalai dikonfigurasi: **${cleanUrl}**

## Apa yang Telah Dibaiki dalam v1.1
- **Tiada lagi skrin hitam \`net::ERR_HTTP_RESPONSE_CODE_FAILURE\`**: Jika URL pelayan memulangkan HTTP 404/403 atau tiada internet, APK kini memaparkan skrin **IMRAN AI Luar Talian & Tetapan Server** yang kemas (dengan pembantu asas, kiraan matematik, izin data peranti, dan penukar URL pelayan!).
- **Safe-area / Status Bar Inset Android 9–15+**: Kandungan tidak lagi bertindih dengan jam/notifikasi/ikon status bar di bahagian atas telefon.
- **Tetingkap Terapung RGB + Butang Tutup**: Overlay mempunyai butang \`✕ Tutup\` dan skrin fallback sendiri jika pelayan gagal dicapai.
- **Quick Settings Tile Android 14/15**: Menggunakan \`PendingIntent\` yang serasi pada API 34+ dan \`Intent\` pada Android 9–13.
- **Nota Penting \`ais-pre-...run.app\`**: Pautan pratonton AI Studio akan memulangkan HTTP 404 jika aplikasi belum diterbitkan. Terbitkan aplikasi atau masukkan URL server awam/LAN anda terus di dalam APK!

## Cara 1: Bina & Muat Turun APK Terus dari GitHub (Percuma)
1. Tolak kemas kini ini ke repositori GitHub anda.
2. Buka tab **Actions** di GitHub → pilih **Build IMRAN AI Android 9+ & TV APK**.
3. Selepas siap (~2 minit), muat turun **IMRAN-AI-Android9-TV.apk** daripada **Artifacts** atau **Releases**.
4. Pasang APK baru di telefon Android 9+ atau Android TV anda.

## Cara 2: Ekstrak ZIP & Bina Menggunakan Android Studio
1. Ekstrak fail \`.zip\` ini.
2. Buka folder di **Android Studio** → tunggu Gradle sync selesai.
3. Klik **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Fail \`.apk\` tersedia di \`app/build/outputs/apk/debug/app-debug.apk\`.
`;

  return {
    'settings.gradle.kts': settingsGradle,
    'build.gradle.kts': rootBuildGradle,
    'gradle.properties': gradleProps,
    '.github/workflows/build-apk.yml': ghWorkflow,
    'app/build.gradle.kts': appBuildGradle,
    'app/proguard-rules.pro': proguard,
    'app/src/main/AndroidManifest.xml': manifest,
    'app/src/main/assets/imran_offline.html': offlineHtml,
    'app/src/main/java/com/imranai/assistant/MainActivity.kt': mainActivity,
    'app/src/main/java/com/imranai/assistant/ImranLocalAi.kt': buildImranLocalAiKt(),
    'app/src/main/java/com/imranai/assistant/ImranLocalServer.kt': buildImranLocalServerKt(),
    'app/src/main/java/com/imranai/assistant/ImranQuickSettingsTile.kt': qsTile,
    'app/src/main/java/com/imranai/assistant/ImranAssistantOverlayService.kt': overlayService,
    'app/src/main/java/com/imranai/assistant/ImranVoiceInteractionService.kt': voiceService,
    'app/src/main/java/com/imranai/assistant/ImranDeviceDataBridge.kt': bridge,
    'app/src/main/res/values/strings.xml': stringsXml,
    'app/src/main/res/values/themes.xml': themesXml,
    'app/src/main/res/drawable/ic_imran_tile.xml': tileDrawable,
    'app/src/main/res/drawable/ic_imran_launcher.xml': launcherDrawable,
    'app/src/main/res/drawable/tv_banner.xml': tvBanner,
    'app/src/main/res/xml/voice_interaction_service.xml': voiceXml,
    'README_ANDROID.md': readme,
  };
}
