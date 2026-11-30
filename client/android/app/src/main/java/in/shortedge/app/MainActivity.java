package in.shortedge.app;

import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                WebSettings settings = getBridge().getWebView().getSettings();
                String ua = settings.getUserAgentString();
                if (!ua.contains("ShortEdgeAndroid")) {
                    settings.setUserAgentString(ua + " ShortEdgeAndroid ShortEdgeNativeApp");
                }
            }
        } catch (Exception ignored) {}
    }
}
