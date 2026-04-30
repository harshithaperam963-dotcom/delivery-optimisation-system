/* ============================================================
   Delivery Slot Optimization System — script.js
   Java Backend Logic Mirrored in JS for Browser Execution
   ============================================================ */

"use strict";

// ── Constants ─────────────────────────────────────────────
const SLOTS = ["9 AM - 11 AM","11 AM - 1 PM","2 PM - 4 PM","4 PM - 6 PM"];
const SLOT_CAPACITY = 5;

// ── State (mimics Java ArrayList + Collections) ───────────
let orders = [];
let sortState = { col: null, dir: 'asc' };
let editOrderId = null;
let activityLog = [];
let idCounter = 1000;

// ── Seed Data ─────────────────────────────────────────────
const seedOrders = [
  { name:"Alice Johnson",   address:"12 Banjara Hills, Hyderabad",   mobile:"9876543210", dist:4.2, priority:"High",   slot:"9 AM - 11 AM", date:"2025-07-20" },
  { name:"Ravi Kumar",      address:"45 Jubilee Hills, Hyderabad",   mobile:"9123456780", dist:2.8, priority:"Medium", slot:"11 AM - 1 PM", date:"2025-07-20" },
  { name:"Priya Sharma",    address:"78 Madhapur, Hyderabad",        mobile:"9988776655", dist:6.5, priority:"Low",    slot:"2 PM - 4 PM",  date:"2025-07-20" },
  { name:"Arun Mehta",      address:"33 Gachibowli, Hyderabad",      mobile:"9871234560", dist:1.5, priority:"High",   slot:"9 AM - 11 AM", date:"2025-07-20" },
  { name:"Sneha Reddy",     address:"22 Kondapur, Hyderabad",        mobile:"9765432100", dist:3.3, priority:"Medium", slot:"4 PM - 6 PM",  date:"2025-07-21" },
  { name:"Vikram Patel",    address:"88 Hitech City, Hyderabad",     mobile:"9654321078", dist:5.1, priority:"High",   slot:"11 AM - 1 PM", date:"2025-07-21" },
  { name:"Meera Nair",      address:"56 Kukatpally, Hyderabad",      mobile:"9543210987", dist:7.4, priority:"Low",    slot:"4 PM - 6 PM",  date:"2025-07-21" },
];

// ── Java-style Order Object Constructor ───────────────────
function createOrder(name, address, mobile, dist, priority, preferredSlot, deliveryDate) {
  return {
    orderId:      "ORD-" + (++idCounter),
    customerName: name,
    address,
    mobile,
    distanceKm:   parseFloat(dist),
    priority,
    preferredSlot,
    deliveryDate,
    assignedSlot: "Unassigned",
    status:       "Pending",
    getPriorityScore() {
      return { High: 3, Medium: 2, Low: 1 }[this.priority] || 0;
    }
  };
}

// ── Java SlotOptimizer (Greedy Algorithm) ─────────────────
const SlotOptimizer = {
  slotUsage: {},

  resetSlots() {
    SLOTS.forEach(s => this.slotUsage[s] = 0);
  },

  assignBestSlot(preferred) {
    if (preferred && this.slotUsage[preferred] < SLOT_CAPACITY) {
      return preferred;
    }
    for (const slot of SLOTS) {
      if (this.slotUsage[slot] < SLOT_CAPACITY) return slot;
    }
    return null;
  },

  // Greedy: High priority → shortest distance → assign best slot
  optimizeSlots(orderList) {
    this.resetSlots();
    const sorted = [...orderList].sort((a, b) => {
      const pd = b.getPriorityScore() - a.getPriorityScore();
      if (pd !== 0) return pd;
      return a.distanceKm - b.distanceKm;
    });

    sorted.forEach(order => {
      const assigned = this.assignBestSlot(order.preferredSlot);
      if (assigned) {
        order.assignedSlot = assigned;
        order.status = "Assigned";
        this.slotUsage[assigned]++;
      } else {
        order.assignedSlot = "No Slot";
        order.status = "Pending";
      }
    });
    return sorted;
  },

  getUtilization() {
    const result = {};
    SLOTS.forEach(s => {
      result[s] = ((this.slotUsage[s] || 0) / SLOT_CAPACITY) * 100;
    });
    return result;
  }
};

