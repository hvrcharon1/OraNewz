# OraNewz: Authentic Oracle Corporation News & Community

OraNewz is a React Native mobile application built with Expo that aggregates authentic Oracle Corporation news and enables users to share and validate Oracle-related content through AI-powered moderation. The app combines real-time news aggregation with community-driven content validation to ensure news authenticity and relevance.

## Overview

**OraNewz** solves the challenge of finding authentic, verified Oracle Corporation news by combining automated news aggregation with AI-powered validation. Users can browse curated Oracle news, share their own posts, and have submissions validated by machine learning algorithms that check for relevance, authenticity, and AI-generated content.

### Key Features

- **News Feed**: Browse authenticated Oracle Corporation news from multiple sources with infinite scroll and pull-to-refresh
- **AI-Powered Validation**: Automatic post validation checking Oracle relevance, authenticity, and AI-generated content detection
- **User Posts**: Share Oracle-related news and insights with community validation
- **Bookmarks**: Save articles for later reading
- **Profile Management**: Track your posts and validation status
- **Dark Mode**: Full dark mode support with system theme integration
- **Tab Navigation**: Intuitive three-tab interface (Home, Create, Profile)

## Technology Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | React Native 0.81, Expo SDK 54, TypeScript 5.9 |
| **Styling** | NativeWind 4 (Tailwind CSS for React Native) |
| **Backend** | Express.js, tRPC 11.7.2 |
| **Database** | MySQL with Drizzle ORM |
| **AI/LLM** | Built-in LLM for content validation |
| **State Management** | React Context + TanStack Query |
| **Authentication** | OAuth with JWT tokens |

## Project Structure

```
oranewz/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab bar navigation
│   │   ├── index.tsx            # Home feed screen
│   │   ├── create.tsx           # Post creation screen
│   │   └── profile.tsx          # User profile screen
│   ├── _layout.tsx              # Root layout with providers
│   └── oauth/                   # OAuth callback handler
├── components/
│   ├── screen-container.tsx     # SafeArea wrapper for all screens
│   ├── themed-view.tsx          # Theme-aware view component
│   └── ui/
│       └── icon-symbol.tsx      # Icon mapping (SF Symbols → Material Icons)
├── server/
│   ├── routers.ts               # tRPC API routes (news, posts, bookmarks)
│   ├── db.ts                    # Database query helpers
│   ├── _core/
│   │   ├── index.ts             # Server entry point
│   │   ├── trpc.ts              # tRPC setup
│   │   ├── llm.ts               # LLM integration for validation
│   │   └── env.ts               # Environment configuration
│   └── storage.ts               # S3 file storage integration
├── drizzle/
│   └── schema.ts                # Database schema (articles, posts, validationResults, bookmarks)
├── hooks/
│   ├── use-auth.ts              # Authentication state hook
│   ├── use-colors.ts            # Theme colors hook
│   └── use-color-scheme.ts      # Dark/light mode detection
├── lib/
│   ├── trpc.ts                  # tRPC client setup
│   └── utils.ts                 # Utility functions (cn, etc.)
├── theme.config.js              # Tailwind theme tokens (Oracle Red brand)
├── app.config.ts                # Expo configuration
├── package.json                 # Dependencies
└── README.md                    # This file
```

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator
- MySQL database (for production)

### Installation

1. **Clone and install dependencies**:
   ```bash
   cd oranewz
   pnpm install
   ```

2. **Set up environment variables**:
   Create a `.env` file in the project root:
   ```
   DATABASE_URL=mysql://user:password@localhost:3306/oranewz
   NODE_ENV=development
   ```

3. **Initialize database**:
   ```bash
   pnpm db:push
   ```

4. **Start development server**:
   ```bash
   pnpm dev
   ```

5. **Run on device/simulator**:
   - **iOS**: `pnpm ios`
   - **Android**: `pnpm android`
   - **Web**: Open the Metro URL in browser

## API Documentation

### News Feed

**Get paginated news articles**:
```typescript
trpc.news.getFeed.useQuery({ limit: 20, offset: 0 })
```

**Get articles by category**:
```typescript
trpc.news.getByCategory.useQuery({ category: "Product Launch", limit: 20, offset: 0 })
```

### User Posts

**Create a new post** (requires authentication):
```typescript
trpc.posts.create.useMutation({
  title: "Oracle Cloud Growth",
  content: "Oracle's cloud revenue increased 30% this quarter...",
  topic: "Earnings"
})
```

**Get user's posts**:
```typescript
trpc.posts.getMyPosts.useQuery({ limit: 20, offset: 0 })
```

**Get approved community posts**:
```typescript
trpc.posts.getApproved.useQuery({ limit: 20, offset: 0 })
```

**Get post validation status**:
```typescript
trpc.posts.getValidationStatus.useQuery({ postId: 123 })
```

### Bookmarks

**Add bookmark**:
```typescript
trpc.bookmarks.add.useMutation({ articleId: 456 })
```

**Remove bookmark**:
```typescript
trpc.bookmarks.remove.useMutation({ articleId: 456 })
```

**Check if bookmarked**:
```typescript
trpc.bookmarks.isBookmarked.useQuery({ articleId: 456 })
```

## AI Post Validation

When a user submits a post, the system automatically validates it through a three-stage AI process:

### Validation Stages

