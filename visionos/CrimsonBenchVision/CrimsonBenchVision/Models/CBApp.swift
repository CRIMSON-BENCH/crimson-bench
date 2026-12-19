//
//  CBApp.swift
//  CrimsonBenchVision
//
//  The 7-app suite catalog. One source of truth for the spatial hub:
//  identity, live status, deep-link target, and the quick actions each tile exposes.
//  Catalog values mirror BUILD-SPEC.md §6 (domains, taglines, app ids).
//

import SwiftUI

// MARK: Live status

enum AppStatus: String, Codable {
    case operational
    case degraded
    case offline
    case inReview

    var label: String {
        switch self {
        case .operational: "Operational"
        case .degraded:    "Degraded"
        case .offline:     "Offline"
        case .inReview:    "In review"
        }
    }
    var tint: Color {
        switch self {
        case .operational: Color.green
        case .degraded:    Color.yellow
        case .offline:     CB.crimsonLite
        case .inReview:    Color.cyan
        }
    }
}

// MARK: Quick actions (token-gated vs free — the house rule lives here)

struct QuickAction: Identifiable, Hashable {
    let id = UUID()
    let title: String
    let systemImage: String
    /// Token cost. `0` means a *free* action — per BUILD-SPEC §3.3 a free action
    /// never calls paid AI (it is deterministic / a capped preview). Any paid-AI
    /// action carries a positive token cost and routes through the wallet.
    let tokenCost: Int
    /// Relative path opened on the app's web experience when the action is picked.
    let path: String

    var isPaidAI: Bool { tokenCost > 0 }
}

// MARK: The app

struct CBApp: Identifiable, Hashable {
    let id: String              // appId used in UTM / wallet / telemetry ("cb", "3db", ...)
    let name: String
    let domain: String
    let tagline: String
    let blurb: String
    let symbol: String          // SF Symbol for the tile mark
    let accent: Color
    let status: AppStatus
    let membershipTier: String  // which all-access tier unlocks it
    let quickActions: [QuickAction]

    var url: URL { URL(string: "https://\(domain)")! }

    /// Deep link into the suite scheme (handled by `onOpenURL`), e.g. `crimsonbench://app/poly`.
    var deepLink: URL { URL(string: "crimsonbench://app/\(id)")! }

    /// Web hand-off URL with suite UTM tagging (BUILD-SPEC §3.10).
    func handoff(path: String = "", from: String = "vision") -> URL {
        var comps = URLComponents(string: "https://\(domain)")!
        comps.path = path.hasPrefix("/") ? path : "/\(path)"
        comps.queryItems = [
            .init(name: "utm_source", value: from),
            .init(name: "utm_medium", value: "spatial-hub"),
            .init(name: "utm_campaign", value: "command-center")
        ]
        return comps.url ?? url
    }
}

// MARK: Routing value for the per-app hand-off window

/// Window presentation value — opens the hand-off window for `appID` at an optional path.
struct CBRoute: Codable, Hashable {
    let appID: String
    var path: String = ""
    var app: CBApp? { Suite.app(appID) }
}

// MARK: Cross-sell journeys (BUILD-SPEC §3.10)

struct Journey: Identifiable, Hashable {
    let id = UUID()
    let title: String
    let from: String   // appId
    let to: String     // appId
    let pitch: String
}

// MARK: Catalog

