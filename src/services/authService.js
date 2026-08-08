// Firebase Auth'a geçişte bu dosyanın içi değişecek, dışarıdan kullanım aynı kalacak

const MOCK_USERS = [
  { id: 1, email: 'admin@anvebakis.com', password: 'admin123', ad: 'Yönetici', role: 'admin' },
  { id: 2, email: 'test@test.com',       password: 'test123',  ad: 'Test Kullanıcı', role: 'user' },
];

export const authService = {
  login({ email, password }) {
    const user = MOCK_USERS.find(u => u.email === email && u.password === password);
    if (!user) throw new Error('E-posta veya şifre hatalı.');
    const token = `mock_token_${user.id}_${Date.now()}`;
    const userData = { id: user.id, email: user.email, ad: user.ad, role: user.role };
    localStorage.setItem('userToken', token);
    localStorage.setItem('userData', JSON.stringify(userData));
    if (user.role === 'admin') localStorage.setItem('isAdmin', 'true');
    else localStorage.removeItem('isAdmin');
    return userData;
  },

  register({ email, password, ad }) {
    const exists = MOCK_USERS.find(u => u.email === email);
    if (exists) throw new Error('Bu e-posta zaten kayıtlı.');
    const newUser = { id: Date.now(), email, password, ad, role: 'user' };
    MOCK_USERS.push(newUser);
    return this.login({ email, password });
  },

  logout() {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isAdmin');
  },

  getCurrentUser() {
    const data = localStorage.getItem('userData');
    return data ? JSON.parse(data) : null;
  },

  isLoggedIn() {
    return !!localStorage.getItem('userToken');
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return this.isLoggedIn() && (localStorage.getItem('isAdmin') === 'true' || user?.role === 'admin');
  },
};
