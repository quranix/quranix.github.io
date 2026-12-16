package com.dipu.quranix;

import android.app.Activity;
import android.content.Intent;
import android.content.IntentSender;

import android.os.Bundle;

import androidx.activity.EdgeToEdge;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.PluginCall;
import com.getcapacitor.JSObject;

import com.dipu.quranix.QuranixAudioDownloadsPlugin;
import com.dipu.quranix.QuranixGoogleAuthPlugin;

import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.Scope;

import java.util.Arrays;
import java.util.Collections;

public class MainActivity extends BridgeActivity {
    private ActivityResultLauncher<IntentSenderRequest> driveAuthorizationLauncher;
    private PluginCall pendingDriveAuthorizationCall;
    private String signedInEmail = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(QuranixAudioDownloadsPlugin.class);
        registerPlugin(QuranixGoogleAuthPlugin.class);
        super.onCreate(savedInstanceState);

        driveAuthorizationLauncher = registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                this::onDriveAuthorizationResult
        );

        EdgeToEdge.enable(this);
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
        response.put("email", signedInEmail);
        call.resolve(response);
    }
}