enum Suite {
    /// The 7 apps, ordered as they ring the user in the command center.
    static let apps: [CBApp] = [
        CBApp(
            id: "cb", name: "The Crimson Bench", domain: "crimsonbench.com",
            tagline: "The mothership — build a company",
            blurb: "AI agent store, Company-in-a-Box, fractional-exec playbooks and the hub that ties the suite together.",
            symbol: "building.columns.fill", accent: CB.crimson, status: .operational,
            membershipTier: "Starter",
            quickActions: [
                .init(title: "Open AI Agent Store", systemImage: "square.grid.2x2.fill", tokenCost: 0, path: "/agents"),
                .init(title: "Draft a company doc", systemImage: "doc.text.fill", tokenCost: 40, path: "/build/docs"),
                .init(title: "Fractional playbooks", systemImage: "books.vertical.fill", tokenCost: 0, path: "/playbooks")
            ]),
        CBApp(
            id: "3db", name: "3DBuildBot", domain: "3dbuildbot.com",
            tagline: "Parametric 3D — model & print",
            blurb: "In-browser STL customizer, text-to-3D, print-failure vision AI and a creator marketplace.",
            symbol: "cube.transparent.fill", accent: Color(red: 0.36, green: 0.72, blue: 1.0), status: .operational,
            membershipTier: "Pro",
            quickActions: [
                .init(title: "Browse parametric models", systemImage: "square.stack.3d.up.fill", tokenCost: 0, path: "/models"),
                .init(title: "Text-to-3D", systemImage: "wand.and.stars", tokenCost: 60, path: "/create"),
                .init(title: "Print-fail check", systemImage: "exclamationmark.triangle.fill", tokenCost: 25, path: "/dfm")
            ]),
        CBApp(
            id: "poly", name: "PolySim OS", domain: "polysimos.com",
            tagline: "The browser MATLAB",
            blurb: "Simulation across 20+ domains, a visual-first plotting engine, notebooks and a solver marketplace.",
            symbol: "function", accent: Color(red: 0.55, green: 0.47, blue: 1.0), status: .operational,
            membershipTier: "Pro",
            quickActions: [
                .init(title: "New simulation", systemImage: "waveform.path.ecg", tokenCost: 0, path: "/sim/new"),
                .init(title: "Agentic sim loop", systemImage: "cpu.fill", tokenCost: 80, path: "/agent"),
                .init(title: "Open notebook", systemImage: "book.closed.fill", tokenCost: 0, path: "/notebook")
            ]),
        CBApp(
            id: "rfp", name: "RFPScribe", domain: "rfpscribe.com",
            tagline: "Grants & RFP, won",
            blurb: "Proposal drafting, compliance-matrix checks, price-to-win and a SAM.gov opportunity feed.",
            symbol: "doc.badge.gearshape.fill", accent: Color(red: 0.98, green: 0.70, blue: 0.30), status: .operational,
            membershipTier: "Business",
            quickActions: [
                .init(title: "Opportunity feed", systemImage: "antenna.radiowaves.left.and.right", tokenCost: 0, path: "/opportunities"),
                .init(title: "Draft a proposal", systemImage: "square.and.pencil", tokenCost: 90, path: "/draft"),
                .init(title: "Compliance matrix", systemImage: "checklist", tokenCost: 50, path: "/compliance")
            ]),
        CBApp(
            id: "syl", name: "SyllioAI", domain: "syllioai.com",
            tagline: "Student & teacher OS",
            blurb: "Syllabus scanner, study-guide & flashcard generator, planner, scholarship matcher and a lesson marketplace.",
            symbol: "graduationcap.fill", accent: Color(red: 0.30, green: 0.84, blue: 0.70), status: .degraded,
            membershipTier: "Starter",
            quickActions: [
                .init(title: "Scan a syllabus", systemImage: "doc.viewfinder.fill", tokenCost: 30, path: "/scan"),
                .init(title: "Make flashcards", systemImage: "rectangle.on.rectangle.angled.fill", tokenCost: 20, path: "/flashcards"),
                .init(title: "Scholarship match", systemImage: "sparkles", tokenCost: 0, path: "/scholarships")
            ]),
        CBApp(
            id: "pit", name: "PitchReadyAI", domain: "pitchreadyai.com",
            tagline: "Creator pitch decks",
            blurb: "One-click deck generator, Pitch Score, sizzle scripts and a conversational pitch simulator.",
            symbol: "chart.bar.doc.horizontal.fill", accent: Color(red: 0.95, green: 0.42, blue: 0.80), status: .operational,
            membershipTier: "Pro",
            quickActions: [
                .init(title: "Generate a deck", systemImage: "rectangle.stack.badge.plus", tokenCost: 70, path: "/deck/new"),
                .init(title: "Pitch Score", systemImage: "gauge.with.dots.needle.67percent", tokenCost: 35, path: "/score"),
                .init(title: "Browse templates", systemImage: "rectangle.grid.2x2.fill", tokenCost: 0, path: "/templates")
            ]),
        CBApp(
            id: "dis", name: "AI Dispute Engine", domain: "aidisputeengine.com",
            tagline: "Legal self-help",
            blurb: "Demand-letter & response generators, settlement calculator, contract analyzer and a secure doc vault.",
            symbol: "shield.lefthalf.filled", accent: Color(red: 0.78, green: 0.80, blue: 0.86), status: .offline,
            membershipTier: "Business",
            quickActions: [
                .init(title: "State legal guides", systemImage: "map.fill", tokenCost: 0, path: "/guides"),
                .init(title: "Demand letter", systemImage: "envelope.badge.fill", tokenCost: 55, path: "/demand"),
                .init(title: "Am I screwed? analyzer", systemImage: "magnifyingglass", tokenCost: 45, path: "/analyze")
            ])
    ]

    static func app(_ id: String) -> CBApp? { apps.first { $0.id == id } }

    static let journeys: [Journey] = [
        .init(title: "Simulate → Print",  from: "poly", to: "3db", pitch: "Validate a part in PolySim, then print it with 3DBuildBot."),
        .init(title: "Pitch → Contract",  from: "pit", to: "rfp", pitch: "Turn a funded pitch into a compliant proposal."),
        .init(title: "Student → Founder", from: "syl", to: "cb",  pitch: "Graduate from Syllio into building a company on the Bench."),
        .init(title: "Dispute → Counsel", from: "dis", to: "cb",  pitch: "Escalate a self-help matter into fractional counsel.")
    ]
}