// ── Navigation ────────────────────────────────────────────
function navigate(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('page-' + pageId)?.classList.add('active');
  document.querySelector(`.nav-link[data-page="${pageId}"]`)?.classList.add('active');
  document.getElementById('topbar-title').textContent = {
    home:     '🏠 Dashboard',
    orders:   '➕ Add Order',
    view:     '📋 View Orders',
    optimize: '⚡ Optimize Slots',
    reports:  '📊 Reports'
  }[pageId] || 'Dashboard';
  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').style.display = 'none';

  if (pageId === 'home') renderHome();
  if (pageId === 'view') renderOrdersTable(orders);
  if (pageId === 'optimize') renderOptimize();
  if (pageId === 'reports') renderReports();
  if (window.lucide) lucide.createIcons();
}

// ── Home Dashboard ────────────────────────────────────────
function renderHome() {
  const total   = orders.length;
  const pending = orders.filter(o => o.status === 'Pending').length;
  const assigned = orders.filter(o => o.status === 'Assigned').length;
  const high    = orders.filter(o => o.priority === 'High').length;

  setEl('home-total',   total);
  setEl('home-pending', pending);
  setEl('home-assigned', assigned);
  setEl('home-high',    high);

  // Recent activity feed
  const feed = document.getElementById('activity-feed');
  if (feed) {
    const recent = [...orders].reverse().slice(0, 6);
    feed.innerHTML = recent.length ? recent.map(o => `
      <div class="activity-item">
        <div class="activity-dot" style="background:${o.priority==='High'?'#ef4444':o.priority==='Medium'?'#f59e0b':'#10b981'}"></div>
        <div class="activity-text"><strong>${o.orderId}</strong> — ${o.customerName} · ${o.preferredSlot}</div>
        <div class="activity-time">${o.status}</div>
      </div>
    `).join('') : '<p class="text-muted" style="padding:16px 0">No orders yet.</p>';
  }
  if (window.lucide) lucide.createIcons();
}

// ── Add Order Form ────────────────────────────────────────
function handleAddOrder(e) {
  e.preventDefault();
  const f = document.getElementById('order-form');
  const vals = {
    name:  getVal('f-name'),
    address: getVal('f-address'),
    mobile: getVal('f-mobile'),
    dist:  getVal('f-dist'),
    priority: getVal('f-priority'),
    slot:  getVal('f-slot'),
    date:  getVal('f-date')
  };

  if (!vals.name||!vals.address||!vals.mobile||!vals.dist||!vals.priority||!vals.slot||!vals.date) {
    showToast('Please fill in all fields.', 'error'); return;
  }
  if (!/^\d{10}$/.test(vals.mobile)) {
    showToast('Enter valid 10-digit mobile number.', 'error'); return;
  }
  if (parseFloat(vals.dist) <= 0) {
    showToast('Distance must be positive.', 'error'); return;
  }

  if (editOrderId) {
    // Edit existing
    const idx = orders.findIndex(o => o.orderId === editOrderId);
    if (idx >= 0) {
      orders[idx].customerName = vals.name;
      orders[idx].address      = vals.address;
      orders[idx].mobile       = vals.mobile;
      orders[idx].distanceKm   = parseFloat(vals.dist);
      orders[idx].priority     = vals.priority;
      orders[idx].preferredSlot = vals.slot;
      orders[idx].deliveryDate = vals.date;
      orders[idx].assignedSlot = 'Unassigned';
      orders[idx].status       = 'Pending';
    }
    editOrderId = null;
    document.getElementById('add-order-title').textContent = 'Add New Order';
    document.getElementById('submit-btn').textContent = '➕ Add Order';
    showToast('Order updated successfully!', 'success');
    logActivity(`Updated order for ${vals.name}`);
  } else {
    const order = createOrder(vals.name, vals.address, vals.mobile, vals.dist, vals.priority, vals.slot, vals.date);
    orders.push(order);
    showToast(`Order ${order.orderId} added successfully!`, 'success');
    logActivity(`New order ${order.orderId} added for ${vals.name}`);
  }

  f.reset();
  updateNavBadge();
}

function resetForm() {
  document.getElementById('order-form').reset();
  editOrderId = null;
  document.getElementById('add-order-title').textContent = 'Add New Order';
  document.getElementById('submit-btn').textContent = '➕ Add Order';
}

