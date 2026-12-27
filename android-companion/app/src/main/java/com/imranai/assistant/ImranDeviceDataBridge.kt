package com.imranai.assistant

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
