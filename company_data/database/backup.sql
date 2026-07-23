-- Database Backup
-- Generated: 2024-03-01

INSERT INTO customers (name, email, phone, address) VALUES
('John Doe', 'john@example.com', '555-1234', '123 Main St'),
('Jane Smith', 'jane@example.com', '555-5678', '456 Oak Ave'),
('Bob Johnson', 'bob@example.com', '555-9012', '789 Pine Rd');

INSERT INTO products (name, description, price, stock_quantity) VALUES
('Enterprise Software', 'Full enterprise solution', 9999.99, 50),
('Support Package', '24/7 support services', 2499.99, 100),
('Training Module', 'Employee training program', 1499.99, 75);

INSERT INTO orders (customer_id, total_amount, status) VALUES
(1, 9999.99, 'completed'),
(2, 3999.98, 'completed'),
(3, 1499.99, 'pending');
