# AttriChat — Project Architecture & AI Rules

## 1. Project Overview
- **App Name:** AttriChat
- **Package / Bundle ID:** `app.attri.chat`
- **Monorepo Structure:**
  - `backend/` — Kotlin + Spring Boot 4.2.0 (Java 25, Gradle Kotlin DSL), deployed to Render.
  - `frontend/` — React Native + Expo SDK 58 + TypeScript (Expo Router), deployed to Vercel (Web) & Android/iOS.

## 2. Backend Rules (`backend/`)
- **Language & Style:** Idiomatic Kotlin with null-safety, data classes for DTOs, and constructor injection.
- **Database:** Supabase (PostgreSQL) accessed via Spring Data JPA. Never hardcode DB credentials; read from environment variables (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`).
- **Real-Time Chat & Typing Indicators:** Use Spring WebSocket (STOMP) endpoints under `/ws` and topic prefixes `/topic` & `/app`.
- **Media & Payments:**
  - Use **AWS S3** pre-signed URLs for chat media/avatars (Render storage is ephemeral).
  - Use **Razorpay** Java SDK for order creation and HMAC-SHA256 webhook signature verification.

## 3. Frontend Rules (`frontend/`)
- **Language & Routing:** Strict TypeScript (`tsconfig.json`) with file-based routing inside `frontend/src/app/`.
- **Folder & Styling Architecture:** All new screens must live in `frontend/src/screens/<feature>/` with separated `.styles.ts` files (keeping `frontend/src/app/` as thin Expo Router wrappers), all shared UI components must live in `frontend/src/components/common/` (with separated `.styles.ts` files and barrel exports), and all colors, spacing, radii, and font sizes must be imported from `frontend/src/theme/`.
- **Strict Styles Separation:** Never put `StyleSheet.create` or multi-property inline style objects inside `.tsx` files; always create a paired `<Name>.styles.ts` file in the same folder.
- **Animations & Micro-Interactions:** Use `react-native-reanimated` for all button press feedback, skeleton/loading states, and live typing indicator animations. Avoid static/unanimated buttons or raw blocking spinners where smooth transitions fit.
- **API & WebSockets:** Centralize backend base URLs in `frontend/.env` (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_WS_URL`). Keep TypeScript DTO interfaces strictly aligned with Kotlin DTOs in `backend/`.
- **Video Calling & Native Modules:** Assume Expo Development Builds (Prebuild) for WebRTC/LiveKit video calling and `react-native-razorpay`.

## 4. Cross-Stack Workflow Rules
- Whenever modifying a REST endpoint or WebSocket payload in `backend/`, always update the corresponding TypeScript type and client service in `frontend/` in the same turn.
- Keep `backend/.env` and `frontend/.env` separate and never commit secrets.

## 5. UI Design, Notifications & AI Assistant Rules
- **iOS Liquid Glass:** Use `GlassView` from `expo-glass-effect` for iOS glassmorphic cards, floating headers, and tab bars, with a clean translucent fallback for Android and Web.
- **Push Notifications:** Use `expo-notifications` on the frontend and persist device push tokens per user in Spring Boot / Supabase to trigger message and call alerts.
- **AI Chat Assistant:** Implement chat summarization (by date/room) and semantic/keyword search via a dedicated `AiAssistantController` in `backend/` calling the Gemini API over Supabase message history.
- **Workflow Pace:** Always build and verify one screen or component at a time before moving to the next.
