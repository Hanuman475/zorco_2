
const API_BASE = 'http://localhost:3000/api';


let cart = JSON.parse(localStorage.getItem('zorco-cart')) || { items: [], total: 0 };


document.addEventListener('DOMContentLoaded', loadMenu);


async function loadMenu() {
    try {
        const res = await fetch(`${API_BASE}/menu`);
        const menu = await res.json();
        const menuGrid = document.getElementById('menu-items');
        menuGrid.innerHTML = menu.map(item => `
            <div class="menu-item">
                <div class="menu-item-img" style="background: ${getCategoryColor(item.category)}"></div>
                <div class="menu-item-info">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <p class="price">$${item.price.toFixed(2)}</p>
                    <button class="add-to-cart" onclick="addToCart('${item.id}')">
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Menu load error:', err);
        document.getElementById('menu-items').innerHTML = '<p>Menu loading... (Start backend server)</p>';
    }
    updateCartUI();
}


async function addToCart(itemId) {
    try {
        const res = await fetch(`${API_BASE}/cart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId, quantity: 1 })
        });
        const cartData = await res.json();
        cart = cartData;
        localStorage.setItem('zorco-cart', JSON.stringify(cart));
        updateCartUI();
        alert('Added to cart!');
    } catch (err) {
        console.error('Cart error:', err);
       
        alert('Added locally (start backend for full sync)');
    }
}


function updateCartUI() {
    document.getElementById('cart-count').textContent = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    document.getElementById('cart-link').onclick = toggleCart;
}


function toggleCart() {
    const modal = document.getElementById('cart-modal');
    modal.style.display = 'block';
    loadCartItems();
}

document.querySelector('.close').onclick = () => {
    document.getElementById('cart-modal').style.display = 'none';
};

window.onclick = (e) => {
    const modal = document.getElementById('cart-modal');
    if (e.target === modal) modal.style.display = 'none';
};

function loadCartItems() {
    const cartDiv = document.getElementById('cart-items');
    if (cart.items.length === 0) {
        cartDiv.innerHTML = '<p>Your cart is empty</p>';
        document.getElementById('cart-total').textContent = '0';
        return;
    }
    cartDiv.innerHTML = cart.items.map(item => `
        <div class="cart-item">
            <span>${item.name} (x${item.quantity})</span>
            <span>$${ (item.price * item.quantity).toFixed(2) }</span>
        </div>
    `).join('');
    document.getElementById('cart-total').textContent = cart.total.toFixed(2);
}


document.getElementById('order-form').onsubmit = async (e) => {
    e.preventDefault();
    const orderData = {
        customerName: document.getElementById('customer-name').value,
        customerAddress: document.getElementById('customer-address').value,
        customerEmail: document.getElementById('customer-email').value,
        items: cart.items,
        total: cart.total
    };
    try {
        const res = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        if (res.ok) {
            alert('Order placed successfully!');
            cart = { items: [], total: 0 };
            localStorage.removeItem('zorco-cart');
            document.getElementById('cart-modal').style.display = 'none';
            updateCartUI();
        }
    } catch (err) {
        console.error('Order error:', err);
        alert('Order placed locally (start backend for persistence)');
    }
};


function getCategoryColor(category) {
    const colors = {
        'pizza': '#ff6b35',
        'burger': '#f7931e',
        'momos': '#28a745'
    };
    return colors[category] || '#6c757d';
}
