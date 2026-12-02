package com.freshly.premier

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.PowerManager
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var reportPrintWebView: WebView? = null
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private val fileChooserRequestCode = 1001
    private val notificationRequestCode = 2001
    private val orderChannelId = "freshly_orders_v2"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)
        createOrderNotificationChannel()
        requestNotificationPermissionIfNeeded()
        requestIgnoreBatteryOptimizationIfNeeded()
        startOrderBackgroundService()

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW

        webView.addJavascriptInterface(FreshlyBackupBridge(), "FreshlyBackup")
        webView.addJavascriptInterface(FreshlyNotificationBridge(), "FreshlyNotifications")
        webView.addJavascriptInterface(FreshlyPrintBridge(), "FreshlyPrint")

        webView.webViewClient = object : WebViewClient() {

            override fun shouldInterceptRequest(
                view: WebView?,
                request: android.webkit.WebResourceRequest?
            ): android.webkit.WebResourceResponse? {
                val url = request?.url?.toString() ?: return super.shouldInterceptRequest(view, request)
                if (url.contains("/images/")) {
                    val fileName = url.substringAfterLast("/images/").substringBefore("?")
                    val baseName = fileName.substringBeforeLast(".", fileName)
                    val candidates = listOf(
                        "images/$fileName",
                        "images/$baseName.webp",
                        "images/$baseName.jpg",
                        "images/$baseName.png",
                        "images/fallback.svg"
                    )
                    for (assetPath in candidates) {
                        try {
                            val stream = assets.open(assetPath)
                            val mime = when {
                                assetPath.endsWith(".webp") -> "image/webp"
                                assetPath.endsWith(".jpg") || assetPath.endsWith(".jpeg") -> "image/jpeg"
                                assetPath.endsWith(".png") -> "image/png"
                                assetPath.endsWith(".svg") -> "image/svg+xml"
                                else -> "application/octet-stream"
                            }
                            return android.webkit.WebResourceResponse(mime, "UTF-8", stream)
                        } catch (_: Exception) {
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                if (url.isNullOrBlank()) return false
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    return false
                }
                return try {
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(intent)
                    true
                } catch (_: Exception) {
                    false
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback

                val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                }
                return try {
                    startActivityForResult(intent, fileChooserRequestCode)
                    true
                } catch (_: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }
        }

        webView.loadUrl("file:///android_asset/index.html")
    }

    private fun createOrderNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(NotificationManager::class.java) ?: return
            val channel = NotificationChannel(
                orderChannelId,
                "طلبات Freshly الفورية",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات وصول طلبات العملاء من منيو QR"
                enableVibration(true)
                setShowBadge(true)
            }
            nm.createNotificationChannel(channel)
        }
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                notificationRequestCode
            )
        }
    }

    private fun requestIgnoreBatteryOptimizationIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = getSystemService(PowerManager::class.java)
            if (pm != null && !pm.isIgnoringBatteryOptimizations(packageName)) {
                try {
                    val intent = Intent(
                        Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                        Uri.parse("package:$packageName")
                    )
                    startActivity(intent)
                } catch (_: Exception) {
                }
            }
        }
    }

    private fun startOrderBackgroundService() {
        val intent = Intent(this, OrderBackgroundService::class.java)
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(intent)
            } else {
                startService(intent)
            }
        } catch (_: Exception) {
        }
    }

    private inner class FreshlyNotificationBridge {
        @JavascriptInterface
        fun showOrderNotification(title: String, message: String) {
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= 33 &&
                    ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                ) return@runOnUiThread

                val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
                val pendingIntent = launchIntent?.let {
                    PendingIntent.getActivity(
                        this@MainActivity, 0, it,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                }
                @Suppress("DEPRECATION")
                val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    Notification.Builder(this@MainActivity, orderChannelId)
                } else {
                    Notification.Builder(this@MainActivity)
                }
                @Suppress("DEPRECATION")
                builder.setSmallIcon(android.R.drawable.ic_dialog_info)
                    .setContentTitle(title)
                    .setContentText(message)
                    .setStyle(Notification.BigTextStyle().bigText(message))
                    .setAutoCancel(true)
                    .setPriority(Notification.PRIORITY_HIGH)
                if (pendingIntent != null) builder.setContentIntent(pendingIntent)
                val nm = getSystemService(NotificationManager::class.java)
                nm?.notify((System.currentTimeMillis() % Int.MAX_VALUE).toInt(), builder.build())
            }
        }

        @JavascriptInterface
        fun openNotificationSettings() {
            runOnUiThread {
                val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(
                        Settings.EXTRA_APP_PACKAGE, packageName
                    )
                } else {
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))
                }
                startActivity(intent)
            }
        }

        @JavascriptInterface
        fun syncKnownOrders(jsonIds: String) {
            getSharedPreferences("freshly_bg_prefs", Context.MODE_PRIVATE)
                .edit()
                .putString("known_ids", jsonIds)
                .apply()
        }

        @JavascriptInterface
        fun setAuthToken(token: String) {
            getSharedPreferences("freshly_bg_prefs", Context.MODE_PRIVATE)
                .edit()
                .putString("firebase_id_token", token)
                .apply()
        }
    }


    private inner class FreshlyPrintBridge {
        @JavascriptInterface
        fun printReport(html: String) {
            if (html.isBlank()) return
            runOnUiThread {
                try {
                    val printView = WebView(this@MainActivity)
                    reportPrintWebView = printView
                    printView.settings.javaScriptEnabled = false
                    printView.settings.defaultTextEncodingName = "UTF-8"
                    printView.webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView?, url: String?) {
                            if (view == null) return
                            try {
                                val manager = getSystemService(Context.PRINT_SERVICE) as PrintManager
                                val adapter = view.createPrintDocumentAdapter("FRESHLY Reports")
                                val attributes = PrintAttributes.Builder()
                                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape())
                                    .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                    .build()
                                manager.print("FRESHLY Reports", adapter, attributes)
                            } catch (_: Exception) {
                                android.widget.Toast.makeText(this@MainActivity, "تعذر فتح نافذة الطباعة", android.widget.Toast.LENGTH_LONG).show()
                            }
                        }
                    }
                    printView.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null)
                } catch (_: Exception) {
                    android.widget.Toast.makeText(this@MainActivity, "تعذر تجهيز التقرير للطباعة", android.widget.Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    private inner class FreshlyBackupBridge {
        @JavascriptInterface
        fun saveBackup(json: String, requestedName: String): String {
            return try {
                val stamp = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US).format(Date())
                val safeName = requestedName
                    .replace(Regex("[^A-Za-z0-9._-]"), "-")
                    .takeIf { it.endsWith(".json") } ?: "Freshly-Backup-$stamp.json"
                if (json.isBlank()) return "ERROR:لا توجد بيانات لحفظها"
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.MediaColumns.DISPLAY_NAME, safeName)
                        put(MediaStore.MediaColumns.MIME_TYPE, "application/json")
                        put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Freshly Backups")
                        put(MediaStore.MediaColumns.IS_PENDING, 1)
                    }
                    val collection = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                    val uri = contentResolver.insert(collection, values)
                        ?: return "ERROR:أندرويد لم ينشئ ملف النسخة داخل Downloads/Freshly Backups"
                    try {
                        val output = contentResolver.openOutputStream(uri, "w")
                            ?: throw IllegalStateException("تعذر فتح ملف النسخة للكتابة")
                        output.use { stream ->
                            stream.write(json.toByteArray(Charsets.UTF_8))
                            stream.flush()
                        }
                        val done = ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }
                        val updated = contentResolver.update(uri, done, null, null)
                        if (updated <= 0) throw IllegalStateException("تعذر اعتماد ملف النسخة في مجلد التنزيلات")
                        "Download/Freshly Backups/$safeName"
                    } catch (error: Exception) {
                        contentResolver.delete(uri, null, null)
                        throw error
                    }
                } else {
                    val folder = File(getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS), "Freshly Backups")
                    if (!folder.exists() && !folder.mkdirs()) return "ERROR:تعذر إنشاء مجلد النسخ الاحتياطية"
                    File(folder, safeName).writeText(json, Charsets.UTF_8)
                    folder.absolutePath + "/" + safeName
                }
            } catch (error: Exception) {
                "ERROR:" + (error.message ?: "حدث خطأ أثناء حفظ النسخة الاحتياطية")
            }
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == fileChooserRequestCode) {
            val results = WebChromeClient.FileChooserParams.parseResult(resultCode, data)
            filePathCallback?.onReceiveValue(results)
            filePathCallback = null
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            @Suppress("DEPRECATION")
            super.onBackPressed()
        }
    }
}
