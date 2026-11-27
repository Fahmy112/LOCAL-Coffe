export const mockIngredients = [
  { _id: 'ing-1', name: 'بن إسبريسو', unit: 'جرام', stock: 2500 },
  { _id: 'ing-2', name: 'حليب طازج', unit: 'مل', stock: 12000 },
  { _id: 'ing-3', name: 'صوص فانيلا', unit: 'مل', stock: 1500 },
  { _id: 'ing-4', name: 'صوص شوكولاتة', unit: 'مل', stock: 1800 },
  { _id: 'ing-5', name: 'ليمون ونعناع', unit: 'حصة', stock: 40 }
];

export const mockOrders = [
  {
    _id: 'ORD-100101',
    orderDate: new Date().toISOString(),
    orderedBy: { username: 'admin' },
    status: 'مكتمل',
    totalAmount: 34,
    items: [
      { _id: 'oi-1', name: 'كابتشينو', price: 16, quantity: 1 },
      { _id: 'oi-2', name: 'لاتيه فانيلا', price: 18, quantity: 1 }
    ]
  },
  {
    _id: 'ORD-100102',
    orderDate: new Date(Date.now() - 86400000).toISOString(),
    orderedBy: { username: 'cashier' },
    status: 'مكتمل',
    totalAmount: 42,
    items: [
      { _id: 'oi-3', name: 'آيس سبانش لاتيه', price: 20, quantity: 1 },
      { _id: 'oi-4', name: 'بان كيك شوكولاتة', price: 22, quantity: 1 }
    ]
  },
  {
    _id: 'ORD-100103',
    orderDate: new Date(Date.now() - 172800000).toISOString(),
    orderedBy: { username: 'admin' },
    status: 'قيد التنفيذ',
    totalAmount: 29,
    items: [
      { _id: 'oi-5', name: 'موهيتو ليمون ونعناع', price: 17, quantity: 1 },
      { _id: 'oi-6', name: 'كرواسون بالزبدة', price: 12, quantity: 1 }
    ]
  }
];