import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import RFQ from './models/RFQ.js';
import Order from './models/Order.js';
import Review from './models/Review.js';
import Conversation from './models/Conversation.js';
import Message from './models/Message.js';
import Notification from './models/Notification.js';

async function seed() {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== 'true') {
    throw new Error('Refusing to seed dummy accounts in production (set ALLOW_PROD_SEED=true only if intentional)');
  }

  await connectDB();

  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    console.log(`[Seed] Database already has ${existingProducts} products. Skipping re-seed.`);
    await mongoose.disconnect();
    return;
  }

  const seedPassword = process.env.SEED_DEMO_PASSWORD;
  if (!seedPassword || seedPassword.length < 12) {
    throw new Error('SEED_DEMO_PASSWORD (min 12 chars) must be set in environment variables to run seed');
  }

  const passwordHash = await bcrypt.hash(seedPassword, 12);

  const [demoBuyer, demoSeller, supHydraulics, supElectro, supSafety] = await User.insertMany([
    {
      email: 'buyer@biz2biz.com',
      passwordHash,
      role: 'buyer',
      company_name: 'Arjun Constructions Pvt Ltd',
      full_name: 'Arjun Sharma',
      gst_number: '29ABCDE1234F1Z5',
      verified: true,
      location: 'Bengaluru, Karnataka',
      website: 'https://arjunconstructions.in',
      bio: 'Tier-1 infrastructure & EPC contractor procuring bulk steel, electrical switchgear, and hydraulic assemblies across India.',
      categories: ['Metals & Alloys', 'Electrical', 'Hydraulics'],
    },
    {
      email: 'seller@biz2biz.com',
      passwordHash,
      role: 'seller',
      company_name: 'Apex Industrial Supplies Pvt Ltd',
      full_name: 'Vikram Mehta',
      gst_number: '27AAPFU0939F1ZV',
      verified: true,
      location: 'Pune, Maharashtra',
      website: 'https://apexindustrial.in',
      bio: 'ISO 9001:2015 certified industrial manufacturer specializing in high-grade seamless steel pipes, CNC alloy flanges, and heavy plant equipment.',
      categories: ['Metals & Alloys', 'Machinery', 'Valves', 'Hydraulics'],
      certifications: ['ISO 9001:2015', 'BIS Certified', 'CE Marked'],
      response_time: '< 1 hr',
      established_year: 2012,
    },
    {
      email: 'hydraulics@biz2biz.com',
      passwordHash,
      role: 'seller',
      company_name: 'Bharat Fluid Dynamics Ltd',
      full_name: 'Suresh Kulkarni',
      gst_number: '24AABCB5678E1Z2',
      verified: true,
      location: 'Ahmedabad, Gujarat',
      website: 'https://bharatfluid.in',
      bio: 'Precision hydraulic gear pumps, pneumatic control valves, and high-pressure manifold systems for construction and automation.',
      categories: ['Hydraulics', 'Valves', 'Bearings'],
      certifications: ['ISO 9001:2015', 'ISO 14001'],
      response_time: '< 2 hrs',
      established_year: 2015,
    },
    {
      email: 'electro@biz2biz.com',
      passwordHash,
      role: 'seller',
      company_name: 'VoltGrid Power Systems',
      full_name: 'Neha Deshmukh',
      gst_number: '33AACCV9012M1Z8',
      verified: true,
      location: 'Chennai, Tamil Nadu',
      website: 'https://voltgridpower.in',
      bio: 'IE3 industrial induction motors, 415V heavy-duty switchgear panels, and automated power distribution boards.',
      categories: ['Electrical', 'Machinery'],
      certifications: ['ISO 9001:2015', 'CPRI Tested'],
      response_time: '< 2 hrs',
      established_year: 2014,
    },
    {
      email: 'safety@biz2biz.com',
      passwordHash,
      role: 'seller',
      company_name: 'ShieldPro Industrial Safety',
      full_name: 'Rohan Kapoor',
      gst_number: '07AADCS3456K1Z1',
      verified: true,
      location: 'Gurugram, Haryana',
      website: 'https://shieldpro.in',
      bio: 'ANSI Z89.1 certified PPE kits, industrial safety helmets, harnesses, and factory compliance gear.',
      categories: ['Safety Equipment'],
      certifications: ['ANSI Z89.1', 'IS 2925'],
      response_time: '< 3 hrs',
      established_year: 2018,
    },
  ]);

  const products = await Product.insertMany([
    {
      name: 'Industrial Steel Pipes (Grade A)',
      category: 'Metals & Alloys',
      price: 4500,
      stock: 320,
      unit: 'unit',
      moq: 20,
      status: 'active',
      description: 'High-grade seamless steel pipes suitable for heavy industrial pipelines. Corrosion resistant with ISO 9001 certification.',
      image_url: '/products/steel-pipes.jpg',
      seller_id: demoSeller._id,
      supplier_name: demoSeller.company_name,
    },
    {
      name: 'Hydraulic Gear Pump (HGP-200)',
      category: 'Hydraulics',
      price: 18500,
      stock: 45,
      unit: 'unit',
      moq: 5,
      status: 'active',
      description: 'Precision-engineered hydraulic gear pump rated for 200 bar continuous duty. Built for heavy construction & plant machinery.',
      image_url: '/products/hydraulic-pump.jpg',
      seller_id: demoSeller._id,
      supplier_name: demoSeller.company_name,
    },
    {
      name: 'Stainless Steel Bearings (SS-608)',
      category: 'Bearings',
      price: 280,
      stock: 1500,
      unit: 'box',
      moq: 50,
      status: 'active',
      description: 'Deep groove ball bearings in SS-608 grade, box of 50 units. Ultra-low friction and high radial load capacity.',
      image_url: '/products/ball-bearings.jpg',
      seller_id: demoSeller._id,
      supplier_name: demoSeller.company_name,
    },
    {
      name: 'Industrial Control Valve (ICV-40)',
      category: 'Valves',
      price: 9200,
      stock: 28,
      unit: 'unit',
      moq: 4,
      status: 'active',
      description: '40mm pneumatic control valve with SS316 body. Engineered for corrosive and high-pressure process lines.',
      image_url: '/products/control-valve.jpg',
      seller_id: demoSeller._id,
      supplier_name: demoSeller.company_name,
    },
    {
      name: 'Electric Motor (3-Phase, 15KW)',
      category: 'Electrical',
      price: 32000,
      stock: 18,
      unit: 'unit',
      moq: 2,
      status: 'active',
      description: '3-phase IE3 high-efficiency induction motor, 15KW, TEFC cast-iron enclosure for continuous factory duty.',
      image_url: '/products/electric-motor.jpg',
      seller_id: supElectro._id,
      supplier_name: supElectro.company_name,
    },
    {
      name: 'Safety Helmets (ANSI Z89.1)',
      category: 'Safety Equipment',
      price: 450,
      stock: 420,
      unit: 'box',
      moq: 25,
      status: 'active',
      description: 'ANSI Z89.1 certified industrial hard hats, box of 10. Ratchet suspension with impact-absorbing HDPE shell.',
      image_url: '/products/safety-helmets.jpg',
      seller_id: supSafety._id,
      supplier_name: supSafety.company_name,
    },
    {
      name: 'CNC Machined Alloy Flanges (DN80)',
      category: 'Machinery',
      price: 1650,
      stock: 240,
      unit: 'unit',
      moq: 25,
      status: 'active',
      description: 'Precision CNC-turned alloy steel weld-neck flanges rated for high-pressure petrochemical and industrial pipelines.',
      image_url: '/products/alloy-flanges.jpg',
      seller_id: demoSeller._id,
      supplier_name: demoSeller.company_name,
    },
    {
      name: 'Heavy-Duty Switchgear Panel (415V)',
      category: 'Electrical',
      price: 48000,
      stock: 14,
      unit: 'unit',
      moq: 1,
      status: 'active',
      description: 'CPRI-tested 415V LT switchgear panel with copper busbars, MCCB feeders, and digital telemetry metering.',
      image_url: '/products/switchgear.jpg',
      seller_id: supElectro._id,
      supplier_name: supElectro.company_name,
    },
  ]);

  await RFQ.insertMany([
    {
      product_name: 'Industrial Steel Pipes (Grade A)',
      category: 'Metals & Alloys',
      quantity: 120,
      unit: 'units',
      target_price: 4200,
      description: 'Need 120 units delivered to Bengaluru metro yard with mill test certificates.',
      status: 'quoted',
      buyer_id: demoBuyer._id,
      buyer_company: demoBuyer.company_name,
      seller_id: demoSeller._id,
      vendor: demoSeller.company_name,
      quoted_price: 4350,
      delivery_timeline: '5-7 business days',
    },
    {
      product_name: 'Hydraulic Gear Pump (HGP-200)',
      category: 'Hydraulics',
      quantity: 15,
      unit: 'units',
      target_price: 17500,
      description: 'Require 200-bar rated pumps with 18-month OEM warranty.',
      status: 'new',
      buyer_id: demoBuyer._id,
      buyer_company: demoBuyer.company_name,
    },
    {
      product_name: 'Heavy-Duty Switchgear Panel (415V)',
      category: 'Electrical',
      quantity: 4,
      unit: 'units',
      target_price: 45000,
      description: 'CPRI certified panels for new warehouse distribution substation.',
      status: 'review',
      buyer_id: demoBuyer._id,
      buyer_company: demoBuyer.company_name,
    },
  ]);

  await Order.insertMany([
    {
      order_code: 'ORD-842190',
      product_id: products[0]._id,
      product_name: products[0].name,
      buyer_id: demoBuyer._id,
      buyer_company: demoBuyer.company_name,
      seller_id: demoSeller._id,
      vendor: demoSeller.company_name,
      quantity: 50,
      unit_price: 4500,
      total_price: 225000,
      gst_amount: 40500,
      status: 'delivered',
      payment_status: 'paid',
    },
    {
      order_code: 'ORD-842214',
      product_id: products[1]._id,
      product_name: products[1].name,
      buyer_id: demoBuyer._id,
      buyer_company: demoBuyer.company_name,
      seller_id: demoSeller._id,
      vendor: demoSeller.company_name,
      quantity: 10,
      unit_price: 18500,
      total_price: 185000,
      gst_amount: 33300,
      status: 'shipped',
      payment_status: 'escrow',
    },
    {
      order_code: 'ORD-842305',
      product_id: products[3]._id,
      product_name: products[3].name,
      buyer_id: demoBuyer._id,
      buyer_company: demoBuyer.company_name,
      seller_id: demoSeller._id,
      vendor: demoSeller.company_name,
      quantity: 12,
      unit_price: 9200,
      total_price: 110400,
      gst_amount: 19872,
      status: 'processing',
      payment_status: 'escrow',
    },
  ]);

  await Review.insertMany([
    {
      reviewer_id: demoBuyer._id,
      reviewer_name: demoBuyer.company_name,
      seller_id: demoSeller._id,
      product_id: products[0]._id,
      order_id: 'ORD-842190',
      rating: 5,
      comment: 'Flawless mill test documentation and on-time flatbed delivery to our Bengaluru site. Zero defective lengths.',
    },
    {
      reviewer_id: demoBuyer._id,
      reviewer_name: demoBuyer.company_name,
      seller_id: supHydraulics._id,
      rating: 4.8,
      comment: 'Consistent pressure calibration across the entire batch. Responsive engineering team.',
    },
  ]);

  const conv = await Conversation.create({
    buyer_id: demoBuyer._id,
    buyer_name: demoBuyer.company_name,
    seller_id: demoSeller._id,
    seller_name: demoSeller.company_name,
    context_tag: 'RFQ: Industrial Steel Pipes (Grade A)',
    last_message: 'We can dispatch 120 units within 5 business days with full ISO & MTC paperwork.',
    last_message_at: new Date(),
    unread_buyer: 1,
    unread_seller: 0,
  });

  await Message.insertMany([
    {
      conversation_id: conv._id,
      sender_id: demoBuyer._id,
      sender_name: demoBuyer.company_name,
      content: 'Hi Vikram, can you confirm MTC availability and dispatch lead time for 120 units of Grade A Steel Pipes?',
    },
    {
      conversation_id: conv._id,
      sender_id: demoSeller._id,
      sender_name: demoSeller.company_name,
      content: 'We can dispatch 120 units within 5 business days with full ISO & MTC paperwork.',
    },
  ]);

  await Notification.insertMany([
    {
      user_id: demoBuyer._id,
      role: 'buyer',
      type: 'rfq',
      title: 'Quote Received',
      message: 'Apex Industrial Supplies quoted ₹4,350/unit for Industrial Steel Pipes (Grade A).',
      link: '/dashboard/buyer/rfqs',
    },
    {
      user_id: demoSeller._id,
      role: 'seller',
      type: 'order',
      title: 'New Order #ORD-842305',
      message: 'Arjun Constructions placed an order for 12x Industrial Control Valve (ICV-40).',
      link: '/dashboard/seller/orders',
    },
  ]);

  console.log('[Seed] Successfully seeded BIZ 2 BIZ MongoDB Atlas database!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[Seed Error]', err.message);
  process.exit(1);
});
