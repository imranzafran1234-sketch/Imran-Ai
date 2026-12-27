# Keep JavaScript bridge methods exposed to IMRAN AI WebView
-keepclassmembers class com.imranai.assistant.ImranDeviceDataBridge {
    @android.webkit.JavascriptInterface <methods>;
}
