package com.dipu.quranix;

import android.net.Uri;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import java.util.concurrent.Executor;

@CapacitorPlugin(name = "QuranixGoogleAuth")
public class QuranixGoogleAuthPlugin extends Plugin {
    private CredentialManager credentialManager;

    @PluginMethod
    public void signIn(PluginCall call) {
        String clientId = getContext().getString(R.string.qx_google_web_client_id).trim();
        if (clientId.isEmpty()) {
            call.reject("Google Web OAuth Client ID is not configured.");
            return;
        }

        if (credentialManager == null) {
            credentialManager = CredentialManager.create(getContext());
        }

        GetGoogleIdOption googleIdOption = new GetGoogleIdOption.Builder()
                .setServerClientId(clientId)
                .setFilterByAuthorizedAccounts(false)
                .setAutoSelectEnabled(false)
                .build();

        GetCredentialRequest request = new GetCredentialRequest.Builder()
                .addCredentialOption(googleIdOption)
                .build();

        Executor executor = ContextCompat.getMainExecutor(getContext());
        credentialManager.getCredentialAsync(
                getActivity(),
                request,
                null,
                executor,
                new CredentialManagerCallback<GetCredentialResponse, androidx.credentials.exceptions.GetCredentialException>() {
                    @Override
                    public void onResult(GetCredentialResponse response) {
                        try {
                            Credential credential = response.getCredential();
                            if (!(credential instanceof CustomCredential)
                                    || !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
                                call.reject("Unsupported Google credential.");
                                return;
                            }

                            GoogleIdTokenCredential googleCredential =
                                    GoogleIdTokenCredential.createFrom(((CustomCredential) credential).getData());
                            String email = googleCredential.getId();
                            String displayName = googleCredential.getDisplayName();
                            Uri picture = googleCredential.getProfilePictureUri();

                            if (email == null || email.trim().isEmpty()) {
                                call.reject("Google account email was not returned.");
                                return;
                            }

                            if (getActivity() instanceof MainActivity) {
                                ((MainActivity) getActivity()).setSignedInUser(email);
                            }

                            JSObject result = new JSObject();
                            result.put("email", email);
                            result.put("displayName", displayName == null ? "" : displayName);
                            result.put("profilePictureUri", picture == null ? "" : picture.toString());
                            call.resolve(result);
                        } catch (Exception e) {
                            call.reject("Could not read Google account: " + e.getMessage());
                        }
                    }

                    @Override
                    public void onError(@NonNull androidx.credentials.exceptions.GetCredentialException error) {
                        call.reject("Google Sign-in failed: " + error.getMessage());
                    }
                }
        );
    }

    @PluginMethod
    public void authorizeDrive(PluginCall call) {
        if (!(getActivity() instanceof MainActivity)) {
            call.reject("Native activity is unavailable.");
            return;
        }
        ((MainActivity) getActivity()).requestDriveAuthorization(call);
    }

    @PluginMethod
    public void signOut(PluginCall call) {
        if (credentialManager == null) {
            credentialManager = CredentialManager.create(getContext());
        }
        Executor executor = ContextCompat.getMainExecutor(getContext());
        credentialManager.clearCredentialStateAsync(
                new ClearCredentialStateRequest(),
                null,
                executor,
                new CredentialManagerCallback<Void, androidx.credentials.exceptions.ClearCredentialException>() {
                    @Override
                    public void onResult(Void result) {
                        if (getActivity() instanceof MainActivity) {
                            ((MainActivity) getActivity()).clearSignedInUser();
                        }
                        call.resolve();
                    }

                    @Override
                    public void onError(@NonNull androidx.credentials.exceptions.ClearCredentialException error) {
                        call.reject("Could not clear Google sign-in state: " + error.getMessage());
                    }
                }
        );
    }
}
