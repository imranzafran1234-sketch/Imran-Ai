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
        versionCode = 1
        versionName = "1.0.0"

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
import android.webkit.DownloadListener
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView

    private fun resolveTargetUrl(intent: Intent?): String {
        val prefs = getSharedPreferences("imran_prefs", MODE_PRIVATE)
        val base = prefs.getString("server_url", BuildConfig.IMRAN_SERVER_URL)
            ?.trim()
            ?.trimEnd('/')
            ?.takeIf { it.startsWith("http://") || it.startsWith("https://") }
            ?: BuildConfig.IMRAN_SERVER_URL.trimEnd('/')

        return if (intent?.action == Intent.ACTION_ASSIST) {
            "$base/?assistant=1"
        } else {
            base
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.parseColor("#05050A")
        window.navigationBarColor = Color.parseColor("#05050A")

        webView = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#05050A"))
            isFocusable = true
            isFocusableInTouchMode = true

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                setGeolocationEnabled(true)
                useWideViewPort = true
                loadWithOverviewMode = true
                userAgentString = "$userAgentString ImranAI-Android/1.0"
            }

            addJavascriptInterface(ImranDeviceDataBridge(this@MainActivity), "ImranAndroid")

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val url = request.url.toString()
                    return if (url.startsWith("http://") || url.startsWith("https://")) {
                        false
                    } else {
                        try {
                            startActivity(Intent(Intent.ACTION_VIEW, request.url))
                        } catch (_: Exception) {}
                        true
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
                        "Muat turun melalui server sedang disediakan...",
                        Toast.LENGTH_SHORT
                    ).show()
                    return@DownloadListener
                }
                try {
                    val request = DownloadManager.Request(Uri.parse(url)).apply {
                        setMimeType(mimeType)
                        addRequestHeader("User-Agent", userAgent)
                        setTitle(URLUtil.guessFileName(url, contentDisposition, mimeType))
                        setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                        setDestinationInExternalPublicDir(
                            Environment.DIRECTORY_DOWNLOADS,
                            URLUtil.guessFileName(url, contentDisposition, mimeType)
                        )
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

        setContentView(webView)
        requestInitialNotificationPermission()
        webView.loadUrl(resolveTargetUrl(intent))

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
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
            webView.loadUrl(resolveTargetUrl(intent))
        }
    }

    fun requestOverlayIfNeeded() {
        if (!Settings.canDrawOverlays(this)) {
            startActivity(
                Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
            )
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
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.LinearInterpolator
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.core.app.NotificationCompat

class ImranAssistantOverlayService : Service() {
    private var windowManager: WindowManager? = null
    private var container: FrameLayout? = null
    private var overlayWebView: WebView? = null
    private var glowAnimator: ValueAnimator? = null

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

        val prefs = getSharedPreferences("imran_prefs", MODE_PRIVATE)
        val baseUrl = prefs.getString("server_url", BuildConfig.IMRAN_SERVER_URL)
            ?.trim()
            ?.trimEnd('/')
            ?.takeIf { it.startsWith("http://") || it.startsWith("https://") }
            ?: BuildConfig.IMRAN_SERVER_URL.trimEnd('/')

        val webView = WebView(this).apply {
            setBackgroundColor(Color.TRANSPARENT)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            addJavascriptInterface(ImranDeviceDataBridge(this@ImranAssistantOverlayService), "ImranAndroid")
            loadUrl("$baseUrl/?assistant=1")
        }

        val webParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ).apply {
            setMargins(14, 14, 14, 14)
        }
        root.addView(webView, webParams)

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
import android.os.BatteryManager
import android.os.Build
import android.webkit.JavascriptInterface
import org.json.JSONObject

class ImranDeviceDataBridge(private val context: Context) {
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

  const readme = `# IMRAN AI — Projek APK Android 9+ & Android TV (Boleh Ekstrak & Bina di GitHub)

Pelayan lalai dikonfigurasi: **${cleanUrl}**

## Cara 1: Bina & Muat Turun APK Terus dari GitHub (Percuma, Tanpa PC Berat)
1. Muat naik folder ini ke repositori GitHub anda (atau klik butang **GitHub** di AI Studio).
2. Buka tab **Actions** di GitHub → pilih **Build IMRAN AI Android 9+ & TV APK**.
3. Selepas siap (~2 minit), muat turun **IMRAN-AI-Android9-TV.apk** daripada bahagian **Artifacts** atau **Releases**.
4. Pasang fail \`.apk\` di telefon Android 9+ atau Android TV anda (benarkan *Install unknown apps* jika diminta).

## Cara 2: Ekstrak ZIP & Bina Menggunakan Android Studio
1. Ekstrak fail \`.zip\` ini.
2. Buka folder yang diekstrak di **Android Studio** (percuma).
3. Tunggu Gradle sync selesai.
4. Klik **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Fail \`.apk\` tersedia di \`app/build/outputs/apk/debug/app-debug.apk\`.

## Apa yang Disokong
- **Android 9.0 (API 28) ke atas** & **Android TV** (\`LEANBACK_LAUNCHER\` + navigasi D-Pad).
- **Split-Screen / Apps Melebar Panjang** (\`resizeableActivity="true"\`).
- **Pembantu Digital Sistem** (\`ACTION_ASSIST\` & \`VoiceInteractionService\`).
- **Tetingkap Terapung & Cahaya Hujung Warna-Warni** (\`ImranAssistantOverlayService\` dengan animasi SweepGradient RGB).
- **Toggle Quick Settings Panel Sistem Android** (\`ImranQuickSettingsTile\`).
- **Izin Data Peranti Eksplisit** (\`ImranDeviceDataBridge\` hanya membaca bateri/rangkaian/skrin apabila pengguna izinkan).

## Nota Jujur
Pelayan web prototaip tidak mempunyai Android SDK terbina dalam untuk menyusun binari \`.apk\` secara langsung di pelayar. Oleh itu, pek ini menyediakan projek Gradle Android penuh yang sedia diekstrak **dan** automasi GitHub Actions percuma untuk menjana fail \`.apk\` sebenar yang boleh dimuat turun di telefon atau TV anda.
`;

  return {
    'settings.gradle.kts': settingsGradle,
    'build.gradle.kts': rootBuildGradle,
    'gradle.properties': gradleProps,
    '.github/workflows/build-apk.yml': ghWorkflow,
    'app/build.gradle.kts': appBuildGradle,
    'app/proguard-rules.pro': proguard,
    'app/src/main/AndroidManifest.xml': manifest,
    'app/src/main/java/com/imranai/assistant/MainActivity.kt': mainActivity,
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
