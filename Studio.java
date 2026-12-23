package dev.imnotnathan99.formafx;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import java.io.OutputStream;

public final class Studio extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private byte[] pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params){
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = callback;
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 1);
                return true;
            }
        });
        web.addJavascriptInterface(new Files(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    public final class Files {
        @JavascriptInterface public void write(String name, String encoded) {
            if (!name.matches("(FormaFX|Flipbook)\\.(png|json|luau)") || encoded.length()>8000000) return;
            byte[] data = Base64.decode(encoded, Base64.DEFAULT);
            runOnUiThread(() -> {
                if (pending != null) return;
                pending = data;
                String mime = name.endsWith(".png") ? "image/png" :
                    name.endsWith(".json") ? "application/json" : "application/octet-stream";
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,name),2);
            });
        }
    }

    @Override protected void onActivityResult(int code,int result,Intent intent) {
        super.onActivityResult(code,result,intent);
        Uri uri = result==RESULT_OK && intent!=null ? intent.getData() : null;
        if (code==1 && chooser!=null) {
            chooser.onReceiveValue(uri==null ? null : new Uri[]{uri});
            chooser=null;
        }
        if (code==2) {
            final byte[] data=pending;
            pending=null;
            if (uri==null) return;
            if (data==null) { message("Please export again"); return; }
            new Thread(() -> {
                try {
                    try(OutputStream stream=getContentResolver().openOutputStream(uri,"wt")){
                        stream.write(data);
                    }
                    message("Saved");
                } catch(Exception e) { message("Could not save file"); }
            }).start();
        }
    }
    private void message(String msg) {
        runOnUiThread(() -> Toast.makeText(this,msg,Toast.LENGTH_SHORT).show());
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("if(el('panel').open)el('panel').close();else if(!el('editor').hidden)homePage();else 'quit'", value -> {
            if ("\"quit\"".equals(value)) finish();
        });
    }
}
