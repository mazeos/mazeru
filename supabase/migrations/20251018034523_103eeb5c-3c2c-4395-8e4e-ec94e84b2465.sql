-- Rename refund_rate column to acquisition_cost in products table
ALTER TABLE products 
RENAME COLUMN refund_rate TO acquisition_cost;

-- Update the comment to reflect the new purpose
COMMENT ON COLUMN products.acquisition_cost IS 'Estimated cost willing to pay to acquire a customer for this product';