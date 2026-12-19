//
//  AppTileView.swift
//  CrimsonBenchVision
//
//  A live tile for one of the seven apps: identity, status, membership lock,
//  and token-aware quick actions. Lifts on hover to read as a floating panel.
//

import SwiftUI

struct AppTileView: View {
    let app: CBApp
    @Environment(WalletStore.self) private var wallet
    @Environment(\.openWindow) private var openWindow
    @State private var hovering = false

    private var neededTier: MembershipTier {
        MembershipTier(rawValue: app.membershipTier.lowercased()) ?? .starter
    }
    private var unlocked: Bool { wallet.tier >= neededTier }

    var body: some View {
        CBPanel(cornerRadius: 30, highlighted: hovering) {
            VStack(alignment: .leading, spacing: 16) {
                head
                Text(app.blurb)
                    .font(CB.rounded(13))
                    .foregroundStyle(CB.inkDim)
                    .fixedSize(horizontal: false, vertical: true)
                Divider().overlay(Color.white.opacity(0.08))
                actions
                Spacer(minLength: 0)
                footer
            }
            .padding(24)
        }
        .frame(width: 340, height: 420)
        .scaleEffect(hovering ? 1.03 : 1.0)
        .offset(z: hovering ? 24 : 0)
        .animation(.spring(response: 0.3, dampingFraction: 0.75), value: hovering)
        .onHover { hovering = $0 }
        .hoverEffect()
    }

    // MARK: Pieces

    private var head: some View {
        HStack(alignment: .top, spacing: 14) {
            Image(systemName: app.symbol)
                .font(.system(size: 26, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 58, height: 58)
                .background(
                    LinearGradient(colors: [app.accent, app.accent.opacity(0.55)],
                                   startPoint: .topLeading, endPoint: .bottomTrailing),
                    in: .rect(cornerRadius: 16, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(.white.opacity(0.22)))
            VStack(alignment: .leading, spacing: 3) {
                Text(app.name).font(CB.rounded(19, .bold)).foregroundStyle(CB.ink)
                Text(app.tagline).font(CB.rounded(12)).foregroundStyle(CB.inkDim)
                statusRow.padding(.top, 4)
            }
            Spacer()
        }
    }

    private var statusRow: some View {
        HStack(spacing: 6) {
            Circle().fill(app.status.tint).frame(width: 8, height: 8)
                .shadow(color: app.status.tint, radius: 4)
            Text(app.status.label).font(CB.mono(10, .semibold)).foregroundStyle(CB.inkDim)
        }
    }

    private var actions: some View {
        VStack(spacing: 8) {
            ForEach(app.quickActions) { action in
                Button {
                    run(action)
                } label: {
                    HStack(spacing: 10) {
                        Image(systemName: action.systemImage)
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(action.isPaidAI ? CB.crimsonLite : CB.inkDim)
                            .frame(width: 20)
                        Text(action.title).font(CB.rounded(14, .medium)).foregroundStyle(CB.ink)
                        Spacer()
                        costBadge(action)
                    }
                    .padding(.horizontal, 12).padding(.vertical, 9)
                    .background(Color.white.opacity(0.05), in: .rect(cornerRadius: 12))
                }
                .buttonStyle(.plain)
                .hoverEffect()
                .disabled(!unlocked)
                .opacity(unlocked ? 1 : 0.5)
            }
        }
    }

    private func costBadge(_ action: QuickAction) -> some View {
        Group {
            if action.isPaidAI {
                let affordable = wallet.canPerform(action)
                HStack(spacing: 3) {
                    Image(systemName: "circlebadge.2.fill").font(.system(size: 9))
                    Text("\(action.tokenCost)").font(CB.mono(11, .bold))
                }
                .foregroundStyle(affordable ? CB.crimsonLite : CB.inkFaint)
                .padding(.horizontal, 8).padding(.vertical, 3)
                .background((affordable ? CB.crimson : Color.white).opacity(0.14), in: .capsule)
            } else {
                Text("FREE").font(CB.mono(9, .bold)).tracking(1)
                    .foregroundStyle(Color.green.opacity(0.9))
                    .padding(.horizontal, 8).padding(.vertical, 3)
                    .background(Color.green.opacity(0.14), in: .capsule)
            }
        }
    }

    private var footer: some View {
        HStack {
            if unlocked {
                Button {
                    openWindow(id: "appDetail", value: CBRoute(appID: app.id))
                } label: {
                    Label("Open experience", systemImage: "arrow.up.forward.app.fill")
                        .font(CB.rounded(14, .semibold))
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent).tint(CB.crimson).controlSize(.large)
            } else {
                Button {
                    openWindow(id: "membership")
                } label: {
                    Label("Unlock with \(neededTier.title)", systemImage: "lock.fill")
                        .font(CB.rounded(14, .semibold))
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.bordered).tint(CB.crimsonLite).controlSize(.large)
            }
        }
    }

    // MARK: Action

    private func run(_ action: QuickAction) {
        guard unlocked else { openWindow(id: "membership"); return }
        if wallet.perform(action, app: app) {
            openWindow(id: "appDetail", value: CBRoute(appID: app.id, path: action.path))
        } else {
            // Insufficient balance for a paid-AI action → upsell, never silently eat cost.
            openWindow(id: "membership")
        }
    }
}
