//
//  AppDetailWindow.swift
//  CrimsonBenchVision
//
//  Milestone 3 — deep-link / hand-off. The native hub stays the spatial piece;
//  each app's own experience opens here as a web view in its own window, UTM-tagged
//  and carrying a "CrimsonBenchVision" user-agent so the web companion gate applies.
//

import SwiftUI
import WebKit

struct AppDetailWindow: View {
    let route: CBRoute?
    @Environment(WalletStore.self) private var wallet
    @Environment(\.openWindow) private var openWindow
    @State private var currentURL: URL?

    private var app: CBApp? { route?.app }

    var body: some View {
        if let app {
            HStack(spacing: 0) {
                WebView(url: currentURL ?? app.handoff(path: route?.path ?? ""))
                    .clipShape(.rect(cornerRadius: 22, style: .continuous))
                    .padding(16)
                sidebar(app)
            }
            .navigationTitle(app.name)
            .onAppear { currentURL = app.handoff(path: route?.path ?? "") }
        } else {
            ContentUnavailableView("App not found", systemImage: "questionmark.app.dashed")
        }
    }

    private func sidebar(_ app: CBApp) -> some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(spacing: 12) {
                Image(systemName: app.symbol).font(.system(size: 22, weight: .semibold))
                    .foregroundStyle(.white).frame(width: 46, height: 46)
                    .background(app.accent.gradient, in: .rect(cornerRadius: 12, style: .continuous))
                VStack(alignment: .leading, spacing: 2) {
                    Text(app.name).font(CB.rounded(18, .bold)).foregroundStyle(CB.ink)
                    HStack(spacing: 6) {
                        Circle().fill(app.status.tint).frame(width: 7, height: 7)
                        Text(app.domain).font(CB.mono(11)).foregroundStyle(CB.inkDim)
                    }
                }
            }

            Text(app.blurb).font(CB.rounded(13)).foregroundStyle(CB.inkDim)
                .fixedSize(horizontal: false, vertical: true)

            Divider().overlay(Color.white.opacity(0.08))
            Eyebrow(text: "Quick actions")

            ForEach(app.quickActions) { action in
                Button {
                    if wallet.perform(action, app: app) {
                        currentURL = app.handoff(path: action.path)
                    } else {
                        openWindow(id: "membership")
                    }
                } label: {
                    HStack(spacing: 10) {
                        Image(systemName: action.systemImage).frame(width: 18)
                            .foregroundStyle(action.isPaidAI ? CB.crimsonLite : CB.inkDim)
                        Text(action.title).font(CB.rounded(13, .medium)).foregroundStyle(CB.ink)
                        Spacer()
                        if action.isPaidAI {
                            Text("\(action.tokenCost)").font(CB.mono(11, .bold)).foregroundStyle(CB.crimsonLite)
                        } else {
                            Text("FREE").font(CB.mono(9, .bold)).foregroundStyle(.green)
                        }
                    }
                    .padding(.horizontal, 12).padding(.vertical, 9)
                    .background(Color.white.opacity(0.05), in: .rect(cornerRadius: 11))
                }
                .buttonStyle(.plain).hoverEffect()
            }

            Spacer()

            HStack(spacing: 6) {
                Image(systemName: "circlebadge.2.fill").font(.system(size: 11))
                Text("\(wallet.balance) tokens").font(CB.mono(12, .bold))
                Spacer()
                Button("Reload", systemImage: "arrow.clockwise") {
                    currentURL = app.handoff(path: route?.path ?? "")
                }
                .buttonStyle(.plain).font(CB.rounded(12)).foregroundStyle(CB.inkDim)
            }
            .foregroundStyle(CB.crimsonLite)
            .padding(.top, 4)
        }
        .padding(22)
        .frame(width: 300)
    }
}

// MARK: WKWebView bridge (web experience in a window)

struct WebView: UIViewRepresentable {
    let url: URL

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.applicationNameForUserAgent = "CrimsonBenchVision"
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        web.load(URLRequest(url: url))
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {
        if web.url != url { web.load(URLRequest(url: url)) }
    }
}
