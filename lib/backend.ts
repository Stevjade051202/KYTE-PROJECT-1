
import { createClient } from '@supabase/supabase-js';
import { Product, SalesData, StockData, AccessLog, UserRole } from '../types';

const SUPABASE_URL = 'https://hnsjzotuuwtdiuyblkhv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhuc2p6b3R1dXd0ZGl1eWJsa2h2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NjIzMDEsImV4cCI6MjA4NTUzODMwMX0.qksWLLN3enm-5NzXrkrZb7vjPFN-8Y3WOI-VfERvhvE';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const SESSION_KEY = 'ec_pos_session';
const USERS_TABLE = 'app_users'; 

class SupabaseBackend {
  async login(username: string, password: string): Promise<any> {
    const { data, error } = await supabase.from(USERS_TABLE).select('*').ilike('username', username).eq('password', password).maybeSingle();
    if (error) throw new Error(`Database Error: ${error.message}`);
    if (!data) throw new Error('Invalid username or password.');
    
    if (['staff', 'intern', 'sales'].includes(data.role) && !data.is_setup_complete) {
      throw new Error('ACCOUNT_PENDING_SETUP');
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    await this.recordLog(data, 'login');
    return data;
  }

  async verifyOtp(email: string, otp: string): Promise<any> {
    const { data, error } = await supabase
      .from(USERS_TABLE)
      .select('*')
      .eq('email', email)
      .eq('otp_code', otp)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error('Invalid OTP or Email.');
    
    if (new Date(data.otp_expiry) < new Date()) {
      throw new Error('OTP has expired. Please contact Admin.');
    }

    return data;
  }

  async finalizeSetup(userId: string, newUsername: string, newPass: string): Promise<void> {
    const { error } = await supabase
      .from(USERS_TABLE)
      .update({ 
        username: newUsername,
        password: newPass, 
        is_setup_complete: true,
        otp_code: null,
        otp_expiry: null 
      })
      .eq('id', userId);

    if (error) throw new Error(error.message);
  }

  async updatePassword(userId: string, newPass: string): Promise<void> {
    const { error } = await supabase
      .from(USERS_TABLE)
      .update({ password: newPass })
      .eq('id', userId);

    if (error) throw new Error(error.message);
  }

  async administrativeUpdateUser(userId: string, updateData: any): Promise<void> {
    const session = await this.getSession();
    if (!session || !['admin', 'super-admin'].includes(session.role)) throw new Error('AUTHORIZATION_REQUIRED');

    // Standard Admin safety checks
    if (session.role === 'admin') {
      const { data: target } = await supabase.from(USERS_TABLE).select('role').eq('id', userId).single();
      if (target?.role === 'super-admin') throw new Error('ADMIN_INSUFFICIENT_CLEARANCE');
      if (updateData.role === 'super-admin') throw new Error('ADMIN_RESTRICTED_ROLE_GRANT');
    }

    const { error } = await supabase
      .from(USERS_TABLE)
      .update(updateData)
      .eq('id', userId);

    if (error) throw new Error(error.message);
    await this.recordLog(session, 'update_user');
  }

  async logout() {
    const session = await this.getSession();
    if (session) await this.recordLog(session, 'logout');
    localStorage.removeItem(SESSION_KEY);
  }

  async getSession() {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }

  private async recordLog(user: any, type: AccessLog['type']) {
    const timestamp = new Date().toISOString();
    try {
      if (type === 'login') {
        await supabase.from(USERS_TABLE).update({ last_login: timestamp }).eq('id', user.id);
      } else if (type === 'logout') {
        await supabase.from(USERS_TABLE).update({ last_logout: timestamp }).eq('id', user.id);
      }
      await supabase.from('access_logs').insert({ user_id: user.id, user_name: user.name, type, timestamp });
    } catch {}
  }

  async signup(userData: any): Promise<any> {
    const session = await this.getSession();
    const nameParts = (userData.name || '').trim().split(/\s+/).filter(Boolean);
    const initials = nameParts.length > 0 ? nameParts.map(n => n[0]).join('').toUpperCase().substring(0, 2) : '??';
    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24);

    const isManagement = userData.role === 'admin' || userData.role === 'super-admin';
    
    const payload = {
      name: userData.name,
      username: userData.username,
      password: userData.password,
      email: userData.email,
      role: userData.role || 'staff',
      initials: initials,
      otp_code: otp,
      otp_expiry: expiry.toISOString(),
      is_setup_complete: isManagement,
      permissions: userData.permissions || { 
        canManageUsers: isManagement, 
        canManageOrders: true, 
        canManageInventory: true,
        canRemoveStaff: isManagement 
      }
    };
    
    const { data, error } = await supabase.from(USERS_TABLE).insert([payload]).select().single();
    if (error) throw new Error(error.message);
    
    if (session) await this.recordLog(session, 'create_user');
    
    return data;
  }

