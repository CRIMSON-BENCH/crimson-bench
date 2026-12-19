//
//  WalletStore.swift
//  CrimsonBenchVision
//
//  The shared Crimson Bench token wallet, surfaced in the spatial hub.
//  One wallet backs all 7 apps (BUILD-SPEC §3.3). This store is the client seam:
//  it runs in a self-contained DEMO state out of the box, and has an explicit wire
//  point for the live service once the mother supplies CB_WALLET + a Clerk JWT.
//
//  Live contract (from iap-wallet-foundation-handover):
//    Base:  https://cb-wallet-crimson-bench1.vercel.app
//    Auth:  Authorization: Bearer <Clerk session JWT>   (server derives userId from `sub`)
//    Credit (IAP): POST /api/iap/apple/credit  { appId, productId, signedTransactionInfo }
//    Entitlements: POST /api/iap/entitlements
//

import Foundation
import Observation

@MainActor
@Observable
final class WalletStore {

    // MARK: Live-service configuration (wire point)

    /// Base URL for the shared wallet service. Supplied by the mother via config; the
    /// placeholder here is the known staging host and is never a secret.
    static let serviceBase = URL(string: "https://cb-wallet-crimson-bench1.vercel.app")!

    /// Flip to `true` once a real Clerk JWT provider is attached (see `tokenProvider`).
    var isWired: Bool = false

    /// Supplies a Clerk session JWT for Authorization. Nil in demo mode.
    var tokenProvider: (() async -> String?)?

    // MARK: Observable state

    private(set) var balance: Int = 0
    private(set) var tier: MembershipTier = .free
    private(set) var isLoading: Bool = false
    private(set) var lastError: String?

    /// A small rolling ledger for the hub's activity strip.
    private(set) var recent: [LedgerLine] = []

    struct LedgerLine: Identifiable, Hashable {
        let id = UUID()
        let appId: String
        let detail: String
        let delta: Int          // negative = spent, positive = credited
        let at: Date
    }

    // MARK: Lifecycle

    func refresh() async {
        isLoading = true
        lastError = nil
        defer { isLoading = false }

        guard isWired, let tokenProvider else {
            seedDemo()
            return
        }

        // --- Live path (enabled once wired) -------------------------------------
        guard let jwt = await tokenProvider() else {
            lastError = "Not signed in"
            return
        }
        var req = URLRequest(url: Self.serviceBase.appending(path: "/api/wallet/balance"))
        req.httpMethod = "GET"
        req.setValue("Bearer \(jwt)", forHTTPHeaderField: "Authorization")
        do {
            let (data, resp) = try await URLSession.shared.data(for: req)
            guard let http = resp as? HTTPURLResponse, http.statusCode == 200 else {
                lastError = "Wallet unavailable"; return
            }
            let decoded = try JSONDecoder().decode(BalanceResponse.self, from: data)
            balance = decoded.balance
            tier = MembershipTier(rawValue: decoded.tier ?? "free") ?? .free
        } catch {
            lastError = error.localizedDescription
        }
    }

    private struct BalanceResponse: Decodable { let balance: Int; let tier: String? }

    // MARK: House rule — no free path to paid AI (BUILD-SPEC §3.3)

    /// Free actions (`tokenCost == 0`) are always allowed and never touch the wallet.
    /// Paid-AI actions require sufficient balance; otherwise the caller must upsell.
    func canPerform(_ action: QuickAction) -> Bool {
        action.tokenCost == 0 || balance >= action.tokenCost
    }

    /// Returns true if the spend went through. For a paid action it debits locally
    /// (demo) or would wrap the real `wallet.debit → run → wallet.settle` cycle.
    @discardableResult
    func perform(_ action: QuickAction, app: CBApp) -> Bool {
        guard action.isPaidAI else {
            log(app.id, "Opened \(action.title)", 0)
            return true
        }
        guard balance >= action.tokenCost else { return false }
        balance -= action.tokenCost
        log(app.id, action.title, -action.tokenCost)
        return true
    }

    func credit(_ amount: Int, appId: String = "cb", detail: String = "Top-up") {
        balance += amount
        log(appId, detail, amount)
    }

    /// Choose an all-access plan. Wired build: StoreKit 2 purchase of `tier.productID`,
    /// whose receipt credits the wallet via /api/iap/apple/credit. Demo: apply locally.
    func applyMembership(_ tier: MembershipTier) {
        self.tier = tier
        if tier.tokenGrant > 0 { credit(tier.tokenGrant, detail: "\(tier.title) monthly grant") }
    }

    /// Buy a token pack (StoreKit consumable → wallet credit). Demo: credit locally.
    func purchase(_ pack: TokenPack) {
        credit(pack.tokens, detail: "Token pack +\(pack.tokens)")
    }

    private func log(_ appId: String, _ detail: String, _ delta: Int) {
        recent.insert(.init(appId: appId, detail: detail, delta: delta, at: .now), at: 0)
        if recent.count > 12 { recent.removeLast(recent.count - 12) }
    }

    // MARK: Demo seed

    private func seedDemo() {
        balance = 1_840
        tier = .pro
        recent = [
            .init(appId: "poly", detail: "Agentic sim loop", delta: -80, at: .now.addingTimeInterval(-220)),
            .init(appId: "pit",  detail: "Generate a deck",  delta: -70, at: .now.addingTimeInterval(-900)),
            .init(appId: "cb",   detail: "Token top-up",     delta: 1000, at: .now.addingTimeInterval(-3600)),
            .init(appId: "3db",  detail: "Text-to-3D",       delta: -60, at: .now.addingTimeInterval(-5400))
        ]
    }
}
