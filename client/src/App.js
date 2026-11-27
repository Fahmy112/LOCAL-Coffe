/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import {
  Button, Typography, Container, Box, TextField, FormControl, InputLabel,
  Select, MenuItem, Card, CardContent, CardActions, IconButton, Grid, Tabs, Tab
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

import ReportsDashboard from './ReportsDashboard';
import InventoryManagement from './InventoryManagement';
import Receipt from './Receipt';
import logo from './assets/logo.png';
import mockProducts from './data/products.json';

const DEMO_MODE = true;

const LoginScreen = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onLogin(username, password);
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          p: 4,
          borderRadius: 2,
          boxShadow: 3,
          bgcolor: 'background.paper',
        }}
      >
        <img
          src={logo}
          alt="شعار الكاشير"
          style={{
            width: 200,
            height: 70,
            objectFit: 'cover',
            borderRadius: 8,
            marginBottom: 16,
            boxShadow: '0 2px 8px #1976d2'
          }}
        />
        <Typography component="h1" variant="h5" sx={{ mb: 2, fontWeight: 'bold', letterSpacing: 1 }}>
          تسجيل الدخول
        </Typography>
        {DEMO_MODE && (
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
            نسخة تجريبية (Demo): يمكنك الدخول بأي اسم مستخدم وكلمة مرور (مثال: admin / 1234)
          </Typography>
        )}
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="username"
            label="اسم المستخدم"
            name="username"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="كلمة المرور"
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            sx={{ mt: 1, mb: 2 }}
          >
            دخول
          </Button>
        </form>
      </Box>
    </Container>
  );
};

const RegisterUserScreen = ({ onRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('cashier');

  const handleSubmit = (e) => {
    e.preventDefault();
    onRegister(username, password, role);
    setUsername('');
    setPassword('');
    setRole('cashier');
  };

  return (
    <Box sx={{ mt: 2, p: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: 'background.paper' }}>
      <Typography variant="h6" gutterBottom>تسجيل مستخدم جديد</Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          margin="normal"
          required
          fullWidth
          label="اسم المستخدم"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          margin="normal"
          required
          fullWidth
          label="كلمة المرور"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 2 }}
        />
        <FormControl fullWidth margin="normal" sx={{ mb: 3 }}>
          <InputLabel id="role-label">الدور</InputLabel>
          <Select
            labelId="role-label"
            id="role"
            value={role}
            label="الدور"
            onChange={(e) => setRole(e.target.value)}
          >
            <MenuItem value="cashier">كاشير</MenuItem>
            <MenuItem value="manager">مدير</MenuItem>
            <MenuItem value="admin">مسؤول</MenuItem>
          </Select>
        </FormControl>
        <Button
          type="submit"
          variant="contained"
          color="secondary"
          fullWidth
        >
          تسجيل
        </Button>
      </form>
    </Box>
  );
};

