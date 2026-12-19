//
//  CBSession.swift
//  CrimsonBenchVision
//
//  Single sign-on across the suite (BUILD-SPEC §3.2 — one shared Clerk org).
//  The hub holds auth state here. It runs with a DEMO provider out of the box so the
//  spatial UI is explorable immediately; a `ClerkAuthProvider` drops in behind the
//  same protocol once the owner/mother supplies the publishable key.
//

import Foundation
import Observation

// MARK: Auth provider seam

protocol AuthProvider: Sendable {
    func signIn(email: String) async throws -> CBUser
    func signInWithSSO(_ kind: SSOProvider) async throws -> CBUser
    /// A short-lived session JWT for the wallet / API (Authorization: Bearer ...).
    func sessionToken() async -> String?
    func signOut() async
}

enum SSOProvider: String, CaseIterable, Identifiable {
    case apple = "Apple", google = "Google", email = "Email"
    var id: String { rawValue }
    var systemImage: String {
        switch self {
        case .apple:  "apple.logo"
        case .google: "g.circle.fill"
        case .email:  "envelope.fill"
        }
    }
}

struct CBUser: Identifiable, Hashable, Sendable {
    let id: String
    let name: String
    let email: String
    var initials: String {
        let parts = name.split(separator: " ")
        return parts.prefix(2).compactMap { $0.first }.map(String.init).joined()
    }
}

// MARK: Demo provider (default)

/// Stand-in that mimics a successful SSO so the hub is fully explorable without creds.
/// Replace with `ClerkAuthProvider` (Clerk Swift SDK) — identical surface.
struct DemoAuthProvider: AuthProvider {
    func signIn(email: String) async throws -> CBUser {
        try? await Task.sleep(for: .milliseconds(450))
        let name = email.split(separator: "@").first.map { $0.replacingOccurrences(of: ".", with: " ").capitalized } ?? "Member"
        return CBUser(id: "demo_\(UUID().uuidString.prefix(8))", name: name, email: email)
    }
    func signInWithSSO(_ kind: SSOProvider) async throws -> CBUser {
        try? await Task.sleep(for: .milliseconds(450))
        return CBUser(id: "demo_sso", name: "Priyanca Ford", email: "founder@crimsonbench.com")
    }
    func sessionToken() async -> String? { nil } // demo has no real JWT
    func signOut() async {}
}

// MARK: Session

enum AuthState: Equatable {
    case signedOut
    case signingIn
    case signedIn(CBUser)
    case failed(String)
}

@MainActor
@Observable
final class CBSession {

    private let provider: AuthProvider
    private(set) var state: AuthState = .signedOut

    init(provider: AuthProvider = DemoAuthProvider()) {
        self.provider = provider
    }

    var user: CBUser? {
        if case let .signedIn(u) = state { return u }
        return nil
    }
    var isSignedIn: Bool { user != nil }

    func signIn(email: String) async {
        state = .signingIn
        do { state = .signedIn(try await provider.signIn(email: email)) }
        catch { state = .failed(error.localizedDescription) }
    }

    func signIn(sso: SSOProvider) async {
        state = .signingIn
        do { state = .signedIn(try await provider.signInWithSSO(sso)) }
        catch { state = .failed(error.localizedDescription) }
    }

    func signOut() async {
        await provider.signOut()
        state = .signedOut
    }

    /// Hand this to `WalletStore.tokenProvider` to light up the live wallet.
    func tokenProvider() -> (() async -> String?) {
        { [provider] in await provider.sessionToken() }
    }
}
