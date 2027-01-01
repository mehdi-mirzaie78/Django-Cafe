"""Declarative demo seed dataset for Cuppa Cloud.

All emails, phone numbers, addresses, and social handles are synthetic placeholders.
Remote media URLs point to public royalty-free photography/video (downloaded into
MEDIA_ROOT on seed, with automatic Pillow fallbacks for offline/CI environments).
"""

from decimal import Decimal

CAFE_DATA = {
    "title": "Cuppa Cloud",
    "motto": "Crafted Coffee, Cozy Moments",
    "about": (
        "Small-batch roasted specialty coffee, artisan pastries baked every morning, "
        "and warm plates served fresh in-house or delivered right to your door."
    ),
    "video_filename": "seed/environment.mp4",
    "video_urls": [
        "https://assets.mixkit.co/videos/236/236-720.mp4",
        "https://videos.pexels.com/video-files/6719916/6719916-hd_1920_1080_30fps.mp4",
    ],
}

CONTACT_DATA = {
    "email": "hello@cuppacloud.example",
    "phone": "+1-555-0100",
    "instagram": "https://instagram.com/cuppacloud.example",
    "telegram": "https://t.me/cuppacloud_example",
    "whatsapp": "https://wa.me/15550100",
    "facebook": "https://facebook.com/cuppacloud.example",
}

DEMO_USERS = [
    {
        "phone": "09120000001",
        "email": "barista@cuppacloud.example",
        "first_name": "Sara",
        "last_name": "Karimi",
        "gender": "female",
        "is_staff": True,
        "is_admin": False,
        "addresses": [
            {
                "city": "Tehran",
                "detail": "14 Valiasr Ave, Suite 3, Cuppa Cloud Roastery",
                "zip_code": "1915600001",
            }
        ],
    },
    {
        "phone": "09120000002",
        "email": "alex@cuppacloud.example",
        "first_name": "Alex",
        "last_name": "Miller",
        "gender": "male",
        "is_staff": False,
        "is_admin": False,
        "addresses": [
            {
                "city": "Tehran",
                "detail": "42 Jordan Blvd, Apt 7B, North Entrance",
                "zip_code": "1915600042",
            },
            {
                "city": "Tehran",
                "detail": "88 Vanak Sq, Floor 4, Innovation Hub",
                "zip_code": "1991900088",
            },
        ],
    },
    {
        "phone": "09120000003",
        "email": "mina@cuppacloud.example",
        "first_name": "Mina",
        "last_name": "Ahmadi",
        "gender": "female",
        "is_staff": False,
        "is_admin": False,
        "addresses": [
            {
                "city": "Tehran",
                "detail": "19 Fereshteh St, Unit 2, Courtyard Building",
                "zip_code": "1964900019",
            },
            {
                "city": "Karaj",
                "detail": "75 Azimieh Blvd, Building 5, Apt 11",
                "zip_code": "3155600075",
            },
        ],
    },
    {
        "phone": "09120000004",
        "email": "daniel@cuppacloud.example",
        "first_name": "Daniel",
        "last_name": "Reed",
        "gender": "other",
        "is_staff": False,
        "is_admin": False,
        "addresses": [
            {
                "city": "Shiraz",
                "detail": "105 Zand Blvd, Apt 3A",
                "zip_code": "7134500105",
            }
        ],
    },
]

TABLES = [
    {"name": "Table 1 (Window)", "capacity": 2, "is_available": True},
    {"name": "Table 2 (Window)", "capacity": 2, "is_available": True},
    {"name": "Table 3 (Lounge)", "capacity": 4, "is_available": True},
    {"name": "Table 4 (Lounge)", "capacity": 4, "is_available": True},
    {"name": "Table 5 (Patio)", "capacity": 6, "is_available": True},
    {"name": "Table 6 (Bar Counter)", "capacity": 2, "is_available": True},
]

STATUSES = [
    ("Pending", "Order placed and awaiting payment"),
    ("Processing", "Order paid and being prepared"),
    ("Completed", "Order fulfilled and completed"),
    ("Cancelled", "Order cancelled"),
]

