internal import Foundation
internal import NitroModules
internal import UIKit

final class HybridDorishaSystem: HybridDorishaSystemSpec {
  private static var listener: (any Callback<Bool, Void>)?
  private static var observer: (any NSObjectProtocol)?

  static func getDisplayScale() throws -> Double {
    if Thread.isMainThread {
      return MainActor.assumeIsolated { Double(UIScreen.main.scale) }
    }
    return DispatchQueue.main.sync { MainActor.assumeIsolated { Double(UIScreen.main.scale) } }
  }

  static func isReduceTransparencyEnabled() throws -> Bool {
    UIAccessibility.isReduceTransparencyEnabled
  }

  static func setOnReduceTransparencyChange(listener: any Callback<Bool, Void>) throws {
    Self.listener = listener
    guard observer == nil else { return }
    observer = NotificationCenter.default.addObserver(
      forName: UIAccessibility.reduceTransparencyStatusDidChangeNotification,
      object: nil,
      queue: .main
    ) { _ in
      Self.listener?.callAndForget(UIAccessibility.isReduceTransparencyEnabled)
    }
  }
}
