package com.dipu.quranix;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "QuranixDownloadService")
public class QuranixDownloadServicePlugin extends Plugin {
    private boolean askedNotification = false;

    @PluginMethod
    public void update(PluginCall call) {
        String title = call.getString("title", "Quranix");
        int percent = call.getInt("percent", 0);
        try {
            if (QuranixDownloadService.running) {
                QuranixDownloadService.notifyProgress(getContext(), title, percent);
            } else {
                askNotificationPermission();
                Intent intent = new Intent(getContext(), QuranixDownloadService.class)
                        .putExtra(QuranixDownloadService.EXTRA_TITLE, title)
                        .putExtra(QuranixDownloadService.EXTRA_PERCENT, percent);
                ContextCompat.startForegroundService(getContext(), intent);
            }
            call.resolve();
        } catch (Exception error) {
            // Android may refuse a start from the background; the download still runs.
            call.reject(error.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), QuranixDownloadService.class));
        call.resolve();
    }

    private void askNotificationPermission() {
        if (askedNotification || Build.VERSION.SDK_INT < 33 || getActivity() == null) return;
        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED) return;
        askedNotification = true;
        ActivityCompat.requestPermissions(getActivity(),
                new String[]{Manifest.permission.POST_NOTIFICATIONS}, 4202);
    }
}
