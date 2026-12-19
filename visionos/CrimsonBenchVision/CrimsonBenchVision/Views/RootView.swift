//
//  RootView.swift
//  CrimsonBenchVision
//
//  Entry content for the flagship window. Gates on Clerk SSO, routes suite deep
//  links (crimsonbench://app/<id>) into per-app hand-off windows, and loads the wallet.
//

import SwiftUI

struct RootView: View {
    @Environment(CBSession.self) private var session
    @Environment(WalletStore.self) private var wallet
    @Environment(\.openWindow) private var openWindow

    var body: some View {
        Group {
            switch session.state {
            case .signedIn:
                CommandCenterView()
                    .transition(.opacity.combined(with: .scale(scale: 0.98)))
            default:
                SignInView()
                    .transition(.opacity)
            }
        }
        .animation(.smooth(duration: 0.4), value: session.isSignedIn)
        .onOpenURL { url in route(url) }
        .task(id: session.isSignedIn) {
            if session.isSignedIn {
                // Attach the live token provider; stays in demo until `isWired` is set.
                wallet.tokenProvider = session.tokenProvider()
                await wallet.refresh()
            }
        }
    }

    /// crimsonbench://app/<id>  →  open that app's hand-off window.
    private func route(_ url: URL) {
        guard url.scheme == "crimsonbench" else { return }
        if url.host == "app", let id = url.pathComponents.dropFirst().first, Suite.app(id) != nil {
            openWindow(id: "appDetail", value: CBRoute(appID: id))
        }
    }
}
