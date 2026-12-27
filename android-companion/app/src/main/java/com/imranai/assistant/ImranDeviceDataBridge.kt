package com.imranai.assistant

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
                Uri.parse("package:${context.packageName}")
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
