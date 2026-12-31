package com.dipu.quranix;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Locale;

@CapacitorPlugin(name = "QuranixAppUpdate")
public class QuranixAppUpdatePlugin extends Plugin {
    private BroadcastReceiver downloadReceiver;

    @PluginMethod
    public void getAppInfo(PluginCall call) {
        try {
            PackageInfo info = getContext().getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0);
            long versionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                    ? info.getLongVersionCode()
                    : info.versionCode;
            JSObject result = new JSObject();
            result.put("packageName", getContext().getPackageName());
            result.put("versionName", info.versionName == null ? "" : info.versionName);
            result.put("versionCode", versionCode);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("ইনস্টল করা APK-এর version পড়া যায়নি: " + error.getMessage());
        }
    }

    @PluginMethod
    public void openDownloadPage(PluginCall call) {
        String value = call.getString("url", "");
        try {
            Uri uri = Uri.parse(value);
            if (!isReleasePage(uri)) {
                call.reject("APK ডাউনলোডের ঠিকানা নিরাপদ নয়।");
                return;
            }
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, uri));
            call.resolve();
        } catch (Exception error) {
            call.reject("APK ডাউনলোড পেজ খোলা যায়নি: " + error.getMessage());
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String value = call.getString("url", "");
        Uri uri = Uri.parse(value);
        if (!isApkUrl(uri)) {
            call.reject("APK ডাউনলোডের ঠিকানা নিরাপদ নয়।");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
                !getContext().getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getContext().getPackageName()));
                settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(settings);
                call.reject("ইনস্টল করার অনুমতি দিন, তারপর আবার ‘অ্যাপে ডাউনলোড করুন’ চাপুন।");
            } catch (Exception error) {
                call.reject("ইনস্টল অনুমতির সেটিংস খোলা যায়নি: " + error.getMessage());
            }
            return;
        }

        try {
            DownloadManager manager = (DownloadManager) getContext()
                    .getSystemService(Context.DOWNLOAD_SERVICE);
            if (manager == null) throw new IllegalStateException("DownloadManager পাওয়া যায়নি।");

            String fileName = uri.getLastPathSegment();
            DownloadManager.Request request = new DownloadManager.Request(uri)
                    .setTitle("Quranix আপডেট")
                    .setDescription("নতুন APK ডাউনলোড হচ্ছে")
                    .setMimeType("application/vnd.android.package-archive")
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    .setDestinationInExternalFilesDir(getContext(), Environment.DIRECTORY_DOWNLOADS, fileName);

            final long downloadId = manager.enqueue(request);
            call.setKeepAlive(true);
            downloadReceiver = new BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    if (!DownloadManager.ACTION_DOWNLOAD_COMPLETE.equals(intent.getAction()) ||
                            intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1) != downloadId) return;
                    try {
                        DownloadManager.Query query = new DownloadManager.Query().setFilterById(downloadId);
                        android.database.Cursor cursor = manager.query(query);
                        if (cursor == null || !cursor.moveToFirst()) {
                            if (cursor != null) cursor.close();
                            throw new IllegalStateException("ডাউনলোডের ফল পাওয়া যায়নি।");
                        }
                        int status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                        String reason = cursor.getString(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON));
                        cursor.close();
                        if (status != DownloadManager.STATUS_SUCCESSFUL) {
                            throw new IllegalStateException("APK ডাউনলোড ব্যর্থ হয়েছে। " + reason);
                        }

                        Uri apkUri = FileProvider.getUriForFile(getContext(),
                                getContext().getPackageName() + ".fileprovider",
                                new java.io.File(getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName));
                        Intent install = new Intent(Intent.ACTION_VIEW);
                        install.setDataAndType(apkUri, "application/vnd.android.package-archive");
                        install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                        getContext().startActivity(install);
                        call.resolve();
                    } catch (Exception error) {
                        call.reject("APK ইনস্টল prompt খোলা যায়নি: " + error.getMessage());
                    } finally {
                        unregisterDownloadReceiver();
                    }
                }
            };
            IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                getContext().registerReceiver(downloadReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
            } else {
                getContext().registerReceiver(downloadReceiver, filter);
            }
        } catch (Exception error) {
            unregisterDownloadReceiver();
            call.reject("APK ডাউনলোড শুরু করা যায়নি: " + error.getMessage());
        }
    }

    private boolean isReleasePage(Uri uri) {
        return "https".equalsIgnoreCase(uri.getScheme()) &&
                "github.com".equalsIgnoreCase(uri.getHost()) &&
                "/quranix/quranix.github.io/releases/latest".equals(uri.getPath());
    }

    private boolean isApkUrl(Uri uri) {
        if (!"https".equalsIgnoreCase(uri.getScheme()) ||
                !"github.com".equalsIgnoreCase(uri.getHost())) return false;
        String path = uri.getPath() == null ? "" : uri.getPath();
        return path.matches("/quranix/quranix\\.github\\.io/releases/download/v[0-9]+\\.[0-9]+\\.[0-9]+/Quranix-v[0-9]+\\.[0-9]+\\.[0-9]+\\.apk");
    }

    private void unregisterDownloadReceiver() {
        if (downloadReceiver == null) return;
        try {
            getContext().unregisterReceiver(downloadReceiver);
        } catch (Exception ignored) { }
        downloadReceiver = null;
    }

    @Override
    protected void handleOnDestroy() {
        unregisterDownloadReceiver();
        super.handleOnDestroy();
    }
}
