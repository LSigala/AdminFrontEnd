import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import {
  setToken,
  logOut,
  logUserIn,
  signUpUser,
  metrics,
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getCVFiles,
  uploadCVFile,
  deleteCVFile,
  uploadCSV,
  deleteCSV,
  updateCSV,
} from '../Api'

// Create a mock adapter for axios
const mock = new MockAdapter(axios)

describe('API Functions', () => {
  beforeEach(() => {
    mock.reset()
    localStorage.clear()
    jest.clearAllMocks()
  })

  afterAll(() => {
    mock.restore()
  })

  describe('setToken', () => {
    it('should set axios default header from localStorage', async () => {
      const mockToken = 'test-token-123'
      ;(localStorage.getItem as jest.Mock).mockReturnValue(mockToken)
      
      await setToken()
      
      expect(axios.defaults.headers.common['x-access-token']).toBe(mockToken)
      expect(localStorage.getItem).toHaveBeenCalledWith('x-access-token')
    })
  })

  describe('logOut', () => {
    it('should clear localStorage', async () => {
      await logOut()
      
      expect(localStorage.clear).toHaveBeenCalled()
    })
  })

  describe('logUserIn', () => {
    it('should successfully log in user', async () => {
      const mockResponse = { token: 'abc123', user: { id: 1, email: 'test@example.com' } }
      mock.onPost('/admin/login').reply(200, mockResponse)
      
      const result = await logUserIn('test@example.com', 'password123')
      
      expect(result).toEqual(mockResponse)
    })

    it('should handle login error', async () => {
      mock.onPost('/admin/login').reply(401, { message: 'Invalid credentials' })
      
      const result = await logUserIn('test@example.com', 'wrongpassword')
      
      expect(result).toBeDefined()
    })
  })

  describe('signUpUser', () => {
    it('should successfully sign up user', async () => {
      const mockResponse = { token: 'xyz789', user: { id: 2, email: 'newuser@example.com' } }
      mock.onPost('/admin/signup').reply(200, mockResponse)
      
      const result = await signUpUser('newuser@example.com', 'password123')
      
      expect(result).toEqual(mockResponse)
    })

    it('should handle signup error', async () => {
      mock.onPost('/admin/signup').reply(400, { message: 'User already exists' })
      
      const result = await signUpUser('existing@example.com', 'password123')
      
      expect(result).toBeDefined()
    })
  })

  describe('metrics', () => {
    it('should fetch metrics successfully', async () => {
      const mockMetrics = { totalEmployees: 100, activeProjects: 25 }
      ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
      mock.onGet('/metrics').reply(200, mockMetrics)
      
      const result = await metrics()
      
      expect(result).toEqual(mockMetrics)
    })

    it('should handle metrics error', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
      mock.onGet('/metrics').reply(500, { message: 'Server error' })
      
      const result = await metrics()
      
      expect(result).toBeDefined()
    })
  })

  describe('Employee Management', () => {
    describe('getEmployees', () => {
      it('should fetch all employees', async () => {
        const mockEmployees = [
          { id: 1, name: 'John Doe', position: 'Developer' },
          { id: 2, name: 'Jane Smith', position: 'Designer' }
        ]
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onGet('/employee/all').reply(200, mockEmployees)
        
        const result = await getEmployees()
        
        expect(result).toEqual(mockEmployees)
      })

      it('should handle error when fetching employees', async () => {
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onGet('/employee/all').reply(500)
        
        const result = await getEmployees()
        
        expect(result).toBeDefined()
      })
    })

    describe('getEmployee', () => {
      it('should fetch a single employee', async () => {
        const mockEmployee = { id: 1, name: 'John Doe', position: 'Developer' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onGet('/employee/1').reply(200, mockEmployee)
        
        const result = await getEmployee('1')
        
        expect(result).toEqual(mockEmployee)
      })
    })

    describe('createEmployee', () => {
      it('should create a new employee', async () => {
        const employeeData = { name: 'New Employee', position: 'Manager' }
        const mockResponse = { id: 3, ...employeeData }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPost('/employee/create').reply(200, mockResponse)
        
        const result = await createEmployee(employeeData)
        
        expect(result).toEqual(mockResponse)
      })
    })

    describe('updateEmployee', () => {
      it('should update an employee', async () => {
        const employeeData = { name: 'Updated Name', position: 'Senior Developer' }
        const mockResponse = { id: 1, ...employeeData }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPatch('/employee/update/1').reply(200, mockResponse)
        
        const result = await updateEmployee(1, employeeData)
        
        expect(result).toEqual(mockResponse)
      })
    })

    describe('deleteEmployee', () => {
      it('should delete an employee', async () => {
        const mockResponse = { message: 'Employee deleted successfully' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onDelete('/employee/1').reply(200, mockResponse)
        
        const result = await deleteEmployee('1')
        
        expect(result).toEqual(mockResponse)
      })
    })
  })

  describe('CV Files Management', () => {
    describe('getCVFiles', () => {
      it('should fetch all CV files', async () => {
        const mockCVFiles = [
          { id: 1, filename: 'cv1.pdf' },
          { id: 2, filename: 'cv2.pdf' }
        ]
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPost('/employee/getCvs').reply(200, mockCVFiles)
        
        const result = await getCVFiles()
        
        expect(result).toEqual(mockCVFiles)
      })
    })

    describe('uploadCVFile', () => {
      it('should upload a CV file', async () => {
        const formData = new FormData()
        formData.append('file', new Blob(['test']), 'test.pdf')
        const mockResponse = { id: 1, filename: 'test.pdf' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPost('/cv-files/upload').reply(200, mockResponse)
        
        const result = await uploadCVFile(formData)
        
        expect(result).toEqual(mockResponse)
      })
    })

    describe('deleteCVFile', () => {
      it('should delete a CV file', async () => {
        const mockResponse = { message: 'CV file deleted' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onDelete('/cv-files/1').reply(200, mockResponse)
        
        const result = await deleteCVFile('1')
        
        expect(result).toEqual(mockResponse)
      })
    })
  })

  describe('CSV Management', () => {
    describe('uploadCSV', () => {
      it('should upload a CSV file', async () => {
        const formData = new FormData()
        formData.append('file', new Blob(['test']), 'test.csv')
        const mockResponse = { message: 'CSV uploaded successfully' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPost('/employee/csv').reply(200, mockResponse)
        
        const result = await uploadCSV(formData)
        
        expect(result).toEqual(mockResponse)
      })
    })

    describe('deleteCSV', () => {
      it('should delete CSV data', async () => {
        const formData = new FormData()
        const mockResponse = { message: 'CSV data deleted' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPost('/employee/delete/csv').reply(200, mockResponse)
        
        const result = await deleteCSV(formData)
        
        expect(result).toEqual(mockResponse)
      })
    })

    describe('updateCSV', () => {
      it('should update CSV data', async () => {
        const formData = new FormData()
        const mockResponse = { message: 'CSV data updated' }
        ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
        mock.onPatch('/employee/csv').reply(200, mockResponse)
        
        const result = await updateCSV(formData)
        
        expect(result).toEqual(mockResponse)
      })
    })
  })
})

