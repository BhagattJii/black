package com.oris.voice;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(OrisUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
