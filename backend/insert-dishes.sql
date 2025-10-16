-- Insert dishes for all restaurants (200+ dishes total)

USE food_delivery_analytics;

-- Insert dishes for restaurants 1-10 (Pizza Palace, Burger Barn, etc.)
INSERT INTO dishes (restaurant_id, name, description, price, category, popularity_score) VALUES
-- Pizza Palace (restaurant_id: 1)
(1, 'Margherita Pizza', 'Classic tomato and mozzarella pizza', 12.99, 'Pizza', 95),
(1, 'Pepperoni Pizza', 'Pizza with pepperoni and cheese', 14.99, 'Pizza', 88),
(1, 'Quattro Stagioni', 'Four seasons pizza with seasonal toppings', 16.99, 'Pizza', 75),
(1, 'Caesar Salad', 'Fresh romaine lettuce with caesar dressing', 8.99, 'Salad', 72),
(1, 'Garlic Bread', 'Crispy bread with garlic butter', 5.99, 'Appetizer', 68),

-- Burger Barn (restaurant_id: 2)
(2, 'Classic Burger', 'Beef patty with lettuce, tomato, and onion', 9.99, 'Burger', 92),
(2, 'Chicken Burger', 'Grilled chicken breast with mayo', 10.99, 'Burger', 85),
(2, 'Bacon Cheeseburger', 'Beef patty with bacon and cheese', 12.99, 'Burger', 90),
(2, 'French Fries', 'Crispy golden fries', 4.99, 'Sides', 78),
(2, 'Onion Rings', 'Crispy battered onion rings', 5.99, 'Sides', 65),

-- Sushi Zen (restaurant_id: 3)
(3, 'California Roll', 'Crab, avocado, and cucumber roll', 8.99, 'Sushi', 90),
(3, 'Salmon Nigiri', 'Fresh salmon over rice', 6.99, 'Sushi', 87),
(3, 'Dragon Roll', 'Eel and cucumber with avocado', 12.99, 'Sushi', 82),
(3, 'Miso Soup', 'Traditional Japanese soup', 3.99, 'Soup', 65),
(3, 'Edamame', 'Steamed soybeans with salt', 4.99, 'Appetizer', 70),

-- Taco Fiesta (restaurant_id: 4)
(4, 'Beef Tacos', 'Three soft tacos with seasoned beef', 7.99, 'Tacos', 88),
(4, 'Chicken Burrito', 'Large burrito with chicken and rice', 9.99, 'Burritos', 82),
(4, 'Quesadilla', 'Grilled tortilla with cheese', 6.99, 'Mexican', 75),
(4, 'Guacamole', 'Fresh avocado dip', 4.99, 'Appetizer', 68),
(4, 'Churros', 'Sweet fried dough with cinnamon', 3.99, 'Dessert', 72),

-- Curry House (restaurant_id: 5)
(5, 'Chicken Curry', 'Spicy chicken curry with rice', 11.99, 'Curry', 85),
(5, 'Vegetable Biryani', 'Fragrant rice with mixed vegetables', 9.99, 'Rice', 78),
(5, 'Butter Chicken', 'Creamy tomato-based chicken curry', 12.99, 'Curry', 90),
(5, 'Naan Bread', 'Soft leavened bread', 2.99, 'Bread', 80),
(5, 'Samosas', 'Fried pastries with spiced filling', 4.99, 'Appetizer', 75),

-- Noodle Express (restaurant_id: 6)
(6, 'Beef Noodles', 'Tender beef with egg noodles', 10.99, 'Noodles', 85),
(6, 'Chicken Lo Mein', 'Stir-fried noodles with chicken', 9.99, 'Noodles', 80),
(6, 'Vegetable Chow Mein', 'Crispy noodles with vegetables', 8.99, 'Noodles', 75),
(6, 'Spring Rolls', 'Crispy vegetable rolls', 5.99, 'Appetizer', 70),
(6, 'Sweet and Sour Chicken', 'Battered chicken in sweet sauce', 11.99, 'Main Course', 78),

