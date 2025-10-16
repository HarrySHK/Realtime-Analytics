-- Comprehensive Database Setup for Food Delivery Analytics
-- This script creates tables and inserts 40+ records per table

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS food_delivery_analytics;
USE food_delivery_analytics;

-- Drop existing tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS deliveries;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS dishes;
DROP TABLE IF EXISTS restaurants;

-- Create restaurants table
CREATE TABLE restaurants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    rating DECIMAL(3,2) DEFAULT 0.00,
    cuisine_type VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create dishes table
CREATE TABLE dishes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100),
    availability_status ENUM('available', 'unavailable', 'limited') DEFAULT 'available',
    popularity_score INT DEFAULT 0,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Create orders table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id INT NOT NULL,
    user_id INT NOT NULL,
    total_cost DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'confirmed', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery_address TEXT,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Create order_items table
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    dish_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    special_requests TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE
);

-- Create deliveries table
CREATE TABLE deliveries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    assigned_driver VARCHAR(255),
    status ENUM('pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'failed') DEFAULT 'pending',
    estimated_delivery_time TIMESTAMP,
    actual_delivery_time TIMESTAMP,
    delivery_address TEXT,
    driver_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Add indexes for performance optimization
CREATE INDEX idx_orders_restaurant_id ON orders(restaurant_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_time ON orders(order_time);
CREATE INDEX idx_orders_status_time ON orders(status, order_time);

CREATE INDEX idx_deliveries_order_id ON deliveries(order_id);
CREATE INDEX idx_deliveries_status ON deliveries(status);
CREATE INDEX idx_deliveries_actual_delivery_time ON deliveries(actual_delivery_time);
CREATE INDEX idx_deliveries_assigned_driver ON deliveries(assigned_driver);

CREATE INDEX idx_dishes_restaurant_id ON dishes(restaurant_id);
CREATE INDEX idx_dishes_category ON dishes(category);
CREATE INDEX idx_dishes_popularity_score ON dishes(popularity_score);
CREATE INDEX idx_dishes_availability_status ON dishes(availability_status);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_dish_id ON order_items(dish_id);

CREATE INDEX idx_restaurants_rating ON restaurants(rating);
CREATE INDEX idx_restaurants_location ON restaurants(location);

-- Insert 50 restaurants
INSERT INTO restaurants (name, location, rating, cuisine_type, phone, email) VALUES
('Pizza Palace', 'Downtown', 4.5, 'Italian', '555-0101', 'info@pizzapalace.com'),
('Burger Barn', 'Midtown', 4.2, 'American', '555-0102', 'contact@burgerbarn.com'),
('Sushi Zen', 'Uptown', 4.8, 'Japanese', '555-0103', 'hello@sushizen.com'),
('Taco Fiesta', 'Eastside', 4.0, 'Mexican', '555-0104', 'orders@tacofiesta.com'),
('Curry House', 'Westside', 4.3, 'Indian', '555-0105', 'info@curryhouse.com'),
('Noodle Express', 'Chinatown', 4.1, 'Chinese', '555-0106', 'orders@noodleexpress.com'),
('Steakhouse Prime', 'Financial District', 4.7, 'Steakhouse', '555-0107', 'reservations@steakhouseprime.com'),
('Mediterranean Breeze', 'Riverside', 4.4, 'Mediterranean', '555-0108', 'info@medbreeze.com'),
('BBQ Smokehouse', 'Industrial District', 4.6, 'BBQ', '555-0109', 'orders@bbqsmokehouse.com'),
('Thai Garden', 'Garden District', 4.2, 'Thai', '555-0110', 'hello@thaigarden.com'),
('French Bistro', 'Arts Quarter', 4.5, 'French', '555-0111', 'reservations@frenchbistro.com'),
('Korean Kitchen', 'International District', 4.3, 'Korean', '555-0112', 'orders@koreankitchen.com'),
('Vegan Delight', 'Green Valley', 4.0, 'Vegan', '555-0113', 'info@vegandelight.com'),
('Seafood Shack', 'Harbor View', 4.4, 'Seafood', '555-0114', 'orders@seafoodshack.com'),
('Pasta Corner', 'Little Italy', 4.3, 'Italian', '555-0115', 'hello@pastacorner.com'),
('Burrito Bowl', 'Student District', 4.1, 'Mexican', '555-0116', 'orders@burritobowl.com'),
('Ramen House', 'Tech Hub', 4.2, 'Japanese', '555-0117', 'info@ramenhouse.com'),
('Grill Master', 'Sports District', 4.5, 'American', '555-0118', 'orders@grillmaster.com'),
('Falafel King', 'Middle Eastern Quarter', 4.0, 'Middle Eastern', '555-0119', 'hello@falafelking.com'),
('Pancake Palace', 'Breakfast District', 4.3, 'Breakfast', '555-0120', 'orders@pancakepalace.com'),
('Wok Express', 'Business District', 4.1, 'Chinese', '555-0121', 'info@wokexpress.com'),
('Burger Joint', 'Entertainment District', 4.2, 'American', '555-0122', 'orders@burgerjoint.com'),
('Sushi Bar', 'Luxury District', 4.7, 'Japanese', '555-0123', 'reservations@sushibar.com'),
('Taco Truck', 'Food Truck Park', 4.0, 'Mexican', '555-0124', 'orders@tacotruck.com'),
('Curry Express', 'Spice Market', 4.3, 'Indian', '555-0125', 'info@curryexpress.com'),
('Noodle House', 'Asian Quarter', 4.2, 'Asian', '555-0126', 'orders@noodlehouse.com'),
('Steak & Co', 'Upscale District', 4.6, 'Steakhouse', '555-0127', 'reservations@steakandco.com'),
('Mediterranean Delight', 'Coastal Area', 4.4, 'Mediterranean', '555-0128', 'info@meddelight.com'),
('BBQ Pit', 'Outdoor District', 4.5, 'BBQ', '555-0129', 'orders@bbqpit.com'),
('Thai Express', 'Quick Service District', 4.1, 'Thai', '555-0130', 'hello@thaiexpress.com'),
('French Cafe', 'Cafe District', 4.3, 'French', '555-0131', 'orders@frenchcafe.com'),
('Korean BBQ', 'BBQ District', 4.4, 'Korean', '555-0132', 'reservations@koreanbbq.com'),
('Vegan Kitchen', 'Health District', 4.0, 'Vegan', '555-0133', 'info@vegankitchen.com'),
('Seafood Market', 'Market District', 4.3, 'Seafood', '555-0134', 'orders@seafoodmarket.com'),
('Pasta Factory', 'Factory District', 4.2, 'Italian', '555-0135', 'hello@pastafactory.com'),
('Burrito Express', 'Express District', 4.1, 'Mexican', '555-0136', 'orders@burritoexpress.com'),
('Ramen Shop', 'Shop District', 4.2, 'Japanese', '555-0137', 'info@ramenshop.com'),
('Grill House', 'House District', 4.4, 'American', '555-0138', 'orders@grillhouse.com'),
('Falafel Express', 'Express Quarter', 4.0, 'Middle Eastern', '555-0139', 'hello@falafelexpress.com'),
('Pancake House', 'House Quarter', 4.3, 'Breakfast', '555-0140', 'orders@pancakehouse.com'),
('Wok House', 'House Quarter', 4.1, 'Chinese', '555-0141', 'info@wokhouse.com'),
('Burger Palace', 'Palace District', 4.3, 'American', '555-0142', 'orders@burgerpalace.com'),
('Sushi Express', 'Express District', 4.5, 'Japanese', '555-0143', 'reservations@sushiexpress.com'),
('Taco Palace', 'Palace Quarter', 4.1, 'Mexican', '555-0144', 'orders@tacopalace.com'),
('Curry Palace', 'Palace Market', 4.4, 'Indian', '555-0145', 'info@currypalace.com'),
('Noodle Palace', 'Palace Quarter', 4.2, 'Asian', '555-0146', 'orders@noodlepalace.com'),
('Steak Palace', 'Palace District', 4.7, 'Steakhouse', '555-0147', 'reservations@steakpalace.com'),
('Mediterranean Palace', 'Palace Coast', 4.5, 'Mediterranean', '555-0148', 'info@medpalace.com'),
('BBQ Palace', 'Palace Outdoor', 4.6, 'BBQ', '555-0149', 'orders@bbqpalace.com'),
('Thai Palace', 'Palace Service', 4.2, 'Thai', '555-0150', 'hello@thaipalace.com');

SELECT 'Restaurants inserted successfully!' as status;
