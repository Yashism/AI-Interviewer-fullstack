# Design Document

## Overview

The AI-Interviewer Platform is built on a modern Next.js 14 stack with TypeScript, leveraging existing integrations with HeyGen for 3D avatars, Deepgram for speech processing, and Hume AI for emotion analysis. The platform follows a microservices-oriented architecture with clear separation between user-facing interview features and company-facing screening tools.

### Key Technologies
- **Frontend**: Next.js 14 with App Router, React 18, TypeScript
- **Backend**: tRPC for type-safe APIs, Prisma ORM with PostgreSQL
- **Authentication**: Clerk for user management
- **AI/ML**: OpenAI GPT models, HeyGen Streaming Avatar, Deepgram STT/TTS
- **Emotion Analysis and Camera Confidence**: Hume AI Voice SDK
- **3D Graphics**: Three.js with React Three Fiber
- **UI**: NextUI, Radix UI, Tailwind CSS
- **State Management**: Zustand, TanStack Query

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Application]
        MOBILE[Mobile App - Future]
    end
    
    subgraph "API Gateway"
        TRPC[tRPC Router]
        AUTH[Authentication Layer]
    end
    
    subgraph "Core Services"
        INTERVIEW[Interview Service]
        FEEDBACK[Feedback Service]
        QUESTION[Question Generation Service]
        ANALYSIS[Analysis Service]
        COMPANY[Company Service]
    end
    
    subgraph "AI/ML Services"
        AVATAR[HeyGen Avatar Service]
        STT[Deepgram STT]
        TTS[Deepgram TTS]
        EMOTION[Hume AI Emotion Analysis]
        LLM[OpenAI GPT Service]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL Database)]
        CACHE[(Redis Cache)]
        FILES[File Storage]
    end
    
    subgraph "External Integrations"
        LINKEDIN[LinkedIn API]
        JOBPORTALS[Job Portal APIs]
        PAYMENT[Payment Gateway]
    end
    
    WEB --> TRPC
    MOBILE --> TRPC
    TRPC --> AUTH
    AUTH --> INTERVIEW
    AUTH --> FEEDBACK
    AUTH --> QUESTION
    AUTH --> ANALYSIS
    AUTH --> COMPANY
    
    INTERVIEW --> AVATAR
    INTERVIEW --> STT
    INTERVIEW --> TTS
    INTERVIEW --> EMOTION
    INTERVIEW --> LLM
    
    FEEDBACK --> LLM
    QUESTION --> LLM
    ANALYSIS --> EMOTION
    
    INTERVIEW --> DB
    FEEDBACK --> DB
    QUESTION --> DB
    ANALYSIS --> DB
    COMPANY --> DB
    
    INTERVIEW --> CACHE
    FEEDBACK --> CACHE
    
    COMPANY --> LINKEDIN
    COMPANY --> JOBPORTALS
    COMPANY --> PAYMENT
```

### Data Flow Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant W as Web App
    participant A as Avatar Service
    participant S as STT Service
    participant E as Emotion Analysis
    participant I as Interview Service
    participant F as Feedback Service
    participant DB as Database
    
    U->>W: Start Interview
    W->>I: Initialize Interview Session
    I->>DB: Create Interview Record
    I->>A: Initialize Avatar
    A->>U: Display 3D Avatar
    
    loop Interview Questions
        I->>A: Send Question Text
        A->>U: Avatar Speaks Question (TTS)
        U->>W: Provide Audio Response
        W->>S: Convert Speech to Text
        W->>E: Analyze Emotion/Sentiment
        S->>I: Return Transcribed Text
        E->>I: Return Emotion Data
        I->>DB: Store Response & Analysis
    end
    
    I->>F: Generate Feedback
    F->>DB: Store Feedback
    F->>U: Display Results
```

## Components and Interfaces

### Core Components

#### 1. Interview Engine
```typescript
interface InterviewEngine {
  startInterview(config: InterviewConfig): Promise<InterviewSession>
  processResponse(sessionId: string, response: UserResponse): Promise<void>
  generateNextQuestion(sessionId: string): Promise<Question>
  endInterview(sessionId: string): Promise<InterviewResult>
}

interface InterviewConfig {
  type: 'mock' | 'screening' | 'technical' | 'behavioral'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  jobDescription?: string
  resumeData?: ResumeData
  companyId?: string
  customQuestions?: Question[]
}
```

#### 2. Avatar Integration Service
```typescript
interface AvatarService {
  initializeAvatar(config: AvatarConfig): Promise<AvatarSession>
  speakQuestion(sessionId: string, text: string): Promise<void>
  updateAvatarExpression(emotion: EmotionData): Promise<void>
  destroySession(sessionId: string): Promise<void>
}

interface AvatarConfig {
  avatarId: string
  voice: VoiceSettings
  appearance: AvatarAppearance
}
```

#### 3. Speech Processing Service
```typescript
interface SpeechService {
  startListening(sessionId: string): Promise<void>
  stopListening(sessionId: string): Promise<string>
  textToSpeech(text: string, voice: VoiceSettings): Promise<AudioBuffer>
  analyzeEmotion(audioData: AudioBuffer): Promise<EmotionData>
}
```

#### 4. Question Generation Service
```typescript
interface QuestionService {
  generateQuestions(context: QuestionContext): Promise<Question[]>
  adaptDifficulty(performance: PerformanceData): Promise<DifficultyLevel>
  getCompanyQuestions(companyId: string): Promise<Question[]>
  parseJobDescription(description: string): Promise<JobRequirements>
}
```