1. **Oracle Relevance Check**: Determines if content is about Oracle Corporation with a confidence score (0-100)
2. **AI-Generated Content Detection**: Checks for signs of AI-generated text with probability score
3. **Authenticity & Safety Review**: Evaluates content for misinformation and safety concerns

### Validation Outcomes

- **Approved**: Post meets all criteria and is published immediately
- **Rejected**: Post fails relevance, authenticity, or AI-detection checks with feedback
- **Pending Review**: Post requires manual review by moderators

### Validation Feedback

Users receive detailed feedback explaining:
- Why their post was approved or rejected
- Specific issues detected (if any)
- Recommendations for resubmission

## Database Schema

### Articles Table
Stores aggregated Oracle news from various sources with metadata for filtering and discovery.

### Posts Table
User-generated content with validation status tracking and engagement metrics (views, shares).

### Validation Results Table
Stores AI validation scores, authenticity checks, and moderation feedback for each post.

### Bookmarks Table
Tracks user bookmarks for personalized reading lists.

## Styling & Theming

OraNewz uses **NativeWind** (Tailwind CSS for React Native) with custom Oracle branding:

### Brand Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Primary** | #F80000 | Buttons, highlights, accents |
| **Background** | #FFFFFF / #0F0F0F | Light/dark mode backgrounds |
| **Surface** | #F5F5F5 / #1A1A1A | Cards, surfaces |
| **Foreground** | #1C1C1C / #FFFFFF | Text, primary content |
| **Muted** | #666666 / #999999 | Secondary text, hints |

### Tailwind Classes

All screens use Tailwind classes for consistent styling:
```tsx
<Text className="text-2xl font-bold text-foreground">Title</Text>
<View className="gap-4 p-4 bg-surface rounded-lg">
  {/* Content */}
</View>
```

## Authentication

OraNewz uses OAuth-based authentication with JWT tokens. Users can sign up with their email and manage their account through the profile screen.

### Auth Flow

1. User signs up/logs in via OAuth
2. Backend issues JWT token
3. Token stored in secure storage
4. Authenticated requests include token in headers
5. Logout clears token and session

## Development Workflow

### Adding a New Screen

1. Create file in `app/(tabs)/` or `app/` directory
2. Use `ScreenContainer` component for SafeArea handling
3. Import `useColors()` for theme colors
4. Add to tab bar in `app/(tabs)/_layout.tsx`

### Adding a New API Endpoint

1. Add query/mutation to `server/routers.ts`
2. Define input validation with Zod
3. Implement database queries in `server/db.ts`
4. Use `trpc.yourRouter.yourEndpoint.useQuery/useMutation` in components

### Styling Best Practices

- Use Tailwind classes instead of inline styles
- Leverage color tokens from `useColors()` hook
- Test dark mode on all new screens
- Ensure text has sufficient contrast (WCAG AA)

## Testing

### Manual Testing Checklist

- [ ] News feed loads and displays articles
- [ ] Pull-to-refresh works on iOS and Android
- [ ] Infinite scroll loads more articles
- [ ] Post creation validates input (minimum 20 characters)
- [ ] AI validation runs and provides feedback
- [ ] Bookmarks persist across app sessions
- [ ] Profile displays user information
- [ ] Logout clears session
- [ ] Dark mode toggles correctly
- [ ] All screens render without errors

### Running Tests

```bash
pnpm test
```

## Performance Optimization

- **Lazy Loading**: News feed uses pagination to reduce initial load
- **Caching**: TanStack Query caches API responses
- **Image Optimization**: Articles use optimized image URLs
- **Code Splitting**: Screens load on-demand via Expo Router

## Deployment

### Building APK (Android)

```bash
eas build --platform android
```

### Building IPA (iOS)

```bash
eas build --platform ios
```

### Web Build

```bash
pnpm build
```

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| "Database connection failed" | Check `DATABASE_URL` in `.env` and MySQL service |
| "Module not found" | Run `pnpm install` and clear Metro cache |
| "Auth token expired" | Log out and log in again |
| "Images not loading" | Verify S3 storage configuration |
| "Dark mode not working" | Clear app cache and restart |

### Debugging

Enable verbose logging:
```bash
EXPO_DEBUG=1 pnpm dev
```

View server logs:
```bash
pnpm dev:server
```

## Future Enhancements

The following features are planned for future releases:

1. **News Crawling Service**: Automated Oracle news aggregation from RSS feeds and web sources
2. **Push Notifications**: Alert users when their posts are validated
3. **Search & Filters**: Advanced search with date range and source filtering
4. **User Profiles**: Public profiles with post history and engagement stats
5. **Comments & Discussions**: Community discussions on articles and posts
6. **Trending Section**: Trending Oracle topics and news
7. **Offline Mode**: Read cached articles without internet
8. **Multi-language Support**: Localization for international users

## Contributing

To contribute to OraNewz:

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes and test thoroughly
3. Commit with clear messages: `git commit -m "Add feature description"`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a pull request

## License

OraNewz is proprietary software. All rights reserved.

## Support

For issues, feature requests, or questions:

- **GitHub Issues**: Report bugs and request features
- **Email**: support@oranewz.app
- **Documentation**: See `/docs` directory for detailed guides

## Acknowledgments

- **Oracle Corporation**: For being the subject of authentic news aggregation
- **Expo Community**: For excellent React Native tooling
- **OpenAI**: For AI validation capabilities
- **Tailwind CSS**: For styling framework

---

**Version**: 1.0.0  
**Last Updated**: April 7, 2026  
**Maintained by**: Manus AI
