package com.imranai.assistant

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
