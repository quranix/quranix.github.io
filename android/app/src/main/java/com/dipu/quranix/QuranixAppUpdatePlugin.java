package com.dipu.quranix;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "QuranixAppUpdate")
public class QuranixAppUpdatePlugin extends Plugin {

    @PluginMethod
    public void getAppInfo(PluginCall call) {
        try {
            PackageInfo info = getContext().getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0);
            long versionCode = android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.P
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
            if (!"https".equalsIgnoreCase(uri.getScheme()) ||
                    !"github.com".equalsIgnoreCase(uri.getHost()) ||
                    !"/quranix/quranix.github.io/releases/latest".equals(uri.getPath())) {
                call.reject("APK ডাউনলোডের ঠিকানা নিরাপদ নয়।");
                return;
            }
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            getActivity().startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("APK ডাউনলোড পেজ খোলা যায়নি: " + error.getMessage());
        }
    }
}
