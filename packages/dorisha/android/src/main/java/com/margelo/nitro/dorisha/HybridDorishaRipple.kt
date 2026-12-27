package com.margelo.nitro.dorisha

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.util.TypedValue
import android.view.MotionEvent
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.NitroViewGroup
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

/**
 * Draws a [RippleDrawable] as its foreground, pressed by the touches that pass through it on their way to its content.
 *
 * It never handles a touch itself: the gestures inside it still recognize the press, and the ripple only shows it.
 * The ripple is clipped to the view's corner radius, which a mask larger than the view clamps to a pill.
 */
private class RippleViewGroup(context: Context) : NitroViewGroup(context) {
  private val mask = GradientDrawable().apply { setColor(Color.WHITE) }

  private val ripple = RippleDrawable(ColorStateList.valueOf(defaultColor(context)), null, mask)

  init {
    foreground = ripple
  }

  fun setRippleColor(color: Int?) {
    ripple.setColor(ColorStateList.valueOf(color ?: defaultColor(context)))
  }

  fun setRippleCornerRadius(points: Double) {
    mask.cornerRadius = (points * resources.displayMetrics.density).toFloat()
    ripple.invalidateSelf()
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        drawableHotspotChanged(event.x, event.y)
        isPressed = true
      }
      MotionEvent.ACTION_MOVE -> drawableHotspotChanged(event.x, event.y)
      MotionEvent.ACTION_UP,
      MotionEvent.ACTION_CANCEL -> isPressed = false
    }
    val handled = super.dispatchTouchEvent(event)
    // Nothing inside took the touch, so no later event would release the ripple
    if (event.actionMasked == MotionEvent.ACTION_DOWN && !handled) isPressed = false
    return handled
  }

  // The press is the ripple's alone: the views inside shouldn't draw a pressed state of their own
  override fun dispatchSetPressed(pressed: Boolean) {}

  private companion object {
    /** The theme's `colorControlHighlight`: the colour Android's own ripples use. */
    fun defaultColor(context: Context): Int {
      val value = TypedValue()
      return if (context.theme.resolveAttribute(android.R.attr.colorControlHighlight, value, true)) {
        value.data
      } else {
        Color.argb(0x1f, 0, 0, 0)
      }
    }
  }
}

class HybridDorishaRipple
private constructor(
  override val nativeState: ViewState,
  private val rippleView: RippleViewGroup,
) : HybridDorishaRippleSpec(), NativeView, ViewOperations by nativeState {
  override var rippleColor: Double? = null
    set(value) {
      field = value
      rippleView.setRippleColor(value?.let { argb(it.toLong()) })
    }

  // The ripple follows the view's own corners
  override var cornerRadius: Double
    get() = nativeState.cornerRadius
    set(value) {
      nativeState.cornerRadius = value
      rippleView.setRippleCornerRadius(value)
    }

  init {
    nativeState.bind(this)
  }

  companion object : HybridDorishaRippleSpec.Companion {
    override fun constructor(): HybridDorishaRipple {
      val view = RippleViewGroup(AndroidHost.context)
      return HybridDorishaRipple(ViewState(view), view)
    }

    /** NitroUI's `0xRRGGBBAA` as Android's `0xAARRGGBB`. */
    private fun argb(rgba: Long): Int =
      Color.argb(
        (rgba and 0xff).toInt(),
        ((rgba shr 24) and 0xff).toInt(),
        ((rgba shr 16) and 0xff).toInt(),
        ((rgba shr 8) and 0xff).toInt(),
      )
  }
}
