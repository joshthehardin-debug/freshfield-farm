/* Freshfield Farm — Cart State Manager
   Persists to localStorage as 'ff_cart'
   Exposes window.Cart for all screen files */

(function (global) {
  var KEY = 'ff_cart';

  var Cart = {
    get: function () {
      try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
      catch (e) { return []; }
    },

    save: function (items) {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    },

    add: function (product) {
      var items = this.get();
      var existing = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === product.id) { existing = items[i]; break; }
      }
      if (existing) {
        existing.qty += (product.qty || 1);
      } else {
        items.push({
          id:     product.id,
          name:   product.name,
          price:  product.price,
          unit:   product.unit || 'each',
          source: product.source || '',
          emoji:  product.emoji || '🛒',
          bg:     product.bg || '#e8f0eb',
          qty:    product.qty || 1
        });
      }
      this.save(items);
      this.updateBadges();
      return items;
    },

    updateQty: function (id, qty) {
      var items = this.get().map(function (item) {
        return item.id === id ? Object.assign({}, item, { qty: qty }) : item;
      }).filter(function (item) { return item.qty > 0; });
      this.save(items);
      this.updateBadges();
      return items;
    },

    remove: function (id) {
      var items = this.get().filter(function (item) { return item.id !== id; });
      this.save(items);
      this.updateBadges();
      return items;
    },

    count: function () {
      return this.get().reduce(function (s, i) { return s + i.qty; }, 0);
    },

    subtotal: function () {
      return this.get().reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    },

    updateBadges: function () {
      var count = this.count();
      var badges = document.querySelectorAll('.cart-badge');
      badges.forEach(function (b) {
        b.textContent = count;
        if (count > 0) { b.classList.add('visible'); }
        else            { b.classList.remove('visible'); }
      });
    },

    /* Seed the cart with sample items for pages that need a non-empty cart */
    seed: function () {
      if (this.count() === 0) {
        this.add({ id: 'p001', name: 'Heirloom Tomatoes',  price: 3.49, unit: '/lb',  source: 'Hernandez Family Farm', emoji: '🍅', bg: 'linear-gradient(135deg,#ffe0d0,#ffb8a0)', qty: 2 });
        this.add({ id: 'p002', name: 'Florida Sweet Corn',  price: 0.79, unit: '/ear', source: 'Sunshine Ridge Farm',    emoji: '🌽', bg: 'linear-gradient(135deg,#fff3c0,#ffe080)', qty: 4 });
        this.add({ id: 'm001', name: 'Grass-fed Ground Beef', price: 8.99, unit: '/lb', source: 'Tidewater Ranch',       emoji: '🥩', bg: 'linear-gradient(135deg,#ffd0c0,#e8957a)', qty: 1 });
      }
    }
  };

  /* Auto-update badges on every page load */
  document.addEventListener('DOMContentLoaded', function () {
    Cart.updateBadges();
  });

  global.Cart = Cart;
})(window);
