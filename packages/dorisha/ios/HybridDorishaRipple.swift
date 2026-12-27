internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// iOS has no touch ripple, and Dorisha only draws one on Android, so this is a plain view.
final class HybridDorishaRipple: HybridDorishaRippleSpec {
  typealias AllowedChildrenType = any View

  let view = UIView()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  override init() throws {
    try super.init()
  }

  var rippleColor: Double?
}