function App() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const staticCategories = ['وجبات خفيفة'];

  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showLogin, setShowLogin] = useState(true);
  const [showReports, setShowReports] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const API_BASE_URL = process.env.NODE_ENV === 'production'
    ? '/api'
    : 'http://localhost:5000/api';

  const applyProductsData = useCallback((data) => {
    const safeData = Array.isArray(data) ? data : [];
    setProducts(safeData);
    const uniqueCategories = Array.from(new Set([
      ...staticCategories,
      ...safeData.map(p => p.category).filter(Boolean)
    ]));
    setCategories(['all', ...uniqueCategories]);
  }, []);

  const fetchProducts = useCallback((token) => {
    if (DEMO_MODE) {
      applyProductsData(mockProducts);
      return;
    }

    if (!token) return;

    fetch(`${API_BASE_URL}/products`, {
      headers: { 'x-auth-token': token }
    })
      .then(response => {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
          setUser(null);
          setShowLogin(true);
          alert('جلسة المستخدم انتهت أو ليس لديك صلاحية. يرجى تسجيل الدخول مرة أخرى.');
          return null;
        }
        return response.json();
      })
      .then(data => {
        if (data) applyProductsData(data);
      })
      .catch(error => console.error('Error fetching products:', error));
  }, [API_BASE_URL, applyProductsData]);

  useEffect(() => {
    if (DEMO_MODE) {
      const savedUser = localStorage.getItem('demo_user');
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setIsAuthenticated(true);
          setUser(parsedUser);
          setShowLogin(false);
          fetchProducts('demo-token');
        } catch {
          localStorage.removeItem('demo_user');
        }
      }
      return;
    }

    const token = localStorage.getItem('token');
    if (token) {
      fetch(`${API_BASE_URL}/auth/user`, {
        headers: { 'x-auth-token': token }
      })
        .then(response => {
          if (response.ok) return response.json();
          localStorage.removeItem('token');
          throw new Error('Invalid token');
        })
        .then(userData => {
          setIsAuthenticated(true);
          setUser(userData);
          setShowLogin(false);
          fetchProducts(token);
        })
        .catch(error => {
          console.error('Authentication check failed:', error);
          setIsAuthenticated(false);
          setUser(null);
          setShowLogin(true);
        });
    }
  }, []);

  useEffect(() => {
    const newTotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    setTotal(newTotal);
  }, [cart]);

  useEffect(() => {
    const byCategory = selectedCategory === 'all'
      ? products
      : products.filter(product => product.category === selectedCategory);

    const bySearch = searchTerm.trim() === ''
      ? byCategory
      : byCategory.filter(product =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

    setFilteredProducts(bySearch);
  }, [selectedCategory, products, searchTerm]);

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item._id === product._id);
      if (existingItem) {
        return prevCart.map(item =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const increaseQuantity = (id) => {
    setCart(prevCart =>
      prevCart.map(item =>
        item._id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart(prevCart =>
      prevCart
        .map(item =>
          item._id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      alert('السلة فارغة!');
      return;
    }

    if (DEMO_MODE) {
      const demoOrder = {
        _id: `ORD-${Date.now().toString().slice(-6)}`,
        orderDate: new Date().toISOString(),
        orderedBy: { username: user?.username || 'demo_user' },
        status: 'مكتمل',
        items: cart.map((item, idx) => ({
          _id: item._id || `item-${idx}`,
          productId: item._id,
          name: item.name,
          price: Number(item.price),
          quantity: item.quantity
        })),
        totalAmount: total
      };

      setCart([]);
      setTotal(0);
      setLastOrder(demoOrder);
      setShowReceipt(true);
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      alert('يرجى تسجيل الدخول أولاً.');
      return;
    }

    const orderDetails = {
      items: cart.map(item => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount: total
    };

    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(orderDetails),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
        setShowLogin(true);
        alert('جلسة المستخدم انتهت أو ليس لديك صلاحية. يرجى تسجيل الدخول مرة أخرى.');
        return;
      }

      const data = await response.json();

      if (response.ok) {
        alert('تم استلام الطلب بنجاح! رقم الطلب: ' + data._id);
        setCart([]);
        setTotal(0);

        const orderResponse = await fetch(`${API_BASE_URL}/orders/${data._id}`, {
          headers: { 'x-auth-token': token }
        });
        const fullOrderData = await orderResponse.json();
        if (orderResponse.ok) {
          setLastOrder(fullOrderData);
          setShowReceipt(true);
        } else {
          alert('تم استلام الطلب، ولكن فشل جلب تفاصيل الطباعة.');
        }
      } else {
        alert(data.msg || 'حدث خطأ أثناء إرسال الطلب.');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('حدث خطأ أثناء إرسال الطلب.');
    }
  };

  const handleLogin = async (username, password) => {
    if (DEMO_MODE) {
      const cleanName = username.trim() || 'admin';
      const demoUser = {
        username: cleanName,
        role: cleanName.toLowerCase() === 'cashier' ? 'cashier' : 'admin'
      };
      localStorage.setItem('demo_user', JSON.stringify(demoUser));
      setIsAuthenticated(true);
      setUser(demoUser);
      setShowLogin(false);
      fetchProducts('demo-token');
      setShowReports(false);
      setShowInventory(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        setIsAuthenticated(true);
        setUser(data.user);
        setShowLogin(false);
        fetchProducts(data.token);
        setShowReports(false);
        setShowInventory(false);
      } else {
        alert(data.msg || 'فشل تسجيل الدخول.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('حدث خطأ أثناء تسجيل الدخول.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('demo_user');
    setIsAuthenticated(false);
    setUser(null);
    setCart([]);
    setTotal(0);
    setShowLogin(true);
    setShowReports(false);
    setShowInventory(false);
    setShowReceipt(false);
    setLastOrder(null);
    alert('تم تسجيل الخروج بنجاح.');
  };

  const handleRegisterUser = async (username, password, role) => {
    if (DEMO_MODE) {
      alert(`تمت إضافة المستخدم التجريبي (${username}) بصلاحية (${role}) في وضع الديمو.`);
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      alert('يجب أن تكون مديرًا أو مسؤولًا لتسجيل مستخدمين جدد.');
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ username, password, role }),
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.msg || 'تم تسجيل المستخدم بنجاح.');
      } else {
        alert(data.msg || 'فشل تسجيل المستخدم.');
      }
    } catch (error) {
      console.error('Register user error:', error);
      alert('حدث خطأ أثناء تسجيل المستخدم.');
    }
  };

  if (showLogin) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <img
          src={logo}
          alt="شعار الكاشير"
          style={{
            width: 240,
            height: 70,
            objectFit: 'cover',
            borderRadius: 8,
            marginRight: 12,
            verticalAlign: 'middle',
            boxShadow: '0 2px 8px #1976d2'
          }}
        />
        {isAuthenticated && user && (
          <div className="user-info">
            <span>مرحبًا، {user.username} ({user.role})</span>
            {(user.role === 'admin' || user.role === 'manager') && (
              <>
                <button
                  className="header-button"
                  onClick={() => {
                    setShowReports(prev => !prev);
                    setShowInventory(false);
                  }}
                >
                  {showReports ? 'العودة للكاشير' : 'التقارير'}
                </button>
                <button
                  className="header-button"
                  onClick={() => {
                    setShowInventory(prev => !prev);
                    setShowReports(false);
                  }}
                >
                  {showInventory ? 'العودة للكاشير' : 'المخزون'}
                </button>
              </>
            )}
            <button onClick={handleLogout} className="logout-button">تسجيل خروج</button>
          </div>
        )}
      </header>

      {showReports ? (
        <ReportsDashboard token={localStorage.getItem('token')} userRole={user?.role} />
      ) : showInventory ? (
        <InventoryManagement token={localStorage.getItem('token')} userRole={user?.role} />
      ) : (
        <div className="main-layout">
          <div className="products-section">
            <Typography variant="h2" gutterBottom>قائمة الطعام</Typography>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
              <Tabs
                value={selectedCategory}
                onChange={(event, newValue) => setSelectedCategory(newValue)}
                variant="scrollable"
                scrollButtons="auto"
                aria-label="product categories"
              >
                {categories.map((category) => (
                  <Tab
                    key={category}
                    value={category}
                    label={category === 'all' ? 'الكل' : category}
                  />
                ))}
              </Tabs>
            </Box>

            <Box sx={{ mb: 2 }}>
              <TextField
                label="بحث عن منتج"
                variant="outlined"
                fullWidth
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Box>

            <Grid container spacing={3}>
              {filteredProducts.length === 0 ? (
                <Grid item xs={12}>
                  <Typography variant="h6" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
                    لا توجد منتجات في هذه الفئة.
                  </Typography>
                </Grid>
              ) : (
                filteredProducts.map(product => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                    <Card sx={{ p: 1, minHeight: 150 }}>
                      <CardContent sx={{ pb: 1 }}>
                        <Typography gutterBottom variant="h6" component="div">
                          {product.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {product.description || 'لا يوجد وصف لهذا المنتج.'}
                        </Typography>
                        <Typography variant="subtitle1" color="primary" sx={{ mt: 1 }}>
                          {product.price} ريال
                        </Typography>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'flex-end', p: 1 }}>
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<AddIcon />}
                          onClick={() => addToCart(product)}
                          sx={{ borderRadius: 2, fontSize: '0.8rem', px: 2 }}
                        >
                          أضف
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          </div>

          <div className="cart-section">
            <Typography variant="h2" gutterBottom>سلة المشتريات</Typography>
            {cart.length === 0 ? (
              <Typography variant="body1" color="text.secondary">السلة فارغة.</Typography>
            ) : (
              <>
                <ul className="cart-list">
                  {cart.map(item => (
                    <Box
                      component="li"
                      key={item._id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 1,
                        borderBottom: '1px solid #eee',
                        '&:last-child': { borderBottom: 'none' }
                      }}
                    >
                      <Typography variant="body1">
                        {item.name} ({item.price} ريال) x {item.quantity}
                      </Typography>
                      <Box className="cart-item-actions">
                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); decreaseQuantity(item._id); }}>
                          <RemoveIcon />
                        </IconButton>
                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); increaseQuantity(item._id); }}>
                          <AddIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </ul>
                <Box
                  className="cart-summary"
                  sx={{
                    mt: 2,
                    pt: 2,
                    borderTop: '1px solid #ccc',
                    position: 'sticky',
                    bottom: 0,
                    background: '#fff',
                    zIndex: 10,
                    boxShadow: '0 -2px 8px rgba(0,0,0,0.07)'
                  }}
                >
                  <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
                    الإجمالي: {total} ريال
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    size="large"
                    onClick={placeOrder}
                    sx={{
                      mt: 2,
                      fontWeight: 'bold',
                      fontSize: '1.3rem',
                      py: 2,
                      borderRadius: 3,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
                    }}
                  >
                    إرسال الطلب
                  </Button>
                </Box>
              </>
            )}
          </div>
        </div>
      )}

      {(isAuthenticated && user && (user.role === 'admin' || user.role === 'manager') && !showReports && !showInventory) && (
        <Box sx={{ mt: 4, p: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: 'background.paper' }}>
          <Typography variant="h3" gutterBottom>إدارة المستخدمين</Typography>
          <RegisterUserScreen onRegister={handleRegisterUser} />
        </Box>
      )}

      {showReceipt && (
        <Receipt
          orderDetails={lastOrder}
          onClose={() => {
            setShowReceipt(false);
            setLastOrder(null);
          }}
        />
      )}
    </div>
  );
}

export default App;