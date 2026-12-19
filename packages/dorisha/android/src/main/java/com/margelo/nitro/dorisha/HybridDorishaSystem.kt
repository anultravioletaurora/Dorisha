package com.margelo.nitro.dorisha

import android.app.UiModeManager
import android.content.ComponentCallbacks
import android.content.Context
import android.content.res.Configuration
import android.database.ContentObserver
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import androidx.core.view.WindowCompat
import androidx.fragment.app.FragmentActivity
import com.margelo.nitro.core.Callback
import com.margelo.nitro.renderer.ActivityAttachment
import com.margelo.nitro.renderer.AndroidHost

class HybridDorishaSystem : HybridDorishaSystemSpec() {
  companion object : HybridDorishaSystemSpec.Companion {
    private var listener: Callback<(AccessibilitySettings) -> Unit>? = null
    private var observing = false
    private var last: AccessibilitySettings? = null
    private val main = Handler(Looper.getMainLooper())

    private val context: Context get() = AndroidHost.context

    override fun getDisplayScale(): Double = context.resources.displayMetrics.density.toDouble()

    // The last configuration a change delivered. The context's resources can lag behind it, and reading them would see
    // the old font scale and drop or undo the change.
    @Volatile private var delivered: Configuration? = null

    override fun getAccessibilitySettings(): AccessibilitySettings {
      val configuration = delivered ?: context.resources.configuration
      val resolver = context.contentResolver
      val accessibility = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
      return AccessibilitySettings(
        reduceTransparency = false,
        reduceMotion = Settings.Global.getFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f,
        boldText = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
          configuration.fontWeightAdjustment != Configuration.FONT_WEIGHT_ADJUSTMENT_UNDEFINED &&
          configuration.fontWeightAdjustment > 0,
        increaseContrast = highTextContrast() || contrastLevel() > 0f,
        screenReader = accessibility.isEnabled && accessibility.isTouchExplorationEnabled,
        fontScale = configuration.fontScale.toDouble(),
      )
    }

    // Not in the public SDK, but readable, and the only way to see High contrast text before Android 14.
    private fun highTextContrast(): Boolean =
      Settings.Secure.getInt(context.contentResolver, "high_text_contrast_enabled", 0) == 1

    private fun contrastLevel(): Float {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return 0f
      val uiMode = context.getSystemService(Context.UI_MODE_SERVICE) as UiModeManager
      return uiMode.contrast
    }

    private fun emit() {
      main.post {
        val settings = getAccessibilitySettings()
        if (settings == last) return@post
        last = settings
        @Suppress("UNCHECKED_CAST")
        (listener as? Callback.Arity1<AccessibilitySettings, Unit>)?.callAndForget(settings)
      }
    }

    private var statusBarScheme: StatusBarScheme? = null

    // The activity can be recreated, or replaced after a reload, with the theme's status bar icons again.
    private val statusBarAttachment by lazy {
      object : ActivityAttachment {
        override fun onActivityAttached(activity: FragmentActivity) = applyStatusBarScheme(activity)

        override fun onActivityDetached() = Unit
      }.also { AndroidHost.register(it) }
    }

    override fun setStatusBarScheme(scheme: StatusBarScheme) {
      statusBarScheme = scheme
      main.post {
        statusBarAttachment
        runCatching { AndroidHost.activity }.getOrNull()?.let(::applyStatusBarScheme)
      }
    }

    // Dark icons on a light app, light icons on a dark one.
    private fun applyStatusBarScheme(activity: FragmentActivity) {
      val scheme = statusBarScheme ?: return
      val window = activity.window
      WindowCompat.getInsetsController(window, window.decorView).isAppearanceLightStatusBars =
        scheme == StatusBarScheme.LIGHT
    }

    override fun setOnAccessibilitySettingsChange(listener: Callback<(AccessibilitySettings) -> Unit>) {
      this.listener = listener
      if (observing) return
      observing = true
      last = getAccessibilitySettings()

      val resolver = context.contentResolver
      val observer = object : ContentObserver(main) {
        override fun onChange(selfChange: Boolean) = emit()
      }
      resolver.registerContentObserver(Settings.Global.getUriFor(Settings.Global.ANIMATOR_DURATION_SCALE), false, observer)
      resolver.registerContentObserver(Settings.Secure.getUriFor("high_text_contrast_enabled"), false, observer)

      val accessibility = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
      accessibility.addTouchExplorationStateChangeListener { emit() }
      accessibility.addAccessibilityStateChangeListener { emit() }

      // Font scale and bold text arrive as configuration changes.
      context.applicationContext.registerComponentCallbacks(object : ComponentCallbacks {
        override fun onConfigurationChanged(newConfig: Configuration) {
          delivered = Configuration(newConfig)
          emit()
        }

        @Deprecated("Required by ComponentCallbacks")
        override fun onLowMemory() {}
      })

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        val uiMode = context.getSystemService(Context.UI_MODE_SERVICE) as UiModeManager
        uiMode.addContrastChangeListener(context.mainExecutor) { emit() }
      }
    }
  }
}
