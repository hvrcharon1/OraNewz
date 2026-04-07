# OraNewz - Mobile App Interface Design

## Overview

OraNewz is a news aggregation and community platform focused on Oracle Corporation news. The app enables users to discover authentic Oracle-related news from across the internet, share their own posts, and have their contributions validated by AI to maintain content quality.

---

## Screen List

| Screen | Purpose | Key Functionality |
|--------|---------|-------------------|
| **Splash/Onboarding** | First-time user experience | App intro, sign-up/login navigation |
| **Authentication** | User signup/login | Email-based authentication, password setup |
| **News Feed (Home)** | Main discovery interface | Browse Oracle news, filter, search, infinite scroll |
| **News Detail** | Read full article | Full article content, source attribution, share options |
| **Create Post** | User content submission | Text editor, image upload, topic tagging |
| **Post Validation** | AI review status | Show validation progress, feedback, approval/rejection reasons |
| **My Posts** | User-generated content hub | List of user's submitted posts with status badges |
| **Profile** | User account management | Edit profile, view stats, notification settings, logout |
| **Search Results** | Query-based discovery | Filter by date, source, relevance, topic |
| **Saved/Bookmarks** | Content curation | Saved articles for later reading |
| **Notifications** | Real-time updates | Post validation results, trending news alerts |

---

## Primary Content and Functionality

### 1. Splash/Onboarding Screen
- **Content**: App logo, tagline ("Authentic Oracle News & Community")
- **Functionality**: Auto-navigate to home if logged in, show onboarding carousel on first launch
- **Call-to-Action**: "Sign Up" and "Login" buttons

### 2. Authentication Screens
- **Sign Up**: Email input, password creation, confirm password, terms acceptance
- **Login**: Email and password fields, "Forgot Password" link
- **Validation**: Real-time email format check, password strength indicator

### 3. News Feed (Home)
- **Content**: 
  - List of Oracle news articles (cards with thumbnail, headline, source, date, snippet)
  - Filter chips: "All", "Latest", "Trending", "Verified" (AI-validated posts)
  - Search bar at top
- **Functionality**: 
  - Infinite scroll pagination
  - Pull-to-refresh
  - Tap card → navigate to detail
  - Swipe actions: Save/bookmark, Share

### 4. News Detail Screen
- **Content**:
  - Full article headline, source attribution, publication date
  - Article body with images
  - Source credibility badge (if from trusted source)
  - Related articles carousel
- **Functionality**:
  - Share via system share sheet
  - Save to bookmarks
  - Back navigation
  - Comment section (optional, phase 2)

### 5. Create Post Screen
- **Content**:
  - Rich text editor (title, body)
  - Image picker (optional)
  - Topic/category selector (e.g., "Product Launch", "Earnings", "Partnerships")
  - Submit button
- **Functionality**:
  - Character count for title/body
  - Image upload with preview
  - Draft auto-save to local storage
  - Submit → show validation in-progress state

### 6. Post Validation Screen
- **Content**:
  - Validation status badge (Pending, Approved, Rejected)
  - AI feedback/reason (if rejected)
  - Estimated validation time
  - Post preview
- **Functionality**:
  - Poll for validation status updates
  - Show error reasons if rejected
  - Allow resubmission if rejected

### 7. My Posts Screen
- **Content**:
  - List of user's submitted posts
  - Status badges: Pending, Approved, Rejected
  - Post preview cards with engagement metrics (views, shares)
- **Functionality**:
  - Tap to view full post or validation status
  - Delete post option (if rejected or user-initiated)
  - Filter by status

### 8. Profile Screen
- **Content**:
  - User avatar, name, email
  - Stats: Posts submitted, approved posts, total views
  - Notification settings toggle
  - Dark mode toggle
- **Functionality**:
  - Edit profile (name, avatar)
  - Manage notification preferences
  - Logout

### 9. Search Results Screen
- **Content**:
  - Search query display
  - Filter options: Date range, source, content type
  - Results list (same card format as feed)
- **Functionality**:
  - Refine search with filters
  - Sort by relevance/date
  - Infinite scroll

### 10. Saved/Bookmarks Screen
- **Content**:
  - List of bookmarked articles
  - Empty state message if no bookmarks
- **Functionality**:
  - Tap to view article
  - Remove bookmark
  - Sort by date saved