// ── Orders Table ──────────────────────────────────────────
function renderOrdersTable(list) {
  const tbody = document.getElementById('orders-tbody');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="empty-icon">📦</div><p>No orders found. Add your first order!</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(o => `
    <tr>
      <td><strong>${o.orderId}</strong></td>
      <td>${o.customerName}</td>
      <td style="max-width:160px;font-size:12px">${o.address}</td>
      <td>${o.distanceKm} km</td>
      <td><span class="badge badge-${o.priority.toLowerCase()}">${o.priority}</span></td>
      <td>${o.preferredSlot}</td>
      <td>${o.assignedSlot === 'Unassigned' ? '<span style="color:var(--gray-400);font-size:12px">—</span>' : o.assignedSlot}</td>
      <td><span class="badge badge-${o.status.toLowerCase()}">${o.status}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn btn-outline btn-sm" onclick="editOrder('${o.orderId}')">✏️</button>
          <button class="btn btn-danger btn-sm" onclick="deleteOrder('${o.orderId}')">🗑️</button>
          ${o.status==='Assigned'?`<button class="btn btn-sm" style="background:#d1fae5;color:#059669" onclick="markDelivered('${o.orderId}')">✅</button>`:''}
        </div>
      </td>
    </tr>
  `).join('');
}

function searchOrders() {
  const q = document.getElementById('search-input').value.toLowerCase();
  const filtered = orders.filter(o =>
    o.orderId.toLowerCase().includes(q) ||
    o.customerName.toLowerCase().includes(q) ||
    o.address.toLowerCase().includes(q) ||
    o.mobile.includes(q) ||
    o.priority.toLowerCase().includes(q) ||
    o.status.toLowerCase().includes(q)
  );
  renderOrdersTable(filtered);
}

function sortTable(col) {
  if (sortState.col === col) {
    sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc';
  } else {
    sortState.col = col; sortState.dir = 'asc';
  }
  document.querySelectorAll('thead th').forEach(th => {
    th.classList.remove('sort-asc','sort-desc');
    if (th.dataset.col === col) th.classList.add('sort-' + sortState.dir);
  });
  const sorted = [...orders].sort((a,b) => {
    let va = a[col] ?? '', vb = b[col] ?? '';
    if (typeof va === 'number') return sortState.dir === 'asc' ? va - vb : vb - va;
    return sortState.dir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
  });
  renderOrdersTable(sorted);
}

function editOrder(id) {
  const o = orders.find(x => x.orderId === id);
  if (!o) return;
  editOrderId = id;
  setVal('f-name', o.customerName);
  setVal('f-address', o.address);
  setVal('f-mobile', o.mobile);
  setVal('f-dist', o.distanceKm);
  setVal('f-priority', o.priority);
  setVal('f-slot', o.preferredSlot);
  setVal('f-date', o.deliveryDate);
  document.getElementById('add-order-title').textContent = 'Edit Order — ' + id;
  document.getElementById('submit-btn').textContent = '💾 Save Changes';
  navigate('orders');
  window.scrollTo({top:0, behavior:'smooth'});
  showToast(`Editing ${id}`, 'info');
}

function deleteOrder(id) {
  if (!confirm(`Delete order ${id}? This action cannot be undone.`)) return;
  const name = orders.find(o => o.orderId === id)?.customerName;
  orders = orders.filter(o => o.orderId !== id);
  renderOrdersTable(orders);
  updateNavBadge();
  showToast(`Order ${id} deleted.`, 'info');
  logActivity(`Deleted order ${id} (${name})`);
}

function markDelivered(id) {
  const o = orders.find(x => x.orderId === id);
  if (o) { o.status = 'Delivered'; renderOrdersTable(orders); showToast(`${id} marked as Delivered!`, 'success'); logActivity(`${id} delivered to ${o.customerName}`); }
}

// ── Optimize Slots (Greedy Algorithm) ────────────────────
function runOptimization() {
  if (!orders.length) { showToast('Add some orders first!', 'error'); return; }
  showLoading('Running Greedy Optimization...', 'Sorting by priority & distance...');

  setTimeout(() => {
    const optimized = SlotOptimizer.optimizeSlots(orders);
    orders = optimized;
    hideLoading();
    renderOptimize();
    updateNavBadge();
    showToast('Slots optimized successfully!', 'success');
    logActivity('Slot optimization completed');
  }, 1400);
}

