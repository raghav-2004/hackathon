const ReligiousPlace = require('../models/ReligiousPlace');

const religiousPlacesData = [
  {
    name: "Varanasi - Kashi Vishwanath Temple",
    category: "temples",
    state: "Uttar Pradesh",
    deity: "Lord Shiva",
    established: "11th Century (Current structure: 1780)",
    significance: "One of the 12 Jyotirlingas, holiest city in Hinduism",
    description: "The Golden Temple of Varanasi is one of the most sacred Hindu temples dedicated to Lord Shiva. Located on the western bank of the holy river Ganga, it's believed that a single visit and worship can grant liberation (moksha).",
    image: "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=800",
    festivals: ["Maha Shivratri", "Ganga Aarti", "Dev Deepawali"],
    bestTime: "October to March",
    timings: "3:00 AM - 11:00 PM",
    architecture: "North Indian temple architecture with gold-plated spire",
    legends: "Lord Shiva himself resided here, making it the most sacred place on earth",
    rituals: ["Daily Ganga Aarti", "Rudrabhishek", "Mangala Aarti"],
    nearbyAttractions: ["Dashashwamedh Ghat", "Sarnath", "Ramnagar Fort"],
    rating: 4.8,
    reviews: 15420,
    coordinates: { lat: 25.3176, lng: 83.0199 },
    featured: true,
    tags: ["jyotirlinga", "shiva", "varanasi", "ganga", "moksha"]
  },
  {
    name: "Tirupati Balaji - Venkateswara Temple",
    category: "temples",
    state: "Andhra Pradesh",
    deity: "Lord Venkateswara (Vishnu)",
    established: "300 CE (Pallava Dynasty)",
    significance: "Richest temple in the world, major Vaishnavite pilgrimage site",
    description: "Located on Tirumala Hills, this temple is dedicated to Lord Venkateswara, an incarnation of Vishnu. It receives the highest number of pilgrims annually and is known for its immense wealth and devotion.",
    image: "https://images.pexels.com/photos/8078361/pexels-photo-8078361.jpeg?auto=compress&cs=tinysrgb&w=800",
    festivals: ["Brahmotsavam", "Vaikunta Ekadashi", "Rathasaptami"],
    bestTime: "September to February",
    timings: "2:30 AM - 1:00 AM (Next day)",
    architecture: "Dravidian architecture with intricate gopurams and mandapams",
    legends: "Lord Vishnu incarnated here to save humanity in Kali Yuga",
    rituals: ["Suprabhatam", "Thomala Seva", "Ekanta Seva"],
    nearbyAttractions: ["Sri Vari Museum", "Akasa Ganga", "Papavinasam"],
    rating: 4.9,
    reviews: 28750,
    coordinates: { lat: 13.6833, lng: 79.3167 },
    featured: true,
    tags: ["vishnu", "tirupati", "pilgrimage", "vaishnavite", "rich"]
  },
  {
    name: "Meenakshi Amman Temple",
    category: "temples",
    state: "Tamil Nadu",
    deity: "Goddess Meenakshi and Lord Sundareswarar",
    established: "6th Century CE (Current structure: 17th Century)",
    significance: "Historic Hindu temple, architectural marvel of Dravidian style",
    description: "This historic temple complex is dedicated to Goddess Meenakshi (Parvati) and her consort Lord Sundareswarar (Shiva). Famous for its stunning architecture with towering gopurams covered in thousands of colorful sculptures.",
    image: "https://images.pexels.com/photos/13519370/pexels-photo-13519370.jpeg?auto=compress&cs=tinysrgb&w=800",
    festivals: ["Meenakshi Tirukalyanam", "Chithirai Festival", "Navarathri"],
    bestTime: "October to March",
    timings: "5:00 AM - 12:30 PM, 4:00 PM - 9:30 PM",
    architecture: "Dravidian architecture with 14 colorful gopurams and 1000-pillar hall",
    legends: "Goddess Meenakshi was born with three breasts, which disappeared when she met Shiva",
    rituals: ["Kalyanam ceremony", "Aarti", "Abhishekam"],
    nearbyAttractions: ["Thirumalai Nayakkar Palace", "Gandhi Memorial Museum", "Alagar Hills"],
    rating: 4.8,
    reviews: 22340,
    coordinates: { lat: 9.9195, lng: 78.1193 },
    featured: true,
    tags: ["meenakshi", "madurai", "dravidian", "gopuram", "parvati"]
  }
  // Add more places as needed
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Clear existing data
    await ReligiousPlace.deleteMany({});
    console.log('🗑️  Cleared existing data');
    
    // Insert new data
    const places = await ReligiousPlace.insertMany(religiousPlacesData);
    console.log(`✅ Successfully seeded ${places.length} religious places`);
    
    // Log some statistics
    const totalPlaces = await ReligiousPlace.countDocuments();
    const featuredPlaces = await ReligiousPlace.countDocuments({ featured: true });
    const temples = await ReligiousPlace.countDocuments({ category: 'temples' });
    
    console.log('📊 Database Statistics:');
    console.log(`   Total Places: ${totalPlaces}`);
    console.log(`   Featured Places: ${featuredPlaces}`);
    console.log(`   Hindu Temples: ${temples}`);
    
    console.log('🎉 Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, religiousPlacesData };
