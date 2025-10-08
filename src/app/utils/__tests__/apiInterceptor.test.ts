import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { setupApiInterceptor, clearApiInterceptor } from '../apiInterceptor'

const mock = new MockAdapter(axios)

describe('API Interceptor', () => {
  const mockCallback = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    mock.reset()
    // Clear axios interceptors
    axios.interceptors.response.handlers = []
    clearApiInterceptor()
  })

  afterEach(() => {
    // Clear axios interceptors after each test
    axios.interceptors.response.handlers = []
    clearApiInterceptor()
  })

  afterAll(() => {
    mock.restore()
  })

  describe('setupApiInterceptor', () => {
    it('should setup interceptor with callback', () => {
      setupApiInterceptor(mockCallback)
      // Interceptor is set up, but won't be called without a request
      expect(mockCallback).not.toHaveBeenCalled()
    })

    it('should trigger callback when response data is "You are not logged in"', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(200, 'You are not logged in')
      
      await axios.get('/test')
      
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })

    it('should trigger callback when response data.message is "You are not logged in"', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(200, { message: 'You are not logged in' })
      
      await axios.get('/test')
      
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })

    it('should trigger callback when response data.error is "You are not logged in"', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(200, { error: 'You are not logged in' })
      
      await axios.get('/test')
      
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })

    it('should trigger callback on error response with "You are not logged in"', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(401, 'You are not logged in')
      
      try {
        await axios.get('/test')
      } catch {
        // Error is expected
      }
      
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })

    it('should trigger callback on error response with message', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(401, { message: 'You are not logged in' })
      
      try {
        await axios.get('/test')
      } catch {
        // Error is expected
      }
      
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })

    it('should not trigger callback for normal responses', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(200, { data: 'success' })
      
      await axios.get('/test')
      
      expect(mockCallback).not.toHaveBeenCalled()
    })

    it('should not trigger callback for normal errors', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test').reply(500, { message: 'Server error' })
      
      try {
        await axios.get('/test')
      } catch {
        // Error is expected
      }
      
      expect(mockCallback).not.toHaveBeenCalled()
    })
  })

  describe('clearApiInterceptor', () => {
    it('should clear the callback', async () => {
      setupApiInterceptor(mockCallback)
      clearApiInterceptor()
      
      mock.onGet('/test').reply(200, 'You are not logged in')
      
      await axios.get('/test')
      
      // Callback should not be triggered after clearing
      expect(mockCallback).not.toHaveBeenCalled()
    })
  })

  describe('multiple session expiration responses', () => {
    it('should trigger callback only once per response', async () => {
      setupApiInterceptor(mockCallback)
      
      mock.onGet('/test1').reply(200, 'You are not logged in')
      mock.onGet('/test2').reply(200, { message: 'You are not logged in' })
      
      await axios.get('/test1')
      await axios.get('/test2')
      
      expect(mockCallback).toHaveBeenCalledTimes(2)
    })
  })
})

