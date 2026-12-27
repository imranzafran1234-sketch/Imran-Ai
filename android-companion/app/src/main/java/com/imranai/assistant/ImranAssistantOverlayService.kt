package com.imranai.assistant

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
