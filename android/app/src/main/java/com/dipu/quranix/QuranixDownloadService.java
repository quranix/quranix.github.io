package com.dipu.quranix;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import androidx.core.app.NotificationCompat;

// Keeps the process alive while the WebView downloads a package.
// The download itself stays in JavaScript.
public class QuranixDownloadService extends Service {
    static final String EXTRA_TITLE = "title";
    static final String EXTRA_PERCENT = "percent";
    private static final String CHANNEL = "qx_downloads";
    private static final int NOTIFICATION_ID = 4201;
    private static final long WAKE_LIMIT_MS = 60L * 60L * 1000L;

    static volatile boolean running = false;
    private PowerManager.WakeLock wakeLock;

    static void notifyProgress(Context context, String title, int percent) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.notify(NOTIFICATION_ID, build(context, title, percent));
    }

    private static Notification build(Context context, String title, int percent) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(
                new NotificationChannel(CHANNEL, "ডাউনলোড", NotificationManager.IMPORTANCE_LOW));
        Intent open = new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tap = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(context, CHANNEL)
                .setSmallIcon(android.R.drawable.stat_sys_download)
                .setContentTitle(title)
                .setContentText(percent + "%")
                .setProgress(100, percent, false)
                .setContentIntent(tap)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .build();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String title = intent == null ? null : intent.getStringExtra(EXTRA_TITLE);
        int percent = intent == null ? 0 : intent.getIntExtra(EXTRA_PERCENT, 0);
        Notification notification = build(this, title == null ? "Quranix" : title, percent);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
        running = true;
        if (wakeLock == null) {
            PowerManager power = (PowerManager) getSystemService(Context.POWER_SERVICE);
            wakeLock = power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "quranix:download");
            wakeLock.setReferenceCounted(false);
            wakeLock.acquire(WAKE_LIMIT_MS);
        }
        return START_NOT_STICKY;
    }

    // Android 15+ limits dataSync services to a few hours a day.
    @Override
    public void onTimeout(int startId, int fgsType) {
        stopSelf();
    }

    // The WebView is gone once the app is swiped away, so stop too.
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        stopSelf();
    }

    @Override
    public void onDestroy() {
        running = false;
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