  async deleteUser(targetUserId: string): Promise<void> {
    const session = await this.getSession();
    if (!session) throw new Error('Unauthorized');
    
    const isSuper = session.role === 'super-admin';
    const isAdmin = session.role === 'admin';
    
    if (!isSuper && !isAdmin) throw new Error('UNAUTHORIZED_ACTION');

    const { data: targetUser } = await supabase.from(USERS_TABLE).select('*').eq('id', targetUserId).single();
    if (!targetUser) throw new Error('USER_NOT_FOUND');

    if (targetUser.role === 'super-admin' && !isSuper) throw new Error('CANNOT_TERMINATE_MASTER_NODE');
    if (targetUser.id === session.id) throw new Error('CANNOT_TERMINATE_SELF');

    await supabase.from('terminated_users').insert([{
      original_user_id: targetUser.id,
      name: targetUser.name,
      username: targetUser.username,
      email: targetUser.email,
      role: targetUser.role,
      terminated_by: session.id,
      terminated_by_name: session.name
    }]);
    
    const { error } = await supabase.from(USERS_TABLE).delete().eq('id', targetUserId);
    if (error) throw new Error(error.message);
    
    await this.recordLog(session, 'delete_user');
  }

  async getTerminatedUsers() {
    const { data } = await supabase.from('terminated_users').select('*').order('terminated_at', { ascending: false });
    return data || [];
  }

  async getUsers() {
    const { data } = await supabase.from(USERS_TABLE).select('*').order('name');
    return data || [];
  }

  async getProducts(): Promise<Product[]> {
    const { data } = await supabase.from('products').select('*').order('name');
    return data || [];
  }

  async getCustomers() {
    const { data } = await supabase.from('customers').select('*').order('name');
    return data || [];
  }

  async updateCustomer(customer: any): Promise<any> {
    const { id, ...updateData } = customer;
    const { data, error } = await supabase.from('customers').update(updateData).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async saveProduct(product: Product): Promise<Product> {
    const { id, ...saveData } = product;
    if (id && id.length > 30) {
      const { data, error } = await supabase.from('products').update(saveData).eq('id', id).select().single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase.from('products').insert([saveData]).select().single();
      if (error) throw error;
      return data;
    }
  }

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  }

  async processTransaction(cartItems: { product: Product, quantity: number }[], customerName: string, paymentMethod: string): Promise<void> {
    if (!customerName.trim()) throw new Error('Customer name is required.');

    for (const item of cartItems) {
      if (item.product.id && item.product.id.length > 30) {
        const { data: dbProd } = await supabase.from('products').select('stock, name').eq('id', item.product.id).single();
        if (dbProd && dbProd.stock < item.quantity) {
          throw new Error(`INSUFFICIENT_STOCK: ${dbProd.name} only has ${dbProd.stock} left.`);
        }
      }
    }

    let customerId = null;
    const trimmedName = customerName.trim();
    const { data: existingCust } = await supabase.from('customers').select('id, total_spent, total_spent_cash, total_spent_gcash, total_spent_other, total_orders').ilike('name', trimmedName).maybeSingle();
    
    const totalPrice = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    const paymentUpdate: any = {
      total_spent: Number(existingCust?.total_spent || 0) + totalPrice,
      total_orders: (existingCust?.total_orders || 0) + 1,
      last_purchase_at: new Date().toISOString()
    };

    if (paymentMethod === 'CASH') {
      paymentUpdate.total_spent_cash = Number(existingCust?.total_spent_cash || 0) + totalPrice;
    } else if (paymentMethod === 'GCASH') {
      paymentUpdate.total_spent_gcash = Number(existingCust?.total_spent_gcash || 0) + totalPrice;
    } else {
      paymentUpdate.total_spent_other = Number(existingCust?.total_spent_other || 0) + totalPrice;
    }

    if (existingCust) {
      customerId = existingCust.id;
      const { error: custErr } = await supabase.from('customers').update(paymentUpdate).eq('id', customerId);
      if (custErr) console.error("Customer update error:", custErr);
    } else {
      const { data: newCust, error: newCustErr } = await supabase.from('customers').insert([{
        name: trimmedName,
        total_spent: totalPrice,
        total_spent_cash: paymentMethod === 'CASH' ? totalPrice : 0,
        total_spent_gcash: paymentMethod === 'GCASH' ? totalPrice : 0,
        total_spent_other: paymentMethod === 'OTHER' ? totalPrice : 0,
        total_orders: 1
      }]).select().single();
      if (newCust) customerId = newCust.id;
      if (newCustErr) console.error("New customer error:", newCustErr);
    }

    const session = await this.getSession();
    const summary = cartItems.map(item => `${item.quantity}x ${item.product.name.substring(0, 10)}`).join(', ');
    const displayId = `#${Math.floor(Math.random() * 999)}-${Math.floor(Math.random() * 99999)}`;

    const { data: order, error: orderError } = await supabase.from('orders').insert([{
      display_id: displayId, 
      total_price: totalPrice, 
      salesperson_id: session?.id,
      salesperson_name: session?.name || 'Staff', 
      customer_id: customerId,
      customer_name: trimmedName, 
      items_summary: summary,
      payment_method: paymentMethod
    }]).select().single();

    if (orderError) throw new Error(`Order Error: ${orderError.message}`);

    const lineItems = cartItems.map(item => ({
      order_id: order.id, 
      product_id: item.product.id?.length > 30 ? item.product.id : null,
      product_name: item.product.name, 
      quantity: item.quantity, 
      unit_price: item.product.price, 
      total_price: item.product.price * item.quantity
    }));

    await supabase.from('order_items').insert(lineItems);
    
    await supabase.from('transactions').insert([{
      order_id: order.id, 
      amount: totalPrice, 
      type: 'sale', 
      salesperson_name: session?.name || 'Staff', 
      customer_name: trimmedName, 
      items_summary: summary,
      payment_method: paymentMethod
    }]);
    
    for (const item of cartItems) {
      if (item.product.id?.length > 30) {
        const { data: cur } = await supabase.from('products').select('stock').eq('id', item.product.id).single();
        if (cur) {
          await supabase.from('products').update({ stock: Math.max(0, cur.stock - item.quantity) }).eq('id', item.product.id);
        }
      }
    }
  }

