import XCTest

final class KeyboardTests: XCTestCase {
  func testAppBefore() { app("before", 4401) }
  func testAppAfter() { app("after", 4402) }
  func testSafariBefore() { safari("before", 4401) }
  func testSafariAfter() { safari("after", 4402) }

  private func app(_ version: String, _ port: Int) {
    let app = XCUIApplication()
    app.launchEnvironment["PAGE"] = "http://127.0.0.1:\(port)/?app-\(version)"
    app.launch()
    look(app, "app-\(version)")
  }

  private func safari(_ version: String, _ port: Int) {
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
    safari.launch()
    // A new simulator's Safari is still setting up, and loads the first page twice.
    sleep(8)
    safari.open(URL(string: "http://127.0.0.1:\(port)/?safari-\(version)")!)
    look(safari, "safari-\(version)")
  }

  private func look(_ app: XCUIApplication, _ name: String) {
    let notes = app.webViews.textViews.matching(NSPredicate(format: "label CONTAINS 'Notes'")).firstMatch
    XCTAssertTrue(notes.waitForExistence(timeout: 60), app.debugDescription)
    sleep(4)
    // A new simulator's Safari shows a tip that can cover the field and take the taps meant for it.
    let closeTip = app.otherElements["TipView"].buttons["Close"].firstMatch
    if closeTip.exists { closeTip.tap(); sleep(1); print("SAVE \(name) closed Safari's tip") }
    keep("\(name)-1-open")
    notes.tap()
    let keyboard = app.keyboards.firstMatch
    if !keyboard.waitForExistence(timeout: 10) { notes.tap() }
    XCTAssertTrue(keyboard.waitForExistence(timeout: 15), "no keyboard")
    sleep(2)
    keep("\(name)-2-keyboard")
    print("FRAMES \(name) screen=\(app.frame) notes=\(notes.frame) keyboard=\(keyboard.frame) title=\(app.webViews.staticTexts["Edit a tank"].firstMatch.frame)")
    notes.typeText("Leaks at the valve")
    sleep(1)
    keep("\(name)-3-typed")
    let save = app.webViews.buttons["Save the tank"].firstMatch
    print("SAVE \(name) typed=\(save.frame)")
    // One drag inside the dialog brings the button into view, with the keyboard still up.
    let start = notes.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7))
    start.press(forDuration: 0.05, thenDragTo: start.withOffset(CGVector(dx: 0, dy: -130)))
    sleep(1)
    keep("\(name)-4-dragged")
    print("SAVE \(name) dragged=\(save.frame) keyboard=\(keyboard.exists ? "\(keyboard.frame)" : "closed")")
  }

  private func keep(_ name: String) {
    let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
    shot.name = name
    shot.lifetime = .keepAlways
    add(shot)
  }
}
