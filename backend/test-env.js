require('dotenv').config();

console.log('Testing environment variables...\n');
console.log('MONGO_URI:', process.env.MONGO_URI ? '✅ Loaded' : '❌ Not found');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Loaded' : '❌ Not found');
console.log('PORT:', process.env.PORT ? '✅ Loaded' : '❌ Not found');

if (process.env.MONGO_URI) {
  // Hide password
  const cleanUri = process.env.MONGO_URI.replace(/:([^@]+)@/, ':****@');
  console.log('\nMONGO_URI value:', cleanUri);
} else {
  console.log('\n❌ MONGO_URI is undefined!');
  console.log('Current directory:', __dirname);
  console.log('Looking for .env in:', require('path').join(__dirname, '.env'));
}