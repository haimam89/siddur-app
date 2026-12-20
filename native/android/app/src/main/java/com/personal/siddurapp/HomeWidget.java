package com.personal.siddurapp;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.widget.RemoteViews;

import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Locale;

/**
 * A home-screen widget that shows a picture drawn by the app.
 * Pictures are named by day ("2026-12-20") or by day and part of the day ("2026-12-20-3", 4-hour slots),
 * so the widget changes on its own without the app being opened.
 */
public abstract class HomeWidget extends AppWidgetProvider {

    public static final String[] TYPES = { "verse", "chizuk", "streak", "parasha", "journey" };

    protected abstract String type();

    public static class Verse extends HomeWidget { protected String type() { return "verse"; } }
    public static class Chizuk extends HomeWidget { protected String type() { return "chizuk"; } }
    public static class Streak extends HomeWidget { protected String type() { return "streak"; } }
    public static class Parasha extends HomeWidget { protected String type() { return "parasha"; } }
    public static class Journey extends HomeWidget { protected String type() { return "journey"; } }

    public static Class<?> providerFor(String type) {
        if (type == null) return null;
        switch (type) {
            case "verse": return Verse.class;
            case "chizuk": return Chizuk.class;
            case "streak": return Streak.class;
            case "parasha": return Parasha.class;
            case "journey": return Journey.class;
            default: return null;
        }
    }

    public static File dirFor(Context ctx, String type) {
        File dir = new File(ctx.getFilesDir(), "widgets/" + type);
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    /** Redraw every placed widget of this kind. */
    public static void refresh(Context ctx, String type) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, providerFor(type)));
        for (int id : ids) mgr.updateAppWidget(id, views(ctx, type));
    }

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, views(ctx, type()));
    }

    static RemoteViews views(Context ctx, String type) {
        RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_image);
        Bitmap bm = current(ctx, type);
        if (bm != null) rv.setImageViewBitmap(R.id.widget_img, bm);
        else rv.setImageViewResource(R.id.widget_img, ctx.getResources().getIdentifier("wprev_" + type, "drawable", ctx.getPackageName()));
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        rv.setOnClickPendingIntent(R.id.widget_img, PendingIntent.getActivity(ctx, type.hashCode(), open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        return rv;
    }

    /** Picture for right now: exact slot, else today, else the latest one before now, else the newest. */
    static Bitmap current(Context ctx, String type) {
        File dir = dirFor(ctx, type);
        String[] names = dir.list();
        if (names == null || names.length == 0) return null;
        Arrays.sort(names);
        Calendar now = Calendar.getInstance();
        String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(now.getTime());
        String slot = day + "-" + (now.get(Calendar.HOUR_OF_DAY) / 4);
        String pick = null;
        for (String want : new String[] { slot + ".png", day + ".png" }) if (Arrays.asList(names).contains(want)) { pick = want; break; }
        if (pick == null) for (String n : names) if (n.compareTo(slot + ".png") <= 0) pick = n;
        if (pick == null) pick = names[names.length - 1];
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inPreferredConfig = Bitmap.Config.ARGB_8888;
        return BitmapFactory.decodeFile(new File(dir, pick).getAbsolutePath(), o);
    }
}
