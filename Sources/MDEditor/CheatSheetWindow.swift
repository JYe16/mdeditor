import AppKit
import WebKit

/// ⌘F (Edit ▸ Find…) in the cheat sheet goes to the page's own search box instead of a browser find bar.
private final class CheatSheetWebView: WKWebView {
    override func performTextFinderAction(_ sender: Any?) {
        evaluateJavaScript("window.cheatSheetFocus && cheatSheetFocus(true)", completionHandler: nil)
    }
}

/// The Markdown cheat sheet: Resources/preview/cheatsheet.html (the same page the Windows app shows) in a window of
/// its own, opened from Help ▸ Markdown Cheat Sheet.
///
/// There is one window for the whole app. Closing it only hides it, so it comes back at once, and it is not a
/// SwiftUI scene on purpose: those are restored at the next launch, and a reference page that pops up by itself
/// after relaunch is not wanted. It is not a document either, so it never counts when the app decides whether the
/// last document window was closed (see `AppDelegate`).
final class CheatSheetWindowController: NSObject, NSWindowDelegate, WKNavigationDelegate, WKScriptMessageHandler {
    static let shared = CheatSheetWindowController()

    private static let frameName = "MDEditor.CheatSheet"
    private static let messages = ["link", "close"]

    private var window: NSWindow?
    private var webView: CheatSheetWebView?

    /// Shows the window, creating it on first use. A window that is already open just gets the search box focused;
    /// one that was closed comes back with an empty search.
    func show() {
        if window == nil { makeWindow() }
        guard let window, let webView else { return }
        if window.isMiniaturized { window.deminiaturize(nil) }
        let wasVisible = window.isVisible
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(webView)
        webView.evaluateJavaScript(
            wasVisible ? "window.cheatSheetFocus && cheatSheetFocus(true)" : "window.cheatSheetReset && cheatSheetReset()",
            completionHandler: nil)
    }

    // MARK: Construction

    private func makeWindow() {
        // The page picks the language and which shortcuts to show from these two values.
        let language = (Bundle.main.preferredLocalizations.first ?? "en").hasPrefix("zh") ? "zh" : "en"
        let config = WKWebViewConfiguration()
        config.userContentController.addUserScript(WKUserScript(
            source: "window.MDE_LANG = '\(language)'; window.MDE_PLATFORM = 'mac';",
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // This controller lives as long as the app, so the retain cycle through the content controller is harmless.
        for name in Self.messages { config.userContentController.add(self, name: name) }

        let web = CheatSheetWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.underPageBackgroundColor = .textBackgroundColor
        webView = web
        loadPage()

        let win = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 820, height: 840),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered, defer: false)
        win.title = NSLocalizedString("Markdown Cheat Sheet", comment: "")
        win.contentView = web
        win.minSize = NSSize(width: 460, height: 360)
        win.isReleasedWhenClosed = false
        win.isRestorable = false
        win.tabbingMode = .disallowed
        win.delegate = self
        if !win.setFrameUsingName(Self.frameName) { win.center() }
        win.setFrameAutosaveName(Self.frameName)
        window = win
    }

    private func loadPage() {
        guard let web = webView else { return }
        var page = Bundle.main.url(forResource: "cheatsheet", withExtension: "html", subdirectory: "preview")
        if page == nil {
            // `swift run` from the repository root
            let dev = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
                .appendingPathComponent("Resources/preview/cheatsheet.html")
            if FileManager.default.fileExists(atPath: dev.path) { page = dev }
        }
        guard let page else {
            web.loadHTMLString("<body style='font:14px -apple-system;padding:2em'>Preview resources are missing.</body>", baseURL: nil)
            return
        }
        // The page only reads its own folder (scripts, styles, KaTeX fonts).
        web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    }

    // MARK: WKNavigationDelegate

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        // Only the initial local page load is allowed; links are handled by the page, which asks us to open them.
        decisionHandler(navigationAction.navigationType == .other ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loadPage()
    }

    // MARK: WKScriptMessageHandler

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.name {
        case "link":
            // Reference links in the page footer. Only web addresses, never files or other schemes.
            if let href = message.body as? String, let url = URL(string: href),
               ["http", "https"].contains(url.scheme?.lowercased() ?? "") {
                NSWorkspace.shared.open(url)
            }
        case "close":
            window?.performClose(nil)
        default:
            break
        }
    }
}
