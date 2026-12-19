//
//  MembershipView.swift
//  CrimsonBenchVision
//
//  Milestone 4 — the all-access membership + cross-sell, surfaced spatially.
//  Tiers (Free / $29 / $79 / $199 / $499), token packs, and the guided journeys
//  that move a member between apps on one wallet.
//

import SwiftUI

struct MembershipView: View {
    @Environment(WalletStore.self) private var wallet

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                header
                tierRow
                packs
                journeys
            }
            .padding(40)
            .frame(maxWidth: 1040)
            .frame(maxWidth: .infinity)
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 6) {
            Eyebrow(text: "All-access membership")
            Text("One pass. All seven apps.")
                .font(CB.rounded(30, .bold)).foregroundStyle(CB.ink)
            Text("Every tier carries a monthly token grant you can spend across the whole suite. Purchases run through the App Store and credit your shared wallet.")
                .font(CB.rounded(15)).foregroundStyle(CB.inkDim)
                .frame(maxWidth: 680, alignment: .leading)
        }
    }

    private var tierRow: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 300, maximum: 340), spacing: 18)], spacing: 18) {
            ForEach(MembershipTier.allCases) { tier in
                TierCard(tier: tier, current: wallet.tier == tier) { wallet.applyMembership(tier) }
            }
        }
    }

    private var packs: some View {
        VStack(alignment: .leading, spacing: 12) {
            Eyebrow(text: "Token packs")
            Text("Top up the shared wallet").font(CB.rounded(20, .semibold)).foregroundStyle(CB.ink)
            HStack(spacing: 16) {
                ForEach(TokenPack.packs) { pack in
                    CBPanel(cornerRadius: 22) {
                        VStack(spacing: 10) {
                            Text("+\(pack.tokens.formatted())").font(CB.mono(26, .bold)).foregroundStyle(CB.ink)
                            Text("tokens").font(CB.rounded(12)).foregroundStyle(CB.inkDim)
                            Button("$\(pack.price)") { wallet.purchase(pack) }
                                .buttonStyle(.borderedProminent).tint(CB.crimson).controlSize(.large)
                        }
                        .padding(22).frame(maxWidth: .infinity)
                    }
                }
            }
        }
    }

    private var journeys: some View {
        VStack(alignment: .leading, spacing: 12) {
            Eyebrow(text: "Cross-sell")
            Text("Guided journeys").font(CB.rounded(20, .semibold)).foregroundStyle(CB.ink)
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 280), spacing: 16)], spacing: 16) {
                ForEach(Suite.journeys) { j in JourneyCard(journey: j) }
            }
        }
    }
}

struct TierCard: View {
    let tier: MembershipTier
    let current: Bool
    let onChoose: () -> Void

    private var featured: Bool { tier == .pro }

    var body: some View {
        CBPanel(cornerRadius: 26, highlighted: featured || current) {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Text(tier.title).font(CB.rounded(20, .bold)).foregroundStyle(CB.ink)
                    Spacer()
                    if current {
                        Text("CURRENT").font(CB.mono(9, .bold)).tracking(1)
                            .padding(.horizontal, 8).padding(.vertical, 4)
                            .background(Color.green.opacity(0.18), in: .capsule).foregroundStyle(.green)
                    } else if featured {
                        Text("POPULAR").font(CB.mono(9, .bold)).tracking(1)
                            .padding(.horizontal, 8).padding(.vertical, 4)
                            .background(CB.crimson.opacity(0.22), in: .capsule).foregroundStyle(CB.crimsonLite)
                    }
                }
                HStack(alignment: .firstTextBaseline, spacing: 3) {
                    Text(tier.price == 0 ? "Free" : "$\(tier.price)")
                        .font(CB.mono(34, .bold)).foregroundStyle(CB.ink)
                    if tier.price > 0 { Text("/mo").font(CB.rounded(13)).foregroundStyle(CB.inkDim) }
                }
                Text(tier.tagline).font(CB.rounded(13)).foregroundStyle(CB.inkDim)
                    .fixedSize(horizontal: false, vertical: true)

                if tier.tokenGrant > 0 {
                    Label("\(tier.tokenGrant.formatted()) tokens / month", systemImage: "circlebadge.2.fill")
                        .font(CB.rounded(12, .semibold)).foregroundStyle(CB.crimsonLite)
                }

                VStack(alignment: .leading, spacing: 5) {
                    ForEach(tier.unlockedApps) { app in
                        HStack(spacing: 7) {
                            Image(systemName: "checkmark.circle.fill").font(.system(size: 12)).foregroundStyle(.green)
                            Text(app.name).font(CB.rounded(12)).foregroundStyle(CB.ink)
                        }
                    }
                }
                Spacer(minLength: 0)
                Button(current ? "Current plan" : (tier.price == 0 ? "Stay on Free" : "Choose \(tier.title)")) {
                    onChoose()
                }
                .buttonStyle(.borderedProminent)
                .tint(current ? Color.gray.opacity(0.5) : CB.crimson)
                .controlSize(.large)
                .frame(maxWidth: .infinity)
                .disabled(current)
            }
            .padding(22)
        }
        .frame(minHeight: 440)
    }
}