CATEGORIES = [
    {
        "slug": "coffee",
        "name": "Coffee & Espresso",
        "description": "Single-origin espresso shots, velvety lattes, and handcrafted hot coffee.",
        "is_parent": True,
        "image_filename": "seed/cat-coffee.jpg",
        "image_url": "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
        "accent_color": (92, 58, 33),
    },
    {
        "slug": "cold-drinks",
        "name": "Cold Drinks",
        "description": "Chilled iced coffees, ceremonial matcha, brewed iced teas, and fruit smoothies.",
        "is_parent": True,
        "image_filename": "seed/cat-cold-drinks.jpg",
        "image_url": "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=900&q=80",
        "accent_color": (38, 118, 134),
    },
    {
        "slug": "pastries",
        "name": "Fresh Pastries",
        "description": "Flaky croissants, warm cinnamon rolls, muffins, and house-made desserts.",
        "is_parent": True,
        "image_filename": "seed/cat-pastries.jpg",
        "image_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
        "accent_color": (168, 108, 52),
    },
    {
        "slug": "sandwiches",
        "name": "Artisan Sandwiches",
        "description": "Grilled paninis, juicy burgers, and sourdough brunch plates made to order.",
        "is_parent": True,
        "image_filename": "seed/cat-sandwiches.jpg",
        "image_url": "https://images.unsplash.com/photo-1712746784291-e29d5d2694d4?auto=format&fit=crop&w=900&q=80",
        "accent_color": (132, 92, 46),
    },
    {
        "slug": "pizza",
        "name": "Wood-Fired Pizza",
        "description": "Thin-crust stone-baked pizzas topped with San Marzano sauce and fresh mozzarella.",
        "is_parent": True,
        "image_filename": "seed/cat-pizza.jpg",
        "image_url": "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=80",
        "accent_color": (166, 54, 42),
    },
]

