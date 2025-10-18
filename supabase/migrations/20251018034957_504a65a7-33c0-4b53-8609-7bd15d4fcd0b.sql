-- Add new fields to products table for payment plans and projections
ALTER TABLE products 
ADD COLUMN installments INTEGER DEFAULT 1,
ADD COLUMN target_clients INTEGER DEFAULT 0,
ADD COLUMN target_months INTEGER DEFAULT 12;

-- Add comments to explain new fields
COMMENT ON COLUMN products.installments IS 'Number of installments for payment plans (1 = single payment)';
COMMENT ON COLUMN products.target_clients IS 'Target number of clients to acquire';
COMMENT ON COLUMN products.target_months IS 'Target timeframe in months to acquire clients';