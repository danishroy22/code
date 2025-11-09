# MauGuard by Team Gacks

**A citizen-powered infrastructure fault reporting system for Mauritius**

---

## Overview

MauGuard transforms how Mauritius addresses infrastructure challenges by empowering citizens to become active participants in maintaining national infrastructure. Through a simple photo upload, residents can report road damage, water leaks, and electrical hazards — with AI instantly validating and routing these reports to the appropriate authorities.

The system creates a living, breathing map of infrastructure health across the nation, where every citizen report contributes to faster repairs, safer roads, and more efficient resource allocation. By bridging the gap between community awareness and government action, MauGuard turns everyday observations into actionable intelligence for infrastructure maintenance.

---

## Description

MauGuard is a citizen-powered infrastructure fault reporting system for Mauritius — built as a mobile and web application integrating AI-based image detection, geo-mapping, and community validation.

It empowers citizens to report road and utility faults (such as potholes, leaking pipes, and exposed cables) by simply snapping and uploading a photo. The app's AI engine instantly validates and classifies the fault, updates a live heatmap dashboard, and automatically prioritizes repair alerts to relevant authorities such as the Road Development Authority (RDA) and Central Water Authority (CWA).

The project directly supports Sustainable Development Goals (SDG 9 – Industry, Innovation & Infrastructure) and SDG 13 – Climate Action, by creating a real-time, crowdsourced monitoring system that strengthens national infrastructure resilience, minimizes water waste, and enhances road safety — all while engaging citizens as active problem-solvers.

---

## Purposes

- **Rapid Citizen Reporting**: Enable citizens to report infrastructure issues (potholes, leaks, exposed cables) quickly and accurately through photo uploads.

- **AI-Powered Validation**: Leverage AI-powered image recognition for automatic classification and verification of reported faults.

- **Real-Time Intelligence**: Generate a real-time national heatmap of reported issues for authorities, helping prioritize repairs based on severity, report volume, and flood-risk.

- **Community Engagement**: Build a community-driven reporting ecosystem where users can vote on urgency and see live progress of reports.

- **Data-Driven Decision Making**: Support government agencies in optimizing maintenance schedules and resource allocation through data-driven insights.

- **Public Trust Building**: Foster public trust and collaboration under the Smart Mauritius and Land Drainage Master Plan 2025 initiatives.

---

## Features

### Citizen-Side Platform (Mobile/Web App)

- **AI-Powered Fault Detection**: Upload or capture a photo — the AI model (YOLOv8) detects and labels the issue (pothole, leak, or cable fault) with bounding boxes and confidence levels.

- **Live Heatmap Visualization**: Aggregated reports appear instantly on a map with pulsing heat zones indicating severity and frequency.

- **Voting Carousel**: Citizens can upvote or downvote reported issues to refine priority ranking in real time.

- **Geo-Auto Tagging**: Automatic GPS extraction from photo EXIF data ensures accurate location logging.

- **Creole & English Interface**: Ensures accessibility for all communities.

- **Feedback Loop**: Users receive alerts when reported faults are acknowledged, validated, or resolved.

### Authority-Side Dashboard (RDA/CWA Panel)

- **Centralized Heatmap Dashboard**: Displays real-time reports with severity overlays and filterable by fault type, region, or urgency.

- **AI-Based Prioritization**: A Random Forest model scores urgency based on severity, flood-risk (MMS data), and number of votes.

- **Automated Alert System**: Generates email/SMS notifications for high-priority faults to respective agencies.

- **Analytics & Reports**: Quantifies community impact (e.g., "X leaks fixed = Y cubic meters water saved").

- **Data Export**: CSV/GeoJSON export for RDA GIS integration or government audits.

### Interactive & Educational Engagement

- **Watch the Heatmap Pulse**: As users report, vote, and validate, the heatmap dynamically intensifies, visualizing collective impact.

- **Gamified Civic Action**: Users earn badges for validated reports ("Fixer", "Flood Guardian"), promoting continuous engagement.

- **Transparency View**: Public dashboard showing top hotspots and recent repairs for accountability.