#### 5. Feedback Analysis Service
```typescript
interface FeedbackService {
  analyzeResponse(response: UserResponse): Promise<ResponseAnalysis>
  generateFeedback(session: InterviewSession): Promise<FeedbackReport>
  provideTips(weakAreas: string[]): Promise<ImprovementTip[]>
  trackProgress(userId: string): Promise<ProgressReport>
}
```

### Data Models

#### User and Authentication
```typescript
interface User {
  id: string
  email: string
  name: string
  subscription: SubscriptionTier
  profile: UserProfile
  preferences: UserPreferences
}

interface UserProfile {
  resume?: ResumeData
  targetRoles: string[]
  experienceLevel: ExperienceLevel
  skills: Skill[]
  linkedinProfile?: string
}
```

#### Interview System
```typescript
interface InterviewSession {
  id: string
  userId: string
  type: InterviewType
  status: 'active' | 'completed' | 'paused'
  config: InterviewConfig
  questions: Question[]
  responses: UserResponse[]
  startTime: Date
  endTime?: Date
  metadata: SessionMetadata
}

interface Question {
  id: string
  text: string
  type: 'behavioral' | 'technical' | 'situational' | 'company-specific'
  difficulty: DifficultyLevel
  expectedDuration: number
  followUpQuestions?: Question[]
  evaluationCriteria: EvaluationCriteria[]
}

interface UserResponse {
  questionId: string
  audioData: AudioBuffer
  transcription: string
  duration: number
  emotionAnalysis: EmotionData
  confidenceScore: number
  timestamp: Date
}
```

#### Analysis and Feedback
```typescript
interface EmotionData {
  confidence: number
  stress: number
  engagement: number
  authenticity: number
  clarity: number
  pace: number
}

interface FeedbackReport {
  overallScore: number
  strengths: string[]
  improvements: ImprovementArea[]
  detailedAnalysis: QuestionAnalysis[]
  recommendations: Recommendation[]
  nextSteps: string[]
}

interface ImprovementArea {
  category: string
  score: number
  feedback: string
  suggestions: string[]
  resources: Resource[]
}
```

#### Company Features
```typescript
interface Company {
  id: string
  name: string
  subscription: CompanySubscription
  settings: CompanySettings
  customQuestions: Question[]
  screeningTemplates: ScreeningTemplate[]
}

interface ScreeningTemplate {
  id: string
  name: string
  questions: Question[]
  evaluationCriteria: EvaluationCriteria[]
  passingScore: number
  timeLimit: number
}

interface ApplicantReport {
  applicantId: string
  sessionId: string
  overallScore: number
  categoryScores: CategoryScore[]
  redFlags: string[]
  strengths: string[]
  recommendation: 'hire' | 'maybe' | 'pass'
  detailedAnalysis: string
}
```

## Error Handling

### Error Categories
1. **Technical Errors**: API failures, service timeouts, network issues
2. **User Input Errors**: Invalid data, missing permissions, quota exceeded
3. **AI Service Errors**: Model failures, processing errors, rate limits
4. **Business Logic Errors**: Invalid interview states, subscription limits

### Error Handling Strategy
```typescript
interface ErrorHandler {
  handleTechnicalError(error: TechnicalError): Promise<ErrorResponse>
  handleUserError(error: UserError): Promise<ErrorResponse>
  handleAIServiceError(error: AIServiceError): Promise<ErrorResponse>
  handleBusinessError(error: BusinessError): Promise<ErrorResponse>
}

interface ErrorResponse {
  code: string
  message: string
  userMessage: string
  retryable: boolean
  fallbackAction?: string
}
```

### Graceful Degradation
- **Avatar Service Down**: Fall back to text-based interview with TTS
- **STT Service Down**: Allow text input as alternative
- **Emotion Analysis Down**: Continue interview without emotion metrics
- **Question Generation Down**: Use pre-generated question banks

## Testing Strategy

### Testing Pyramid

#### Unit Tests (70%)
- Individual service methods
- Data model validation
- Utility functions
- Component logic

#### Integration Tests (20%)
- API endpoint testing
- Database operations
- External service integrations
- Authentication flows

#### End-to-End Tests (10%)
- Complete interview workflows
- User registration and subscription
- Company screening processes
- Payment and billing flows

### Testing Tools
- **Unit Testing**: Jest, React Testing Library
- **Integration Testing**: Supertest, Prisma test database
- **E2E Testing**: Playwright
- **API Testing**: tRPC test utilities
- **Performance Testing**: Lighthouse, Web Vitals

### Test Data Management
```typescript
interface TestDataFactory {
  createUser(overrides?: Partial<User>): User
  createInterviewSession(overrides?: Partial<InterviewSession>): InterviewSession
  createCompany(overrides?: Partial<Company>): Company
  createMockResponses(count: number): UserResponse[]
}
```

### Continuous Testing
- Automated test runs on PR creation
- Performance regression testing
- AI model accuracy validation
- Cross-browser compatibility testing

## Performance Considerations

### Optimization Strategies
1. **Caching**: Redis for session data, question banks, and user preferences
2. **CDN**: Static assets and avatar models served via CDN
3. **Database Optimization**: Proper indexing, query optimization, connection pooling
4. **Real-time Processing**: WebSocket connections for live interview sessions
5. **Lazy Loading**: Progressive loading of interview components and assets

### Scalability Measures
- Horizontal scaling of API services
- Database read replicas for analytics
- Queue-based processing for feedback generation
- Microservice architecture for independent scaling

### Monitoring and Analytics
- Real-time performance monitoring
- User behavior analytics
- AI service performance tracking
- Business metrics dashboard