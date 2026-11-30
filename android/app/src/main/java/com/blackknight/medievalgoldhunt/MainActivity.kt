package com.blackknight.medievalgoldhunt

import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.getcapacitor.BridgeActivity

/**
 * Capacitor ana Activity sınıfı.
 * - Resmi Google Play Games Services v2 (PlayGamesV2Plugin) ve
 *   Google Mobile Ads / UMP (AdMobNativePlugin) native eklentilerini kaydeder.
 * - Android 15+ (targetSdk 36) zorunlu edge-to-edge görünümünde durum çubuğu,
 *   kamera deliği (display cutout) ve alt gezinme çubuğu çakışmasını önlemek
 *   için kök içerik görünümüne (android.R.id.content) güvenli WindowInsets
 *   boşlukları uygular; böylece hem WebView hem AdMob banner güvenli alanda kalır.
 */
class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(PlayGamesV2Plugin::class.java)
        registerPlugin(AdMobNativePlugin::class.java)
        super.onCreate(savedInstanceState)

        applySafeEdgeToEdgeInsets()
    }

    private fun applySafeEdgeToEdgeInsets() {
        val darkBg = Color.parseColor("#080B12")
        WindowCompat.setDecorFitsSystemWindows(window, false)
        window.decorView.setBackgroundColor(darkBg)

        if (Build.VERSION.SDK_INT < 35) {
            @Suppress("DEPRECATION")
            window.statusBarColor = Color.TRANSPARENT
            @Suppress("DEPRECATION")
            window.navigationBarColor = Color.TRANSPARENT
        }

        val insetsController = WindowInsetsControllerCompat(window, window.decorView)
        insetsController.isAppearanceLightStatusBars = false
        insetsController.isAppearanceLightNavigationBars = false

        val contentView = findViewById<View>(android.R.id.content) ?: return
        contentView.setBackgroundColor(darkBg)
        ViewCompat.setOnApplyWindowInsetsListener(contentView) { view, windowInsets ->
            val safeInsets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            view.setPadding(
                safeInsets.left,
                safeInsets.top,
                safeInsets.right,
                safeInsets.bottom
            )
            WindowInsetsCompat.CONSUMED
        }
        ViewCompat.requestApplyInsets(contentView)
    }
}