-- Steakhouse Prime (restaurant_id: 7)
(7, 'Ribeye Steak', '12oz premium ribeye steak', 28.99, 'Steak', 95),
(7, 'Filet Mignon', '8oz tender filet mignon', 32.99, 'Steak', 92),
(7, 'New York Strip', '10oz New York strip steak', 26.99, 'Steak', 88),
(7, 'Loaded Baked Potato', 'Baked potato with toppings', 6.99, 'Sides', 75),
(7, 'Caesar Salad', 'Classic caesar with croutons', 8.99, 'Salad', 70),

-- Mediterranean Breeze (restaurant_id: 8)
(8, 'Greek Salad', 'Fresh vegetables with feta cheese', 9.99, 'Salad', 85),
(8, 'Hummus Plate', 'Chickpea dip with pita bread', 7.99, 'Appetizer', 80),
(8, 'Lamb Gyro', 'Seasoned lamb in pita bread', 11.99, 'Gyro', 88),
(8, 'Falafel Wrap', 'Fried chickpea balls in wrap', 8.99, 'Wrap', 75),
(8, 'Baklava', 'Sweet pastry with nuts', 4.99, 'Dessert', 70),

-- BBQ Smokehouse (restaurant_id: 9)
(9, 'BBQ Ribs', 'Slow-cooked pork ribs', 18.99, 'BBQ', 92),
(9, 'Pulled Pork Sandwich', 'Shredded pork with BBQ sauce', 12.99, 'Sandwich', 85),
(9, 'Brisket', 'Smoked beef brisket', 16.99, 'BBQ', 88),
(9, 'Mac and Cheese', 'Creamy macaroni and cheese', 6.99, 'Sides', 75),
(9, 'Coleslaw', 'Fresh cabbage salad', 3.99, 'Sides', 65),

-- Thai Garden (restaurant_id: 10)
(10, 'Pad Thai', 'Stir-fried rice noodles', 10.99, 'Noodles', 90),
(10, 'Green Curry', 'Spicy coconut curry', 11.99, 'Curry', 85),
(10, 'Tom Yum Soup', 'Spicy and sour soup', 7.99, 'Soup', 80),
(10, 'Spring Rolls', 'Fresh vegetable rolls', 5.99, 'Appetizer', 75),
(10, 'Mango Sticky Rice', 'Sweet rice with mango', 6.99, 'Dessert', 70);

-- Insert dishes for restaurants 11-20
INSERT INTO dishes (restaurant_id, name, description, price, category, popularity_score) VALUES
-- French Bistro (restaurant_id: 11)
(11, 'Coq au Vin', 'Chicken braised in wine', 19.99, 'Main Course', 88),
(11, 'Beef Bourguignon', 'Beef stew in red wine', 22.99, 'Main Course', 85),
(11, 'French Onion Soup', 'Rich soup with cheese', 8.99, 'Soup', 80),
(11, 'Croissant', 'Buttery flaky pastry', 3.99, 'Bakery', 75),
(11, 'Crème Brûlée', 'Vanilla custard with caramel', 6.99, 'Dessert', 82),

-- Korean Kitchen (restaurant_id: 12)
(12, 'Bulgogi', 'Marinated grilled beef', 14.99, 'Main Course', 90),
(12, 'Kimchi Fried Rice', 'Fried rice with kimchi', 9.99, 'Rice', 85),
(12, 'Bibimbap', 'Mixed rice bowl', 11.99, 'Rice Bowl', 88),
(12, 'Korean BBQ', 'Grilled meat with sides', 16.99, 'BBQ', 92),
(12, 'Tofu Soup', 'Spicy soft tofu soup', 8.99, 'Soup', 75),

-- Vegan Delight (restaurant_id: 13)
(13, 'Vegan Burger', 'Plant-based burger patty', 10.99, 'Burger', 80),
(13, 'Quinoa Bowl', 'Nutritious quinoa with vegetables', 9.99, 'Bowl', 85),
(13, 'Vegan Pizza', 'Dairy-free pizza', 12.99, 'Pizza', 75),
(13, 'Green Smoothie', 'Fresh fruit and vegetable smoothie', 6.99, 'Beverage', 70),
(13, 'Vegan Chocolate Cake', 'Dairy-free chocolate cake', 5.99, 'Dessert', 68),

