// ===== Sistem Kad Kahwin CikguKB - Main Application =====

// Default Themes Data
const defaultThemes = [
    {
        id: 1,
        name: 'Moden Minimalis',
        description: 'Design bersih dan kontemporari dengan sentuhan moden',
        emoji: '✨',
        price: 'RM 1.50/keping',
        color: '#b76e79'
    },
    {
        id: 2,
        name: 'Tradisional Melayu',
        description: 'Motif songket dan batik yang klasik',
        emoji: '🌺',
        price: 'RM 1.80/keping',
        color: '#c9a86c'
    },
    {
        id: 3,
        name: 'Floral Garden',
        description: 'Hiasan bunga-bunga indah yang romantik',
        emoji: '🌸',
        price: 'RM 1.60/keping',
        color: '#d4a5ab'
    },
    {
        id: 4,
        name: 'Rustic Vintage',
        description: 'Gaya vintaj dengan elemen kayu dan burlap',
        emoji: '🍂',
        price: 'RM 1.70/keping',
        color: '#8b7355'
    },
    {
        id: 5,
        name: 'Elegant Gold',
        description: 'Kemewahan emas dengan sentuhan mewah',
        emoji: '👑',
        price: 'RM 2.00/keping',
        color: '#d4af37'
    }
];

// State
let currentStep = 1;
let selectedTheme = null;
let uploadedImage = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initThemes();
    initForm();
    initImageUpload();
});

// Initialize Themes
function initThemes() {
    const themes = getThemesFromStorage();
    renderThemes(themes);
}

// Get themes from localStorage or use defaults
function getThemesFromStorage() {
    const stored = localStorage.getItem('kadKahwin_themes');
    if (stored) {
        return JSON.parse(stored);
    }
    localStorage.setItem('kadKahwin_themes', JSON.stringify(defaultThemes));
    return defaultThemes;
}

// Render theme cards
function renderThemes(themes) {
    const grid = document.getElementById('temaGrid');
    if (!grid) return;
    
    grid.innerHTML = themes.map(theme => `
        <div class="tema-card" data-id="${theme.id}" onclick="selectTheme(${theme.id})">
            <div class="tema-image" style="background: linear-gradient(135deg, ${theme.color} 0%, ${adjustColor(theme.color, 30)} 100%)">
                <span>${theme.emoji}</span>
            </div>
            <div class="tema-content">
                <h3 class="tema-name">${theme.name}</h3>
                <p class="tema-desc">${theme.description}</p>
                <p class="tema-price">${theme.price}</p>
                <button class="select-btn">
                    <span>Pilih Tema</span>
                </button>
            </div>
        </div>
    `).join('');
}

// Helper function to adjust color brightness
function adjustColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (
        0x1000000 +
        (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
}

// Select theme
function selectTheme(themeId) {
    const themes = getThemesFromStorage();
    selectedTheme = themes.find(t => t.id === themeId);
    
    // Update UI
    document.querySelectorAll('.tema-card').forEach(card => {
        card.classList.remove('selected');
        if (parseInt(card.dataset.id) === themeId) {
            card.classList.add('selected');
            card.querySelector('.select-btn span').textContent = '✓ Dipilih';
        } else {
            card.querySelector('.select-btn span').textContent = 'Pilih Tema';
        }
    });
    
    // Update selected theme display
    const display = document.getElementById('selectedThemeName');
    if (display) {
        display.textContent = selectedTheme.name;
    }
    
    // Scroll to booking form
    setTimeout(() => {
        document.getElementById('tempahan').scrollIntoView({ behavior: 'smooth' });
    }, 300);
}

// Initialize form navigation
function initForm() {
    const form = document.getElementById('bookingForm');
    if (!form) return;
    
    form.addEventListener('submit', handleSubmit);
    
    // Set minimum date for tarikh majlis (today + 14 days)
    const tarikhInput = document.getElementById('tarikhMajlis');
    if (tarikhInput) {
        const minDate = new Date();
        minDate.setDate(minDate.getDate() + 14);
        tarikhInput.min = minDate.toISOString().split('T')[0];
    }
}

// Navigate to next step
function nextStep() {
    if (!validateCurrentStep()) return;
    
    if (currentStep < 4) {
        updateStep(currentStep + 1);
    }
}

// Navigate to previous step
function prevStep() {
    if (currentStep > 1) {
        updateStep(currentStep - 1);
    }
}

// Update step UI
function updateStep(step) {
    currentStep = step;
    
    // Update progress bar
    document.querySelectorAll('.progress-step').forEach((el, index) => {
        el.classList.remove('active', 'completed');
        if (index + 1 < step) {
            el.classList.add('completed');
        } else if (index + 1 === step) {
            el.classList.add('active');
        }
    });
    
    // Update form steps
    document.querySelectorAll('.form-step').forEach((el, index) => {
        el.classList.remove('active');
        if (index + 1 === step) {
            el.classList.add('active');
        }
    });
    
    // If on review step, populate review
    if (step === 4) {
        populateReview();
    }
    
    // Scroll to form
    document.querySelector('.booking-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Validate current step
function validateCurrentStep() {
    const currentFormStep = document.querySelector(`.form-step[data-step="${currentStep}"]`);
    const inputs = currentFormStep.querySelectorAll('input[required], select[required], textarea[required]');
    
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.style.borderColor = '#e74c3c';
            input.addEventListener('input', function() {
                this.style.borderColor = '';
            }, { once: true });
        }
    });
    
    // Check if theme is selected on step 1
    if (currentStep === 1 && !selectedTheme) {
        alert('Sila pilih tema kad kahwin terlebih dahulu!');
        document.getElementById('katalog').scrollIntoView({ behavior: 'smooth' });
        return false;
    }
    
    if (!isValid) {
        alert('Sila lengkapkan semua maklumat yang diperlukan.');
    }
    
    return isValid;
}

