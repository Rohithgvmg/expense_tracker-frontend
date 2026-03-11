package com.expensetrackerapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Bundle;
import android.telephony.SmsMessage;
import android.util.Log; // <-- IMPORTED LOGGER

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

public class SmsListenerModule extends ReactContextBaseJavaModule {

    private static final String MODULE_NAME = "SmsListener";
    private static final String TAG = "SmsListener_DEBUG"; // <-- OUR TRACER TAG
    private BroadcastReceiver smsReceiver;

    public SmsListenerModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @NonNull
    @Override
    public String getName() {
        return MODULE_NAME;
    }

    @ReactMethod
    public void addListener(String eventName) {}

    @ReactMethod
    public void removeListeners(Integer count) {}

    @ReactMethod
    public void startListening() {
        Log.d(TAG, "1. startListening() called by React Native!"); 
        
        if (smsReceiver == null) {
            smsReceiver = new BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    Log.d(TAG, "2. onReceive() TRIGGERED by Android OS!"); 
                    
                    Bundle bundle = intent.getExtras();
                    if (bundle != null) {
                        Object[] pdus = (Object[]) bundle.get("pdus");
                        if (pdus != null) {
                            for (Object pdu : pdus) {
                                SmsMessage smsMessage;
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                    String format = bundle.getString("format");
                                    smsMessage = SmsMessage.createFromPdu((byte[]) pdu, format);
                                } else {
                                    smsMessage = SmsMessage.createFromPdu((byte[]) pdu);
                                }

                                String sender = smsMessage.getDisplayOriginatingAddress();
                                String messageBody = smsMessage.getMessageBody();

                                Log.d(TAG, "3. Intercepted SMS from: " + sender); 
                                
                                WritableMap params = Arguments.createMap();
                                params.putString("sender", sender);
                                params.putString("message", messageBody);
                                
                                try {
                                    getReactApplicationContext()
                                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                        .emit("onSmsReceived", params);
                                    Log.d(TAG, "4. Successfully fired event to JavaScript!");
                                } catch (Exception e) {
                                    Log.e(TAG, "CRITICAL ERROR: Failed to emit to JS", e);
                                }
                            }
                        }
                    }
                }
            };

            IntentFilter filter = new IntentFilter("android.provider.Telephony.SMS_RECEIVED");
            filter.setPriority(1000); // <-- HIGHEST PRIORITY TO BEAT DEFAULT SMS APP
            
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    getReactApplicationContext().registerReceiver(smsReceiver, filter, Context.RECEIVER_EXPORTED);
                } else {
                    getReactApplicationContext().registerReceiver(smsReceiver, filter);
                }
                Log.d(TAG, "BroadcastReceiver registered with Android OS successfully.");
            } catch (Exception e) {
                Log.e(TAG, "Failed to register receiver", e);
            }
        }
    }

    @ReactMethod
    public void stopListening() {
        if (smsReceiver != null) {
            getReactApplicationContext().unregisterReceiver(smsReceiver);
            smsReceiver = null;
        }
    }
}
