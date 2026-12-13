package com.margelo.nitro.targa

import com.margelo.nitro.core.Callback
import com.margelo.nitro.renderer.AndroidHost

class HybridTargaSystem : HybridTargaSystemSpec() {
  companion object : HybridTargaSystemSpec.Companion {
    override fun getDisplayScale(): Double =
      AndroidHost.context.resources.displayMetrics.density.toDouble()

    override fun isReduceTransparencyEnabled(): Boolean = false

    override fun setOnReduceTransparencyChange(listener: Callback<(Boolean) -> Unit>) {}
  }
}
