//
//  SpatialOrbitView.swift
//  CrimsonBenchVision
//
//  A volumetric window that arranges the seven apps as floating cards in a ring,
//  so the user can grab the whole constellation and spin it around the center.
//  This is the "arrange the suite in space" face of the command center.
//

import SwiftUI

struct SpatialOrbitView: View {
    @State private var spin: Double = 0
    @State private var spinBase: Double = 0
    private let radius: CGFloat = 300

    var body: some View {
        ZStack {
            ForEach(Array(Suite.apps.enumerated()), id: \.element.id) { index, app in
                let a = Double(index) / Double(Suite.apps.count) * 2 * .pi
                OrbitCard(app: app)
                    .rotation3DEffect(.radians(a), axis: (x: 0, y: 1, z: 0))
                    .offset(x: CGFloat(sin(a)) * radius)
                    .offset(z: CGFloat(cos(a)) * radius - radius)
            }

            centerHub
        }
        .rotation3DEffect(.degrees(spin), axis: (x: 0, y: 1, z: 0))
        .frame(depth: 2 * radius)
        .gesture(
            DragGesture()
                .onChanged { spin = spinBase + Double($0.translation.width) / 3.0 }
                .onEnded { _ in spinBase = spin }
        )
    }

    private var centerHub: some View {
        VStack(spacing: 8) {
            AccentOrb(diameter: 120)
            Text("CRIMSON BENCH").font(CB.mono(12, .bold)).tracking(2).foregroundStyle(CB.ink)
            Text("Drag to orbit").font(CB.rounded(11)).foregroundStyle(CB.inkFaint)
        }
    }
}

struct OrbitCard: View {
    let app: CBApp
    @Environment(\.openWindow) private var openWindow
    @State private var hovering = false

    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: app.symbol)
                .font(.system(size: 30, weight: .semibold)).foregroundStyle(.white)
                .frame(width: 70, height: 70)
                .background(app.accent.gradient, in: .rect(cornerRadius: 18, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 18).strokeBorder(.white.opacity(0.25)))
            Text(app.name).font(CB.rounded(15, .bold)).foregroundStyle(CB.ink)
            HStack(spacing: 5) {
                Circle().fill(app.status.tint).frame(width: 7, height: 7)
                Text(app.status.label).font(CB.mono(9)).foregroundStyle(CB.inkDim)
            }
            Button("Open") { openWindow(id: "appDetail", value: CBRoute(appID: app.id)) }
                .buttonStyle(.borderedProminent).tint(CB.crimson).controlSize(.small)
        }
        .padding(18)
        .frame(width: 180, height: 220)
        .glassBackgroundEffect(in: .rect(cornerRadius: 24, style: .continuous))
        .scaleEffect(hovering ? 1.06 : 1.0)
        .animation(.spring(response: 0.3, dampingFraction: 0.7), value: hovering)
        .onHover { hovering = $0 }
        .hoverEffect()
    }
}