function renderOptimize() {
  const grid = document.getElementById('optimize-grid');
  const util = SlotOptimizer.getUtilization();

  grid.innerHTML = SLOTS.map(slot => {
    const slotOrders = orders.filter(o => o.assignedSlot === slot);
    const usage = SlotOptimizer.slotUsage[slot] || 0;
    const pct = Math.min((usage / SLOT_CAPACITY) * 100, 100);
    return `
      <div class="slot-card">
        <div class="slot-card-header">
          <span class="slot-time-badge">${slot}</span>
          <span class="text-muted" style="font-size:12px">${usage}/${SLOT_CAPACITY} orders</span>
        </div>
        <div class="slot-bar-bg" style="margin-bottom:12px">
          <div class="slot-bar-fill ${pct>79?'high':''}" style="width:${pct}%"></div>
        </div>
        <div class="slot-orders-list">
          ${slotOrders.length ? slotOrders.map(o => `
            <div class="slot-order-item">
              <div>
                <strong>${o.orderId}</strong>
                <span style="color:var(--text-muted);font-size:11.5px"> · ${o.customerName}</span>
              </div>
              <span class="badge badge-${o.priority.toLowerCase()}">${o.priority}</span>
            </div>
          `).join('') : '<div class="slot-empty-msg">No orders assigned</div>'}
        </div>
      </div>
    `;
  }).join('');
  if (window.lucide) lucide.createIcons();
}

