import UIKit
import WebKit

/// The gallery in a plain web view, set up the way Capacitor sets up the apps' own.
final class Page: UIViewController {
  override func loadView() {
    let web = WKWebView()
    web.scrollView.contentInsetAdjustmentBehavior = .never
    view = web
    web.load(URLRequest(url: URL(string: ProcessInfo.processInfo.environment["PAGE"]!)!))
  }
}

final class Scene: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
    let window = UIWindow(windowScene: scene as! UIWindowScene)
    window.rootViewController = Page()
    window.makeKeyAndVisible()
    self.window = window
  }
}

final class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(_ application: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
    let configuration = UISceneConfiguration(name: nil, sessionRole: session.role)
    configuration.delegateClass = Scene.self
    return configuration
  }
}

UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(AppDelegate.self))
