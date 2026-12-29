package ar.rumbo.juegos;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;

/** Muestra el juego publicado en la web, así se actualiza solo. Si la primera vez no hay internet, usa la copia que viaja en la app. */
public class Principal extends Activity {
    /** El botón Atrás se comporta como en la web. Devuelve true cuando ya está en la portada y hay que salir. */
    private static final String ATRAS = "(function(){var d=document,t=d.getElementById('tv');"
        + "if(t&&!t.hidden&&t.contentDocument)d=t.contentDocument;var m=d.getElementById('md');"
        + "if(d===document&&(!m||m.hidden)&&/^(home|wel)$/.test(d.body.dataset.v))return true;"
        + "d.dispatchEvent(new d.defaultView.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return false})()";
    private WebView web;
    private Uri sitio;
    private volatile boolean copia;
    private boolean cargo;

    @Override protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        sitio = Uri.parse(getString(R.string.sitio));
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        final boolean tele = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_TELEVISION;
        if (tele) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B2A35);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setUseWideViewPort(true);
        a.setLoadWithOverviewMode(true);
        a.setTextZoom(100);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        web.addJavascriptInterface(new Puente(), "RumboApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!copia || !esNuestro(u)) return null;
                String p = "/" + u.getPath().substring(sitio.getPath().length());
                if (p.endsWith("/")) p += "index.html";
                try {
                    return new WebResourceResponse(tipo(p), "utf-8", getAssets().open("www" + p));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (esNuestro(u) || "about".equals(u.getScheme())) return false;
                if (tele) {
                    Toast.makeText(Principal.this, "Escaneá el código con el celular para escribir.", Toast.LENGTH_LONG).show();
                    return true;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (ActivityNotFoundException e) {
                    Toast.makeText(Principal.this, "En este aparato no se puede abrir. Probá desde el celular.", Toast.LENGTH_LONG).show();
                }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) usarCopia();
            }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) {
                if (r.isForMainFrame()) usarCopia();
            }
            @Override public void onPageCommitVisible(WebView v, String url) { cargo = true; }
        });
        FrameLayout marco = new FrameLayout(this);
        marco.setBackgroundColor(0xFF0B2A35);
        marco.addView(web);
        // desde Android 15 la app ocupa toda la pantalla: se deja lugar para la hora, los gestos y el teclado
        if (Build.VERSION.SDK_INT >= 35 && !tele) marco.setOnApplyWindowInsetsListener((v, i) -> {
            Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(marco);
        web.loadUrl(inicio());
        web.postDelayed(() -> { if (!cargo) usarCopia(); }, 9000);
        web.requestFocus();
    }

    private String inicio() { return sitio + getString(R.string.inicio); }

    private boolean esNuestro(Uri u) {
        return "https".equals(u.getScheme()) && sitio.getHost().equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(sitio.getPath());
    }

    /** Misma dirección, pero con los archivos de la app: el avance guardado es el mismo. */
    private void usarCopia() {
        if (copia) return;
        copia = true;
        web.loadUrl(inicio());
    }

    private static String tipo(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getKeyCode() != KeyEvent.KEYCODE_BACK) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_UP) web.evaluateJavascript(ATRAS, r -> { if ("true".equals(r)) finish(); });
        return true;
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.requestFocus(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Lo único que el juego le puede pedir a la app: guardar la imagen del recuerdo. */
    private class Puente {
        @JavascriptInterface public void compartir(String titulo, String texto) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, titulo).putExtra(Intent.EXTRA_TEXT, texto);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, titulo)));
        }
        @JavascriptInterface public void guardar(String datos) {
            boolean ok = false;
            if (Build.VERSION.SDK_INT >= 29 && datos.startsWith("data:image/png;base64,")) {
                ContentValues c = new ContentValues();
                c.put(MediaStore.Images.Media.DISPLAY_NAME, "nuestro-recuerdo.png");
                c.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                c.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Rumbo");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c);
                if (u != null) try (OutputStream s = getContentResolver().openOutputStream(u)) {
                    s.write(Base64.decode(datos.substring(datos.indexOf(',') + 1), Base64.DEFAULT));
                    ok = true;
                } catch (IOException | RuntimeException e) { ok = false; }
            }
            final String m = ok ? "Se guardó en Imágenes, carpeta Rumbo." : "No se pudo guardar en este aparato.";
            runOnUiThread(() -> Toast.makeText(Principal.this, m, Toast.LENGTH_LONG).show());
        }
    }
}
