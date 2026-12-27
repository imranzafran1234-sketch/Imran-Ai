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