// ── Reports ───────────────────────────────────────────────
function renderReports() {
  const total    = orders.length;
  const pending  = orders.filter(o => o.status === 'Pending').length;
  const assigned = orders.filter(o => o.status === 'Assigned').length;
  const delivered= orders.filter(o => o.status === 'Delivered').length;
  const high     = orders.filter(o => o.priority === 'High').length;
  const medium   = orders.filter(o => o.priority === 'Medium').length;
  const low      = orders.filter(o => o.priority === 'Low').length;

  setEl('r-total', total);
  setEl('r-pending', pending);
  setEl('r-delivered', delivered);
  setEl('r-high', high);

  // Slot utilization bars
  const util = SlotOptimizer.getUtilization();
  const slotBars = document.getElementById('slot-bars');
  slotBars.innerHTML = SLOTS.map(s => {
    const pct = Math.round(util[s] || 0);
    const cnt = SlotOptimizer.slotUsage[s] || 0;
    return `
      <div class="slot-row">
        <div class="slot-header">
          <span>${s}</span>
          <span class="slot-meta">${cnt}/${SLOT_CAPACITY} · <strong>${pct}%</strong></span>
        </div>
        <div class="slot-bar-bg">
          <div class="slot-bar-fill ${pct>79?'high':''}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  // Donut chart (SVG)
  renderDonut(total, pending, assigned, delivered);

  // Priority bars
  const priBars = document.getElementById('priority-bars');
  const priData = [['High','#ef4444',high],['Medium','#f59e0b',medium],['Low','#10b981',low]];
  priBars.innerHTML = priData.map(([label,color,cnt]) => {
    const pct = total ? Math.round((cnt/total)*100) : 0;
    return `
      <div class="slot-row">
        <div class="slot-header">
          <span>${label} Priority</span>
          <span class="slot-meta">${cnt} orders · <strong>${pct}%</strong></span>
        </div>
        <div class="slot-bar-bg">
          <div class="slot-bar-fill" style="width:${pct}%;background:${color}"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderDonut(total, pending, assigned, delivered) {
  const el = document.getElementById('donut-svg');
  if (!el || !total) { if(el) el.innerHTML = ''; return; }
  const segments = [
    { val: pending,   color: '#f59e0b', label: 'Pending' },
    { val: assigned,  color: '#3b82f6', label: 'Assigned' },
    { val: delivered, color: '#10b981', label: 'Delivered' },
  ].filter(s => s.val > 0);

  const R = 60, CX = 70, CY = 70, SW = 22;
  const circ = 2 * Math.PI * R;
  let offset = 0;
  const circles = segments.map(s => {
    const pct = s.val / total;
    const dash = pct * circ;
    const c = `<circle cx="${CX}" cy="${CY}" r="${R}"
      fill="none" stroke="${s.color}" stroke-width="${SW}"
      stroke-dasharray="${dash} ${circ - dash}"
      stroke-dashoffset="${-offset}"
      transform="rotate(-90 ${CX} ${CY})"
      style="transition:stroke-dasharray 1s ease"/>`;
    offset += dash;
    return c;
  });

  el.innerHTML = `
    <svg width="140" height="140" viewBox="0 0 140 140" style="display:block">
      <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--border)" stroke-width="${SW}"/>
      ${circles.join('')}
    </svg>
  `;

  // Legend
  const legend = document.getElementById('donut-legend');
  legend.innerHTML = segments.map(s => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${s.color}"></div>
      <span>${s.label}: <strong>${s.val}</strong></span>
    </div>
  `).join('');

  document.getElementById('donut-center-val').textContent = total;
}

// ── Export Report ─────────────────────────────────────────
function exportReport() {
  const rows = [
    ['Order ID','Customer','Address','Distance(km)','Priority','Preferred Slot','Assigned Slot','Status','Date'],
    ...orders.map(o => [o.orderId,o.customerName,o.address,o.distanceKm,o.priority,o.preferredSlot,o.assignedSlot,o.status,o.deliveryDate])
  ];
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `delivery_report_${Date.now()}.csv`;
  a.click(); URL.revokeObjectURL(url);
  showToast('Report exported as CSV!', 'success');
}

// ── Dark Mode ─────────────────────────────────────────────
function toggleDark() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = isDark ? '' : 'dark';
  document.getElementById('dark-label').textContent = isDark ? 'Dark Mode' : 'Light Mode';
  const icon = document.getElementById('dark-icon');
  if (icon) icon.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
  if (window.lucide) lucide.createIcons();
}

// ── Toast Notifications ───────────────────────────────────
function showToast(msg, type = 'info') {
  const icons = { success:'✅', error:'❌', info:'ℹ️' };
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-msg">${msg}</span>
    <span class="toast-close" onclick="this.parentElement.remove()">×</span>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ── Loading ───────────────────────────────────────────────
function showLoading(title, sub) {
  const overlay = document.getElementById('loading-overlay');
  document.getElementById('loading-title').textContent = title || 'Processing...';
  document.getElementById('loading-sub').textContent   = sub   || '';
  overlay.style.display = 'flex';
}
function hideLoading() {
  document.getElementById('loading-overlay').style.display = 'none';
}

// ── Activity ──────────────────────────────────────────────
function logActivity(msg) {
  activityLog.unshift({ msg, time: new Date().toLocaleTimeString() });
}

// ── Helpers ───────────────────────────────────────────────
function setEl(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function getVal(id)     { return document.getElementById(id)?.value?.trim() || ''; }
function setVal(id, v)  { const el = document.getElementById(id); if (el) el.value = v; }

function updateNavBadge() {
  const badge = document.getElementById('orders-badge');
  if (badge) badge.textContent = orders.length;
}

// ── Initialize ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Load saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.documentElement.dataset.theme = 'dark';
    const lbl = document.getElementById('dark-label');
    if (lbl) lbl.textContent = '☀️ Light Mode';
  }

  // Seed orders
  seedOrders.forEach(s => {
    const o = createOrder(s.name, s.address, s.mobile, s.dist, s.priority, s.slot, s.date);
    orders.push(o);
  });

  // Run initial optimization
  SlotOptimizer.optimizeSlots(orders);

  updateNavBadge();
  navigate('home');

  // Nav click handlers
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      navigate(link.dataset.page);
    });
  });

  // Form submit
  document.getElementById('order-form').addEventListener('submit', handleAddOrder);

  // Search
  document.getElementById('search-input')?.addEventListener('input', searchOrders);

  // Sort headers
  document.querySelectorAll('thead th[data-col]').forEach(th => {
    th.addEventListener('click', () => sortTable(th.dataset.col));
  });

  // Mobile hamburger
  document.getElementById('hamburger')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-overlay').style.display = 'block';
  });
  document.getElementById('sidebar-overlay')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').style.display = 'none';
  });
});
