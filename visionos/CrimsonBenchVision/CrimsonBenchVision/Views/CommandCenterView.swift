//
//  CommandCenterView.swift
//  CrimsonBenchVision
//
//  The flagship: the shared wallet front and center, the seven apps as live
//  floating tiles, a cross-sell strip, and spatial ornaments for the volumetric
//  orbit, membership, immersive ambience and the session.
//

import SwiftUI

struct CommandCenterView: View {
    @Environment(CBSession.self) private var session
    @Environment(WalletStore.self) private var wallet
    @Environment(\.openWindow) private var openWindow
    @Environment(\.openImmersiveSpace) private var openImmersive
    @Environment(\.dismissImmersiveSpace) private var dismissImmersive
    @State private var immersiveOpen = false

    private let columns = [GridItem(.adaptive(minimum: 340, maximum: 360), spacing: 22)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 26) {
                titleRow
                WalletHeaderView()
                sectionLabel("The suite", "Seven apps, one spatial workspace")
                LazyVGrid(columns: columns, spacing: 22) {
                    ForEach(Suite.apps) { app in AppTileView(app: app) }
                }
                CrossSellStrip()
            }
            .padding(40)
            .frame(maxWidth: 1180)
            .frame(maxWidth: .infinity)
        }
        .ornament(attachmentAnchor: .scene(.bottom)) { bottomBar }
        .ornament(attachmentAnchor: .scene(.trailing)) { activityRail }
    }

    // MARK: Header

    private var titleRow: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 4) {
                Eyebrow(text: "Command Center")
                Text("Welcome back\(session.user.map { ", \($0.name.split(separator: " ").first.map(String.init) ?? $0.name)" } ?? "")")
                    .font(CB.rounded(30, .bold))
                    .foregroundStyle(CB.ink)
            }
            Spacer()
            liveCount
        }
    }

    private var liveCount: some View {
        let live = Suite.apps.filter { $0.status == .operational }.count
        return HStack(spacing: 8) {
            Circle().fill(.green).frame(width: 9, height: 9).shadow(color: .green, radius: 4)
            Text("\(live) / \(Suite.apps.count) operational")
                .font(CB.mono(13, .semibold)).foregroundStyle(CB.inkDim)
        }
        .padding(.horizontal, 14).padding(.vertical, 8)
        .background(Color.white.opacity(0.05), in: .capsule)
    }

    private func sectionLabel(_ eyebrow: String, _ title: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Eyebrow(text: eyebrow)
            Text(title).font(CB.rounded(20, .semibold)).foregroundStyle(CB.ink)
        }
        .padding(.top, 6)
    }

    // MARK: Ornaments

    private var bottomBar: some View {
        HStack(spacing: 14) {
            ornButton("Orbit", "circle.hexagongrid.fill") { openWindow(id: "orbit") }
            ornButton("Membership", "star.circle.fill") { openWindow(id: "membership") }
            ornButton(immersiveOpen ? "Exit space" : "Immersive",
                      immersiveOpen ? "arrow.down.right.and.arrow.up.left" : "mountain.2.fill") {
                Task { await toggleImmersive() }
            }
            Divider().frame(height: 26).overlay(Color.white.opacity(0.15))
            Menu {
                if let u = session.user { Text(u.email) }
                Button("Sign out", systemImage: "rectangle.portrait.and.arrow.right") {
                    Task { await session.signOut() }
                }
            } label: {
                Image(systemName: "person.crop.circle.fill").font(.system(size: 22))
                    .foregroundStyle(CB.ink).padding(8)
            }
            .menuStyle(.button).buttonStyle(.plain)
        }
        .padding(.horizontal, 20).padding(.vertical, 12)
        .glassBackgroundEffect(in: .capsule)
    }

    private func ornButton(_ title: String, _ icon: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: icon).font(CB.rounded(15, .semibold))
                .padding(.horizontal, 6).padding(.vertical, 2)
        }
        .buttonStyle(.plain).foregroundStyle(CB.ink).hoverEffect()
    }

    private var activityRail: some View {
        VStack(alignment: .leading, spacing: 12) {
            Eyebrow(text: "Wallet activity")
            if wallet.recent.isEmpty {
                Text("No spend yet").font(CB.rounded(13)).foregroundStyle(CB.inkFaint)
            } else {
                ForEach(wallet.recent.prefix(6)) { line in
                    HStack(spacing: 10) {
                        Image(systemName: Suite.app(line.appId)?.symbol ?? "circle.fill")
                            .font(.system(size: 13)).foregroundStyle(Suite.app(line.appId)?.accent ?? CB.inkDim)
                            .frame(width: 18)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(line.detail).font(CB.rounded(12, .medium)).foregroundStyle(CB.ink)
                            Text(Suite.app(line.appId)?.name ?? line.appId)
                                .font(CB.rounded(10)).foregroundStyle(CB.inkFaint)
                        }
                        Spacer(minLength: 10)
                        Text(line.delta > 0 ? "+\(line.delta)" : "\(line.delta)")
                            .font(CB.mono(12, .bold))
                            .foregroundStyle(line.delta > 0 ? Color.green : CB.crimsonLite)
                    }
                }
            }
        }
        .padding(18)
        .frame(width: 250)
        .glassBackgroundEffect(in: .rect(cornerRadius: 24, style: .continuous))
    }

    private func toggleImmersive() async {
        if immersiveOpen {
            await dismissImmersive(); immersiveOpen = false
        } else {
            if case .opened = await openImmersive(id: "ambient") { immersiveOpen = true }
        }
    }
}

// MARK: Cross-sell strip

struct CrossSellStrip: View {
    @Environment(\.openWindow) private var openWindow
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                VStack(alignment: .leading, spacing: 3) {
                    Eyebrow(text: "Guided journeys")
                    Text("Move between apps on one wallet").font(CB.rounded(20, .semibold)).foregroundStyle(CB.ink)
                }
                Spacer()
                Button("See all-access", systemImage: "star.circle.fill") { openWindow(id: "membership") }
                    .buttonStyle(.bordered).tint(CB.crimsonLite).controlSize(.large)
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 16) {
                    ForEach(Suite.journeys) { j in JourneyCard(journey: j) }
                }
            }
        }
    }
}

struct JourneyCard: View {
    let journey: Journey
    @Environment(\.openWindow) private var openWindow
    var body: some View {
        let from = Suite.app(journey.from); let to = Suite.app(journey.to)
        CBPanel(cornerRadius: 22) {
            VStack(alignment: .leading, spacing: 12) {
                HStack(spacing: 10) {
                    glyph(from); Image(systemName: "arrow.right").foregroundStyle(CB.inkFaint); glyph(to)
                }
                Text(journey.title).font(CB.rounded(16, .bold)).foregroundStyle(CB.ink)
                Text(journey.pitch).font(CB.rounded(12)).foregroundStyle(CB.inkDim)
                    .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 0)
                Button("Start journey") {
                    if let to { openWindow(id: "appDetail", value: CBRoute(appID: to.id)) }
                }
                .buttonStyle(.bordered).tint(CB.crimsonLite).controlSize(.small)
            }
            .padding(18)
        }
        .frame(width: 280, height: 210)
    }
    private func glyph(_ app: CBApp?) -> some View {
        Image(systemName: app?.symbol ?? "app.fill")
            .font(.system(size: 16, weight: .semibold)).foregroundStyle(.white)
            .frame(width: 40, height: 40)
            .background((app?.accent ?? CB.crimson).gradient, in: .rect(cornerRadius: 11, style: .continuous))
    }
}
