// The starting data of the shop. The images are files inside public/images/uploaded.
const categories = [
  { name: "3 Piece Suits", description: "Shirt, trouser and dupatta" },
  { name: "2 Piece Suits", description: "Shirt and trouser or dupatta" },
  { name: "Ready to Wear", description: "Stitched shirts and sets" },
];

const products = [
  { name: "3 Piece - Printed Lawn Suit", price: 5990, color: "Mustard", department: "3 Piece Suits", image: "p1.webp", description: "Printed lawn shirt, dyed cotton trouser and a printed chiffon dupatta. Soft, light fabric that is comfortable for everyday summer wear." },
  { name: "2 Piece - Embroidered Cambric Suit", price: 7490, color: "Rust", department: "2 Piece Suits", image: "p2.webp", description: "Embroidered cambric shirt with a matching dyed trouser. A smooth, easy-care fabric for cooler days and evening wear." },
  { name: "3 Piece - Embroidered Lawn Suit", price: 8990, color: "Black", department: "3 Piece Suits", image: "p3.webp", description: "Richly embroidered lawn shirt, dyed trouser and a printed dupatta. Detailed thread work makes it a good choice for festive days." },
  { name: "2 Piece - Printed Khaddar Suit", price: 6490, color: "Orange", department: "2 Piece Suits", image: "p4.webp", description: "Printed khaddar shirt and a dyed khaddar trouser. Warm and textured, comfortable through the winter months." },
  { name: "3 Piece - Digital Print Suit", price: 4990, color: "Sage Green", department: "3 Piece Suits", image: "p5.webp", description: "Digitally printed shirt, plain trouser and a printed dupatta. A sharp, detailed print that stays bright after washing." },
  { name: "3 Piece - Printed Lawn Suit in Blue", price: 5490, color: "Powder Blue", department: "3 Piece Suits", image: "p6.webp", description: "Light blue printed shirt with a matching dupatta. Breathable lawn for hot weather." },
  { name: "3 Piece - Embroidered Cotton Suit", price: 6990, color: "Mint Green", department: "3 Piece Suits", image: "p7.webp", description: "Embroidered cotton shirt with a printed dupatta and a straight trouser." },
  { name: "3 Piece - Printed Chiffon Dupatta Suit", price: 5290, color: "Pale Green", department: "3 Piece Suits", image: "p8.webp", description: "Printed shirt with a soft blue chiffon dupatta. Light and easy to carry all day." },
  { name: "3 Piece - Dyed Cotton Suit", price: 5490, color: "Brown", department: "3 Piece Suits", image: "p9.webp", description: "Dyed cotton shirt and trouser with a printed dupatta in earthy tones." },
  { name: "3 Piece - Printed Cambric Suit", price: 4990, color: "Beige", department: "3 Piece Suits", image: "p10.webp", description: "Printed cambric shirt with a matching palazzo and a printed dupatta." },
  { name: "3 Piece - Embroidered Net Suit", price: 6290, color: "Peach", department: "3 Piece Suits", image: "p11.webp", description: "Embroidered shirt with a net dupatta and a dyed trouser. A delicate finish for parties." },
  { name: "3 Piece - Floral Lawn Suit", price: 4590, color: "Ivory", department: "3 Piece Suits", image: "p12.webp", description: "Floral lawn shirt with a plain dupatta and wide-leg trouser." },
  { name: "3 Piece - Digital Print Winter Suit", price: 7990, color: "Plum", department: "3 Piece Suits", image: "p13.webp", description: "Digitally printed shirt with a large printed shawl and a dyed trouser." },
  { name: "Printed Lawn Shirt", price: 2990, color: "Peach", department: "Ready to Wear", image: "p14.webp", description: "Ready-to-wear lawn shirt with an all-over print. Light and easy to pair with plain trousers." },
  { name: "2 Piece - Printed Lawn Set", price: 3490, color: "Sage Green", department: "Ready to Wear", image: "p15.webp", description: "Ready-to-wear printed shirt with matching trousers." },
  { name: "3 Piece - Digital Print Lawn Suit", price: 6990, color: "Mint Green", department: "3 Piece Suits", image: "p16.webp", description: "Bold digital print on the shirt and dupatta with a plain trouser." },
];

const adminUser = {
  name: "Haseeb Alam",
  email: process.env.ADMIN_EMAIL || "admin@admin.com",
  password: process.env.ADMIN_PASSWORD || "admin",
  roles: ["customer", "admin"],
};

module.exports = { categories, products, adminUser };