-- Seafood Shack (restaurant_id: 14)
(14, 'Fish and Chips', 'Beer-battered fish with fries', 13.99, 'Seafood', 88),
(14, 'Lobster Roll', 'Fresh lobster in buttered roll', 18.99, 'Seafood', 92),
(14, 'Crab Cakes', 'Pan-fried crab cakes', 14.99, 'Seafood', 85),
(14, 'Clam Chowder', 'Creamy soup with clams', 7.99, 'Soup', 80),
(14, 'Shrimp Scampi', 'Garlic shrimp over pasta', 15.99, 'Seafood', 82),

-- Pasta Corner (restaurant_id: 15)
(15, 'Spaghetti Carbonara', 'Creamy pasta with bacon', 12.99, 'Pasta', 88),
(15, 'Fettuccine Alfredo', 'Creamy cheese sauce', 11.99, 'Pasta', 85),
(15, 'Lasagna', 'Layered pasta with meat sauce', 13.99, 'Pasta', 90),
(15, 'Garlic Bread', 'Toasted bread with garlic', 4.99, 'Bread', 75),
(15, 'Tiramisu', 'Coffee-flavored dessert', 6.99, 'Dessert', 80),

-- Burrito Bowl (restaurant_id: 16)
(16, 'Chicken Burrito Bowl', 'Rice bowl with chicken', 8.99, 'Bowl', 85),
(16, 'Beef Burrito Bowl', 'Rice bowl with beef', 9.99, 'Bowl', 80),
(16, 'Veggie Burrito Bowl', 'Rice bowl with vegetables', 7.99, 'Bowl', 75),
(16, 'Guacamole', 'Fresh avocado dip', 2.99, 'Topping', 70),
(16, 'Sour Cream', 'Creamy topping', 1.99, 'Topping', 65),

-- Ramen House (restaurant_id: 17)
(17, 'Tonkotsu Ramen', 'Rich pork bone broth', 11.99, 'Ramen', 90),
(17, 'Miso Ramen', 'Soybean paste broth', 10.99, 'Ramen', 85),
(17, 'Shoyu Ramen', 'Soy sauce broth', 9.99, 'Ramen', 80),
(17, 'Gyoza', 'Pan-fried dumplings', 5.99, 'Appetizer', 75),
(17, 'Edamame', 'Steamed soybeans', 3.99, 'Appetizer', 70),

-- Grill Master (restaurant_id: 18)
(18, 'Grilled Chicken', 'Herb-marinated chicken', 13.99, 'Grilled', 88),
(18, 'Grilled Salmon', 'Fresh salmon fillet', 15.99, 'Grilled', 85),
(18, 'Grilled Vegetables', 'Seasonal grilled vegetables', 8.99, 'Vegetables', 75),
(18, 'Sweet Potato Fries', 'Crispy sweet potato fries', 5.99, 'Sides', 80),
(18, 'Grilled Corn', 'Buttered grilled corn', 4.99, 'Sides', 70),

-- Falafel King (restaurant_id: 19)
(19, 'Falafel Wrap', 'Chickpea balls in pita', 7.99, 'Wrap', 85),
(19, 'Hummus Plate', 'Chickpea dip with bread', 6.99, 'Appetizer', 80),
(19, 'Shawarma', 'Spiced meat in pita', 9.99, 'Wrap', 88),
(19, 'Baba Ganoush', 'Eggplant dip', 5.99, 'Appetizer', 75),
(19, 'Baklava', 'Sweet nut pastry', 4.99, 'Dessert', 70),

-- Pancake Palace (restaurant_id: 20)
(20, 'Buttermilk Pancakes', 'Fluffy buttermilk pancakes', 6.99, 'Breakfast', 90),
(20, 'Belgian Waffles', 'Crispy Belgian waffles', 7.99, 'Breakfast', 85),
(20, 'French Toast', 'Cinnamon French toast', 6.99, 'Breakfast', 80),
(20, 'Bacon and Eggs', 'Classic breakfast combo', 8.99, 'Breakfast', 88),
(20, 'Fresh Fruit Bowl', 'Seasonal fresh fruits', 5.99, 'Breakfast', 75);

SELECT 'Dishes inserted successfully!' as status;
