// ===== Sistem Kad Kahwin CikguKB - Admin Dashboard =====

// State
let currentOrderId = null;

// Initialize Admin Dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadOrders();
});

// Load statistics
function loadStats() {
    const orders = getOrders();

    document.getElementById('totalOrders').textContent = orders.length;
    document.getElementById('newOrders').textContent = orders.filter(o => o.status === 'Baru').length;
    document.getElementById('inProgress').textContent = orders.filter(o =>
        o.status === 'Confirmed' || o.status === 'Dalam Proses'
    ).length;
    document.getElementById('completed').textContent = orders.filter(o =>
        o.status === 'Siap' || o.status === 'Dihantar'
    ).length;
}

// Get orders from localStorage
function getOrders() {
    const stored = localStorage.getItem('kadKahwin_orders');
    return stored ? JSON.parse(stored) : [];
}

// Save orders to localStorage
function saveOrders(orders) {
    localStorage.setItem('kadKahwin_orders', JSON.stringify(orders));
}

// Load orders table
function loadOrders(filter = 'all') {
    const orders = getOrders();
    const container = document.getElementById('ordersTableContent');

    // Filter orders
    const filteredOrders = filter === 'all'
        ? orders
        : orders.filter(o => o.status === filter);

    // Sort by date (newest first)
    filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (filteredOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                <h3>Tiada Tempahan</h3>
                <p>Belum ada tempahan ${filter !== 'all' ? `dengan status "${filter}"` : ''} buat masa ini.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID Tempahan</th>
                    <th>Pengantin</th>
                    <th>Tema</th>
                    <th>Kuantiti</th>
                    <th>Tarikh Majlis</th>
                    <th>Status</th>
                    <th>Tindakan</th>
                </tr>
            </thead>
            <tbody>
                ${filteredOrders.map(order => `
                    <tr>
                        <td><strong>${order.id}</strong></td>
                        <td>
                            <div>${order.namaPengantinLelaki}</div>
                            <div style="color: var(--text-light); font-size: 0.85rem;">& ${order.namaPengantinPerempuan}</div>
                        </td>
                        <td>${order.tema?.name || '-'}</td>
                        <td>${order.kuantitiKad} keping</td>
                        <td>${formatDate(order.tarikhMajlis)}</td>
                        <td><span class="status-badge status-${getStatusClass(order.status)}">${order.status}</span></td>
                        <td>
                            <button class="action-btn view" onclick="viewOrder('${order.id}')">Lihat</button>
                            <button class="action-btn delete" onclick="confirmDelete('${order.id}')">Padam</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Get status class for styling
function getStatusClass(status) {
    const statusMap = {
        'Baru': 'baru',
        'Confirmed': 'confirmed',
        'Dalam Proses': 'dalam-proses',
        'Siap': 'siap',
        'Dihantar': 'dihantar'
    };
    return statusMap[status] || 'baru';
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '-';
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('ms-MY', options);
}

// Format full date
function formatFullDate(dateString) {
    if (!dateString) return '-';
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('ms-MY', options);
}

// Filter orders by status
function filterOrders() {
    const filter = document.getElementById('statusFilter').value;
    loadOrders(filter);
}

// View order details
function viewOrder(orderId) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        alert('Tempahan tidak dijumpai!');
        return;
    }

    currentOrderId = orderId;

    const content = document.getElementById('orderDetailContent');
    content.innerHTML = `
        <div class="detail-section">
            <h4>📌 Maklumat Tempahan</h4>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">ID Tempahan</span>
                    <span class="detail-value">${order.id}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Tarikh Tempahan</span>
                    <span class="detail-value">${formatFullDate(order.createdAt)}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>👫 Maklumat Pengantin</h4>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Pengantin Lelaki</span>
                    <span class="detail-value">${order.namaPengantinLelaki}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Pengantin Perempuan</span>
                    <span class="detail-value">${order.namaPengantinPerempuan}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">No. Telefon</span>
                    <span class="detail-value">${order.telefon}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Email</span>
                    <span class="detail-value">${order.email}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>🎊 Detail Majlis</h4>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Tema Kad</span>
                    <span class="detail-value">${order.tema?.emoji || ''} ${order.tema?.name || '-'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Kuantiti</span>
                    <span class="detail-value">${order.kuantitiKad} keping</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Tarikh Majlis</span>
                    <span class="detail-value">${formatFullDate(order.tarikhMajlis)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Masa Majlis</span>
                    <span class="detail-value">${order.masaMajlis}</span>
                </div>
                <div class="detail-item" style="grid-column: span 2">
                    <span class="detail-label">Tempat Majlis</span>
                    <span class="detail-value">${order.tempatMajlis}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>📦 Alamat Penghantaran</h4>
            <div class="detail-grid">
                <div class="detail-item" style="grid-column: span 2">
                    <span class="detail-label">Alamat</span>
                    <span class="detail-value">${order.alamatPenghantaran}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Poskod</span>
                    <span class="detail-value">${order.poskod}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Negeri</span>
                    <span class="detail-value">${order.negeri}</span>
                </div>
                ${order.catatanTambahan ? `
                <div class="detail-item" style="grid-column: span 2">
                    <span class="detail-label">Catatan Tambahan</span>
                    <span class="detail-value">${order.catatanTambahan}</span>
                </div>
                ` : ''}
            </div>
        </div>
        
        ${order.gambar ? `
        <div class="detail-section">
            <h4>📷 Gambar Pengantin</h4>
            <img src="${order.gambar}" alt="Gambar Pengantin" style="max-width: 200px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
        </div>
        ` : ''}
        
        <div class="status-update-form">
            <label>Status:</label>
            <select id="statusSelect">
                <option value="Baru" ${order.status === 'Baru' ? 'selected' : ''}>Baru</option>
                <option value="Confirmed" ${order.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="Dalam Proses" ${order.status === 'Dalam Proses' ? 'selected' : ''}>Dalam Proses</option>
                <option value="Siap" ${order.status === 'Siap' ? 'selected' : ''}>Siap</option>
                <option value="Dihantar" ${order.status === 'Dihantar' ? 'selected' : ''}>Dihantar</option>
            </select>
            <button class="btn btn-primary" onclick="updateStatus()">Kemaskini</button>
        </div>
        
        <div class="modal-actions">
            <a href="https://wa.me/${order.telefon.replace(/^0/, '60')}" target="_blank" class="btn btn-primary" style="background: #25D366;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Hubungi WhatsApp
            </a>
            <button class="btn btn-secondary" onclick="closeOrderModal()">Tutup</button>
        </div>
    `;

    document.getElementById('orderDetailModal').classList.add('active');
}

// Update order status
function updateStatus() {
    const newStatus = document.getElementById('statusSelect').value;
    const orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id === currentOrderId);

    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        orders[orderIndex].updatedAt = new Date().toISOString();
        saveOrders(orders);

        // Refresh UI
        loadStats();
        loadOrders(document.getElementById('statusFilter').value);

        alert('Status berjaya dikemaskini!');
        closeOrderModal();
    }
}

// Close order detail modal
function closeOrderModal() {
    document.getElementById('orderDetailModal').classList.remove('active');
    currentOrderId = null;
}

// Confirm delete
function confirmDelete(orderId) {
    currentOrderId = orderId;
    document.getElementById('deleteModal').classList.add('active');

    // Set up confirm button
    document.getElementById('confirmDeleteBtn').onclick = () => {
        deleteOrder(orderId);
    };
}

// Delete order
function deleteOrder(orderId) {
    const orders = getOrders();
    const filteredOrders = orders.filter(o => o.id !== orderId);
    saveOrders(filteredOrders);

    // Refresh UI
    loadStats();
    loadOrders(document.getElementById('statusFilter').value);

    closeDeleteModal();
    alert('Tempahan berjaya dipadam!');
}

// Close delete modal
function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    currentOrderId = null;
}

// Close modals on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
        currentOrderId = null;
    }
});
