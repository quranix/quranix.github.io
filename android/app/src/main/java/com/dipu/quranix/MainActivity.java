package com.dipu.quranix;

import android.app.Activity;
import android.content.Intent;
import android.content.IntentSender;
import android.net.Uri;
import android.database.Cursor;
import android.provider.OpenableColumns;
import android.os.Bundle;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

import androidx.activity.EdgeToEdge;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.PluginCall;
import com.getcapacitor.JSObject;

import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.Scope;

import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends BridgeActivity {
    private ActivityResultLauncher<IntentSenderRequest> driveAuthorizationLauncher;
    private PluginCall pendingDriveAuthorizationCall;
    private String signedInEmail = "";
    private String pendingFileOpenPayload;
    private String pendingShortcutAction;
    private final ExecutorService incomingFileExecutor = Executors.newSingleThreadExecutor();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(QuranixAudioDownloadsPlugin.class);
        registerPlugin(QuranixAppUpdatePlugin.class);
        registerPlugin(QuranixGoogleAuthPlugin.class);
        registerPlugin(QuranixFileSavePlugin.class);
        registerPlugin(QuranixDownloadServicePlugin.class);
        super.onCreate(savedInstanceState);

        driveAuthorizationLauncher = registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                this::onDriveAuthorizationResult
        );

        EdgeToEdge.enable(this);
        cleanupOldIncomingFiles();
        handleIncomingFileIntent(getIntent());
    }

    // Shared documents are copied into private cache storage for WebView access.
    // Remove stale copies on the next launch so repeated large imports cannot fill the cache.
    private void cleanupOldIncomingFiles() {
        File[] cached = getCacheDir().listFiles();
        if (cached == null) return;
        long cutoff = System.currentTimeMillis() - 24L * 60L * 60L * 1000L;
        for (File file : cached) {
            if (file.isFile() && (file.getName().startsWith("qx-open-") || file.getName().startsWith("quranix-backup-") || file.getName().startsWith("quranix-ayah-")) && file.lastModified() < cutoff) {
                //noinspection ResultOfMethodCallIgnored
                file.delete();
            }
        }
    }

    @Override
    public void onDestroy() {
        incomingFileExecutor.shutdown();
        super.onDestroy();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIncomingFileIntent(intent);
    }

    private void handleIncomingFileIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        Uri uri = null;
        String text = null;
        if (Intent.ACTION_VIEW.equals(action)) {
            uri = intent.getData();
            if (uri != null && "quranix".equals(uri.getScheme()) && "app".equals(uri.getHost())) {
                String requested = uri.getQueryParameter("action");
                if (Arrays.asList("resume", "prayer", "qibla", "audio", "tasbih").contains(requested)) {
                    pendingShortcutAction = requested;
                    dispatchPendingShortcut(0);
                }
                return;
            }
        } else if (Intent.ACTION_SEND.equals(action)) {
            if (android.os.Build.VERSION.SDK_INT >= 33) {
                uri = intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri.class);
            } else {
                //noinspection deprecation
                uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            }
            if (uri == null) text = intent.getStringExtra(Intent.EXTRA_TEXT);
        } else {
            return;
        }
        // Do not pass arbitrary external schemes (for example http/https/javascript) to ContentResolver.
        if (uri != null && !isSupportedIncomingUri(uri)) return;
        if (uri == null && (text == null || text.isEmpty())) return;
        final Uri sharedUri = uri;
        final String sharedText = text;
        // Copy off the main thread; large files can block it and trigger an ANR.
        incomingFileExecutor.execute(() -> {
            try {
                File copied = sharedText != null ? copySharedText(sharedText) : copySharedUri(sharedUri);
                if (copied == null) return;
                JSONObject payload = new JSONObject();
                payload.put("uri", Uri.fromFile(copied).toString());
                String copiedName = copied.getName();
                int extensionIndex = copiedName.lastIndexOf('.');
                String extension = extensionIndex >= 0 ? copiedName.substring(extensionIndex + 1).toLowerCase(java.util.Locale.ROOT) : "";
                String displayName = sharedUri != null ? readDisplayName(sharedUri) : "";
                payload.put("name", incomingDisplayName(displayName, extension));
                // Key is "mime": Capacitor cannot set "type" on an Event.
                // Derive MIME from the validated copied-file extension, not sender-controlled MIME.
                payload.put("mime", getMimeFromName(copiedName));
                payload.put("size", copied.length());
                final String payloadText = payload.toString();
                runOnUiThread(() -> {
                    pendingFileOpenPayload = payloadText;
                    dispatchPendingFileOpen(0);
                });
            } catch (Exception error) {
                android.util.Log.w("Quranix", "Could not open shared file", error);
            }
        });
    }

    private boolean isSupportedIncomingUri(Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme();
        return "content".equalsIgnoreCase(scheme)
                && uri.getAuthority() != null && !uri.getAuthority().trim().isEmpty();
    }

    // The real file name is shown in the reader title only; it never becomes a filesystem path.
    private String readDisplayName(Uri uri) {
        try (Cursor cursor = getContentResolver().query(uri,
                new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (index >= 0 && !cursor.isNull(index)) {
                    String name = cursor.getString(index).replaceAll("[\\p{Cntrl}/\\\\]", "_").trim();
                    return name.length() > 120 ? name.substring(0, 120) : name;
                }
            }
        } catch (Exception ignored) {}
        return "";
    }

    // Keep the real name only when its extension matches the validated copied file.
    private String incomingDisplayName(String displayName, String extension) {
        String fallback = "shared-file" + (extension.isEmpty() ? "" : "." + extension);
        if (displayName == null || displayName.isEmpty() || extension.isEmpty()) return displayName == null || displayName.isEmpty() ? fallback : displayName;
        String lower = displayName.toLowerCase(java.util.Locale.ROOT);
        if (lower.endsWith("." + extension)) return displayName;
        return displayName.contains(".") ? fallback : displayName + "." + extension;
    }

    private File copySharedText(String text) throws Exception {
        byte[] bytes = text.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        if (bytes.length > 2_000_000) return null;
        File target = new File(getCacheDir(), "qx-open-" + System.nanoTime() + "-shared.txt");
        try (FileOutputStream output = new FileOutputStream(target)) {
            output.write(bytes);
            output.flush();
        } catch (Exception error) {
            //noinspection ResultOfMethodCallIgnored
            target.delete();
            throw error;
        }
        return target;
    }

    private File copySharedUri(Uri uri) throws Exception {
        if (uri == null || !isSupportedIncomingUri(uri)) return null;
        // Require an explicit Android read grant before resolving an external provider URI.
        if (checkUriPermission(uri, android.os.Process.myPid(), android.os.Process.myUid(),
                Intent.FLAG_GRANT_READ_URI_PERMISSION)
                != android.content.pm.PackageManager.PERMISSION_GRANTED) return null;
        String name = "shared-file";
        long declaredSize = -1;
        try (Cursor cursor = getContentResolver().query(uri,
                new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                int sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE);
                if (nameIndex >= 0 && !cursor.isNull(nameIndex)) name = cursor.getString(nameIndex);
                if (sizeIndex >= 0 && !cursor.isNull(sizeIndex)) declaredSize = cursor.getLong(sizeIndex);
            }
        } catch (Exception ignored) {}
        if ("shared-file".equals(name) && uri.getLastPathSegment() != null) {
            name = uri.getLastPathSegment();
        }
        name = name.replaceAll("[^A-Za-z0-9._-]", "_");
        String mime = getContentResolver().getType(uri);
        String ext = name.contains(".") ? name.substring(name.lastIndexOf('.') + 1).toLowerCase(java.util.Locale.ROOT) : "";
        if (ext.isEmpty()) {
            if ("application/json".equals(mime) || "text/json".equals(mime)) ext = "json";
            else if ("application/pdf".equals(mime)) ext = "pdf";
            else if ("application/epub+zip".equals(mime)) ext = "epub";
            else if ("text/plain".equals(mime)) ext = "txt";
            else if ("text/markdown".equals(mime) || "text/x-markdown".equals(mime)) ext = "md";
        }
        // Provider-controlled names/extensions never become filesystem paths.
        String safeSuffix;
        switch (ext) {
            case "pdf": safeSuffix = ".pdf"; break;
            case "epub": safeSuffix = ".epub"; break;
            case "txt": safeSuffix = ".txt"; break;
            case "md": safeSuffix = ".md"; break;
            case "markdown": safeSuffix = ".markdown"; break;
            case "json": safeSuffix = ".json"; break;
            case "mp3": safeSuffix = ".mp3"; break;
            case "m4a": safeSuffix = ".m4a"; break;
            case "aac": safeSuffix = ".aac"; break;
            case "ogg": safeSuffix = ".ogg"; break;
            case "oga": safeSuffix = ".oga"; break;
            case "wav": safeSuffix = ".wav"; break;
            case "flac": safeSuffix = ".flac"; break;
            case "weba": safeSuffix = ".weba"; break;
            default: return null;
        }
        if (declaredSize > 100L * 1024L * 1024L) return null;
        File target = new File(getCacheDir(), "qx-open-" + java.util.UUID.randomUUID() + safeSuffix);
        try (InputStream input = getContentResolver().openInputStream(uri);
             FileOutputStream output = new FileOutputStream(target)) {
            if (input == null) {
                target.delete();
                return null;
            }
            byte[] buffer = new byte[8192];
            long total = 0;
            int read;
            while ((read = input.read(buffer)) != -1) {
                total += read;
                if (total > 100L * 1024L * 1024L) {
                    target.delete();
                    return null;
                }
                output.write(buffer, 0, read);
            }
            output.flush();
        } catch (Exception error) {
            // Never leave a truncated shared file behind after a provider/read/write failure.
            //noinspection ResultOfMethodCallIgnored
            target.delete();
            throw error;
        }
        return target;
    }

    private String getMimeFromName(String name) {
        String lower = name.toLowerCase(java.util.Locale.ROOT);
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".epub")) return "application/epub+zip";
        if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "text/markdown";
        if (lower.endsWith(".txt")) return "text/plain";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".m4a")) return "audio/mp4";
        if (lower.endsWith(".aac")) return "audio/aac";
        if (lower.endsWith(".ogg") || lower.endsWith(".oga")) return "audio/ogg";
        if (lower.endsWith(".wav")) return "audio/wav";
        if (lower.endsWith(".flac")) return "audio/flac";
        if (lower.endsWith(".weba")) return "audio/webm";
        return "application/octet-stream";
    }

    private void dispatchPendingShortcut(int attempt) {
        if (pendingShortcutAction == null || getBridge() == null) return;
        getBridge().getWebView().evaluateJavascript("window.qxNativeShortcutReady === true", value -> {
            if (pendingShortcutAction == null) return;
            if ("true".equals(value)) {
                try {
                    JSONObject payload = new JSONObject();
                    payload.put("action", pendingShortcutAction);
                    getBridge().triggerWindowJSEvent("qxNativeShortcut", payload.toString());
                    pendingShortcutAction = null;
                } catch (Exception error) {
                    android.util.Log.w("Quranix", "Could not dispatch launcher shortcut", error);
                }
            } else if (attempt < 80) {
                getBridge().getWebView().postDelayed(() -> dispatchPendingShortcut(attempt + 1), 250);
            } else {
                android.util.Log.w("Quranix", "Launcher shortcut listener did not become ready");
            }
        });
    }

    private void dispatchPendingFileOpen(int attempt) {
        if (pendingFileOpenPayload == null || getBridge() == null) return;
        getBridge().getWebView().evaluateJavascript("window.qxNativeFileOpenReady === true", value -> {
            if (pendingFileOpenPayload == null) return;
            if ("true".equals(value)) {
                getBridge().triggerWindowJSEvent("qxNativeFileOpen", pendingFileOpenPayload);
                pendingFileOpenPayload = null;
            } else if (attempt < 80) {
                getBridge().getWebView().postDelayed(() -> dispatchPendingFileOpen(attempt + 1), 250);
            } else {
                android.util.Log.w("Quranix", "File open listener did not become ready");
            }
        });
    }

    public void setSignedInUser(String email) {
        signedInEmail = email == null ? "" : email;
    }

    public void clearSignedInUser() {
        signedInEmail = "";
    }

    public void requestDriveAuthorization(PluginCall call) {
        if (pendingDriveAuthorizationCall != null) {
            call.reject("A Google Drive authorization request is already running.");
            return;
        }

        String clientId = getString(R.string.qx_google_web_client_id).trim();
        if (clientId.isEmpty()) {
            call.reject("Google Web OAuth Client ID is not configured.");
            return;
        }

        pendingDriveAuthorizationCall = call;
        AuthorizationRequest request = AuthorizationRequest.builder()
                .setRequestedScopes(Arrays.asList(
                        new Scope("https://www.googleapis.com/auth/drive.appdata"),
                        new Scope("https://www.googleapis.com/auth/userinfo.email")
                ))
                .build();

        Identity.getAuthorizationClient(this).authorize(request)
                .addOnSuccessListener(result -> {
                    if (pendingDriveAuthorizationCall != call) return;
                    if (result.hasResolution()) {
                        try {
                            IntentSender sender = result.getPendingIntent().getIntentSender();
                            driveAuthorizationLauncher.launch(new IntentSenderRequest.Builder(sender).build());
                        } catch (Exception e) {
                            pendingDriveAuthorizationCall = null;
                            call.reject("Could not launch Google Drive permission screen: " + e.getMessage());
                        }
                    } else {
                        resolveDriveAuthorization(result);
                    }
                })
                .addOnFailureListener(error -> {
                    if (pendingDriveAuthorizationCall == call) {
                        pendingDriveAuthorizationCall = null;
                        call.reject("Google Drive authorization failed: " + error.getMessage());
                    }
                });
    }

    private void onDriveAuthorizationResult(ActivityResult activityResult) {
        PluginCall call = pendingDriveAuthorizationCall;
        if (call == null) return;

        if (activityResult.getResultCode() != Activity.RESULT_OK || activityResult.getData() == null) {
            pendingDriveAuthorizationCall = null;
            call.reject("Google Drive permission was cancelled.");
            return;
        }

        try {
            AuthorizationResult result = Identity.getAuthorizationClient(this)
                    .getAuthorizationResultFromIntent(activityResult.getData());
            resolveDriveAuthorization(result);
        } catch (Exception e) {
            pendingDriveAuthorizationCall = null;
            call.reject("Could not complete Google Drive authorization: " + e.getMessage());
        }
    }

    private void resolveDriveAuthorization(AuthorizationResult result) {
        PluginCall call = pendingDriveAuthorizationCall;
        pendingDriveAuthorizationCall = null;
        if (call == null) return;

        String accessToken = result.getAccessToken();
        if (accessToken == null || accessToken.isEmpty()) {
            call.reject("Google did not return a Drive access token.");
            return;
        }

        JSObject response = new JSObject();
        response.put("accessToken", accessToken);
        call.resolve(response);
    }
}
