class AuthService {
  constructor() {
    this.baseUrl = 'http://localhost:5000/api/auth';
    this.defaultParams = {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    };
  }

  async register(username, password, fullName, email) {
    try {
      console.log('📝 Attempting registration:', username);
      
      const response = await fetch(`${this.baseUrl}/register`, {
        method: 'POST',
        body: JSON.stringify({ username, password, fullName, email }),
        ...this.defaultParams,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error('❌ Registration failed:', data.message);
        throw new Error(data.message || 'Registration failed');
      }
      
      console.log('✅ Registration successful:', data.user.username);
      return data;
    } catch (error) {
      // Если это ошибка парсинга JSON, то это сетевая ошибка
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        console.error('❌ Network error during registration');
        throw new Error('Network error - check if backend is running');
      }
      console.error('❌ Register error:', error.message);
      throw error;
    }
  }

  async login(usernameOrEmail, password) {
    try {
      console.log('🔐 Attempting login:', usernameOrEmail);
      
      const response = await fetch(`${this.baseUrl}/login`, {
        method: 'POST',
        body: JSON.stringify({ usernameOrEmail, password }),
        ...this.defaultParams,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error('❌ Login failed:', data.message);
        throw new Error(data.message || 'Login failed');
      }
      
      console.log('✅ Login successful:', data.user.username);
      return data;
    } catch (error) {
      console.error('❌ Login error:', error.message);
      throw error;
    }
  }

  async logout() {
    try {
      console.log('🚪 Attempting logout');
      
      const response = await fetch(`${this.baseUrl}/logout`, {
        method: 'POST',
        ...this.defaultParams,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error('❌ Logout failed:', data.message);
        throw new Error(data.message || 'Logout failed');
      }
      
      console.log('✅ Logout successful');
      return data;
    } catch (error) {
      console.error('❌ Logout error:', error.message);
      throw error;
    }
  }

  async refresh() {
    try {
      const response = await fetch(`${this.baseUrl}/refresh`, {
        method: 'POST',
        ...this.defaultParams,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Token refresh failed');
      }
      
      return data;
    } catch (error) {
      console.error('Refresh error:', error);
      throw error;
    }
  }

  async getMe() {
    try {
      const response = await fetch(`${this.baseUrl}/me`, {
        method: 'GET',
        ...this.defaultParams,
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to get user info');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      // Не логируем 401 ошибки как ошибки - это нормально для незалогиненных пользователей
      if (error.message !== 'Access token required') {
        console.error('Get me error:', error);
      }
      throw error;
    }
  }

  async requestPasswordReset(email) {
    try {
      const response = await fetch(`${this.baseUrl}/password-reset`, {
        method: 'POST',
        body: JSON.stringify({ email }),
        ...this.defaultParams,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Password reset request failed');
      }
      
      return data;
    } catch (error) {
      console.error('Password reset request error:', error);
      throw error;
    }
  }

  async resetPassword(token, newPassword) {
    try {
      const response = await fetch(`${this.baseUrl}/password-reset/${token}`, {
        method: 'POST',
        body: JSON.stringify({ newPassword }),
        ...this.defaultParams,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Password reset failed');
      }
      
      return data;
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  }
}

export default new AuthService();
