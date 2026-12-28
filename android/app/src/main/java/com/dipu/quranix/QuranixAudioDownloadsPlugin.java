package com.dipu.quranix;

import android.Manifest;
import android.app.DownloadManager;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PermissionState;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.File;
import java.util.Locale;

// [STORAGE-PERMISSION] start
// Android 8/9 (API 26-28) need WRITE_EXTERNAL_STORAGE to write into the public
// Download folder. Android 10+ does not, so it is only requested up to API 28.
@CapacitorPlugin(
        name = "QuranixAudioDownloads",
        permissions = {
                @Permission(
                        strings = {Manifest.permission.WRITE_EXTERNAL_STORAGE},
                        alias = QuranixAudioDownloadsPlugin.STORAGE_ALIAS
                )
        }
)
public class QuranixAudioDownloadsPlugin extends Plugin {
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;

    static final String STORAGE_ALIAS = "storage";
    private static final String PREFS = "quranix_surah_audio_downloads";
    private static final String DIRECTORY = "Quranix";


    private JSObject networkStatus() {
        JSObject result = new JSObject();
        ConnectivityManager cm = connectivityManager;
        if (cm == null) {
            cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
        }

        try {
            Network active = cm == null ? null : cm.getActiveNetwork();
            NetworkCapabilities caps = active == null ? null : cm.getNetworkCapabilities(active);
            boolean connected = caps != null &&
                    caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
            String type = "none";
            if (connected) {
                if (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) type = "wifi";
                else if (caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)) type = "cellular";
                else if (caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) type = "ethernet";
                else type = "other";
            }
            result.put("type", type);
            result.put("connected", connected);
            result.put("metered", cm != null && cm.isActiveNetworkMetered());
        } catch (Exception error) {
            result.put("type", "unknown");
            result.put("connected", false);
            result.put("metered", true);
            result.put("error", error.getMessage());
        }
        return result;
    }

    private void publishNetworkStatus() {
        final JSObject status = networkStatus();
        getActivity().runOnUiThread(() -> notifyListeners("networkStatusChange", status));
    }

    @Override
    public void load() {
        super.load();
        connectivityManager = (ConnectivityManager)
                getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
        if (connectivityManager == null || networkCallback != null) return;

        networkCallback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) {
                publishNetworkStatus();
            }

            @Override
            public void onLost(Network network) {
                publishNetworkStatus();
            }

            @Override
            public void onCapabilitiesChanged(Network network, NetworkCapabilities capabilities) {
                publishNetworkStatus();
            }
        };

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                connectivityManager.registerDefaultNetworkCallback(networkCallback);
            }
        } catch (Exception ignored) {
            networkCallback = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (connectivityManager != null && networkCallback != null &&
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            try {
                connectivityManager.unregisterNetworkCallback(networkCallback);
            } catch (Exception ignored) {}
        }
        networkCallback = null;
        super.handleOnDestroy();
    }

    @PluginMethod
    public void getNetworkStatus(PluginCall call) {
        call.resolve(networkStatus());
    }

    private boolean needsStoragePermission() {
        return Build.VERSION.SDK_INT <= Build.VERSION_CODES.P;
    }

    private boolean hasStoragePermission() {
        return !needsStoragePermission()
                || getPermissionState(STORAGE_ALIAS) == PermissionState.GRANTED;
    }

    @PermissionCallback
    private void storagePermissionCallback(PluginCall call) {
        if (hasStoragePermission()) {
            enqueue(call);
        } else {
            call.reject(
                    "ডাউনলোড করতে ফোনের স্টোরেজ অনুমতি দরকার। সেটিংস থেকে অনুমতি দিয়ে আবার চেষ্টা করুন",
                    "STORAGE_PERMISSION_DENIED"
            );
        }
    }
    // [STORAGE-PERMISSION] end

    // [FILE-CHECK] start
    // Real file checks, so the app trusts the file on disk and not only the
    // DownloadManager record (which survives a delete from a file manager).

    // Size of the file behind a content/file uri, or -1 when it cannot be opened.
    private long openedSize(Uri uri) {
        ParcelFileDescriptor pfd = null;
        try {
            pfd = getContext().getContentResolver().openFileDescriptor(uri, "r");
            return pfd == null ? -1L : pfd.getStatSize();
        } catch (Exception error) {
            return -1L;
        } finally {
            if (pfd != null) {
                try { pfd.close(); } catch (Exception ignored) {}
            }
        }
    }

    // A file already sitting in Download/Quranix with this name (for example
    // left over after a reinstall), or null when there is none.
    private Uri findPublicFile(String fileName) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                Uri base = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                String selection = MediaStore.MediaColumns.DISPLAY_NAME + "=? AND "
                        + MediaStore.MediaColumns.RELATIVE_PATH + " LIKE ?";
                String[] args = {fileName, Environment.DIRECTORY_DOWNLOADS + "/" + DIRECTORY + "/%"};
                Cursor cursor = null;
                try {
                    cursor = getContext().getContentResolver().query(
                            base, new String[]{MediaStore.MediaColumns._ID}, selection, args, null);
                    if (cursor != null && cursor.moveToFirst()) {
                        return ContentUris.withAppendedId(base, cursor.getLong(0));
                    }
                } finally {
                    if (cursor != null) cursor.close();
                }
                return null;
            }
            File file = new File(
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                    DIRECTORY + "/" + fileName);
            return file.isFile() ? Uri.fromFile(file) : null;
        } catch (Exception error) {
            return null;
        }
    }

    // Removes an old copy so DownloadManager does not save the new one as "name-1.mp3".
    private void deletePublicFile(Uri uri) {
        try {
            if ("file".equals(uri.getScheme())) {
                //noinspection ResultOfMethodCallIgnored
                new File(uri.getPath()).delete();
            } else {
                getContext().getContentResolver().delete(uri, null, null);
            }
        } catch (Exception ignored) {
            // Not our file (or already gone); the download still goes ahead.
        }
    }
    // [FILE-CHECK] end

    private DownloadManager manager() {
        return (DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE);
    }

    private String idKey(int number) {
        return "surah_" + number;
    }

    private long savedId(int number) {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getLong(idKey(number), -1L);
    }

    private JSObject inspect(long id, int number, String fileName) {
        JSObject result = new JSObject();
        result.put("number", number);
        result.put("fileName", fileName == null ? "" : fileName);

        if (id <= 0) {
            result.put("status", "not_downloaded");
            result.put("downloadId", -1);
            result.put("bytesDownloaded", 0);
            result.put("totalBytes", 0);
            result.put("uri", (String) null);
            return result;
        }

        long expectedBytes = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getLong(idKey(number) + "_bytes", 0L);
        result.put("expectedBytes", expectedBytes);

        Cursor cursor = null;
        try {
            cursor = manager().query(new DownloadManager.Query().setFilterById(id));
            if (cursor == null || !cursor.moveToFirst()) {
                result.put("status", "missing");
                result.put("downloadId", id);
                result.put("bytesDownloaded", 0);
                result.put("totalBytes", 0);
                result.put("uri", (String) null);
                return result;
            }

            int status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
            long downloaded = cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
            long total = cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));

            String state;
            if (status == DownloadManager.STATUS_SUCCESSFUL) state = "complete";
            else if (status == DownloadManager.STATUS_RUNNING) state = "running";
            else if (status == DownloadManager.STATUS_PAUSED) state = "paused";
            else if (status == DownloadManager.STATUS_PENDING) state = "pending";
            else state = "failed";

            String uriString = null;
            if ("complete".equals(state)) {
                Uri uri = manager().getUriForDownloadedFile(id);
                // The file must really open and match the recorded size.
                long actual = uri == null ? -1L : openedSize(uri);
                if (uri != null && actual > 0 &&
                        (expectedBytes <= 0 || actual == expectedBytes) &&
                        (total <= 0 || actual == total)) {
                    uriString = uri.toString();
                    getContext().grantUriPermission(
                            getContext().getPackageName(),
                            uri,
                            Intent.FLAG_GRANT_READ_URI_PERMISSION
                    );
                } else {
                    state = "missing";
                }
            }

            result.put("status", state);
            result.put("downloadId", id);
            result.put("bytesDownloaded", downloaded);
            result.put("totalBytes", total);
            result.put("uri", uriString);
        } catch (Exception error) {
            result.put("status", "missing");
            result.put("downloadId", id);
            result.put("bytesDownloaded", 0);
            result.put("totalBytes", 0);
            result.put("uri", (String) null);
            result.put("error", error.getMessage());
        } finally {
            if (cursor != null) cursor.close();
        }
        return result;
    }

    @PluginMethod
    public void enqueue(PluginCall call) {
        int number = call.getInt("number", 0);
        String url = call.getString("url", "");
        String fileName = call.getString("fileName", "");

        Uri sourceUri = url == null ? null : Uri.parse(url);
        String scheme = sourceUri == null ? null : sourceUri.getScheme();
        String host = sourceUri == null ? null : sourceUri.getHost();
        String path = sourceUri == null || sourceUri.getEncodedPath() == null
                ? null : Uri.decode(sourceUri.getEncodedPath());
        // getLong() ignores values that JSON parsed as Integer
        long expectedBytes = call.getData().optLong("expectedBytes", 0L);
        if (number < 1 || number > 114 || fileName == null ||
                !fileName.toLowerCase(Locale.ROOT).endsWith(".mp3") ||
                fileName.contains("/") || fileName.contains("\\") ||
                expectedBytes <= 0 ||
                !"https".equalsIgnoreCase(scheme) ||
                !"quranix.github.io".equalsIgnoreCase(host) ||
                path == null || !path.equals("/quranix-audio/audio/" + fileName)) {
            call.reject("অডিও ডাউনলোডের তথ্য সঠিক নয়");
            return;
        }

        if (!hasStoragePermission()) {
            requestPermissionForAlias(STORAGE_ALIAS, call, "storagePermissionCallback");
            return;
        }

        try {
            long oldId = savedId(number);
            if (oldId > 0) {
                JSObject old = inspect(oldId, number, fileName);
                String oldStatus = old.optString("status", "");
                if ("complete".equals(oldStatus) || "pending".equals(oldStatus) ||
                        "running".equals(oldStatus) || "paused".equals(oldStatus)) {
                    call.resolve(old);
                    return;
                }
                manager().remove(oldId);
            }

            // A leftover copy (reinstall, lost record) would make the new file "name-1.mp3".
            Uri leftover = findPublicFile(fileName);
            if (leftover != null) deletePublicFile(leftover);

            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            request.setTitle("সূরা " + number);
            request.setDescription("Quranix · পূর্ণ সূরা অডিও");
            request.setMimeType("audio/mpeg");
            Boolean allowMetered = call.getBoolean("allowMetered");
            request.setAllowedOverMetered(Boolean.TRUE.equals(allowMetered));
            request.setAllowedOverRoaming(false);
            request.setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
            );
            request.setDestinationInExternalPublicDir(
                    Environment.DIRECTORY_DOWNLOADS,
                    DIRECTORY + "/" + fileName
            );

            long id = manager().enqueue(request);
            getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .edit()
                    .putLong(idKey(number), id)
                    .putString(idKey(number) + "_file", fileName)
                    .putLong(idKey(number) + "_bytes", expectedBytes)
                    .apply();

            call.resolve(inspect(id, number, fileName));
        } catch (Exception error) {
            call.reject("ডাউনলোড শুরু করা যায়নি: " + error.getMessage(), error);
        }
    }

    @PluginMethod
    public void getAll(PluginCall call) {
        JSArray rows = new JSArray();
        try {
            android.content.SharedPreferences prefs =
                    getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            for (int number = 1; number <= 114; number++) {
                long id = prefs.getLong(idKey(number), -1L);
                if (id <= 0) continue;
                String fileName = prefs.getString(idKey(number) + "_file", "");
                rows.put(inspect(id, number, fileName));
            }
            JSObject result = new JSObject();
            result.put("items", rows);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("ডাউনলোডের তালিকা পড়া যায়নি: " + error.getMessage(), error);
        }
    }

    @PluginMethod
    public void getUri(PluginCall call) {
        int number = call.getInt("number", 0);
        if (number < 1 || number > 114) {
            call.reject("সূরার নম্বর সঠিক নয়");
            return;
        }
        android.content.SharedPreferences prefs =
                getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        long id = savedId(number);
        String fileName = prefs.getString(idKey(number) + "_file", "");
        JSObject result = inspect(id, number, fileName);
        call.resolve(result);
    }

    @PluginMethod
    public void remove(PluginCall call) {
        int number = call.getInt("number", 0);
        if (number < 1 || number > 114) {
            call.reject("সূরার নম্বর সঠিক নয়");
            return;
        }

        try {
            android.content.SharedPreferences prefs =
                    getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            long id = prefs.getLong(idKey(number), -1L);
            if (id > 0) manager().remove(id);
            prefs.edit()
                    .remove(idKey(number))
                    .remove(idKey(number) + "_file")
                    .remove(idKey(number) + "_bytes")
                    .apply();
            JSObject result = new JSObject();
            result.put("removed", id > 0);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("ডাউনলোড মুছে ফেলা যায়নি: " + error.getMessage(), error);
        }
    }
}
