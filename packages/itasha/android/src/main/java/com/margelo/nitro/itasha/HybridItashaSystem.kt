package com.margelo.nitro.itasha

import com.margelo.nitro.core.Callback
import com.margelo.nitro.renderer.AndroidHost

class HybridItashaSystem : HybridItashaSystemSpec() {
  companion object : HybridItashaSystemSpec.Companion {
    override fun getDisplayScale(): Double =
      AndroidHost.context.resources.displayMetrics.density.toDouble()

    override fun isReduceTransparencyEnabled(): Boolean = false

    override fun setOnReduceTransparencyChange(listener: Callback<(Boolean) -> Unit>) {}
  }
}
