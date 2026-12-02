# AttriChat (`app.attri.chat`)

A modern, cross-platform **Real-Time Chat, HD Video Calling & AI Assistant** application built with **React Native (Expo + TypeScript)** and **Kotlin Spring Boot**.

---

## 1. End-to-End User & Feature Flow

```mermaid
flowchart TD
    START(["Launch Screen<br/>(Animated Light Theme & Liquid Glass)"]) --> CHOICE{"New or Returning User?"}

    %% Auth & Onboarding Flow
    CHOICE -->|New User| SIGNUP["Sign Up Screen<br/>(Name, Username, Email, Password)"]
    SIGNUP --> OTP["6-Digit Email OTP Verification<br/>(Spring Boot Mail + Expiry Timer)"]
    OTP -->|Verified| HOME

    CHOICE -->|Returning User| LOGIN["Sign In Screen<br/>(Email + Password)"]
    LOGIN -->|JWT Issued| HOME

    %% Main Application Hub
    HOME(["Main Chat Hub<br/>(Liquid Glass Tabs & Push Token Registered)"]) --> CHAT["1:1 & Group Chat Room"]
    HOME --> AI_HUB["AI Chat Assistant"]
    HOME --> PAY["Pro Features / Payments"]

    %% Real-Time Chat & Media
    CHAT --> WS_MSG["Live Messaging & Typing Indicators<br/>(Spring WebSocket / STOMP)"]
    CHAT --> MEDIA["Send Images & Voice Notes<br/>(AWS S3 Pre-Signed Upload)"]
    CHAT --> CALL["HD Video Calling<br/>(WebRTC / LiveKit Room Token)"]
    WS_MSG -->|Recipient Offline| NOTIF["Push Notification<br/>(Expo Push Service)"]

    %% AI Assistant
    AI_HUB --> SUM["Daily Chat Summary<br/>(Summarize Messages by Date & Room)"]
    AI_HUB --> SEARCH["Smart Chat Search<br/>(Keyword & Semantic Query)"]

    %% Payments
    PAY --> RZP_ORDER["Create Razorpay Order<br/>(Spring Boot Backend)"]
    RZP_ORDER --> RZP_CHECKOUT["Razorpay Checkout SDK<br/>(Android, iOS & Web)"]
    RZP_CHECKOUT --> RZP_HOOK["Webhook Signature Verification<br/>(HMAC-SHA256 -> Supabase)"]
```

---

## 2. Full-Stack System & CI/CD Architecture

```mermaid
flowchart LR
    subgraph Clients["Frontend — Expo SDK 58 + TypeScript"]
        IOS["iOS App<br/>(Native Liquid Glass)"]
        AND["Android App<br/>(Reanimated 60fps)"]
        WEB["Web App<br/>(chat.attri.app)"]
    end

    subgraph Hosting_FE["Frontend Deployment"]
        VERCEL["Vercel<br/>(Auto-Deploy from frontend/)"]
        EAS["Expo EAS<br/>(Android AAB & iOS IPA)"]
    end

    subgraph Backend["Backend — Kotlin + Spring Boot 4 (Java 25) on Render"]
        AUTH["Auth & OTP Controller<br/>(JWT + Email Verification)"]
        STOMP["WebSocket Broker<br/>(/ws STOMP Live Chat & Typing)"]
        AI_SVC["AI Assistant Service<br/>(Gemini Summary & Search)"]
        MEDIA_SVC["Media & Video Service<br/>(S3 URLs & Call Tokens)"]
        PAY_SVC["Payment Service<br/>(Razorpay Orders & Webhooks)"]
    end

    subgraph Cloud["Cloud & Data Infrastructure"]
        SUPA[("Supabase<br/>(PostgreSQL Database)")]
        S3["AWS S3<br/>(Chat Media & Avatars)"]
        RZP["Razorpay Gateway"]
        PUSH["Expo Push Notifications"]
    end

    GH["GitHub Monorepo<br/>(ashwinikumarattri/attri-chat)"] -->|Push to main| VERCEL
    GH -->|Push to main| EAS
    GH -->|Push to main| Backend

    VERCEL -.-> WEB
    EAS -.-> IOS & AND

    IOS & AND & WEB <-->|HTTPS / REST + JWT| AUTH & AI_SVC & MEDIA_SVC & PAY_SVC
    IOS & AND & WEB <-->|WSS / STOMP| STOMP
    IOS & AND & WEB -->|Direct Upload| S3

    AUTH & STOMP & AI_SVC & PAY_SVC <--> SUPA
    MEDIA_SVC <--> S3
    PAY_SVC <--> RZP
    STOMP -->|Offline Alert| PUSH
```

