import type { Category, Product } from '../types'

export const demoCategories: Category[] = [
  { id: '10000000-0000-4000-8000-000000000001', name: 'Women', slug: 'women', description: 'Modern silhouettes for every day.', sort_order: 1 },
  { id: '10000000-0000-4000-8000-000000000002', name: 'Men', slug: 'men', description: 'Easy layers with considered details.', sort_order: 2 },
  { id: '10000000-0000-4000-8000-000000000003', name: 'Kids', slug: 'kids', description: 'Comfort made for movement.', sort_order: 3 },
  { id: '10000000-0000-4000-8000-000000000004', name: 'Accessories', slug: 'accessories', description: 'The finishing touches.', sort_order: 4 },
]

const category = (index: number) => demoCategories[index]

export const demoProducts: Product[] = [
  {
    id: '20000000-0000-4000-8000-000000000001', category_id: category(0).id, category: category(0),
    name: 'Aira Relaxed Midi Dress', slug: 'aira-relaxed-midi-dress', short_description: 'An easy statement in rich wine cotton.',
    description: 'A fluid midi dress with a gentle waist and soft movement. Designed to carry you from slow afternoons to evenings out.',
    price_inr: 3890, compare_at_price_inr: 4490, primary_image_url: '/product-sheet-1.png', image_urls: [], image_position: '0% 0%',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Burgundy'], fabric: 'Cotton blend', care: 'Cold wash inside out',
    featured: true, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000002', category_id: category(1).id, category: category(1),
    name: 'Rehan Textured Overshirt', slug: 'rehan-textured-overshirt', short_description: 'A lightweight layer with quiet structure.',
    description: 'The textured overshirt brings shape without stiffness. Layer it over a tee or wear it buttoned for a clean look.',
    price_inr: 3290, compare_at_price_inr: null, primary_image_url: '/product-sheet-1.png', image_urls: [], image_position: '100% 0%',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Cream'], fabric: 'Textured cotton', care: 'Gentle machine wash',
    featured: true, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000003', category_id: category(0).id, category: category(0),
    name: 'Mira Tailored Blazer', slug: 'mira-tailored-blazer', short_description: 'Sharp lines with room to move.',
    description: 'A relaxed tailored blazer for the pieces you return to most. Subtle shoulder structure and a comfortable drape.',
    price_inr: 5490, compare_at_price_inr: 6290, primary_image_url: '/product-sheet-1.png', image_urls: [], image_position: '0% 100%',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Charcoal'], fabric: 'Soft suiting blend', care: 'Dry clean recommended',
    featured: true, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000004', category_id: category(0).id, category: category(0),
    name: 'Tara Linen Co-ord', slug: 'tara-linen-co-ord', short_description: 'An airy matching set for warm days.',
    description: 'A relaxed shirt and trouser set in a breathable linen blend. Wear together or style each piece your own way.',
    price_inr: 4690, compare_at_price_inr: null, primary_image_url: '/product-sheet-1.png', image_urls: [], image_position: '100% 100%',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Ivory'], fabric: 'Linen blend', care: 'Cold gentle wash',
    featured: false, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000005', category_id: category(1).id, category: category(1),
    name: 'Kabir Everyday Shirt', slug: 'kabir-everyday-shirt', short_description: 'Crisp, effortless and easy to style.',
    description: 'A regular fit shirt cut for everyday comfort with refined collar and cuff details.',
    price_inr: 2490, compare_at_price_inr: null, primary_image_url: '/product-sheet-2.png', image_urls: [], image_position: '0% 0%',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Sky', 'White'], fabric: 'Pure cotton', care: 'Machine wash cold',
    featured: false, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000006', category_id: category(2).id, category: category(2),
    name: 'Little Days Play Set', slug: 'little-days-play-set', short_description: 'Soft layers ready for big adventures.',
    description: 'An easy two-piece set made with soft breathable fabric for active little days.',
    price_inr: 1890, compare_at_price_inr: 2190, primary_image_url: '/product-sheet-2.png', image_urls: [], image_position: '100% 0%',
    sizes: ['2Y', '4Y', '6Y', '8Y'], colors: ['Sage'], fabric: 'Cotton jersey', care: 'Machine wash cold',
    featured: false, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000007', category_id: category(0).id, category: category(0),
    name: 'Nisha Pleated Skirt', slug: 'nisha-pleated-skirt', short_description: 'Movement in every step.',
    description: 'A softly pleated midi skirt that balances everyday ease with a polished finish.',
    price_inr: 2790, compare_at_price_inr: null, primary_image_url: '/product-sheet-2.png', image_urls: [], image_position: '0% 100%',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Mocha'], fabric: 'Viscose blend', care: 'Cold gentle wash',
    featured: false, in_stock: true, is_published: true,
  },
  {
    id: '20000000-0000-4000-8000-000000000008', category_id: category(3).id, category: category(3),
    name: 'Everyday Canvas Tote', slug: 'everyday-canvas-tote', short_description: 'The carry-everywhere finishing touch.',
    description: 'A roomy canvas tote with a clean shape and comfortable handles for everyday essentials.',
    price_inr: 1490, compare_at_price_inr: null, primary_image_url: '/product-sheet-2.png', image_urls: [], image_position: '100% 100%',
    sizes: ['One size'], colors: ['Natural'], fabric: 'Heavyweight canvas', care: 'Spot clean',
    featured: false, in_stock: true, is_published: true,
  },
]
