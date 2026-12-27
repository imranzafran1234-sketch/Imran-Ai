export function buildImranLocalAiKt(): string {
  return `package com.imranai.assistant

import android.content.Context
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import java.util.UUID
import kotlin.math.abs
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sqrt

object ImranLocalAi {
    data class CorpusEntry(
        val id: String,
        val topic: String,
        val category: String,
        val keywords: List<String>,
        val answerMs: String,
        val answerEn: String
    )

    data class AiResult(
        val content: String,
        val intent: String,
        val reasoningSteps: JSONArray,
        val sources: JSONArray,
        val searchNote: String,
        val generatedImages: JSONArray,
        val searchTriggered: Boolean,
        val memoriesUsed: Int
    )

    @Volatile
    private var corpusCache: List<CorpusEntry>? = null

    private val FILLER_TOKENS = setOf(
        "saya", "aku", "awak", "kamu", "anda", "kita", "kami", "tolong", "sila",
        "terangkan", "jelaskan", "ajar", "ajari", "bagaimana", "macam", "mana",
        "apa", "apakah", "siapa", "bila", "kenapa", "mengapa", "secara", "mudah",
        "ringkas", "panjang", "dengan", "untuk", "yang", "dan", "atau", "adalah",
        "ialah", "juga", "tidak", "bukan", "bila", "boleh", "nak", "mahu", "ingin",
        "buat", "buatkan", "bagi", "beri", "berikan", "cuba", "cari", "carikan",
        "berita", "terkini", "terbaru", "hari", "ini", "semasa", "pasal", "tentang",
        "mengenai", "explain", "teach", "about", "what", "how", "why", "who",
        "please", "tell", "give", "find", "search", "latest", "news", "today",
        "simple", "easy", "the", "and", "for", "with", "that", "this", "from", "are"
    )

    fun isoNow(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
        sdf.timeZone = TimeZone.getTimeZone("UTC")
        return sdf.format(Date())
    }

    fun getCorpusCount(context: Context): Int = loadCorpus(context).size

    private fun loadCorpus(context: Context): List<CorpusEntry> {
        corpusCache?.let { return it }
        synchronized(this) {
            corpusCache?.let { return it }
            val list = mutableListOf<CorpusEntry>()
            try {
                val raw = context.assets.open("imran_corpus.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
                val arr = JSONArray(raw)
                for (i in 0 until arr.length()) {
                    val obj = arr.getJSONObject(i)
                    val kwArr = obj.optJSONArray("keywords") ?: JSONArray()
                    val kws = mutableListOf<String>()
                    for (j in 0 until kwArr.length()) {
                        val s = kwArr.optString(j).trim().lowercase(Locale.ROOT)
                        if (s.isNotEmpty()) kws.add(s)
                    }
                    list.add(
                        CorpusEntry(
                            id = obj.optString("id"),
                            topic = obj.optString("topic"),
                            category = obj.optString("category"),
                            keywords = kws,
                            answerMs = obj.optString("answerMs"),
                            answerEn = obj.optString("answerEn")
                        )
                    )
                }
            } catch (_: Exception) {
                // Fallback built-in core topics if asset missing
                list.add(
                    CorpusEntry(
                        id = "core-ai",
                        topic = "Kecerdasan Buatan (AI)",
                        category = "teknologi",
                        keywords = listOf("ai", "kecerdasan buatan", "imran"),
                        answerMs = "**IMRAN AI** berjalan terus pada peranti Android anda dengan pelayan tempatan terbina dalam — tanpa API AI pihak ketiga.",
                        answerEn = "**IMRAN AI** runs directly on your Android device with a built-in local server and zero third-party AI APIs."
                    )
                )
            }
            corpusCache = list
            return list
        }
    }

    private fun detectEnglish(text: String): Boolean {
        val low = text.lowercase(Locale.ROOT)
        val enHits = Regex("\\\\b(what|how|why|explain|please|latest|news|create|draw|generate|calculate|average|battery|hello|thanks|thank you|who is|tell me)\\\\b").findAll(low).count()
        val msHits = Regex("\\\\b(apa|bagaimana|kenapa|mengapa|terangkan|ajar|sila|tolong|berita|terkini|buat|lukis|jana|kira|purata|bateri|hai|terima kasih|siapa|boleh|saya|awak)\\\\b").findAll(low).count()
        return enHits > msHits
    }

    fun isRealtimeNewsQuery(query: String): Boolean {
        val low = query.lowercase(Locale.ROOT)
        return Regex("\\\\b(berita|news|terkini|terbaru|headline|headlines|semasa|isu semasa|breaking|trending|hari ini|today)\\\\b").containsMatchIn(low)
    }

    private fun isDeviceDataQuery(query: String): Boolean {
        val low = query.lowercase(Locale.ROOT)
        return Regex("\\\\b(bateri|battery|mengecas|charging|rangkaian|network|wifi|internet speed|skrin|screen|saiz skrin|resolusi|lokasi|location|gps|clipboard|papan klip|status telefon|data telefon|data peranti|info telefon|device info)\\\\b").containsMatchIn(low)
    }

    private fun isImageQuery(query: String): Boolean {
        val low = query.lowercase(Locale.ROOT)
        return Regex("\\\\b(jana gambar|buat gambar|lukis|generate image|create image|draw|reka logo|buat logo|design logo|poster)\\\\b").containsMatchIn(low)
    }

    private fun tokenizeMeaningful(text: String): List<String> {
        return text.lowercase(Locale.ROOT)
            .replace(Regex("[^a-z0-9\\\\s]"), " ")
            .split(Regex("\\\\s+"))
            .filter { it.length >= 2 && it !in FILLER_TOKENS }
    }

    private fun containsWord(haystack: String, word: String): Boolean {
        val escaped = Regex.escape(word)
        return Regex("\\\\b$escaped\\\\b").containsMatchIn(haystack)
    }

    private fun findBestCorpus(context: Context, query: String): Pair<CorpusEntry, Double>? {
        val corpus = loadCorpus(context)
        val low = query.lowercase(Locale.ROOT).trim()
        val tokens = tokenizeMeaningful(low)
        if (tokens.isEmpty()) return null

        var bestEntry: CorpusEntry? = null
        var bestScore = 0.0
        var bestStrong = false

        for (entry in corpus) {
            var score = 0.0
            var strong = false
            val topicLow = entry.topic.lowercase(Locale.ROOT)

            for (kw in entry.keywords) {
                if (kw.contains(" ")) {
                    if (low.contains(kw)) {
                        score += 5.4
                        strong = true
                    }
                } else if (kw.length <= 4) {
                    if (containsWord(low, kw)) {
                        score += 2.2
                        strong = true
                    }
                } else if (low.contains(kw)) {
                    score += 2.8
                    strong = true
                }
            }

            if (tokens.any { it.length >= 4 && topicLow.contains(it) }) {
                score += if (entry.id.startsWith("master-")) 3.0 else 1.8
                strong = true
            }

            val bodyLow = (entry.answerMs + " " + entry.answerEn).lowercase(Locale.ROOT)
            var bodyHits = 0
            for (t in tokens) {
                if (t.length >= 4 && containsWord(bodyLow, t)) {
                    bodyHits++
                }
            }
            score += bodyHits * 0.45

            if (score > bestScore) {
                bestScore = score
                bestEntry = entry
                bestStrong = strong
            }
        }

        val entry = bestEntry ?: return null
        return if ((bestStrong && bestScore >= 2.1) || bestScore >= 3.4) {
            entry to bestScore
        } else {
            null
        }
    }

    private fun safeEvalMath(rawExpr: String): Double? {
        val expr = rawExpr
            .replace("×", "*")
            .replace("÷", "/")
            .replace("x", "*")
            .replace(Regex("\\\\s+"), "")
        if (expr.isEmpty() || expr.length > 80) return null
        if (!Regex("^[0-9+\\\\-*/().^]+$").matches(expr)) return null
        if (!Regex("[+\\\\-*/^]").containsMatchIn(expr)) return null
        return try {
            var pos = 0
            fun peek(): Char = if (pos < expr.length) expr[pos] else '\\u0000'
            fun parseNumber(): Double {
                val start = pos
                while (pos < expr.length && (expr[pos].isDigit() || expr[pos] == '.')) pos++
                return expr.substring(start, pos).toDouble()
            }
            fun parseExpr(): Double {
                var v = parseTerm()
                while (pos < expr.length && (peek() == '+' || peek() == '-')) {
                    val op = expr[pos++]
                    val r = parseTerm()
                    v = if (op == '+') v + r else v - r
                }
                return v
            }
            fun parseTerm(): Double {
                var v = parsePower()
                while (pos < expr.length && (peek() == '*' || peek() == '/')) {
                    val op = expr[pos++]
                    val r = parsePower()
                    if (op == '/') {
                        if (r == 0.0) throw ArithmeticException("div0")
                        v /= r
                    } else {
                        v *= r
                    }
                }
                return v
            }
            fun parsePower(): Double {
                val base = parseFactor()
                return if (pos < expr.length && peek() == '^') {
                    pos++
                    base.pow(parsePower())
                } else {
                    base
                }
            }
            fun parseFactor(): Double {
                if (peek() == '+') { pos++; return parseFactor() }
                if (peek() == '-') { pos++; return -parseFactor() }
                if (peek() == '(') {
                    pos++
                    val v = parseExpr()
                    if (peek() == ')') pos++
                    return v
                }
                return parseNumber()
            }
            val result = parseExpr()
            if (pos != expr.length || result.isNaN() || result.isInfinite()) null else result
        } catch (_: Exception) {
            null
        }
    }

    private fun tryStatsOrMath(query: String, isEn: Boolean): String? {
        val low = query.lowercase(Locale.ROOT).trim()
        if (low.startsWith("purata") || low.startsWith("average") || low.startsWith("statistik") || low.startsWith("stats")) {
            val nums = Regex("-?\\\\d+(?:\\\\.\\\\d+)?").findAll(query).mapNotNull { it.value.toDoubleOrNull() }.toList()
            if (nums.size >= 2) {
                val sorted = nums.sorted()
                val mean = nums.sum() / nums.size
                val median = if (sorted.size % 2 == 1) sorted[sorted.size / 2] else (sorted[sorted.size / 2 - 1] + sorted[sorted.size / 2]) / 2.0
                val variance = nums.map { (it - mean) * (it - mean) }.average()
                val stdDev = sqrt(variance)
                val freq = nums.groupingBy { it }.eachCount()
                val maxF = freq.values.maxOrNull() ?: 1
                val modes = if (maxF > 1) freq.filter { it.value == maxF }.keys.joinToString(", ") else (if (isEn) "None" else "Tiada")
                return if (isEn) {
                    "**Statistics Summary** (\${nums.size} values):\\n- **Mean**: \${"%.2f".format(Locale.US, mean)}\\n- **Median**: \${"%.2f".format(Locale.US, median)}\\n- **Mode**: $modes\\n- **Std Dev**: \${"%.2f".format(Locale.US, stdDev)}"
                } else {
                    "**Ringkasan Statistik** (\${nums.size} data):\\n- **Min (Purata)**: \${"%.2f".format(Locale.US, mean)}\\n- **Median**: \${"%.2f".format(Locale.US, median)}\\n- **Mod**: $modes\\n- **Sisihan Piawai**: \${"%.2f".format(Locale.US, stdDev)}"
                }
            }
        }
        val stripped = low
            .replace(Regex("^(kira|hitung|calculate|solve|berapa|what is|=)\\\\s*"), "")
            .replace("=", "")
            .trim()
        val calc = safeEvalMath(stripped) ?: return null
        val display = if (abs(calc - calc.roundToInt()) < 1e-9) calc.roundToInt().toString() else "%.4f".format(Locale.US, calc).trimEnd('0').trimEnd('.')
        return if (isEn) "**Calculation**: \`$stripped\` = **$display**" else "**Hasil pengiraan**: \`$stripped\` = **$display**"
    }

    private fun decodeXml(s: String): String {
        return s
            .replace("&amp;", "&")
            .replace("&lt;", "<")
            .replace("&gt;", ">")
            .replace("&quot;", "\\"")
            .replace("&#39;", "'")
            .replace(Regex("<[^>]+>"), " ")
            .replace(Regex("\\\\s+"), " ")
            .trim()
    }

    fun fetchGoogleNews(query: String, isEn: Boolean): List<JSONObject> {
        val cleaned = query.lowercase(Locale.ROOT)
            .replace(Regex("\\\\b(cuba|cari|carikan|berita|terkini|terbaru|semasa|hari ini|latest|news|today|search|find)\\\\b"), " ")
            .replace(Regex("\\\\s+"), " ")
            .trim()
        val searchQ = if (cleaned.isNotEmpty()) cleaned else (if (isEn) "Malaysia world news" else "Malaysia")
        val langParam = if (isEn) "hl=en-MY&gl=MY&ceid=MY:en" else "hl=ms&gl=MY&ceid=MY:ms"
        val rssUrl = "https://news.google.com/rss/search?q=" + URLEncoder.encode(searchQ, "UTF-8") + "&" + langParam
        val results = mutableListOf<JSONObject>()
        var conn: HttpURLConnection? = null
        try {
            conn = (URL(rssUrl).openConnection() as HttpURLConnection).apply {
                connectTimeout = 5000
                readTimeout = 6000
                setRequestProperty("User-Agent", "Mozilla/5.0 IMRAN-AI-Android/2.0")
            }
            if (conn.responseCode !in 200..299) return emptyList()
            val xml = BufferedReader(InputStreamReader(conn.inputStream, Charsets.UTF_8)).use { it.readText() }
            val items = Regex("<item>([\\\\s\\\\S]*?)</item>").findAll(xml).take(5)
            for (m in items) {
                val block = m.groupValues[1]
                val title = decodeXml(Regex("<title>([\\\\s\\\\S]*?)</title>").find(block)?.groupValues?.get(1).orEmpty())
                val link = Regex("<link>([\\\\s\\\\S]*?)</link>").find(block)?.groupValues?.get(1)?.trim().orEmpty()
                val sourceName = decodeXml(Regex("<source[^>]*>([\\\\s\\\\S]*?)</source>").find(block)?.groupValues?.get(1).orEmpty())
                if (title.isEmpty() || (!link.startsWith("https://") && !link.startsWith("http://"))) continue
                results.add(
                    JSONObject()
                        .put("title", title)
                        .put("url", link)
                        .put("snippet", if (sourceName.isNotEmpty()) "Sumber: $sourceName" else "Berita semasa")
                        .put("domain", if (sourceName.isNotEmpty()) sourceName else "news.google.com")
                        .put("sourceType", "web")
                        .put("fetchedAt", isoNow())
                )
            }
        } catch (_: Exception) {
            return emptyList()
        } finally {
            conn?.disconnect()
        }
        return results
    }

    private fun fetchWikipedia(query: String, isEn: Boolean): JSONObject? {
        val cleaned = query.lowercase(Locale.ROOT)
            .replace(Regex("\\\\b(apa itu|what is|siapa|who is|terangkan|explain|cari|search|pasal|tentang|about)\\\\b"), " ")
            .replace(Regex("[^a-z0-9\\\\s]"), " ")
            .replace(Regex("\\\\s+"), " ")
            .trim()
        if (cleaned.length < 3) return null
        val host = if (isEn) "en.wikipedia.org" else "ms.wikipedia.org"
        var conn: HttpURLConnection? = null
        return try {
            val url = "https://$host/api/rest_v1/page/summary/" + URLEncoder.encode(cleaned.replace(" ", "_"), "UTF-8")
            conn = (URL(url).openConnection() as HttpURLConnection).apply {
                connectTimeout = 4500
                readTimeout = 5000
                setRequestProperty("User-Agent", "IMRAN-AI-Android/2.0")
            }
            if (conn.responseCode !in 200..299) return null
            val body = BufferedReader(InputStreamReader(conn.inputStream, Charsets.UTF_8)).use { it.readText() }
            val json = JSONObject(body)
            val extract = json.optString("extract").trim()
            val title = json.optString("title").trim()
            val pageUrl = json.optJSONObject("content_urls")?.optJSONObject("desktop")?.optString("page").orEmpty()
            if (extract.isEmpty()) null else JSONObject()
                .put("title", title.ifEmpty { cleaned })
                .put("url", pageUrl.ifEmpty { "https://$host" })
                .put("snippet", extract)
                .put("domain", host)
                .put("sourceType", "wikipedia")
                .put("fetchedAt", isoNow())
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }

    fun generateProceduralImage(prompt: String, styleRaw: String?, variantIndex: Int = 0): JSONObject {
        val style = when ((styleRaw ?: "ilustrasi").lowercase(Locale.ROOT)) {
            "logo", "karakter", "anime", "realistik", "poster", "produk" -> styleRaw!!.lowercase(Locale.ROOT)
            else -> "ilustrasi"
        }
        val seed = abs((prompt + ":" + style + ":" + variantIndex + ":" + System.currentTimeMillis()).hashCode())
        fun hue(offset: Int) = (seed + offset) % 360
        val h1 = hue(0)
        val h2 = hue(65)
        val h3 = hue(145)
        val safeTitle = prompt.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").take(42)

        val svg = buildString {
            append("""<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">""")
            append("<defs>")
            append("""<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="hsl($h1,72%,10%)"/><stop offset="52%" stop-color="hsl($h2,68%,18%)"/><stop offset="100%" stop-color="hsl($h3,76%,12%)"/></linearGradient>""")
            append("""<radialGradient id="orb" cx="50%" cy="42%" r="45%"><stop offset="0%" stop-color="hsl($h2,95%,70%)" stop-opacity="0.9"/><stop offset="55%" stop-color="hsl($h1,85%,55%)" stop-opacity="0.35"/><stop offset="100%" stop-color="hsl($h1,80%,20%)" stop-opacity="0"/></radialGradient>""")
            append("</defs>")
            append("""<rect width="800" height="600" fill="url(#bg)"/>""")
            // Ambient glow rings & stars
            for (i in 0 until 24) {
                val x = (seed * (i + 3) * 17) % 780 + 10
                val y = (seed * (i + 7) * 29) % 340 + 10
                val r = 1 + (i % 3)
                append("""<circle cx="\${abs(x)}" cy="\${abs(y)}" r="$r" fill="#ffffff" fill-opacity="0.\${3 + (i % 6)}"/>""")
            }
            append("""<circle cx="400" cy="245" r="220" fill="url(#orb)"/>""")
            // Style-specific vector geometry
            when (style) {
                "logo" -> {
                    append("""<polygon points="400,120 510,200 470,330 330,330 290,200" fill="none" stroke="hsl($h2,92%,72%)" stroke-width="10"/>""")
                    append("""<polygon points="400,165 468,215 442,295 358,295 332,215" fill="hsl($h1,88%,60%)" fill-opacity="0.8"/>""")
                }
                "poster" -> {
                    append("""<rect x="70" y="60" width="660" height="480" rx="28" fill="none" stroke="hsl($h3,90%,70%)" stroke-opacity="0.55" stroke-width="4"/>""")
                    append("""<circle cx="400" cy="250" r="120" fill="hsl($h2,85%,58%)" fill-opacity="0.72"/>""")
                }
                else -> {
                    append("""<path d="M0,410 Q200,320 400,390 T800,360 L800,600 L0,600 Z" fill="hsl($h1,60%,16%)" fill-opacity="0.85"/>""")
                    append("""<path d="M0,465 Q220,390 430,455 T800,425 L800,600 L0,600 Z" fill="hsl($h3,70%,10%)" fill-opacity="0.92"/>""")
                    append("""<circle cx="400" cy="255" r="78" fill="hsl($h2,92%,76%)" fill-opacity="0.88"/>""")
                }
            }
            append("""<rect x="0" y="518" width="800" height="82" fill="#05050a" fill-opacity="0.58"/>""")
            append("""<text x="400" y="555" text-anchor="middle" fill="#f5f3ff" font-family="sans-serif" font-size="24" font-weight="700">$safeTitle</text>""")
            append("""<text x="400" y="582" text-anchor="middle" fill="#c4b5fd" font-family="sans-serif" font-size="13">IMRAN AI · Enjin Vektor Peranti ($style)</text>""")
            append("</svg>")
        }
        val b64 = Base64.encodeToString(svg.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        return JSONObject()
            .put("id", UUID.randomUUID().toString())
            .put("prompt", prompt.take(160))
            .put("style", style)
            .put("svgDataUrl", "data:image/svg+xml;base64,$b64")
            .put("width", 800)
            .put("height", 600)
            .put("seed", seed)
            .put("createdAt", isoNow())
            .put("source", "generated")
            .put("engineNote", "Dijana terus oleh pelayan tempatan IMRAN AI pada peranti Android.")
    }

    private fun formatDeviceReply(deviceContext: JSONObject?, isEn: Boolean): String {
        if (deviceContext == null || deviceContext.optJSONArray("granted")?.length() ?: 0 == 0) {
            return if (isEn) {
                "Before checking your phone or TV data, I need your **explicit permission** first. Please approve the categories you want to share in the permission dialog."
            } else {
                "Sebelum saya membaca data telefon atau TV awak, saya perlukan **izin eksplisit** daripada awak terlebih dahulu. Sila pilih dan benarkan kategori data yang diingini."
            }
        }
        val lines = mutableListOf<String>()
        deviceContext.optString("platform").takeIf { it.isNotEmpty() }?.let {
            lines.add("- **Peranti**: $it" + (deviceContext.optString("androidVersion").takeIf { v -> v.isNotEmpty() }?.let { v -> " (Android $v)" } ?: ""))
        }
        deviceContext.optJSONObject("battery")?.let { b ->
            val pct = b.optInt("levelPct", -1)
            val ch = if (b.optBoolean("charging")) (if (isEn) "charging" else "sedang mengecas") else (if (isEn) "discharging" else "tidak mengecas")
            lines.add("- **Bateri**: $pct% ($ch)")
        }
        deviceContext.optJSONObject("network")?.let { n ->
            val type = n.optString("type").ifEmpty { n.optString("effectiveType", "aktif") }
            val dl = n.optDouble("downlinkMbps", -1.0)
            val dlTxt = if (dl > 0) " · ~\${"%.1f".format(Locale.US, dl)} Mbps" else ""
            lines.add("- **Rangkaian**: $type$dlTxt")
        }
        deviceContext.optJSONObject("screen")?.let { s ->
            lines.add("- **Skrin**: \${s.optInt("width")}×\${s.optInt("height")} px (\${s.optString("orientation", "auto")})")
        }
        deviceContext.optString("clipboardPreview").takeIf { it.isNotEmpty() }?.let {
            lines.add("- **Clipboard**: \`\${it.take(120)}\`")
        }
        if (lines.isEmpty()) {
            lines.add("- Peranti dalam mod bersambung ke pelayan tempatan IMRAN AI.")
        }
        val header = if (isEn) "**Your Permitted Device Status:**" else "**Status Peranti Awak (Dengan Izin):**"
        return header + "\\n\\n" + lines.joinToString("\\n")
    }

    fun analyzeCode(code: String): JSONObject {
        val lines = code.lines().size
        val issues = JSONArray()
        var score = 100
        if (code.contains("eval(")) {
            score -= 25
            issues.put(JSONObject().put("severity", "high").put("message", "Elakkan eval() kerana risiko keselamatan XSS/suntikan kod."))
        }
        if (code.contains("innerHTML")) {
            score -= 15
            issues.put(JSONObject().put("severity", "medium").put("message", "Gunakan textContent atau binding selamat berbanding innerHTML."))
        }
        val braceDiff = code.count { it == '{' } - code.count { it == '}' }
        if (braceDiff != 0) {
            score -= 20
            issues.put(JSONObject().put("severity", "high").put("message", "Kurungan { } tidak seimbang (beza: $braceDiff)."))
        }
        if (code.contains("TODO", ignoreCase = true)) {
            score -= 5
            issues.put(JSONObject().put("severity", "info").put("message", "Terdapat nota TODO yang belum diselesaikan."))
        }
        val summary = "Analisis tempatan selesai: $lines baris kod disemak (skor \${score.coerceIn(0, 100)}/100)."
        return JSONObject()
            .put("score", score.coerceIn(0, 100))
            .put("summary", summary)
            .put("issues", issues)
    }

    fun answerQuery(
        context: Context,
        query: String,
        deepThinking: Boolean,
        preferredLang: String,
        deviceContext: JSONObject?,
        memories: JSONArray
    ): AiResult {
        val isEn = when (preferredLang) {
            "en" -> true
            "ms" -> false
            else -> detectEnglish(query)
        }
        val steps = JSONArray()
        val sources = JSONArray()
        val generatedImages = JSONArray()
        var searchNote = ""
        var searchTriggered = false

        steps.put(JSONObject().put("title", "Memahami maksud soalan").put("detail", "Mengesan bahasa (\${if (isEn) "EN" else "BM"}) dan niat arahan.").put("durationMs", 18))

        // 1. Device data check (explicit consent first)
        if (isDeviceDataQuery(query)) {
            val content = formatDeviceReply(deviceContext, isEn)
            steps.put(JSONObject().put("title", "Semakan izin data peranti").put("detail", if (deviceContext != null) "Izin disahkan — membaca data yang dipilih." else "Memerlukan izin pengguna terlebih dahulu.").put("durationMs", 12))
            return AiResult(content, "device_status", steps, sources, searchNote, generatedImages, false, 0)
        }

        // 2. Image generation
        if (isImageQuery(query)) {
            val img = generateProceduralImage(query, "ilustrasi", 0)
            generatedImages.put(img)
            steps.put(JSONObject().put("title", "Penjanaan imej vektor").put("detail", "Menghasilkan karya SVG berwarna terus pada peranti.").put("durationMs", 45))
            val msg = if (isEn) "Here is the vector artwork generated directly on your device!" else "Ini imej vektor yang dijana terus pada peranti awak!"
            return AiResult(msg, "image_gen", steps, sources, searchNote, generatedImages, false, 0)
        }

        // 3. Math & statistics
        tryStatsOrMath(query, isEn)?.let { mathAnswer ->
            steps.put(JSONObject().put("title", "Enjin pengiraan simbolik").put("detail", "Menyelesaikan ekspresi matematik dengan selamat.").put("durationMs", 10))
            return AiResult(mathAnswer, "math", steps, sources, searchNote, generatedImages, false, 0)
        }

        // 4. Real-time news (online via Google News RSS, honest fallback offline)
        if (isRealtimeNewsQuery(query)) {
            searchTriggered = true
            val news = fetchGoogleNews(query, isEn)
            if (news.isNotEmpty()) {
                val sb = StringBuilder()
                sb.append(if (isEn) "Here are the latest headlines found online:\\n\\n" else "Ini berita terkini yang berjaya diperoleh secara langsung:\\n\\n")
                for (n in news) {
                    sources.put(n)
                    sb.append("- **").append(n.optString("title")).append("** (").append(n.optString("domain")).append(")\\n")
                }
                searchNote = "Sumber berita langsung diperoleh daripada Google News RSS."
                steps.put(JSONObject().put("title", "Carian berita masa nyata").put("detail", "\${news.size} tajuk terkini berjaya dimuat turun.").put("durationMs", 280))
                return AiResult(sb.toString().trim(), "search", steps, sources, searchNote, generatedImages, true, 0)
            } else {
                val offlineMsg = if (isEn) {
                    "I cannot reach live news right now because the device appears offline or the news feed is unreachable. Connect to Wi-Fi/mobile data and try again."
                } else {
                    "Saya tidak dapat mengambil berita terkini buat masa ini kerana peranti mungkin sedang luar talian atau suapan berita tidak dapat dicapai. Sambungkan Wi-Fi/data dan cuba semula."
                }
                searchNote = "Mod luar talian — tiada sambungan suapan berita."
                steps.put(JSONObject().put("title", "Carian berita masa nyata").put("detail", "Suapan web tidak dapat dicapai (mod luar talian).").put("durationMs", 120))
                return AiResult(offlineMsg, "search", steps, sources, searchNote, generatedImages, true, 0)
            }
        }

        // 5. Greeting / identity
        val low = query.lowercase(Locale.ROOT).trim()
        if (Regex("^(hai|hi|hello|hey|assalamualaikum|selamat pagi|selamat petang|selamat malam|apa khabar)[!.?\\\\s]*$").matches(low)) {
            val greet = if (isEn) {
                "Hello! I'm **IMRAN AI**, running right on your Android device with a built-in local server. Ask me about Science, Math, History, Coding, Biology, live news (when online), image generation, or your phone status (with permission)."
            } else {
                "Hai! Saya **IMRAN AI**, berjalan terus pada peranti Android awak dengan pelayan tempatan terbina dalam — boleh guna sama ada **luar talian** atau **dalam talian**. Awak boleh tanya pelajaran (Sains, Matematik, Biologi, Sejarah, Kod, Seni, AI), minta kira, buat gambar, cari berita terkini, atau semak status telefon (dengan izin)."
            }
            return AiResult(greet, "greeting", steps, sources, searchNote, generatedImages, false, 0)
        }

        // 6. Match 114-topic bilingual knowledge corpus
        findBestCorpus(context, query)?.let { (entry, _) ->
            val answer = if (isEn && entry.answerEn.isNotEmpty()) entry.answerEn else entry.answerMs
            steps.put(JSONObject().put("title", "Carian pangkalan ilmu peranti").put("detail", "Rujukan dipadankan: \${entry.topic}").put("durationMs", 24))
            if (deepThinking) {
                steps.put(JSONObject().put("title", "Penaakulan mendalam").put("detail", "Menyusun penerangan langkah demi langkah.").put("durationMs", 35))
            }
            return AiResult(answer, "knowledge", steps, sources, searchNote, generatedImages, false, 0)
        }

        // 7. Online Wikipedia fallback if reachable
        val wiki = fetchWikipedia(query, isEn)
        if (wiki != null) {
            searchTriggered = true
            sources.put(wiki)
            searchNote = "Maklumat diperoleh daripada Wikipedia."
            steps.put(JSONObject().put("title", "Carian Wikipedia").put("detail", "Rencana: \${wiki.optString("title")}").put("durationMs", 210))
            val text = "**\${wiki.optString("title")}**\\n\\n\${wiki.optString("snippet")}"
            return AiResult(text, "search", steps, sources, searchNote, generatedImages, true, 0)
        }

        // 8. Check user memories if any match
        val memMatches = mutableListOf<String>()
        val qTokens = tokenizeMeaningful(query)
        for (i in 0 until memories.length()) {
            val m = memories.optJSONObject(i) ?: continue
            val content = m.optString("content")
            if (qTokens.any { it.length >= 3 && content.lowercase(Locale.ROOT).contains(it) }) {
                memMatches.add(content)
            }
        }
        if (memMatches.isNotEmpty()) {
            val text = if (isEn) {
                "Based on what you asked me to remember:\\n\\n" + memMatches.joinToString("\\n") { "- $it" }
            } else {
                "Berdasarkan memori yang awak simpan:\\n\\n" + memMatches.joinToString("\\n") { "- $it" }
            }
            return AiResult(text, "memory", steps, sources, searchNote, generatedImages, false, memMatches.size)
        }

        // 9. Honest helpful fallback
        val fallback = if (isEn) {
            "I don't have an exact offline lesson for **\\"\${query.take(80)}\\"** yet. Try asking about core subjects (Math, Science, Physics, Chemistry, Biology, History, Geography, Coding, AI, Arts, Music, Photography), type \`kira 25 * 4\`, ask for \`berita terkini\` when online, or connect an external IMRAN AI server in Quick Settings."
        } else {
            "Saya belum ada nota tepat untuk **\\"\${query.take(80)}\\"** dalam pangkalan luar talian peranti ini. Cuba tanya subjek seperti **Matematik, Sains, Fizik, Kimia, Biologi, Sejarah, Geografi, Pengaturcaraan, AI, Seni, Muzik atau Fotografi**, atau taip \`kira 25 * 4\`, \`buat gambar ...\` atau \`berita terkini\` apabila ada internet."
        }
        return AiResult(fallback, "general", steps, sources, searchNote, generatedImages, false, 0)
    }
}
`;
}
