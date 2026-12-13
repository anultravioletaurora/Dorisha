package com.margelo.nitro.dorisha

import com.margelo.nitro.core.Callback
import com.margelo.nitro.renderer.AndroidHost

class HybridDorishaSystem : HybridDorishaSystemSpec() {
  companion object : HybridDorishaSystemSpec.Companion {
    override fun getDisplayScale(): Double =
      AndroidHost.context.resources.displayMetrics.density.toDouble()

    override fun isReduceTransparencyEnabled(): Boolean = false

    override fun setOnReduceTransparencyChange(listener: Callback<(Boolean) -> Unit>) {}
  }
}
