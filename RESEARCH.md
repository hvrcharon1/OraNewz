# OraNewz - Research Findings

## Oracle News Sources

### Official Oracle Channels

**Oracle News & Press Releases**
- URL: https://www.oracle.com/news/
- Content: Latest press releases, announcements, product launches, corporate news
- Format: Web-based news portal with chronological listing
- Frequency: Daily updates
- Categories: AI, Cloud, Database, Enterprise Applications, Government, Healthcare, etc.

**Oracle RSS Feeds (Official)**
- URL: https://www.oracle.com/corporate/rss/
- Available feeds:
  - Oracle Press Releases (http://www.oracle.com/rss/rss_ocom_pr.xml)
  - Oracle Blogs (multiple blog RSS feeds)
  - Oracle Investor Relations News
  - Oracle Investor Relations Events
  - Critical Patch Updates
  - Oracle Magazine
  - Oracle Technology Network TechCasts
  - Podcasts: Inside Java, Inside MySQL, Cloud HCM Talk Radio, Duke's Corner, etc.

**Oracle Blogs**
- URL: https://blogs.oracle.com/
- Content: Technical insights, product updates, industry analysis
- Frequency: Regular updates from various Oracle teams
- Relevance: High for product and technology news

**Oracle Investor Relations**
- URL: https://investor.oracle.com/
- Content: Financial news, earnings reports, investor updates
- Frequency: Quarterly earnings, periodic announcements
- Relevance: Financial and strategic news about Oracle

### Third-Party News Aggregation

**Financial News Sources** (covering Oracle stock and business news)
- GuruFocus, Yahoo Finance, Morningstar, MarketWatch, SimplyWall.st
- Content: Stock performance, earnings analysis, business news
- Relevance: Financial and market-related Oracle news

---

## News Aggregation Approaches

### Option 1: RSS Feed Aggregation (Recommended for MVP)

**Advantages:**
- Direct access to official Oracle RSS feeds (structured, reliable)
- No API key required for basic RSS parsing
- Low latency, real-time updates
- Easy to implement with Node.js libraries (feedparser, rss-parser, node-feedparser)

**Implementation:**
- Parse Oracle's official RSS feeds at regular intervals (e.g., every 30 minutes)
- Store articles in database with metadata (title, description, link, date, source)
- Deduplicate based on URL
- Filter for Oracle-specific content using keywords

**Libraries:**
- `rss-parser` (npm) - Simple, lightweight RSS parser
- `feedparser` (npm) - More advanced parsing
- `node-fetch` + XML parser for custom implementation

### Option 2: News API (NewsAPI.org)

**Advantages:**
- Aggregates news from 150,000+ sources
- Provides search and filtering capabilities
- Includes sentiment analysis and categorization
- REST API with JSON responses

**Disadvantages:**
- Requires API key (free tier: 100 requests/day, limited to 1-month history)
- May include non-Oracle news in results
- Requires server-side API calls

**Implementation:**
- Use NewsAPI.org /v2/everything endpoint with query: "Oracle Corporation"
- Filter by date, source, language
- Combine with RSS feeds for comprehensive coverage

**Pricing:**
- Free tier: 100 requests/day, 1-month history
- Paid tiers: $29-$449/month for higher limits

### Option 3: Web Scraping (Not Recommended)

**Disadvantages:**
- Violates terms of service of most websites
- Brittle (HTML changes break scraper)
- High maintenance burden
- Legal/ethical concerns

**Recommendation:** Use RSS feeds and APIs instead.

---

## AI Content Validation Approaches

### Requirement: Validate User-Submitted Oracle Posts

**Goal:** Ensure user posts are authentic, relevant, and not misleading about Oracle news/information.

### Option 1: OpenAI Moderation API (Recommended)

**Purpose:** Detect harmful, inappropriate, or misleading content

**Capabilities:**
- Detects: hate speech, harassment, self-harm, sexual content, violence, etc.
- Free to use (included with OpenAI API usage)
- Multimodal: text and image moderation
- Real-time: <100ms response time

**Implementation:**
```javascript
const response = await openai.moderations.create({
  model: "text-moderation-latest",
  input: userPostContent
});
```

**Limitations:**
- Doesn't verify factual accuracy
- Doesn't specifically validate Oracle-related content
- Primarily for safety/policy compliance

### Option 2: Custom AI Validation Pipeline

**Components:**
1. **Relevance Check:** Use LLM (GPT-4, Claude) to verify post is about Oracle
2. **Fact-Checking:** Cross-reference claims with known Oracle facts/news
3. **Source Verification:** Check if post references credible sources
4. **Authenticity Score:** Assign confidence score (0-100)

**Implementation:**
```javascript
async function validateOraclePost(postContent) {
  // Step 1: Check relevance to Oracle
  const relevanceCheck = await llm.analyze(postContent, {
    prompt: "Is this post about Oracle Corporation? Respond with yes/no and confidence."
  });
  
  // Step 2: Extract claims and verify
  const claims = await llm.extractClaims(postContent);
  const factChecks = await Promise.all(
    claims.map(claim => factCheckAPI.verify(claim))
  );
  
  // Step 3: Assign validation status
  return {
    status: "approved" | "rejected" | "pending_review",
    confidence: 0-100,
    reasons: [...],
    feedback: "..."
  };
}
```

**Services to Integrate:**
- **OpenAI GPT-4** (for LLM analysis)
- **Google Fact Check API** (for fact-checking)
- **Grammarly AI Detection API** (to detect AI-generated content)
- **Copyleaks Authenticity API** (to verify human-written content)

### Option 3: Hybrid Approach (Recommended)

**Workflow:**
1. **Automatic Checks:**
   - OpenAI Moderation API (safety/policy)
   - Grammarly AI Detection (check if AI-generated)
   - Keyword filtering (ensure Oracle-related)
   - Length/format validation

2. **LLM-Powered Validation:**
   - GPT-4 relevance check
   - Claim extraction and verification
   - Authenticity scoring

3. **Manual Review (Optional):**
   - For borderline cases (50-70% confidence)
   - For high-impact posts
   - Community moderation flag

**Status Outcomes:**
- **Approved:** Automatic checks pass + LLM confidence > 80%
- **Rejected:** Fails safety checks or LLM confidence < 40%
- **Pending Review:** Borderline cases (40-80%) for manual review

---

## Implementation Recommendation

### Phase 1: MVP (News Aggregation)
1. Parse Oracle's official RSS feeds (Press Releases, Blogs, Investor Relations)
2. Store articles in database
3. Display in mobile app feed
4. No user-generated content yet

### Phase 2: User Posts + Basic Validation
1. Add post creation UI
2. Implement OpenAI Moderation API for safety
3. Implement basic relevance check (keyword filtering)
4. Manual admin review for all posts initially

### Phase 3: Advanced AI Validation
1. Integrate GPT-4 for intelligent relevance checking
2. Add fact-checking with Google Fact Check API
3. Implement authenticity scoring
4. Automate approval/rejection based on confidence thresholds

### Phase 4: Scale & Optimize
1. Add more news sources (financial APIs, tech blogs)
2. Implement user reputation system
3. Community moderation features
4. Advanced analytics and trending detection

---

## API Keys & Services Required

| Service | Purpose | Tier | Cost | Status |
|---------|---------|------|------|--------|
| OpenAI API | Moderation, LLM analysis | Paid | ~$0.01-0.10 per validation | Recommended |
| NewsAPI.org | News aggregation | Free/Paid | $0-449/month | Optional |
| Google Fact Check API | Fact verification | Free | Free | Optional |
| Grammarly AI Detection | AI content detection | Paid | ~$0.01 per check | Optional |

**Note:** The OraNewz backend server includes built-in LLM capabilities (multimodal AI), so we can leverage that instead of external OpenAI API for initial implementation.

---

## Database Schema (Preliminary)

### articles table
```sql
CREATE TABLE articles (
  id UUID PRIMARY KEY,
  title VARCHAR(500),
  description TEXT,
  content TEXT,
  source VARCHAR(255),
  source_url VARCHAR(500) UNIQUE,
  published_at TIMESTAMP,
  fetched_at TIMESTAMP,
  category VARCHAR(100),
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### posts table (user-generated)
```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  title VARCHAR(500),
  content TEXT,
  image_url VARCHAR(500),
  topic VARCHAR(100),
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
  validation_score FLOAT,
  validation_feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP
);
```

### validation_results table
```sql
CREATE TABLE validation_results (
  id UUID PRIMARY KEY,
  post_id UUID REFERENCES posts(id),
  moderation_status VARCHAR(50),
  relevance_score FLOAT,
  authenticity_score FLOAT,
  ai_generated_probability FLOAT,
  feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

