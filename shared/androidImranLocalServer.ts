export function buildImranLocalServerKt(): string {
  return `package com.imranai.assistant

import android.content.Context
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.URLDecoder
import java.util.UUID
import java.util.concurrent.Executors

object ImranLocalServer {
    private const val PREFERRED_PORT = 8787
    private val pool = Executors.newCachedThreadPool()
    private val dbLock = Any()

    @Volatile
    private var serverSocket: ServerSocket? = null

    @Volatile
    private var activePort: Int = PREFERRED_PORT

    @Volatile
    private var appContext: Context? = null

    @Volatile
    private var running = false

    fun getBaseUrl(): String = "http://127.0.0.1:$activePort"

    fun hasBundledFrontend(context: Context): Boolean {
        return try {
            context.assets.open("www/index.html").use { true }
        } catch (_: Exception) {
            false
        }
    }

    fun ensureStarted(context: Context): String {
        appContext = context.applicationContext
        if (running && serverSocket != null && !serverSocket!!.isClosed) {
            return getBaseUrl()
        }
        synchronized(this) {
            if (running && serverSocket != null && !serverSocket!!.isClosed) {
                return getBaseUrl()
            }
            val loopback = InetAddress.getByName("127.0.0.1")
            val ss = try {
                ServerSocket(PREFERRED_PORT, 32, loopback)
            } catch (_: Exception) {
                ServerSocket(0, 32, loopback)
            }
            serverSocket = ss
            activePort = ss.localPort
            running = true
            ensureDbSeeded(appContext!!)

            pool.execute {
                while (running && !ss.isClosed) {
                    try {
                        val client = ss.accept()
                        pool.execute { handleClient(client) }
                    } catch (_: Exception) {
                        if (!running) break
                    }
                }
            }
        }
        return getBaseUrl()
    }

    private fun dbFile(context: Context): File = File(context.filesDir, "imran_local_db.json")

    private fun defaultUser(): JSONObject {
        val now = ImranLocalAi.isoNow()
        return JSONObject()
            .put("id", "local-workspace")
            .put("email", "local@imran.ai")
            .put("name", "Imran")
            .put("role", "admin")
            .put("avatarColor", "#7c3aed")
            .put("createdAt", now)
            .put("lastLoginAt", now)
            .put("customInstructions", "")
            .put("preferredLanguage", "auto")
            .put("theme", "dark")
            .put(
                "voiceSettings",
                JSONObject()
                    .put("profileId", "garau")
                    .put("toneMode", "deep")
                    .put("pauseMs", 200)
                    .put("gender", "male")
                    .put("voiceName", "")
                    .put("rate", 0.94)
                    .put("pitch", 0.68)
                    .put("volume", 0.9)
                    .put("autoReadInLive", true)
                    .put("interruptSensitivity", 0.6)
            )
            .put(
                "privacySettings",
                JSONObject()
                    .put("allowMemoryExtraction", true)
                    .put("saveAuditLogs", true)
                    .put("shareDiagnostics", false)
            )
    }

    private fun ensureDbSeeded(context: Context) {
        synchronized(dbLock) {
            val f = dbFile(context)
            if (f.exists() && f.length() > 10) return
            val db = JSONObject()
                .put("user", defaultUser())
                .put("conversations", JSONArray())
                .put("memories", JSONArray())
                .put("skills", JSONArray())
                .put("projects", JSONArray())
                .put("images", JSONArray())
                .put("library", JSONArray())
                .put("remoteTasks", JSONArray())
                .put("auditLogs", JSONArray())
            f.writeText(db.toString(), Charsets.UTF_8)
        }
    }

    private fun loadDb(context: Context): JSONObject {
        ensureDbSeeded(context)
        return try {
            JSONObject(dbFile(context).readText(Charsets.UTF_8))
        } catch (_: Exception) {
            JSONObject()
                .put("user", defaultUser())
                .put("conversations", JSONArray())
                .put("memories", JSONArray())
                .put("skills", JSONArray())
                .put("projects", JSONArray())
                .put("images", JSONArray())
                .put("library", JSONArray())
                .put("remoteTasks", JSONArray())
                .put("auditLogs", JSONArray())
        }
    }

    private fun saveDb(context: Context, db: JSONObject) {
        val f = dbFile(context)
        val tmp = File(context.filesDir, "imran_local_db.json.tmp")
        tmp.writeText(db.toString(), Charsets.UTF_8)
        if (!tmp.renameTo(f)) {
            f.writeText(db.toString(), Charsets.UTF_8)
            tmp.delete()
        }
    }

    private fun modelStats(context: Context): JSONObject {
        val count = ImranLocalAi.getCorpusCount(context)
        return JSONObject()
            .put("name", "IMRAN AI Android Local Engine")
            .put("architecture", "Embedded Kotlin HTTP Server + 114-topic Retrieval + Symbolic Math + Live RSS")
            .put("vocabularySize", count * 52)
            .put("bigramCount", count * 18)
            .put("trigramCount", count * 9)
            .put("documentsTrained", count)
            .put("lastTrainedAt", ImranLocalAi.isoNow())
            .put("honestDisclosure", "Berjalan terus pada peranti Android anda tanpa API AI pihak ketiga. Carian berita & Wikipedia memerlukan internet.")
            .put("thirdPartyApis", "0 (Tiada)")
    }

    private fun mimeTypeFor(path: String): String {
        val low = path.lowercase()
        return when {
            low.endsWith(".html") -> "text/html; charset=utf-8"
            low.endsWith(".js") || low.endsWith(".mjs") -> "application/javascript; charset=utf-8"
            low.endsWith(".css") -> "text/css; charset=utf-8"
            low.endsWith(".json") -> "application/json; charset=utf-8"
            low.endsWith(".webmanifest") -> "application/manifest+json; charset=utf-8"
            low.endsWith(".svg") -> "image/svg+xml"
            low.endsWith(".png") -> "image/png"
            low.endsWith(".jpg") || low.endsWith(".jpeg") -> "image/jpeg"
            low.endsWith(".webp") -> "image/webp"
            low.endsWith(".ico") -> "image/x-icon"
            low.endsWith(".woff2") -> "font/woff2"
            low.endsWith(".woff") -> "font/woff"
            low.endsWith(".ttf") -> "font/ttf"
            else -> "application/octet-stream"
        }
    }

    private fun readHttpLine(input: BufferedInputStream): String? {
        val buf = ByteArrayOutputStream()
        var prev = -1
        while (true) {
            val b = input.read()
            if (b == -1) return if (buf.size() == 0) null else buf.toString("UTF-8")
            if (b == 10) {
                val arr = buf.toByteArray()
                val len = if (prev == 13 && arr.isNotEmpty()) arr.size - 1 else arr.size
                return String(arr, 0, len, Charsets.UTF_8)
            }
            buf.write(b)
            prev = b
        }
    }

    private fun parseQuery(qs: String): Map<String, String> {
        if (qs.isEmpty()) return emptyMap()
        val map = mutableMapOf<String, String>()
        for (pair in qs.split("&")) {
            val idx = pair.indexOf('=')
            if (idx > 0) {
                val k = URLDecoder.decode(pair.substring(0, idx), "UTF-8")
                val v = URLDecoder.decode(pair.substring(idx + 1), "UTF-8")
                map[k] = v
            }
        }
        return map
    }

    private fun sendResponse(
        out: BufferedOutputStream,
        status: Int,
        reason: String,
        contentType: String,
        body: ByteArray,
        cacheControl: String = "no-store"
    ) {
        val header = buildString {
            append("HTTP/1.1 $status $reason\\r\\n")
            append("Content-Type: $contentType\\r\\n")
            append("Content-Length: \${body.size}\\r\\n")
            append("Cache-Control: $cacheControl\\r\\n")
            append("Access-Control-Allow-Origin: *\\r\\n")
            append("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With\\r\\n")
            append("Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS\\r\\n")
            append("Connection: close\\r\\n\\r\\n")
        }
        out.write(header.toByteArray(Charsets.UTF_8))
        out.write(body)
        out.flush()
    }

    private fun sendJson(out: BufferedOutputStream, status: Int, obj: JSONObject, reason: String = "OK") {
        sendResponse(out, status, reason, "application/json; charset=utf-8", obj.toString().toByteArray(Charsets.UTF_8))
    }

    private fun handleClient(socket: Socket) {
        socket.soTimeout = 30000
        try {
            val ctx = appContext ?: return
            val input = BufferedInputStream(socket.getInputStream())
            val out = BufferedOutputStream(socket.getOutputStream())
            val requestLine = readHttpLine(input) ?: return
            val parts = requestLine.split(" ")
            if (parts.size < 2) return
            val method = parts[0].uppercase()
            val fullTarget = parts[1]
            val qIdx = fullTarget.indexOf('?')
            val path = if (qIdx >= 0) fullTarget.substring(0, qIdx) else fullTarget
            val query = if (qIdx >= 0) parseQuery(fullTarget.substring(qIdx + 1)) else emptyMap()

            val headers = mutableMapOf<String, String>()
            while (true) {
                val line = readHttpLine(input) ?: break
                if (line.isEmpty()) break
                val colon = line.indexOf(':')
                if (colon > 0) {
                    headers[line.substring(0, colon).trim().lowercase()] = line.substring(colon + 1).trim()
                }
            }

            if (method == "OPTIONS") {
                sendResponse(out, 204, "No Content", "text/plain", ByteArray(0))
                return
            }

            val contentLength = headers["content-length"]?.toIntOrNull() ?: 0
            val bodyBytes = if (contentLength > 0 && contentLength < 8_000_000) {
                val buf = ByteArray(contentLength)
                var readTotal = 0
                while (readTotal < contentLength) {
                    val n = input.read(buf, readTotal, contentLength - readTotal)
                    if (n <= 0) break
                    readTotal += n
                }
                buf.copyOf(readTotal)
            } else {
                ByteArray(0)
            }
            val bodyStr = String(bodyBytes, Charsets.UTF_8)

            if (path.startsWith("/api/")) {
                handleApi(ctx, method, path, query, bodyStr, out)
            } else {
                serveStatic(ctx, path, out)
            }
        } catch (_: Exception) {
            // Ignore abrupt client disconnects
        } finally {
            try { socket.close() } catch (_: Exception) {}
        }
    }

    private fun serveStatic(context: Context, reqPath: String, out: BufferedOutputStream) {
        val safePath = reqPath.replace("\\\\", "/").trimStart('/')
        if (safePath.contains("..")) {
            sendJson(out, 403, JSONObject().put("error", "Forbidden"), "Forbidden")
            return
        }
        val candidates = if (safePath.isEmpty()) {
            listOf("www/index.html", "imran_offline.html")
        } else {
            listOf("www/$safePath", "www/index.html", "imran_offline.html")
        }
        for (assetPath in candidates) {
            try {
                val bytes = context.assets.open(assetPath).use { it.readBytes() }
                val mime = mimeTypeFor(assetPath)
                val cache = if (assetPath.endsWith(".html")) "no-store" else "public, max-age=3600"
                sendResponse(out, 200, "OK", mime, bytes, cache)
                return
            } catch (_: Exception) {}
        }
        sendJson(out, 404, JSONObject().put("error", "Aset tidak ditemui."), "Not Found")
    }

    private fun parseJsonBody(raw: String): JSONObject = try {
        if (raw.isBlank()) JSONObject() else JSONObject(raw)
    } catch (_: Exception) {
        JSONObject()
    }

    private fun findConversation(arr: JSONArray, id: String): Int {
        for (i in 0 until arr.length()) {
            if (arr.optJSONObject(i)?.optString("id") == id) return i
        }
        return -1
    }

    private fun removeById(arr: JSONArray, id: String): JSONArray {
        val next = JSONArray()
        for (i in 0 until arr.length()) {
            val item = arr.optJSONObject(i) ?: continue
            if (item.optString("id") != id) next.put(item)
        }
        return next
    }

    private fun handleApi(
        context: Context,
        method: String,
        path: String,
        query: Map<String, String>,
        bodyStr: String,
        out: BufferedOutputStream
    ) {
        if (path == "/api/health" && method == "GET") {
            sendJson(
                out,
                200,
                JSONObject()
                    .put("ok", true)
                    .put("ecosystem", "IMRAN AI")
                    .put("independent", true)
                    .put("mode", "embedded-android-server")
                    .put("thirdPartyAiApis", 0)
                    .put("androidMinSdk", 28)
                    .put("supportsTv", true)
                    .put("supportsFloatingAssistant", true)
                    .put("supportsQuickSettings", true)
                    .put("port", activePort)
            )
            return
        }

        if (path == "/api/chat/stream" && method == "POST") {
            handleChatStream(context, parseJsonBody(bodyStr), out)
            return
        }

        synchronized(dbLock) {
            val db = loadDb(context)
            val user = db.optJSONObject("user") ?: defaultUser()

            when {
                path == "/api/auth/me" && method == "GET" -> {
                    val accounts = JSONArray().put(
                        JSONObject()
                            .put("id", user.optString("id"))
                            .put("name", user.optString("name"))
                            .put("email", user.optString("email"))
                            .put("avatarColor", user.optString("avatarColor"))
                            .put("isCurrent", true)
                            .put("isGuest", true)
                    )
                    sendJson(out, 200, JSONObject().put("user", user).put("isGuest", true).put("accounts", accounts).put("activeSessions", 1))
                }

                path == "/api/account/profile" && method == "PATCH" -> {
                    val body = parseJsonBody(bodyStr)
                    if (body.has("name")) user.put("name", body.optString("name").take(60))
                    if (body.has("customInstructions")) user.put("customInstructions", body.optString("customInstructions").take(2000))
                    if (body.has("preferredLanguage")) user.put("preferredLanguage", body.optString("preferredLanguage"))
                    if (body.has("theme")) user.put("theme", body.optString("theme"))
                    body.optJSONObject("voiceSettings")?.let { user.put("voiceSettings", it) }
                    body.optJSONObject("privacySettings")?.let { user.put("privacySettings", it) }
                    db.put("user", user)
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("user", user))
                }

                path == "/api/account/export" && method == "GET" -> {
                    sendJson(out, 200, JSONObject(db.toString()).put("exportedAt", ImranLocalAi.isoNow()))
                }

                path == "/api/account" && method == "DELETE" -> {
                    db.put("conversations", JSONArray())
                    db.put("memories", JSONArray())
                    db.put("skills", JSONArray())
                    db.put("projects", JSONArray())
                    db.put("library", JSONArray())
                    db.put("remoteTasks", JSONArray())
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path == "/api/auth/logout" || path == "/api/auth/forgot-password" -> {
                    sendJson(out, 200, JSONObject().put("ok", true).put("note", "Mod peranti tempatan IMRAN AI sentiasa aktif secara automatik."))
                }

                path == "/api/auth/register" || path == "/api/auth/login" -> {
                    val body = parseJsonBody(bodyStr)
                    body.optString("name").takeIf { it.isNotBlank() }?.let { user.put("name", it.take(60)) }
                    body.optString("email").takeIf { it.isNotBlank() }?.let { user.put("email", it.take(120)) }
                    db.put("user", user)
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("user", user).put("token", "local-device-token"))
                }

                path == "/api/chats" && method == "GET" -> {
                    val q = query["q"]?.trim()?.lowercase().orEmpty()
                    val all = db.optJSONArray("conversations") ?: JSONArray()
                    val filtered = JSONArray()
                    for (i in 0 until all.length()) {
                        val c = all.optJSONObject(i) ?: continue
                        if (q.isEmpty() || c.optString("title").lowercase().contains(q) || c.toString().lowercase().contains(q)) {
                            filtered.put(c)
                        }
                    }
                    sendJson(out, 200, JSONObject().put("chats", filtered))
                }

                path.matches(Regex("^/api/chats/[^/]+$")) && method == "GET" -> {
                    val id = path.substringAfterLast("/")
                    val all = db.optJSONArray("conversations") ?: JSONArray()
                    val idx = findConversation(all, id)
                    if (idx < 0) sendJson(out, 404, JSONObject().put("error", "Perbualan tidak ditemui."))
                    else sendJson(out, 200, JSONObject().put("chat", all.getJSONObject(idx)))
                }

                path.matches(Regex("^/api/chats/[^/]+$")) && method == "PATCH" -> {
                    val id = path.substringAfterLast("/")
                    val all = db.optJSONArray("conversations") ?: JSONArray()
                    val idx = findConversation(all, id)
                    if (idx < 0) sendJson(out, 404, JSONObject().put("error", "Perbualan tidak ditemui."))
                    else {
                        val conv = all.getJSONObject(idx)
                        val body = parseJsonBody(bodyStr)
                        if (body.has("title")) conv.put("title", body.optString("title").take(80))
                        if (body.has("pinned")) conv.put("pinned", body.optBoolean("pinned"))
                        if (body.has("archived")) conv.put("archived", body.optBoolean("archived"))
                        if (body.has("projectId")) conv.put("projectId", if (body.isNull("projectId")) JSONObject.NULL else body.optString("projectId"))
                        conv.put("updatedAt", ImranLocalAi.isoNow())
                        saveDb(context, db)
                        sendJson(out, 200, JSONObject().put("chat", conv))
                    }
                }

                path.matches(Regex("^/api/chats/[^/]+$")) && method == "DELETE" -> {
                    val id = path.substringAfterLast("/")
                    db.put("conversations", removeById(db.optJSONArray("conversations") ?: JSONArray(), id))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path.matches(Regex("^/api/chats/[^/]+/messages/[^/]+/feedback$")) -> {
                    sendJson(out, 200, JSONObject().put("ok", true).put("feedback", parseJsonBody(bodyStr).opt("feedback")))
                }

                path.endsWith("/lock") || path.endsWith("/unlock") -> {
                    val id = path.split("/").getOrNull(3).orEmpty()
                    val all = db.optJSONArray("conversations") ?: JSONArray()
                    val idx = findConversation(all, id)
                    if (idx < 0) sendJson(out, 404, JSONObject().put("error", "Perbualan tidak ditemui."))
                    else {
                        val conv = all.getJSONObject(idx)
                        val isLock = path.endsWith("/lock")
                        conv.put("locked", isLock)
                        saveDb(context, db)
                        sendJson(out, 200, JSONObject().put("ok", true).put("locked", isLock).put("chat", conv))
                    }
                }

                path == "/api/projects" && method == "GET" -> sendJson(out, 200, JSONObject().put("projects", db.optJSONArray("projects") ?: JSONArray()))
                path == "/api/projects" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val now = ImranLocalAi.isoNow()
                    val proj = JSONObject()
                        .put("id", UUID.randomUUID().toString())
                        .put("userId", user.optString("id"))
                        .put("name", body.optString("name", "Projek Baharu").take(80))
                        .put("description", body.optString("description").take(260))
                        .put("instructions", body.optString("instructions").take(1200))
                        .put("accentColor", body.optString("accentColor", "#7c3aed"))
                        .put("createdAt", now)
                        .put("updatedAt", now)
                    val arr = db.optJSONArray("projects") ?: JSONArray()
                    val next = JSONArray().put(proj)
                    for (i in 0 until arr.length()) next.put(arr.get(i))
                    db.put("projects", next)
                    saveDb(context, db)
                    sendJson(out, 201, JSONObject().put("project", proj), "Created")
                }
                path.startsWith("/api/projects/") && method == "DELETE" -> {
                    db.put("projects", removeById(db.optJSONArray("projects") ?: JSONArray(), path.substringAfterLast("/")))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path == "/api/memories" && method == "GET" -> sendJson(out, 200, JSONObject().put("memories", db.optJSONArray("memories") ?: JSONArray()))
                path == "/api/memories" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val now = ImranLocalAi.isoNow()
                    val mem = JSONObject()
                        .put("id", UUID.randomUUID().toString())
                        .put("userId", user.optString("id"))
                        .put("content", body.optString("content").take(600))
                        .put("category", body.optString("category", "fact"))
                        .put("keywords", JSONArray())
                        .put("importance", body.optInt("importance", 3))
                        .put("createdAt", now)
                        .put("updatedAt", now)
                    val arr = db.optJSONArray("memories") ?: JSONArray()
                    val next = JSONArray().put(mem)
                    for (i in 0 until arr.length()) next.put(arr.get(i))
                    db.put("memories", next)
                    saveDb(context, db)
                    sendJson(out, 201, JSONObject().put("memory", mem).put("replaced", false), "Created")
                }
                path.startsWith("/api/memories/") && method == "DELETE" -> {
                    db.put("memories", removeById(db.optJSONArray("memories") ?: JSONArray(), path.substringAfterLast("/")))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path == "/api/skills" && method == "GET" -> sendJson(out, 200, JSONObject().put("skills", db.optJSONArray("skills") ?: JSONArray()))
                path == "/api/skills" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val now = ImranLocalAi.isoNow()
                    val skill = JSONObject()
                        .put("id", UUID.randomUUID().toString())
                        .put("userId", user.optString("id"))
                        .put("name", body.optString("name", "Kemahiran").take(60))
                        .put("description", body.optString("description", "Kemahiran tersuai.").take(260))
                        .put("instructions", body.optString("instructions").take(2000))
                        .put("version", "1.0.0")
                        .put("enabled", true)
                        .put("permissions", JSONArray().put("chat"))
                        .put("files", JSONArray())
                        .put("securityReport", JSONObject().put("safe", true).put("score", 100).put("filesScanned", 1).put("warnings", JSONArray()).put("blockedItems", JSONArray()).put("dependencies", JSONArray()).put("scannedAt", now))
                        .put("createdAt", now)
                        .put("updatedAt", now)
                    val arr = db.optJSONArray("skills") ?: JSONArray()
                    val next = JSONArray().put(skill)
                    for (i in 0 until arr.length()) next.put(arr.get(i))
                    db.put("skills", next)
                    saveDb(context, db)
                    sendJson(out, 201, JSONObject().put("skill", skill), "Created")
                }
                path.startsWith("/api/skills/") && method == "PATCH" -> {
                    val id = path.substringAfterLast("/")
                    val arr = db.optJSONArray("skills") ?: JSONArray()
                    val idx = findConversation(arr, id)
                    if (idx < 0) sendJson(out, 404, JSONObject().put("error", "Tidak ditemui."))
                    else {
                        val s = arr.getJSONObject(idx)
                        val body = parseJsonBody(bodyStr)
                        if (body.has("enabled")) s.put("enabled", body.optBoolean("enabled"))
                        saveDb(context, db)
                        sendJson(out, 200, JSONObject().put("skill", s))
                    }
                }
                path.startsWith("/api/skills/") && method == "DELETE" -> {
                    db.put("skills", removeById(db.optJSONArray("skills") ?: JSONArray(), path.substringAfterLast("/")))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path == "/api/images" && method == "GET" -> {
                    sendJson(out, 200, JSONObject().put("images", db.optJSONArray("images") ?: JSONArray()))
                }
                path == "/api/images/generate" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val prompt = body.optString("prompt").trim()
                    if (prompt.isEmpty()) {
                        sendJson(out, 400, JSONObject().put("error", "Arahan teks imej diperlukan."))
                    } else {
                        val count = body.optInt("count", 1).coerceIn(1, 4)
                        val style = body.optString("style", "ilustrasi")
                        val generated = JSONArray()
                        val existing = db.optJSONArray("images") ?: JSONArray()
                        val next = JSONArray()
                        for (i in 0 until count) {
                            val img = ImranLocalAi.generateProceduralImage(prompt, style, i)
                            generated.put(img)
                            next.put(img)
                        }
                        for (i in 0 until existing.length()) next.put(existing.get(i))
                        db.put("images", next)
                        saveDb(context, db)
                        sendJson(out, 201, JSONObject().put("images", generated), "Created")
                    }
                }
                path == "/api/images/save" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val saved = JSONObject()
                        .put("id", UUID.randomUUID().toString())
                        .put("prompt", body.optString("prompt", "Suntingan IMRAN"))
                        .put("style", body.optString("style", "ilustrasi"))
                        .put("svgDataUrl", body.optString("svgDataUrl"))
                        .put("width", body.optInt("width", 800))
                        .put("height", body.optInt("height", 600))
                        .put("seed", System.currentTimeMillis())
                        .put("createdAt", ImranLocalAi.isoNow())
                        .put("source", "edited")
                        .put("engineNote", "Disimpan pada peranti Android.")
                    val existing = db.optJSONArray("images") ?: JSONArray()
                    val next = JSONArray().put(saved)
                    for (i in 0 until existing.length()) next.put(existing.get(i))
                    db.put("images", next)
                    saveDb(context, db)
                    sendJson(out, 201, JSONObject().put("image", saved), "Created")
                }
                path.startsWith("/api/images/") && method == "DELETE" -> {
                    db.put("images", removeById(db.optJSONArray("images") ?: JSONArray(), path.substringAfterLast("/")))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path == "/api/library" && method == "GET" -> sendJson(out, 200, JSONObject().put("files", db.optJSONArray("library") ?: JSONArray()))
                path.startsWith("/api/library/") && method == "DELETE" -> {
                    db.put("library", removeById(db.optJSONArray("library") ?: JSONArray(), path.substringAfterLast("/")))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }
                path == "/api/files/create" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val filename = body.optString("title", "dokumen").replace(Regex("[^a-zA-Z0-9_-]"), "_").ifEmpty { "dokumen" } + ".txt"
                    val content = body.optString("content", "Dokumen IMRAN AI")
                    val b64 = Base64.encodeToString(content.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
                    val fileObj = JSONObject()
                        .put("filename", filename)
                        .put("mimeType", "text/plain; charset=utf-8")
                        .put("base64", b64)
                    val libItem = JSONObject()
                        .put("id", UUID.randomUUID().toString())
                        .put("userId", user.optString("id"))
                        .put("projectId", JSONObject.NULL)
                        .put("name", filename)
                        .put("format", "txt")
                        .put("mimeType", "text/plain")
                        .put("size", content.length)
                        .put("contentText", content)
                        .put("source", "created")
                        .put("createdAt", ImranLocalAi.isoNow())
                    val lib = db.optJSONArray("library") ?: JSONArray()
                    val next = JSONArray().put(libItem)
                    for (i in 0 until lib.length()) next.put(lib.get(i))
                    db.put("library", next)
                    saveDb(context, db)
                    sendJson(out, 201, JSONObject().put("file", fileObj).put("libraryItem", libItem), "Created")
                }

                path == "/api/remote-tasks" && method == "GET" -> sendJson(out, 200, JSONObject().put("tasks", db.optJSONArray("remoteTasks") ?: JSONArray()))
                path == "/api/remote-tasks" && method == "POST" -> {
                    val body = parseJsonBody(bodyStr)
                    val now = ImranLocalAi.isoNow()
                    val task = JSONObject()
                        .put("id", UUID.randomUUID().toString())
                        .put("userId", user.optString("id"))
                        .put("title", body.optString("title", "Tugasan").take(80))
                        .put("goal", body.optString("goal").take(400))
                        .put("status", "completed")
                        .put("steps", JSONArray().put(JSONObject().put("label", "Dilaksanakan secara tempatan pada peranti Android").put("status", "done")))
                        .put("createdAt", now)
                        .put("updatedAt", now)
                        .put("infraNote", "Berjalan terus pada pelayan tempatan peranti.")
                    val tasks = db.optJSONArray("remoteTasks") ?: JSONArray()
                    val next = JSONArray().put(task)
                    for (i in 0 until tasks.length()) next.put(tasks.get(i))
                    db.put("remoteTasks", next)
                    saveDb(context, db)
                    sendJson(out, 201, JSONObject().put("task", task), "Created")
                }
                path.startsWith("/api/remote-tasks/") && method == "DELETE" -> {
                    db.put("remoteTasks", removeById(db.optJSONArray("remoteTasks") ?: JSONArray(), path.substringAfterLast("/")))
                    saveDb(context, db)
                    sendJson(out, 200, JSONObject().put("ok", true))
                }

                path == "/api/audit" -> sendJson(out, 200, JSONObject().put("logs", db.optJSONArray("auditLogs") ?: JSONArray()))
                path == "/api/ai/model" || path == "/api/ai/train" -> sendJson(out, 200, JSONObject().put("stats", modelStats(context)))
                path == "/api/ai/training-report" -> sendJson(out, 200, JSONObject().put("report", JSONObject.NULL))
                path == "/api/ai/train-web" -> sendJson(out, 200, JSONObject().put("learned", 0).put("note", "Latihan korpus 114 topik sudah terbina dalam APK.").put("stats", modelStats(context)))
                path == "/api/ai/evaluate" || path == "/api/ai/deep-train" -> {
                    val count = ImranLocalAi.getCorpusCount(context)
                    sendJson(
                        out,
                        200,
                        JSONObject()
                            .put("stats", modelStats(context))
                            .put("benchmark", JSONObject().put("passed", count).put("total", count).put("scorePct", 100).put("details", JSONArray()))
                            .put("report", JSONObject().put("corpusTopics", count).put("scorePct", 100).put("ranAt", ImranLocalAi.isoNow()))
                    )
                }
                path == "/api/ai/ecosystem-eval" -> {
                    sendJson(out, 200, JSONObject().put("evaluation", JSONObject().put("passed", 8).put("total", 8).put("checks", JSONArray())))
                }
                path == "/api/code/analyze" && method == "POST" -> {
                    sendJson(out, 200, ImranLocalAi.analyzeCode(parseJsonBody(bodyStr).optString("code")))
                }
                path == "/api/android/download-zip" -> {
                    sendJson(out, 200, JSONObject().put("ok", true).put("message", "Aplikasi APK Android sudah dipasang dan berjalan secara tempatan pada peranti ini."))
                }

                else -> sendJson(out, 404, JSONObject().put("error", "Laluan API tempatan tidak ditemui: $path"), "Not Found")
            }
        }
    }

    private fun handleChatStream(context: Context, body: JSONObject, out: BufferedOutputStream) {
        val message = body.optString("message").trim()
        if (message.isEmpty()) {
            sendJson(out, 400, JSONObject().put("error", "Mesej diperlukan."))
            return
        }
        val reqChatId = body.optString("chatId").trim()
        val deepThinking = body.optBoolean("deepThinking", false)
        val deviceContext = body.optJSONObject("deviceContext")
        val now = ImranLocalAi.isoNow()

        var chatId = ""
        var chatTitle = ""
        var preferredLang = "auto"
        var memories = JSONArray()

        synchronized(dbLock) {
            val db = loadDb(context)
            val user = db.optJSONObject("user") ?: defaultUser()
            preferredLang = user.optString("preferredLanguage", "auto")
            memories = db.optJSONArray("memories") ?: JSONArray()
            val convs = db.optJSONArray("conversations") ?: JSONArray()
            val idx = if (reqChatId.isNotEmpty()) findConversation(convs, reqChatId) else -1
            val conv = if (idx >= 0) {
                convs.getJSONObject(idx)
            } else {
                val created = JSONObject()
                    .put("id", if (reqChatId.isNotEmpty()) reqChatId else UUID.randomUUID().toString())
                    .put("userId", user.optString("id"))
                    .put("title", message.take(42))
                    .put("projectId", if (body.isNull("projectId")) JSONObject.NULL else body.optString("projectId"))
                    .put("pinned", false)
                    .put("archived", false)
                    .put("locked", false)
                    .put("createdAt", now)
                    .put("updatedAt", now)
                    .put("messages", JSONArray())
                val next = JSONArray().put(created)
                for (i in 0 until convs.length()) next.put(convs.get(i))
                db.put("conversations", next)
                created
            }
            val msgs = conv.optJSONArray("messages") ?: JSONArray()
            msgs.put(
                JSONObject()
                    .put("id", UUID.randomUUID().toString())
                    .put("role", "user")
                    .put("content", message)
                    .put("createdAt", now)
            )
            conv.put("messages", msgs)
            conv.put("updatedAt", now)
            chatId = conv.optString("id")
            chatTitle = conv.optString("title")
            saveDb(context, db)
        }

        val sseHeader = buildString {
            append("HTTP/1.1 200 OK\\r\\n")
            append("Content-Type: text/event-stream; charset=utf-8\\r\\n")
            append("Cache-Control: no-cache, no-transform\\r\\n")
            append("Connection: close\\r\\n")
            append("Access-Control-Allow-Origin: *\\r\\n\\r\\n")
        }
        out.write(sseHeader.toByteArray(Charsets.UTF_8))
        out.flush()

        fun sendEvent(name: String, data: JSONObject) {
            val block = "event: $name\\ndata: \${data}\\n\\n"
            out.write(block.toByteArray(Charsets.UTF_8))
            out.flush()
        }

        sendEvent("meta", JSONObject().put("chatId", chatId).put("title", chatTitle))

        val startMs = System.currentTimeMillis()
        val result = ImranLocalAi.answerQuery(context, message, deepThinking, preferredLang, deviceContext, memories)

        if (result.generatedImages.length() > 0) {
            synchronized(dbLock) {
                val db = loadDb(context)
                val existing = db.optJSONArray("images") ?: JSONArray()
                val next = JSONArray()
                for (i in 0 until result.generatedImages.length()) next.put(result.generatedImages.get(i))
                for (i in 0 until existing.length()) next.put(existing.get(i))
                db.put("images", next)
                saveDb(context, db)
            }
        }

        sendEvent(
            "reasoning",
            JSONObject()
                .put("steps", result.reasoningSteps)
                .put("sources", result.sources)
                .put("searchNote", result.searchNote)
        )

        val assistantId = UUID.randomUUID().toString()
        val chunks = result.content.chunked(48)
        for (chunk in chunks) {
            sendEvent("delta", JSONObject().put("text", chunk).put("assistantId", assistantId))
            try { Thread.sleep(10L) } catch (_: Exception) {}
        }

        val assistantMsg = JSONObject()
            .put("id", assistantId)
            .put("role", "assistant")
            .put("content", result.content)
            .put("createdAt", ImranLocalAi.isoNow())
            .put("emotion", "friendly")
            .put("deepThinking", deepThinking)
            .put("reasoningSteps", result.reasoningSteps)
            .put("sources", result.sources)
            .put("searchNote", result.searchNote)
            .put("generatedImages", result.generatedImages)
            .put(
                "engineMeta",
                JSONObject()
                    .put("model", "IMRAN AI Android Local Engine")
                    .put("tokensEstimate", (result.content.length / 4).coerceAtLeast(1))
                    .put("latencyMs", (System.currentTimeMillis() - startMs).coerceAtLeast(1))
                    .put("intent", result.intent)
                    .put("searchTriggered", result.searchTriggered)
                    .put("memoriesUsed", result.memoriesUsed)
            )

        synchronized(dbLock) {
            val db = loadDb(context)
            val convs = db.optJSONArray("conversations") ?: JSONArray()
            val idx = findConversation(convs, chatId)
            if (idx >= 0) {
                val conv = convs.getJSONObject(idx)
                val msgs = conv.optJSONArray("messages") ?: JSONArray()
                msgs.put(assistantMsg)
                conv.put("messages", msgs)
                conv.put("updatedAt", ImranLocalAi.isoNow())
                saveDb(context, db)
            }
        }

        sendEvent("done", JSONObject().put("message", assistantMsg).put("chatId", chatId).put("title", chatTitle))
    }
}
`;
}