---

## 3. Tech Stack Summary

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React Native (Expo SDK 58), TypeScript, Expo Router | Cross-platform Android, iOS & Web UI |
| **UI & Motion** | `expo-glass-effect`, `react-native-reanimated` | iOS Liquid Glass surfaces, 60fps button & loading transitions |
| **Backend** | Kotlin, Spring Boot 4.2.0, Java 25, Gradle Kotlin DSL | REST APIs, STOMP WebSockets, JWT Security |
| **Database** | Supabase (PostgreSQL) + Spring Data JPA | Users, chat rooms, messages, push tokens, payment logs |
| **Cloud Storage** | AWS S3 | Pre-signed uploads for chat images, files, and avatars |
| **AI & Real-Time** | Spring WebSocket, LiveKit/WebRTC, Gemini AI | Live typing indicators, HD video calls, daily chat summaries |
| **Payments** | Razorpay SDK + Webhook Verification | In-app payments and order verification |
| **Deployment** | Vercel (`frontend/`), Render (`backend/`), GitHub | Automated CI/CD from a single monorepo |

---

## 4. Monorepo Structure

```text
attri-chat/
├── backend/                                  # Spring Boot 4.2 (Kotlin, Java 25) -> Render
│   ├── src/main/kotlin/app/attri/chat/
│   │   ├── config/                           # Security, CORS, WebSocket (STOMP) & S3 config
│   │   ├── controller/                       # REST & WebSocket controllers (Auth, Chat, AI, Pay)
│   │   ├── dto/                              # Request & Response Kotlin data classes
│   │   ├── entity/                           # JPA entities mapped to Supabase PostgreSQL
│   │   ├── repository/                       # Spring Data JPA repositories
│   │   ├── service/                          # Business logic (OTP, Gemini AI, Razorpay, S3)
│   │   └── ChatApplication.kt
│   ├── src/main/resources/
│   │   └── application.yaml                  # Server, Supabase, AWS & Mail configuration
│   └── build.gradle.kts
├── frontend/                                 # React Native (Expo SDK 58 + TS) -> Vercel & Mobile
│   ├── src/
│   │   ├── app/                              # Thin Expo Router navigation entry points
│   │   ├── components/
│   │   │   └── common/                       # Reusable UI (AnimatedBackground, GlassCard, GlassInput, AnimatedButton, OtpInput)
│   │   ├── screens/                          # Feature screens with isolated .tsx & .styles.ts
│   │   │   ├── launch/                       # Animated welcome & value-prop screen
│   │   │   ├── login/                        # Sign-in screen with validation & loading states
│   │   │   ├── signup/                       # Account registration with password strength bar
│   │   │   └── verify-email/                 # 6-digit email OTP verification screen
│   │   ├── services/                         # Spring Boot REST & STOMP WebSocket clients
│   │   ├── theme/                            # Centralized colors, spacing & typography tokens
│   │   ├── types/                            # Shared TypeScript DTO interfaces
│   │   └── utils/                            # Input validators & formatting helpers
│   ├── app.json                              # Bundle ID (app.attri.chat) & Expo config
│   └── package.json
├── GEMINI.md                                 # AI agent architecture rules & coding standards
└── README.md
```

---

## 5. Local Development Setup

### Backend (`backend/`)
```bash
cd backend
./gradlew bootRun
# Server runs at http://localhost:8080
```

### Frontend (`frontend/`)
```bash
cd frontend
npm install
npx expo start
# Press 'w' for Web, 'a' for Android, or 'i' for iOS
```
