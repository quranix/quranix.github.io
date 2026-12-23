package com.dipu.quranix;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

// Copies a file from the app cache into the public Downloads folder.
@CapacitorPlugin(name = "QuranixFileSave")
public class QuranixFileSavePlugin extends Plugin {

    @PluginMethod
    public void saveToDownloads(PluginCall call) {
        String uriText = call.getString("uri", "");
        String name = cleanName(call.getString("name", ""));
        String mime = call.getString("mime", "application/octet-stream");
        if (uriText == null || uriText.isEmpty() || name.isEmpty()) {
            call.reject("ফাইলের নাম বা উৎস পাওয়া যায়নি।");
            return;
        }
        try {
            File source = resolveCacheFile(uriText);
            if (source == null) {
                call.reject("শুধু অ্যাপের ক্যাশ ফাইল সংরক্ষণ করা যায়।");
                return;
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                saveWithMediaStore(source, name, mime);
            } else {
                if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.WRITE_EXTERNAL_STORAGE)
                        != PackageManager.PERMISSION_GRANTED) {
                    call.reject("NEEDS_PERMISSION");
                    return;
                }
                saveLegacy(source, name);
            }
            //noinspection ResultOfMethodCallIgnored
            source.delete();
            JSObject result = new JSObject();
            result.put("name", name);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Downloads-এ সংরক্ষণ করা যায়নি: " + error.getMessage());
        }
    }

    // Only files inside the app cache folder are accepted.
    private File resolveCacheFile(String uriText) throws Exception {
        String path = Uri.parse(uriText).getPath();
        if (path == null) return null;
        File file = new File(path).getCanonicalFile();
        String cacheRoot = getContext().getCacheDir().getCanonicalPath() + File.separator;
        if (!file.getPath().startsWith(cacheRoot) || !file.isFile()) return null;
        return file;
    }

    @androidx.annotation.RequiresApi(Build.VERSION_CODES.Q)
    private void saveWithMediaStore(File source, String name, String mime) throws Exception {
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri target = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
        if (target == null) throw new Exception("Downloads ফোল্ডারে ফাইল তৈরি হয়নি");
        try (InputStream in = new FileInputStream(source);
             OutputStream out = resolver.openOutputStream(target)) {
            if (out == null) throw new Exception("ফাইল লেখা যায়নি");
            copy(in, out);
        } catch (Exception error) {
            resolver.delete(target, null, null);
            throw error;
        }
        ContentValues done = new ContentValues();
        done.put(MediaStore.MediaColumns.IS_PENDING, 0);
        resolver.update(target, done, null, null);
    }

    private void saveLegacy(File source, String name) throws Exception {
        File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        if (!dir.exists() && !dir.mkdirs()) throw new Exception("Downloads ফোল্ডার পাওয়া যায়নি");
        File target = new File(dir, name);
        int n = 1;
        String base = name;
        String ext = "";
        int dot = name.lastIndexOf('.');
        if (dot > 0) { base = name.substring(0, dot); ext = name.substring(dot); }
        while (target.exists()) {
            target = new File(dir, base + " (" + n + ")" + ext);
            n++;
        }
        try (InputStream in = new FileInputStream(source); OutputStream out = new FileOutputStream(target)) {
            copy(in, out);
        }
    }

    private void copy(InputStream in, OutputStream out) throws Exception {
        byte[] buffer = new byte[16384];
        int read;
        while ((read = in.read(buffer)) != -1) out.write(buffer, 0, read);
        out.flush();
    }

    private String cleanName(String value) {
        if (value == null) return "";
        String name = value.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim();
        if (name.length() > 120) name = name.substring(0, 120);
        return name;
    }
}