// Initialize image upload
function initImageUpload() {
    const fileInput = document.getElementById('gambarPengantin');
    if (!fileInput) return;
    
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                alert('Saiz fail terlalu besar. Maksimum 5MB.');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadedImage = e.target.result;
                document.getElementById('imagePreview').innerHTML = `
                    <img src="${uploadedImage}" alt="Preview">
                `;
            };
            reader.readAsDataURL(file);
        }
    });
}

// Populate review section
function populateReview() {
    const reviewCard = document.getElementById('reviewCard');
    if (!reviewCard) return;
    
    const formData = getFormData();
    
    reviewCard.innerHTML = `
        <div class="review-section">
            <h4>👫 Maklumat Pengantin</h4>
            <div class="review-grid">
                <div class="review-item">
                    <span class="review-label">Pengantin Lelaki</span>
                    <span class="review-value">${formData.namaPengantinLelaki}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Pengantin Perempuan</span>
                    <span class="review-value">${formData.namaPengantinPerempuan}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">No. Telefon</span>
                    <span class="review-value">${formData.telefon}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Email</span>
                    <span class="review-value">${formData.email}</span>
                </div>
            </div>
        </div>
        
        <div class="review-section">
            <h4>🎊 Detail Majlis</h4>
            <div class="review-grid">
                <div class="review-item">
                    <span class="review-label">Tema Kad</span>
                    <span class="review-value">${selectedTheme?.name || '-'}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Kuantiti</span>
                    <span class="review-value">${formData.kuantitiKad} keping</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Tarikh Majlis</span>
                    <span class="review-value">${formatDate(formData.tarikhMajlis)}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Masa Majlis</span>
                    <span class="review-value">${formData.masaMajlis}</span>
                </div>
                <div class="review-item" style="grid-column: span 2">
                    <span class="review-label">Tempat Majlis</span>
                    <span class="review-value">${formData.tempatMajlis}</span>
                </div>
            </div>
        </div>
        
        <div class="review-section">
            <h4>📦 Alamat Penghantaran</h4>
            <div class="review-grid">
                <div class="review-item" style="grid-column: span 2">
                    <span class="review-label">Alamat</span>
                    <span class="review-value">${formData.alamatPenghantaran}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Poskod</span>
                    <span class="review-value">${formData.poskod}</span>
                </div>
                <div class="review-item">
                    <span class="review-label">Negeri</span>
                    <span class="review-value">${formData.negeri}</span>
                </div>
                ${formData.catatanTambahan ? `
                <div class="review-item" style="grid-column: span 2">
                    <span class="review-label">Catatan</span>
                    <span class="review-value">${formData.catatanTambahan}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Get form data
function getFormData() {
    return {
        namaPengantinLelaki: document.getElementById('namaPengantinLelaki')?.value || '',
        namaPengantinPerempuan: document.getElementById('namaPengantinPerempuan')?.value || '',
        telefon: document.getElementById('telefon')?.value || '',
        email: document.getElementById('email')?.value || '',
        tarikhMajlis: document.getElementById('tarikhMajlis')?.value || '',
        masaMajlis: document.getElementById('masaMajlis')?.value || '',
        tempatMajlis: document.getElementById('tempatMajlis')?.value || '',
        kuantitiKad: document.getElementById('kuantitiKad')?.value || '',
        alamatPenghantaran: document.getElementById('alamatPenghantaran')?.value || '',
        poskod: document.getElementById('poskod')?.value || '',
        negeri: document.getElementById('negeri')?.value || '',
        catatanTambahan: document.getElementById('catatanTambahan')?.value || ''
    };
}

// Format date to Malay format
function formatDate(dateString) {
    if (!dateString) return '-';
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ms-MY', options);
}

// Handle form submission
function handleSubmit(e) {
    e.preventDefault();
    
    const formData = getFormData();
    
    // Create order object
    const order = {
        id: generateOrderId(),
        ...formData,
        tema: selectedTheme,
        gambar: uploadedImage,
        status: 'Baru',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Save to localStorage
    saveOrder(order);
    
    // Show success modal
    document.getElementById('successModal').classList.add('active');
    
    // Reset form
    resetForm();
}

// Generate unique order ID
function generateOrderId() {
    const prefix = 'KK';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}${timestamp}${random}`;
}

// Save order to localStorage
function saveOrder(order) {
    const orders = getOrders();
    orders.push(order);
    localStorage.setItem('kadKahwin_orders', JSON.stringify(orders));
}

// Get all orders from localStorage
function getOrders() {
    const stored = localStorage.getItem('kadKahwin_orders');
    return stored ? JSON.parse(stored) : [];
}

// Reset form
function resetForm() {
    document.getElementById('bookingForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
    uploadedImage = null;
    selectedTheme = null;
    currentStep = 1;
    
    // Reset theme selection
    document.querySelectorAll('.tema-card').forEach(card => {
        card.classList.remove('selected');
        card.querySelector('.select-btn span').textContent = 'Pilih Tema';
    });
    
    document.getElementById('selectedThemeName').textContent = 'Belum dipilih';
    
    // Reset step UI
    updateStep(1);
}

// Close modal
function closeModal() {
    document.getElementById('successModal').classList.remove('active');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    const modal = document.getElementById('successModal');
    if (e.target === modal) {
        closeModal();
    }
});
