internal import Foundation
internal import NitroModules
internal import UIKit

final class HybridDorishaSystem: HybridDorishaSystemSpec {
  private static var listener: (any Callback<AccessibilitySettings, Void>)?
  private static var observers: [any NSObjectProtocol] = []

  /// Each posts when the setting it names changes. Text size posts when the content size category does.
  private static let notifications: [Notification.Name] = [
    UIAccessibility.reduceTransparencyStatusDidChangeNotification,
    UIAccessibility.reduceMotionStatusDidChangeNotification,
    UIAccessibility.boldTextStatusDidChangeNotification,
    UIAccessibility.darkerSystemColorsStatusDidChangeNotification,
    UIAccessibility.voiceOverStatusDidChangeNotification,
    UIContentSizeCategory.didChangeNotification,
  ]

  private static func onMain<T>(_ read: @MainActor () -> T) -> T {
    if Thread.isMainThread {
      return MainActor.assumeIsolated(read)
    }
    return DispatchQueue.main.sync { MainActor.assumeIsolated(read) }
  }

  /// The status bar follows the interface style, which `Appearance.setColorScheme` already sets.
  static func setStatusBarScheme(scheme: StatusBarScheme) throws {}

  static func getDisplayScale() throws -> Double {
    onMain { Double(UIScreen.main.scale) }
  }

  static func getAccessibilitySettings() throws -> AccessibilitySettings {
    onMain { current() }
  }

  @MainActor
  private static func current() -> AccessibilitySettings {
    AccessibilitySettings(
      reduceTransparency: UIAccessibility.isReduceTransparencyEnabled,
      reduceMotion: UIAccessibility.isReduceMotionEnabled,
      boldText: UIAccessibility.isBoldTextEnabled,
      increaseContrast: UIAccessibility.isDarkerSystemColorsEnabled,
      screenReader: UIAccessibility.isVoiceOverRunning,
      // How Dynamic Type scales body text, at the app's current text size.
      fontScale: Double(UIFontMetrics(forTextStyle: .body).scaledValue(for: 100) / 100)
    )
  }

  static func setOnAccessibilitySettingsChange(listener: any Callback<AccessibilitySettings, Void>) throws {
    Self.listener = listener
    guard observers.isEmpty else { return }
    observers = notifications.map { name in
      NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { _ in
        MainActor.assumeIsolated { Self.listener?.callAndForget(current()) }
      }
    }
  }
}
