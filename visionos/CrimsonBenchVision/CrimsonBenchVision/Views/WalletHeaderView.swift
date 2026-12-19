//
//  WalletHeaderView.swift
//  CrimsonBenchVision
//
//  The shared token wallet, front and center — balance, tier, and a top-up CTA.
//

import SwiftUI

struct WalletHeaderView: View {
    @Environment(CBSession.self) private var session
    @Environment(WalletStore.self) private var wallet
    @Environment(\.openWindow) private var openWindow

    var body: some View {
        CBPanel(cornerRadius: 34) {
            HStack(alignment: .center, spacing: 28) {
                AccentOrb(diameter: 128)
                    .padding(.leading, 6)

                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 10) {
                        Eyebrow(text: "Shared token wallet")
                        tierChip
                    }
                    HStack(alignment: .firstTextBaseline, spacing: 10) {
                        Text(wallet.balance, format: .number)
                            .font(CB.mono(56, .bold))
                            .foregroundStyle(CB.ink)
                            .contentTransition(.numericText())
                            .animation(.snappy, value: wallet.balance)
                        Text("tokens")
                            .font(CB.rounded(18))
                            .foregroundStyle(CB.inkDim)
                    }
                    Text("Spend across all seven apps. \(wallet.tier.tokenGrant > 0 ? "\(wallet.tier.title) grants \(wallet.tier.tokenGrant.formatted()) / mo." : "Upgrade for a monthly grant.")")
                        .font(CB.rounded(14))
                        .foregroundStyle(CB.inkDim)
                }

                Spacer(minLength: 8)

                VStack(spacing: 12) {
                    if let u = session.user { avatar(u) }
                    Button {
                        openWindow(id: "membership")
                    } label: {
                        Label("Add tokens", systemImage: "plus.circle.fill")
                            .font(CB.rounded(16, .semibold))
                            .padding(.horizontal, 8).padding(.vertical, 4)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(CB.crimson)
                    .controlSize(.large)
                }
            }
            .padding(30)
        }
    }

    private var tierChip: some View {
        Text(wallet.tier.title.uppercased())
            .font(CB.mono(10, .bold))
            .tracking(1.5)
            .padding(.horizontal, 10).padding(.vertical, 5)
            .background(CB.crimson.opacity(0.22), in: .capsule)
            .overlay(Capsule().strokeBorder(CB.crimson.opacity(0.6)))
            .foregroundStyle(CB.crimsonLite)
    }

    private func avatar(_ u: CBUser) -> some View {
        Text(u.initials)
            .font(CB.rounded(18, .bold))
            .foregroundStyle(.white)
            .frame(width: 54, height: 54)
            .background(CB.crimsonGrad, in: .circle)
            .overlay(Circle().strokeBorder(Color.white.opacity(0.25)))
    }
}
