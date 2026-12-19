//
//  Membership.swift
//  CrimsonBenchVision
//
//  The all-access membership surfaced spatially (BUILD-SPEC §6.1 pricing).
//  Free / Starter $29 / Pro $79 / Business $199 / Scale $499.
//
//  Purchase runs through StoreKit 2 IAP (product ids below), whose receipts credit
//  the shared wallet via the existing /api/iap/apple/credit endpoint. The controller
//  is a seam: with no ASC products configured it presents the tiers and defers the
//  transaction to the mother-configured build.
//

import SwiftUI

enum MembershipTier: String, CaseIterable, Identifiable, Comparable {
    case free, starter, pro, business, scale

    var id: String { rawValue }

    var title: String {
        switch self {
        case .free:     "Free"
        case .starter:  "Starter"
        case .pro:      "Pro"
        case .business: "Business"
        case .scale:    "Scale"
        }
    }

    /// Monthly price in USD (0 = free).
    var price: Int {
        switch self {
        case .free: 0
        case .starter: 29
        case .pro: 79
        case .business: 199
        case .scale: 499
        }
    }

    /// Monthly token grant toward suite-wide AI (illustrative tiering for the hub).
    var tokenGrant: Int {
        switch self {
        case .free: 0
        case .starter: 1_000
        case .pro: 4_000
        case .business: 12_000
        case .scale: 40_000
        }
    }

    var tagline: String {
        switch self {
        case .free:     "Browse the suite + free, templated tools."
        case .starter:  "The Bench + Syllio, with a monthly token grant."
        case .pro:      "Adds 3DBuildBot, PolySim & PitchReady."
        case .business: "Adds RFPScribe & the Dispute Engine — the full 7."
        case .scale:    "Everything, team seats, and priority AI throughput."
        }
    }

    /// StoreKit 2 product id (consumer: com.crimsonbench.vision.sub.<tier>).
    var productID: String { "com.crimsonbench.vision.sub.\(rawValue)" }

    var rank: Int { Self.allCases.firstIndex(of: self)! }

    static func < (lhs: MembershipTier, rhs: MembershipTier) -> Bool { lhs.rank < rhs.rank }

    /// Apps this tier unlocks (reads each app's `membershipTier`).
    var unlockedApps: [CBApp] {
        Suite.apps.filter { app in
            let need = MembershipTier(rawValue: app.membershipTier.lowercased()) ?? .starter
            return self >= need
        }
    }
}

// MARK: Token top-up packs (consumables → wallet credit)

struct TokenPack: Identifiable, Hashable {
    let id: String
    let tokens: Int
    let price: Int
    static let packs: [TokenPack] = [
        .init(id: "com.crimsonbench.vision.tokens.small",  tokens: 1_000,  price: 9),
        .init(id: "com.crimsonbench.vision.tokens.medium", tokens: 6_000,  price: 39),
        .init(id: "com.crimsonbench.vision.tokens.large",  tokens: 20_000, price: 99)
    ]
}
