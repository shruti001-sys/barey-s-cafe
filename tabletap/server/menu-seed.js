// Default menu used on first run (and after "Reset all data").
const item = (id, name, desc, price, cat, emoji, img = '') => ({
  id, name, desc, price, cat, emoji, img, on: true, stock: null,
});

module.exports = () => [
  // Coffee & Espresso
  item('espresso', 'Espresso', 'Rich, bold single shot', 120, 'Coffee & Espresso', '☕', '/images/menu/espresso.jpg'),
  item('americano', 'Americano', 'Espresso with hot water', 140, 'Coffee & Espresso', '☕', '/images/menu/americano.jpg'),
  item('cappuccino', 'Cappuccino', 'Espresso, steamed milk, thick foam', 170, 'Coffee & Espresso', '🥛', '/images/menu/cappuccino.jpg'),
  item('latte', 'Latte', 'Smooth espresso with steamed milk', 180, 'Coffee & Espresso', '☕', '/images/menu/latte.jpg'),
  item('mocha', 'Mocha', 'Chocolate, espresso, steamed milk', 200, 'Coffee & Espresso', '🍫', '/images/menu/mocha.jpg'),
  item('cold-brew', 'Cold Brew', 'Slow-steeped, naturally sweet', 190, 'Coffee & Espresso', '🧊', '/images/menu/cold-brew.jpg'),
  item('iced-latte', 'Iced Latte', 'Chilled espresso with milk', 190, 'Coffee & Espresso', '🧋', '/images/menu/iced-latte.jpg'),

  // Tea & Other Drinks
  item('masala-chai', 'Masala Chai', 'Spiced Indian tea', 80, 'Tea & Other Drinks', '🍵', '/images/menu/masala-chai.jpg'),
  item('green-tea', 'Green Tea', 'Light and refreshing', 110, 'Tea & Other Drinks', '🍃', '/images/menu/green-tea.jpg'),
  item('lemon-ginger-tea', 'Lemon Ginger Tea', 'Zesty and soothing', 120, 'Tea & Other Drinks', '🍋', '/images/menu/lemon-ginger-tea.jpg'),
  item('hot-chocolate', 'Hot Chocolate', 'Creamy cocoa', 180, 'Tea & Other Drinks', '🍫', '/images/menu/hot-chocolate.jpg'),
  item('fresh-lime-soda', 'Fresh Lime Soda', 'Sweet or salted', 100, 'Tea & Other Drinks', '🥤', '/images/menu/fresh-lime-soda.jpg'),
  item('iced-tea', 'Iced Tea', 'Lemon or peach', 140, 'Tea & Other Drinks', '🍑', '/images/menu/iced-tea.jpg'),

  // Bakery & Snacks
  item('croissant', 'Croissant', 'Classic buttery pastry', 140, 'Bakery & Snacks', '🥐', '/images/menu/croissant.jpg'),
  item('chocolate-muffin', 'Chocolate Muffin', 'Soft and rich', 120, 'Bakery & Snacks', '🧁', '/images/menu/chocolate-muffin.jpg'),
  item('banana-bread', 'Banana Bread', 'House-baked', 130, 'Bakery & Snacks', '🍞', '/images/menu/banana-bread.jpg'),
  item('veg-puff', 'Veg Puff', 'Flaky pastry with spiced filling', 70, 'Bakery & Snacks', '🥟', '/images/menu/veg-puff.jpg'),
  item('garlic-bread', 'Garlic Bread', 'Toasted with herbs', 150, 'Bakery & Snacks', '🥖', '/images/menu/garlic-bread.jpg'),

  // Sandwiches & Light Meals
  item('veg-grilled-sandwich', 'Veg Grilled Sandwich', 'Cheese, veggies, herbs', 160, 'Sandwiches & Light Meals', '🥪', '/images/menu/veg-grilled-sandwich.jpg'),
  item('paneer-tikka-sandwich', 'Paneer Tikka Sandwich', 'Spiced paneer, mint chutney', 190, 'Sandwiches & Light Meals', '🧀', '/images/menu/paneer-tikka-sandwich.jpg'),
  item('chicken-club-sandwich', 'Chicken Club Sandwich', 'Chicken, lettuce, mayo', 220, 'Sandwiches & Light Meals', '🥪', '/images/menu/chicken-club-sandwich.jpg'),
  item('pasta-alfredo', 'Pasta Alfredo', 'Creamy white sauce', 240, 'Sandwiches & Light Meals', '🍝', '/images/menu/pasta-alfredo.jpg'),
  item('pasta-arrabbiata', 'Pasta Arrabbiata', 'Spicy tomato sauce', 230, 'Sandwiches & Light Meals', '🍅', '/images/menu/pasta-arrabbiata.jpg'),

  // Desserts
  item('cheesecake', 'Cheesecake', 'Classic or blueberry', 220, 'Desserts', '🍰', '/images/menu/cheesecake.jpg'),
  item('chocolate-brownie', 'Chocolate Brownie', 'Warm, fudgy', 150, 'Desserts', '🟫', '/images/menu/chocolate-brownie.jpg'),
  item('tiramisu-cup', 'Tiramisu Cup', 'Coffee-soaked layers', 210, 'Desserts', '🍮', '/images/menu/tiramisu-cup.jpg'),
  item('ice-cream-scoop', 'Ice Cream Scoop', 'Vanilla, chocolate, strawberry', 90, 'Desserts', '🍨', '/images/menu/ice-cream-scoop.jpg'),
];
