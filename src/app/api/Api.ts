import axios from 'axios';

axios.defaults.baseURL = process.env.NEXT_PUBLIC_API_URL;

export async function setToken() {
    axios.defaults.headers.common["x-access-token"] = localStorage.getItem("x-access-token");
}

export async function logOut() {
    localStorage.clear();
}

export async function logUserIn(email: string, password: string) {
    try {
        const response = await axios.post('/admin/login', {
            email: email,
            password: password
        });
        
        return response.data
    } catch (error) {
        return error
    }
}

export async function signUpUser(email: string, password: string) {
    try {
        const response = await axios.post('/admin/signup', {
            email: email,
            password: password
        });
        
        return response.data
    } catch (error) {
        return error
    }
}

export async function metrics() {
    await setToken()
    try {
        const response = await axios.get('/metrics');
        
        return response.data
    } catch (error) {
        return error
    }
}

// Employee Management API functions
export async function getEmployees() {
    await setToken()
    try {
        const response = await axios.get('/employee/all');
        return response.data
    } catch (error) {
        return error
    }
}

export async function getEmployee(id: string) {
    await setToken()
    try {
        const response = await axios.get(`/employee/${id}`);
        return response.data
    } catch (error) {
        return error
    }
}

export async function createEmployee(employeeData: Record<string, unknown>) {
    await setToken()
    try {
        const response = await axios.post('/employee/create', employeeData);
        return response.data
    } catch (error) {
        return error
    }
}

export async function updateEmployee(id: number, employeeData: Record<string, unknown>) {
    await setToken()
    try {
        const response = await axios.patch(`/employee/update/${id}`, employeeData);
        return response.data
    } catch (error) {
        return error
    }
}

export async function deleteEmployee(id: string) {
    await setToken()
    try {
        const response = await axios.delete(`/employee/${id}`);
        return response.data
    } catch (error) {
        return error
    }
}

// CV Files API functions
export async function getCVFiles() {
    await setToken()
    try {
        const response = await axios.post('/employee/getCvs');
        return response.data
    } catch (error) {
        return error
    }
}

export async function uploadCVFile(formData: FormData) {
    await setToken()
    try {
        const response = await axios.post('/cv-files/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data
    } catch (error) {
        return error
    }
}

export async function deleteCVFile(id: string) {
    await setToken()
    try {
        const response = await axios.delete(`/cv-files/${id}`);
        return response.data
    } catch (error) {
        return error
    }
}

// CSV Upload API functions
export async function uploadCSV(formData: FormData) {
    await setToken()
    try {
        const response = await axios.post('/employee/csv', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data
    } catch (error) {
        return error
    }
}

export async function deleteCSV(formData: FormData) {
    await setToken()
    try {
        const response = await axios.post('/employee/delete/csv', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data
    } catch (error) {
        return error
    }
}

export async function updateCSV(formData: FormData) {
    await setToken()
    try {
        const response = await axios.patch('/employee/csv', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data
    } catch (error) {
        return error
    }
}