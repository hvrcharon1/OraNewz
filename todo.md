# OraNewz Project TODO

## Phase 1: Core Infrastructure & Authentication
- [x] Set up backend API structure (Express.js)
- [x] Implement email-based user authentication (signup/login)
- [x] Create user database schema (users table)
- [x] Set up JWT token management
- [ ] Create authentication screens (Login, Sign Up)
- [ ] Implement session persistence with AsyncStorage
- [ ] Add password validation and error handling

## Phase 2: News Aggregation & Feed
- [x] Research and integrate Oracle news APIs/sources
- [ ] Implement news crawling/aggregation service
- [x] Create news database schema (articles table)
- [x] Build backend API endpoint for fetching news
- [x] Implement news feed UI with infinite scroll
- [x] Add pull-to-refresh functionality
- [ ] Create news detail screen with full article content
- [x] Implement article sharing functionality
- [x] Add bookmark/save functionality

## Phase 3: User-Generated Content & AI Validation
- [x] Create post submission API endpoint
- [x] Build create post UI (text editor, image upload)
- [x] Implement AI validation service integration
- [x] Create post database schema (posts, validation_results tables)
- [x] Build post validation status tracking
- [ ] Create post validation UI (status display, feedback)
- [ ] Implement my posts screen with status badges
- [ ] Add post rejection feedback display
- [ ] Implement post resubmission flow

## Phase 4: Search & Discovery
- [ ] Implement search API endpoint
- [ ] Build search UI with filters (date, source, topic)
- [ ] Add search results screen
- [ ] Implement filter logic (date range, content type)
- [ ] Add sorting options (relevance, date)

## Phase 5: User Profile & Settings
- [x] Create profile screen UI
- [ ] Implement profile editing (name, avatar)
- [x] Add notification settings toggle
- [ ] Implement dark mode toggle
- [x] Add user stats display (posts, views)
- [x] Implement logout functionality

## Phase 6: Notifications & Alerts
- [ ] Set up push notification service
- [ ] Implement notification for post validation results
- [ ] Create trending news alerts
- [ ] Build notifications screen UI
- [ ] Add in-app notification display

## Phase 7: Brand & Polish
- [x] Generate custom app logo
- [x] Update app.config.ts with branding
- [x] Configure theme colors (Oracle Red, Navy, Gold)
- [ ] Test dark mode across all screens
- [ ] Add loading states and skeleton screens
- [ ] Implement error handling and user feedback
- [ ] Add haptic feedback to interactions

## Phase 8: Testing & Deployment
- [ ] Write unit tests for API endpoints
- [ ] Test authentication flows end-to-end
- [ ] Test news feed pagination
- [ ] Test post submission and validation
- [ ] Test search functionality
- [ ] Test on iOS and Android devices
- [ ] Performance optimization (lazy loading, caching)
- [ ] Create checkpoint for deployment

## Bugs & Issues
(None yet - will track as they arise)