  async getOrders() {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(50);
    return data || [];
  }

  async getTransactions() {
    const { data } = await supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(50);
    return data || [];
  }

  async getAccessLogs() {
    const { data } = await supabase.from('access_logs').select('*').order('timestamp', { ascending: false }).limit(100);
    return data || [];
  }

  async getSystemStats() {
    const { count: usersCount } = await supabase.from(USERS_TABLE).select('*', { count: 'exact', head: true });
    const { count: ordersCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
    const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
    
    const { data: totalRevenueData } = await supabase.from('orders').select('total_price');
    const totalRevenue = totalRevenueData?.reduce((acc, o) => acc + Number(o.total_price), 0) || 0;

    return {
      usersCount: usersCount || 0,
      ordersCount: ordersCount || 0,
      productsCount: productsCount || 0,
      totalRevenue
    };
  }

  async getDetailedAnalytics() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    
    const { data: orders } = await supabase
      .from('orders')
      .select('total_price, created_at')
      .gte('created_at', startOfMonth)
      .order('created_at', { ascending: true });

    const dailyMap: { [key: string]: { revenue: number, count: number } } = {};
    for (let i = 1; i <= now.getDate(); i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), i).toISOString().split('T')[0];
        dailyMap[d] = { revenue: 0, count: 0 };
    }

    orders?.forEach(o => {
      const day = o.created_at.split('T')[0];
      if (dailyMap[day]) {
        dailyMap[day].revenue += Number(o.total_price);
        dailyMap[day].count += 1;
      }
    });

    const trend = Object.keys(dailyMap).sort().map(day => ({
      day,
      revenue: dailyMap[day].revenue,
      sales: dailyMap[day].count,
      avgTicket: dailyMap[day].count > 0 ? dailyMap[day].revenue / dailyMap[day].count : 0
    }));

    return { trend, bestRevDay: "N/A", bestSalesDay: "N/A" };
  }

  async getDashboardStats(): Promise<{ sales: SalesData, stock: StockData }> {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const { data: allOrders } = await supabase.from('orders').select('total_price, created_at').gte('created_at', startOfMonth);
      const ordersList = allOrders || [];
      const { data: products } = await supabase.from('products').select('price, stock');
      const prodList = products || [];

      return {
        sales: { 
          today: ordersList.filter(o => o.created_at.startsWith(now.toISOString().split('T')[0])).reduce((sum, o) => sum + Number(o.total_price), 0), 
          saleCount: ordersList.length, 
          yesterday: 0, 
          thisMonth: ordersList.reduce((sum, o) => sum + Number(o.total_price), 0) 
        },
        stock: { 
          registeredProducts: prodList.length, 
          amountInStock: prodList.reduce((sum, p) => sum + (Number(p.price) * Number(p.stock)), 0), 
          availableItems: prodList.filter(p => Number(p.stock) > 0).length 
        }
      };
    } catch (err) {
      return { sales: { today: 0, saleCount: 0, yesterday: 0, thisMonth: 0 }, stock: { registeredProducts: 0, amountInStock: 0, availableItems: 0 } };
    }
  }
}

export const backend = new SupabaseBackend();