PRODUCTS = [
    # Coffee & Espresso
    {
        "slug": "double-espresso",
        "name": "Double Espresso",
        "categories": ["coffee"],
        "description": "Rich, syrupy double shot extracted from our freshly roasted Ethiopian & Colombian house blend with velvety crema.",
        "unit_price": Decimal("3.50"),
        "discount": 0,
        "stock": 30,
        "rating": Decimal("4.85"),
        "media": [
            (
                "seed/double-espresso-1.jpg",
                "https://images.unsplash.com/photo-1510626714707-79680d5545c4?auto=format&fit=crop&w=900&q=80",
            ),
            (
                "seed/double-espresso-2.jpg",
                "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "classic-americano",
        "name": "Classic Americano",
        "categories": ["coffee"],
        "description": "Smooth double espresso diluted with filtered hot water for a bold yet balanced cup with cocoa undertones.",
        "unit_price": Decimal("4.00"),
        "discount": 0,
        "stock": 25,
        "rating": Decimal("4.65"),
        "media": [
            (
                "seed/classic-americano-1.jpg",
                "https://images.unsplash.com/photo-1537444532052-2afbf769b76c?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "velvety-cappuccino",
        "name": "Velvety Cappuccino",
        "categories": ["coffee"],
        "description": "Equal parts rich espresso, steamed whole milk, and dense micro-foam finished with artisan latte art.",
        "unit_price": Decimal("5.50"),
        "discount": 10,
        "stock": 20,
        "rating": Decimal("4.90"),
        "media": [
            (
                "seed/velvety-cappuccino-1.jpg",
                "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=80",
            ),
            (
                "seed/velvety-cappuccino-2.jpg",
                "https://images.unsplash.com/photo-1525391832543-432b7e058cb0?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "caramel-latte",
        "name": "Caramel Latte",
        "categories": ["coffee"],
        "description": "Silky steamed milk poured over house espresso and swirled with slow-simmered salted caramel.",
        "unit_price": Decimal("6.00"),
        "discount": 0,
        "stock": 18,
        "rating": Decimal("4.80"),
        "media": [
            (
                "seed/caramel-latte-1.jpg",
                "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=900&q=80",
            ),
            (
                "seed/caramel-latte-2.jpg",
                "https://images.unsplash.com/photo-1525391832543-432b7e058cb0?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "dark-chocolate-mocha",
        "name": "Dark Chocolate Mocha",
        "categories": ["coffee"],
        "description": "70% dark Belgian cocoa melted into fresh espresso and topped with steamed milk and whipped cream.",
        "unit_price": Decimal("6.50"),
        "discount": 15,
        "stock": 14,
        "rating": Decimal("4.75"),
        "media": [
            (
                "seed/dark-chocolate-mocha-1.jpg",
                "https://images.unsplash.com/photo-1546354810-f7ea00fa0c3a?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    # Cold Drinks
    {
        "slug": "iced-vanilla-latte",
        "name": "Iced Vanilla Latte",
        "categories": ["cold-drinks", "coffee"],
        "description": "Chilled double espresso layered over cold milk, crystal ice, and Madagascar vanilla bean syrup.",
        "unit_price": Decimal("5.75"),
        "discount": 0,
        "stock": 22,
        "rating": Decimal("4.80"),
        "media": [
            (
                "seed/iced-vanilla-latte-1.jpg",
                "https://images.unsplash.com/photo-1594997359555-0a9a13842be3?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "iced-matcha-latte",
        "name": "Iced Matcha Latte",
        "categories": ["cold-drinks"],
        "description": "Ceremonial-grade Uji green matcha hand-whisked and poured over chilled milk and ice.",
        "unit_price": Decimal("6.50"),
        "discount": 10,
        "stock": 15,
        "rating": Decimal("4.70"),
        "media": [
            (
                "seed/iced-matcha-latte-1.jpg",
                "https://images.unsplash.com/photo-1749280447307-31a68eb38673?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "citrus-iced-tea",
        "name": "Citrus Iced Tea",
        "categories": ["cold-drinks"],
        "description": "Cold-brewed Ceylon black tea infused with fresh lemon slices, mint leaves, and light cane syrup.",
        "unit_price": Decimal("4.50"),
        "discount": 0,
        "stock": 24,
        "rating": Decimal("4.55"),
        "media": [
            (
                "seed/citrus-iced-tea-1.jpg",
                "https://images.unsplash.com/photo-1470752354724-60a1d2b1907f?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "wild-berry-smoothie",
        "name": "Wild Berry Smoothie",
        "categories": ["cold-drinks"],
        "description": "Antioxidant-rich blend of strawberries, blackberries, raspberries, and creamy Greek yogurt.",
        "unit_price": Decimal("6.75"),
        "discount": 0,
        "stock": 4,  # Low stock sample to showcase low-stock badge
        "rating": Decimal("4.85"),
        "media": [
            (
                "seed/wild-berry-smoothie-1.jpg",
                "https://images.unsplash.com/photo-1507120366498-4656eaece7fa?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    # Fresh Pastries
    {
        "slug": "butter-croissant",
        "name": "French Butter Croissant",
        "categories": ["pastries"],
        "description": "Golden, flaky laminated pastry baked every morning with cultured European butter.",
        "unit_price": Decimal("4.25"),
        "discount": 0,
        "stock": 18,
        "rating": Decimal("4.95"),
        "media": [
            (
                "seed/butter-croissant-1.jpg",
                "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80",
            ),
            (
                "seed/butter-croissant-2.jpg",
                "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "double-chocolate-muffin",
        "name": "Double Chocolate Muffin",
        "categories": ["pastries"],
        "description": "Moist Dutch-process cocoa muffin loaded with dark and semi-sweet chocolate chunks.",
        "unit_price": Decimal("4.50"),
        "discount": 10,
        "stock": 16,
        "rating": Decimal("4.70"),
        "media": [
            (
                "seed/double-chocolate-muffin-1.jpg",
                "https://images.unsplash.com/photo-1634042810298-04c94936e62b?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "glazed-cinnamon-roll",
        "name": "Glazed Cinnamon Roll",
        "categories": ["pastries"],
        "description": "Warm brioche swirl layered with Ceylon cinnamon brown sugar and vanilla cream-cheese glaze.",
        "unit_price": Decimal("5.00"),
        "discount": 0,
        "stock": 12,
        "rating": Decimal("4.90"),
        "media": [
            (
                "seed/glazed-cinnamon-roll-1.jpg",
                "https://images.unsplash.com/photo-1511459241548-45c3ca4e07a5?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "classic-tiramisu",
        "name": "Classic Tiramisu",
        "categories": ["pastries"],
        "description": "Espresso-soaked savoiardi ladyfingers layered with airy mascarpone cream and dusted cocoa.",
        "unit_price": Decimal("7.50"),
        "discount": 20,
        "stock": 9,
        "rating": Decimal("4.95"),
        "media": [
            (
                "seed/classic-tiramisu-1.jpg",
                "https://images.unsplash.com/photo-1568627175730-73d05bd69ca9?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    # Artisan Sandwiches
    {
        "slug": "classic-beef-burger",
        "name": "Classic Beef Burger",
        "categories": ["sandwiches"],
        "description": "Seared grass-fed beef patty with aged cheddar, crisp lettuce, vine tomato, and house sauce on brioche.",
        "unit_price": Decimal("11.50"),
        "discount": 0,
        "stock": 16,
        "rating": Decimal("4.80"),
        "media": [
            (
                "seed/classic-beef-burger-1.jpg",
                "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "grilled-chicken-panini",
        "name": "Grilled Chicken Panini",
        "categories": ["sandwiches"],
        "description": "Herb-marinated chicken breast, melted mozzarella, roasted red pepper, and basil pesto pressed on ciabatta.",
        "unit_price": Decimal("10.50"),
        "discount": 10,
        "stock": 20,
        "rating": Decimal("4.75"),
        "media": [
            (
                "seed/grilled-chicken-panini-1.jpg",
                "https://images.unsplash.com/photo-1712746784291-e29d5d2694d4?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "sourdough-avocado-toast",
        "name": "Sourdough Avocado Toast",
        "categories": ["sandwiches"],
        "description": "Toasted country sourdough topped with smashed Hass avocado, poached egg, flaky sea salt, and chili flakes.",
        "unit_price": Decimal("9.00"),
        "discount": 0,
        "stock": 14,
        "rating": Decimal("4.70"),
        "media": [
            (
                "seed/sourdough-avocado-toast-1.jpg",
                "https://images.unsplash.com/photo-1613769049987-b31b641f25b1?auto=format&fit=crop&w=900&q=80",
            ),
            (
                "seed/sourdough-avocado-toast-2.jpg",
                "https://images.unsplash.com/photo-1571928601147-d708f786e468?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    # Wood-Fired Pizza
    {
        "slug": "margherita-pizza",
        "name": "Margherita Pizza",
        "categories": ["pizza"],
        "description": "Stone-baked Neapolitan crust with San Marzano tomato sauce, fior di latte mozzarella, fresh basil, and olive oil.",
        "unit_price": Decimal("12.00"),
        "discount": 0,
        "stock": 14,
        "rating": Decimal("4.85"),
        "media": [
            (
                "seed/margherita-pizza-1.jpg",
                "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
    {
        "slug": "pepperoni-pizza",
        "name": "Pepperoni Pizza",
        "categories": ["pizza"],
        "description": "Crisp wood-fired dough layered with rich tomato sauce, mozzarella, and smoky cupped pepperoni.",
        "unit_price": Decimal("14.00"),
        "discount": 15,
        "stock": 12,
        "rating": Decimal("4.90"),
        "media": [
            (
                "seed/pepperoni-pizza-1.jpg",
                "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80",
            ),
            (
                "seed/pepperoni-pizza-2.jpg",
                "https://images.unsplash.com/photo-1440637475816-2e8bf1d4b6f3?auto=format&fit=crop&w=900&q=80",
            ),
        ],
    },
]

COUPONS = [
    {"code": "CAFE10", "discount": 10, "valid_days": 90},
    {"code": "CLOUD20", "discount": 20, "valid_days": 60},
]

SAMPLE_ORDERS = [
    {
        "user_phone": "09120000002",
        "order_type": "delivery",
        "status": "Completed",
        "is_paid": True,
        "discount": 10,
        "transaction_code": "MOCK-SEED-COMPLETED1",
        "note": "Please include napkins and extra sugar packets.",
        "items": [("velvety-cappuccino", 2), ("butter-croissant", 2)],
    },
    {
        "user_phone": "09120000002",
        "order_type": "dinein",
        "table_name": "Table 3 (Lounge)",
        "status": "Processing",
        "is_paid": True,
        "discount": 0,
        "transaction_code": "MOCK-SEED-PROCESS01",
        "note": "Oat milk if available, please!",
        "items": [("caramel-latte", 1), ("sourdough-avocado-toast", 1)],
    },
    {
        "user_phone": "09120000003",
        "order_type": "takeaway",
        "status": "Completed",
        "is_paid": True,
        "discount": 0,
        "transaction_code": "MOCK-SEED-COMPLETED2",
        "note": "Picking up in 10 minutes.",
        "items": [("iced-matcha-latte", 1), ("classic-tiramisu", 1)],
    },
]

SAMPLE_REVIEWS = [
    (
        "09120000002",
        "velvety-cappuccino",
        5,
        "Perfect micro-foam and rich crema every single morning.",
    ),
    (
        "09120000002",
        "butter-croissant",
        5,
        "Crisp outside, buttery soft layers inside — tastes straight out of Paris.",
    ),
    (
        "09120000003",
        "classic-tiramisu",
        5,
        "Not too sweet, bold espresso flavor, and silky mascarpone.",
    ),
    (
        "09120000004",
        "pepperoni-pizza",
        5,
        "Thin charred crust and generous pepperoni — easily our favorite.",
    ),
]

SAMPLE_LIKES = [
    ("09120000002", "velvety-cappuccino"),
    ("09120000002", "butter-croissant"),
    ("09120000002", "margherita-pizza"),
    ("09120000003", "iced-matcha-latte"),
    ("09120000003", "classic-tiramisu"),
    ("09120000004", "classic-beef-burger"),
]
