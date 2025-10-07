# Testing Documentation

## Overview

This project uses **Jest** and **React Testing Library** for comprehensive unit testing. The testing infrastructure covers utility functions, API calls, React components, contexts, and page components.

## Test Coverage

### Utility Functions (`src/app/utils/`)
- ✅ `auth.ts` - Authentication utility functions
  - Token validation
  - Authentication state checks
  - Error handling

### API Layer (`src/app/api/`)
- ✅ `Api.ts` - All API functions with mocked axios
  - User authentication (login/signup)
  - Employee management CRUD operations
  - CV file management
  - CSV upload operations
  - Metrics fetching

### Contexts (`src/app/contexts/`)
- ✅ `AuthContext.tsx` - Authentication context provider
  - Authentication state management
  - Login/logout functionality
  - Route protection logic
  - Error handling

### Components (`src/app/components/`)
- ✅ `Modal.tsx` - Confirmation modal component
  - Visibility toggling
  - User interactions (confirm/cancel)
  - Prop handling

- ✅ `Navbar.tsx` - Navigation component
  - Link navigation
  - Active route highlighting
  - Mobile menu functionality
  - Logout functionality

- ✅ `AuthGuard.tsx` - Route protection component
  - Authentication checking
  - Loading states
  - Redirect logic
  - Error handling

- ✅ `withAuth.tsx` - Higher-order component for authentication
  - Component wrapping
  - Prop forwarding
  - Authentication enforcement

### Page Components
- ✅ `page.tsx` (Login page)
  - Form validation
  - Login flow
  - Error handling
  - Success messages
  - Loading states

- ✅ `signup/page.tsx` (Signup page)
  - Form validation
  - Password matching
  - Password length validation
  - Signup flow
  - Error handling

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode (for development)
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

### Run tests in CI environment
```bash
npm run test:ci
```

## Test Configuration

### Main Configuration Files

1. **`jest.config.ts`**
   - Jest configuration for Next.js
   - Test environment setup (jsdom)
   - Module name mapping
   - Coverage collection settings

2. **`jest.setup.ts`**
   - Testing Library setup
   - Mock implementations for Next.js router
   - localStorage mock
   - Global test utilities

## Writing Tests

### Example Test Structure

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import MyComponent from '../MyComponent'

describe('MyComponent', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText('Expected Text')).toBeInTheDocument()
  })

  it('should handle user interaction', async () => {
    render(<MyComponent />)
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('Result')).toBeInTheDocument()
    })
  })
})
```

## Mocking

### Next.js Router
The Next.js router is automatically mocked in `jest.setup.ts`:
```typescript
const mockRouter = useRouter()
mockRouter.push('/some-route')
```

### localStorage
localStorage is mocked globally:
```typescript
;(localStorage.getItem as jest.Mock).mockReturnValue('test-value')
```

### API Calls
API functions are mocked using Jest:
```typescript
import * as Api from '../api/Api'
jest.mock('../api/Api')

;(Api.logUserIn as jest.Mock).mockResolvedValue('token')
```

## Test Statistics

Total test suites: **10**
- API tests: 1 suite (multiple tests for all endpoints)
- Component tests: 4 suites
- Context tests: 1 suite
- Utility tests: 1 suite
- Page tests: 2 suites

## Code Coverage

The project aims for high code coverage:
- Statements: Target 80%+
- Branches: Target 75%+
- Functions: Target 80%+
- Lines: Target 80%+

Files excluded from coverage:
- `*.module.css` - CSS module files
- `layout.tsx` - Next.js layout files
- `*.d.ts` - TypeScript declaration files

## Best Practices

1. **Isolate Tests**: Each test should be independent
2. **Clear Mocks**: Always clear mocks in `beforeEach`
3. **Test User Behavior**: Focus on user interactions, not implementation details
4. **Use Testing Library Queries**: Prefer `getByRole`, `getByLabelText` over `getByTestId`
5. **Async Operations**: Always use `waitFor` for async state changes
6. **Error Handling**: Test both success and error scenarios

## Common Testing Patterns

### Testing Forms
```typescript
const input = screen.getByLabelText('Email')
fireEvent.change(input, { target: { value: 'test@example.com' } })
fireEvent.submit(screen.getByRole('button'))
```

### Testing Async Operations
```typescript
await waitFor(() => {
  expect(screen.getByText('Success')).toBeInTheDocument()
})
```

### Testing Component Visibility
```typescript
expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
expect(screen.getByText('Visible')).toBeInTheDocument()
```

## Troubleshooting

### Test Fails with "Not wrapped in act(...)"
Make sure async operations use `waitFor`:
```typescript
await waitFor(() => {
  expect(mockFunction).toHaveBeenCalled()
})
```

### localStorage not working
localStorage is mocked globally. Use:
```typescript
;(localStorage.getItem as jest.Mock).mockReturnValue('value')
```

### Module not found errors
Check the module path mapping in `jest.config.ts`

## CI/CD Integration

The `test:ci` script is optimized for CI environments:
- Runs in CI mode (no watch)
- Generates coverage reports
- Limits workers for better performance
- Fails on coverage thresholds not met

## Future Improvements

- [ ] Add integration tests
- [ ] Add E2E tests with Playwright/Cypress
- [ ] Increase coverage to 90%+
- [ ] Add visual regression testing
- [ ] Add performance testing

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Next.js](https://nextjs.org/docs/testing)

