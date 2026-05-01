-- =====================================================
-- Smart B2B Marketplace — Extended Schema
-- Run this in your Supabase SQL Editor to add new tables
-- =====================================================

-- ============ EXTEND PROFILES TABLE ============
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT false;

-- ============ EXTEND PRODUCTS TABLE ============
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS stock INT DEFAULT 0;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'unit';

-- ============ RFQs TABLE ============
CREATE TABLE IF NOT EXISTS public.rfqs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  description TEXT,
  status TEXT CHECK (status IN ('new','review','quoted','accepted','rejected')) DEFAULT 'new',
  quoted_price NUMERIC,
  delivery_timeline TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.rfqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view their own RFQs."
  ON public.rfqs FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "Sellers can view RFQs assigned to them."
  ON public.rfqs FOR SELECT USING (auth.uid() = seller_id);
CREATE POLICY "Buyers can create RFQs."
  ON public.rfqs FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Sellers can update RFQs assigned to them."
  ON public.rfqs FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Buyers can update their own RFQs."
  ON public.rfqs FOR UPDATE USING (auth.uid() = buyer_id);

-- ============ WISHLISTS TABLE ============
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(buyer_id, product_id)
);

ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view their own wishlist."
  ON public.wishlists FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "Buyers can add to their wishlist."
  ON public.wishlists FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Buyers can remove from their wishlist."
  ON public.wishlists FOR DELETE USING (auth.uid() = buyer_id);

-- ============ NOTIFICATIONS TABLE ============
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT CHECK (type IN ('order','rfq','message','system')) DEFAULT 'system',
  is_read BOOLEAN DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications."
  ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can create notifications."
  ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update their own notifications."
  ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- ============ REVIEWS TABLE ============
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  rating INT CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are viewable by everyone."
  ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews."
  ON public.reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "Users can update their own reviews."
  ON public.reviews FOR UPDATE USING (auth.uid() = reviewer_id);
CREATE POLICY "Users can delete their own reviews."
  ON public.reviews FOR DELETE USING (auth.uid() = reviewer_id);