### 11. Notifications Screen
- **Content**:
  - List of notification items
  - Types: Post approved/rejected, trending news alert
- **Functionality**:
  - Tap notification → navigate to relevant screen
  - Mark as read
  - Clear all

---

## Key User Flows

### Flow 1: Discover and Read News
1. User launches app → Splash screen
2. If logged in: Navigate to News Feed
3. User scrolls feed, sees Oracle news cards
4. User taps card → News Detail screen
5. User reads article, can share or bookmark
6. User returns to feed via back button

### Flow 2: Sign Up and Create Account
1. User launches app (first time) → Splash screen
2. User taps "Sign Up" → Authentication screen
3. User enters email, creates password
4. User accepts terms → Account created
5. User navigated to News Feed (authenticated state)

### Flow 3: Submit and Validate User Post
1. User taps "Create Post" button (FAB or tab bar)
2. User enters title, body, selects topic, uploads image
3. User taps "Submit" → Post Validation screen
4. Backend sends post to AI validation service
5. Validation in-progress: User sees "Pending" status
6. AI returns result (Approved/Rejected)
7. User notified (push notification + in-app notification)
8. User can view post in "My Posts" or public feed (if approved)

### Flow 4: Manage User Posts
1. User taps "My Posts" tab
2. User sees list of their posts with status badges
3. User taps post → View full post or validation details
4. If rejected: User sees AI feedback, can edit and resubmit
5. If approved: Post appears in public feed

### Flow 5: Search Oracle News
1. User taps search bar on News Feed
2. User enters search query (e.g., "Oracle Cloud")
3. User sees filtered results
4. User can apply filters (date, source)
5. User taps result → News Detail screen

---

## Color Choices

### Brand Colors (Oracle-Inspired)
- **Primary**: `#F80000` (Oracle Red) — Used for buttons, highlights, call-to-action
- **Secondary**: `#003366` (Oracle Navy) — Used for headers, accents
- **Accent**: `#FFB81C` (Oracle Gold) — Used for badges, highlights

### Semantic Colors
- **Background**: `#FFFFFF` (Light) / `#0F0F0F` (Dark)
- **Surface**: `#F5F5F5` (Light) / `#1A1A1A` (Dark) — Cards, containers
- **Foreground**: `#1C1C1C` (Light) / `#FFFFFF` (Dark) — Primary text
- **Muted**: `#666666` (Light) / `#999999` (Dark) — Secondary text
- **Border**: `#E0E0E0` (Light) / `#333333` (Dark)
- **Success**: `#4CAF50` — Approved posts, validation success
- **Warning**: `#FF9800` — Pending validation
- **Error**: `#F44336` — Rejected posts, errors

### Usage
- News feed cards: White/dark surface with muted text
- Buttons: Oracle Red primary, Oracle Navy secondary
- Status badges: Green (approved), Orange (pending), Red (rejected)
- Links: Oracle Red with underline

---

## Navigation Structure

```
App Root
├── Splash (conditional)
├── Auth Stack (if not logged in)
│   ├── Login
│   └── Sign Up
└── Main Stack (if logged in)
    ├── Tabs
    │   ├── Home (News Feed)
    │   ├── Search
    │   ├── Create Post (FAB or tab)
    │   ├── My Posts
    │   └── Profile
    ├── News Detail (modal/push)
    ├── Post Validation (modal/push)
    └── Bookmarks (stack)
```

---

## Design Principles

1. **One-Handed Usage**: All interactive elements within thumb reach; bottom navigation for primary actions
2. **iOS HIG Compliance**: Native feel with standard iOS patterns (tab bar, navigation stack, modals)
3. **Content-First**: News cards and posts are the primary focus; minimize UI chrome
4. **Trust & Authenticity**: Visual indicators for AI-validated content (badges, checkmarks)
5. **Responsive Feedback**: Loading states, haptic feedback on actions, clear status indicators
6. **Dark Mode Support**: All colors work in light and dark modes automatically via theme tokens

---

## Accessibility

- Minimum touch target: 44×44 pt
- Color contrast: WCAG AA standard (4.5:1 for text)
- Font sizes: Minimum 16pt for body text
- Icons: Always paired with text labels in navigation
- Semantic HTML/native elements for screen readers

