//
//  SignInView.swift
//  CrimsonBenchVision
//
//  Single sign-on for the suite. One identity unlocks all 7 apps + the shared wallet
//  (BUILD-SPEC §3.2). Runs the DemoAuthProvider until the Clerk Swift SDK is wired.
//

import SwiftUI

struct SignInView: View {
    @Environment(CBSession.self) private var session
    @State private var email = ""
    @FocusState private var emailFocused: Bool

    private var isBusy: Bool { if case .signingIn = session.state { return true }; return false }

    var body: some View {
        VStack(spacing: 34) {
            header

            CBPanel(cornerRadius: 34) {
                VStack(spacing: 20) {
                    ForEach(SSOProvider.allCases) { p in
                        if p == .email { emailField } else { ssoButton(p) }
                    }

                    if case let .failed(msg) = session.state {
                        Label(msg, systemImage: "exclamationmark.triangle.fill")
                            .font(CB.rounded(13))
                            .foregroundStyle(CB.crimsonLite)
                    }

                    Text("One Crimson Bench account signs you in across all seven apps and your shared token wallet.")
                        .font(CB.rounded(13))
                        .foregroundStyle(CB.inkDim)
                        .multilineTextAlignment(.center)
                        .padding(.top, 4)
                }
                .padding(34)
                .frame(width: 440)
            }
        }
        .padding(60)
        .overlay(alignment: .center) { if isBusy { ProgressView().controlSize(.large) } }
    }

    private var header: some View {
        VStack(spacing: 14) {
            AccentOrb(diameter: 150)
            Eyebrow(text: "Crimson Bench · visionOS")
            Text("The spatial command center")
                .font(CB.rounded(34, .bold))
                .foregroundStyle(CB.ink)
            Text("Seven AI apps. One wallet. Arranged around you.")
                .font(CB.rounded(16))
                .foregroundStyle(CB.inkDim)
        }
    }

    private func ssoButton(_ p: SSOProvider) -> some View {
        Button {
            Task { await session.signIn(sso: p) }
        } label: {
            Label("Continue with \(p.rawValue)", systemImage: p.systemImage)
                .font(CB.rounded(16, .semibold))
                .frame(maxWidth: .infinity)
                .padding(.vertical, 6)
        }
        .buttonStyle(.borderedProminent)
        .tint(p == .apple ? Color.white.opacity(0.14) : CB.crimson)
        .controlSize(.large)
        .disabled(isBusy)
    }

    private var emailField: some View {
        HStack(spacing: 10) {
            Image(systemName: "envelope.fill").foregroundStyle(CB.inkFaint)
            TextField("you@company.com", text: $email)
                .textContentType(.emailAddress)
                .textInputAutocapitalization(.never)
                .font(CB.rounded(16))
                .focused($emailFocused)
                .onSubmit(submitEmail)
            Button(action: submitEmail) {
                Image(systemName: "arrow.right.circle.fill").font(.system(size: 26))
            }
            .buttonStyle(.plain)
            .foregroundStyle(email.contains("@") ? CB.crimsonLite : CB.inkFaint)
            .disabled(!email.contains("@") || isBusy)
        }
        .padding(.horizontal, 18).padding(.vertical, 14)
        .background(Color.white.opacity(0.06), in: .capsule)
        .overlay(Capsule().strokeBorder(Color.white.opacity(0.12)))
    }

    private func submitEmail() {
        guard email.contains("@") else { return }
        Task { await session.signIn(email: email) }
    }
}
