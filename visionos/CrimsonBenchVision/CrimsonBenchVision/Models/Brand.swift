//
//  Brand.swift
//  CrimsonBenchVision
//
//  Crimson Bench design tokens for the spatial command center.
//  Mirrors the web/iOS brand: navy base (#020617) + crimson accent (#B01C24).
//

import SwiftUI

enum CB {

    // MARK: Palette (sRGB, matched to the web `--crimson` / background tokens)

    static let navy       = Color(red: 0x02 / 255, green: 0x06 / 255, blue: 0x17 / 255) // #020617
    static let navy2      = Color(red: 0x0B / 255, green: 0x12 / 255, blue: 0x26 / 255) // #0B1226
    static let slate      = Color(red: 0x1E / 255, green: 0x29 / 255, blue: 0x3B / 255) // panel line
    static let crimson    = Color(red: 0xB0 / 255, green: 0x1C / 255, blue: 0x24 / 255) // #B01C24
    static let crimsonDark = Color(red: 0x8A / 255, green: 0x15 / 255, blue: 0x1C / 255) // #8A151C
    static let crimsonLite = Color(red: 0xE0 / 255, green: 0x3A / 255, blue: 0x45 / 255)
    static let ink        = Color(red: 0xF3 / 255, green: 0xF5 / 255, blue: 0xFA / 255)
    static let inkDim     = Color.white.opacity(0.62)
    static let inkFaint   = Color.white.opacity(0.38)

    // MARK: Gradients

    static let crimsonGrad = LinearGradient(
        colors: [crimsonLite, crimson, crimsonDark],
        startPoint: .topLeading, endPoint: .bottomTrailing)

    static let panelGrad = LinearGradient(
        colors: [Color.white.opacity(0.10), Color.white.opacity(0.02)],
        startPoint: .top, endPoint: .bottom)

    static let haloGrad = RadialGradient(
        colors: [crimson.opacity(0.55), crimson.opacity(0.0)],
        center: .center, startRadius: 2, endRadius: 320)

    // MARK: Type

    static func mono(_ size: CGFloat, _ weight: Font.Weight = .semibold) -> Font {
        .system(size: size, weight: weight, design: .monospaced)
    }
    static func rounded(_ size: CGFloat, _ weight: Font.Weight = .semibold) -> Font {
        .system(size: size, weight: weight, design: .rounded)
    }
}

/// A reusable glass panel used by tiles and the wallet header. Reads as depth on visionOS.
struct CBPanel<Content: View>: View {
    var cornerRadius: CGFloat = 28
    var highlighted: Bool = false
    @ViewBuilder var content: () -> Content

    var body: some View {
        content()
            .background(CB.panelGrad)
            .clipShape(.rect(cornerRadius: cornerRadius, style: .continuous))
            .overlay {
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(
                        highlighted ? CB.crimson.opacity(0.75) : Color.white.opacity(0.14),
                        lineWidth: highlighted ? 1.5 : 1)
            }
            .glassBackgroundEffect(in: .rect(cornerRadius: cornerRadius, style: .continuous))
    }
}

/// Mono "eyebrow" label used across the suite's UI.
struct Eyebrow: View {
    let text: String
    var color: Color = CB.crimsonLite
    var body: some View {
        Text(text.uppercased())
            .font(CB.mono(11, .bold))
            .tracking(2.2)
            .foregroundStyle(color)
    }
}
