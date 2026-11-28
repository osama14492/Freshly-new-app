package com.freshly.premier

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

class OrderBackgroundService : Service() {

    private val handler = Handler(Looper.getMainLooper())
    private val notifiedIds = mutableSetOf<String>()
    private var initializedFromServer = false

    private val channelId = "freshly_orders_v2"
    private val serviceChannelId = "freshly_bg_service"
    private val serviceNotifId = 9001
    private val baseDbUrl = "https://freshly-pos-default-rtdb.firebaseio.com/pendingOrders.json"

    private val pollRunnable = object : Runnable {
        override fun run() {
            Thread { checkPendingOrders() }.start()
            handler.postDelayed(this, 10000L)
        }
    }

    override fun onCreate() {
        super.onCreate()
        loadSavedIds()
        createChannels()
        startForeground(serviceNotifId, buildServiceNotification())
        handler.post(pollRunnable)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        return START_STICKY
    }

    override fun onDestroy() {
        handler.removeCallbacks(pollRunnable)
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun getAuthToken(): String {
        return try {
            getSharedPreferences("freshly_bg_prefs", Context.MODE_PRIVATE)
                .getString("firebase_id_token", "") ?: ""
        } catch (_: Exception) {
            ""
        }
    }

    private fun buildRequestUrl(): String {
        val token = getAuthToken().trim()
        return if (token.isNotEmpty()) {
            val encoded = URLEncoder.encode(token, "UTF-8")
            "$baseDbUrl?auth=$encoded"
        } else {
            baseDbUrl
        }
    }

    private fun loadSavedIds() {
        try {
            val prefs = getSharedPreferences("freshly_bg_prefs", Context.MODE_PRIVATE)
            val raw = prefs.getString("known_ids", "[]") ?: "[]"
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val id = arr.optString(i)
                if (id.isNotBlank()) notifiedIds.add(id)
            }
            if (notifiedIds.isNotEmpty()) {
                initializedFromServer = true
            }
        } catch (_: Exception) {
        }
    }

    private fun saveKnownIds() {
        try {
            val arr = JSONArray()
            notifiedIds.toList().takeLast(300).forEach { id -> arr.put(id) }
            getSharedPreferences("freshly_bg_prefs", Context.MODE_PRIVATE)
                .edit()
                .putString("known_ids", arr.toString())
                .apply()
        } catch (_: Exception) {
        }
    }

    private fun createChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(NotificationManager::class.java) ?: return

            val orderChannel = NotificationChannel(
                channelId,
                "طلبات Freshly الفورية",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات وصول طلبات العملاء من منيو QR"
                enableVibration(true)
                setShowBadge(true)
            }
            nm.createNotificationChannel(orderChannel)

            val bgChannel = NotificationChannel(
                serviceChannelId,
                "خدمة استقبال الطلبات",
                NotificationManager.IMPORTANCE_MIN
            ).apply {
                description = "تشغيل مراقبة الطلبات في الخلفية"
                setShowBadge(false)
            }
            nm.createNotificationChannel(bgChannel)
        }
    }

    @Suppress("DEPRECATION")
    private fun buildServiceNotification(): Notification {
        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val pendingIntent = launchIntent?.let {
            PendingIntent.getActivity(
                this, 0, it,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(this, serviceChannelId)
        } else {
            Notification.Builder(this)
        }
        builder.setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("FRESHLY · PREMIER")
            .setContentText("استقبال طلبات QR نشط في الخلفية")
            .setOngoing(true)
        if (pendingIntent != null) {
            builder.setContentIntent(pendingIntent)
        }
        return builder.build()
    }

    private fun checkPendingOrders() {
        try {
            val conn = (URL(buildRequestUrl()).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 6000
                readTimeout = 6000
            }
            if (conn.responseCode !in 200..299) {
                conn.disconnect()
                return
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            if (body.isBlank() || body == "null") {
                initializedFromServer = true
                return
            }
            val json = JSONObject(body)
            val keys = json.keys()
            var changed = false
            while (keys.hasNext()) {
                val k = keys.next()
                val obj = json.optJSONObject(k) ?: continue
                val status = obj.optString("status", "pending")
                if (status == "delivered" || status == "cancelled") continue

                if (!notifiedIds.contains(k)) {
                    notifiedIds.add(k)
                    changed = true
                    if (initializedFromServer) {
                        val customer = obj.optString("customer", "")
                            .ifBlank { obj.optString("customerName", k) }
                        val total = obj.opt("total")?.toString()
                            ?: obj.opt("totalEGP")?.toString() ?: ""
                        val msg = if (total.isNotEmpty()) {
                            "طلب جديد ($k) — $customer — الإجمالي: $total ج.م"
                        } else {
                            "طلب جديد ($k) — $customer"
                        }
                        triggerAlertNotification("طلب جديد من Freshly", msg)
                    }
                }
            }
            initializedFromServer = true
            if (changed) saveKnownIds()
        } catch (_: Exception) {
        }
    }

    @Suppress("DEPRECATION")
    private fun triggerAlertNotification(title: String, message: String) {
        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val pendingIntent = launchIntent?.let {
            PendingIntent.getActivity(
                this, (System.currentTimeMillis() % 100000).toInt(), it,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(this, channelId)
        } else {
            Notification.Builder(this)
        }
        builder.setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(Notification.BigTextStyle().bigText(message))
            .setAutoCancel(true)
            .setPriority(Notification.PRIORITY_HIGH)
        if (pendingIntent != null) {
            builder.setContentIntent(pendingIntent)
        }
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
        nm?.notify((System.currentTimeMillis() % Int.MAX_VALUE).toInt(), builder.build())
    }
}
