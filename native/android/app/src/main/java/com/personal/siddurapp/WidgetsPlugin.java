package com.personal.siddurapp;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Iterator;

/**
 * Bridge between the web app and the home-screen widgets.
 * The web app draws each widget (for the coming days) and saves the pictures here;
 * the widget shows the picture that matches the current day / time of day.
 */
@CapacitorPlugin(name = "Widgets")
public class WidgetsPlugin extends Plugin {

    /** Which widget kinds are currently placed on the home screen. */
    @PluginMethod
    public void installed(PluginCall call) {
        Context ctx = getContext();
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        JSArray types = new JSArray();
        for (String type : HomeWidget.TYPES) {
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, HomeWidget.providerFor(type)));
            if (ids != null && ids.length > 0) types.put(type);
        }
        JSObject ret = new JSObject();
        ret.put("types", types);
        call.resolve(ret);
    }

    /** Replace the pictures of one widget kind: frames = { "2026-12-20": base64png, "2026-12-20-3": ... }. */
    @PluginMethod
    public void save(PluginCall call) {
        String type = call.getString("type");
        JSObject frames = call.getObject("frames");
        if (type == null || frames == null || HomeWidget.providerFor(type) == null) { call.reject("bad args"); return; }
        try {
            File dir = HomeWidget.dirFor(getContext(), type);
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) f.delete();
            Iterator<String> keys = frames.keys();
            while (keys.hasNext()) {
                String key = keys.next();
                if (!key.matches("[0-9-]+")) continue;
                byte[] png = Base64.decode(frames.getString(key), Base64.DEFAULT);
                try (FileOutputStream out = new FileOutputStream(new File(dir, key + ".png"))) { out.write(png); }
            }
            HomeWidget.refresh(getContext(), type);
            call.resolve();
        } catch (Exception e) {
            call.reject("save failed", e);
        }
    }

    /** Ask the launcher to place a widget (Android 8+). */
    @PluginMethod
    public void pin(PluginCall call) {
        String type = call.getString("type");
        Class<?> cls = HomeWidget.providerFor(type);
        JSObject ret = new JSObject();
        AppWidgetManager mgr = AppWidgetManager.getInstance(getContext());
        if (cls != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && mgr.isRequestPinAppWidgetSupported()) {
            ret.put("ok", mgr.requestPinAppWidget(new ComponentName(getContext(), cls), null, null));
        } else {
            ret.put("ok", false);
        }
        call.resolve(ret);
    }
}
